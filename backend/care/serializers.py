from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils import timezone
from rest_framework import serializers

from . import booking as rules
from .models import Booking, ContactMessage, Notification, Pet, Review, Service, User, VisitUpdate


def check_password(password, user):
    try:
        validate_password(password, user)
    except DjangoValidationError as e:
        raise serializers.ValidationError({"password": e.messages})


class UserSerializer(serializers.ModelSerializer):
    reward_progress = serializers.SerializerMethodField()
    unread = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "email", "first_name", "phone", "is_staff", "reward_progress", "unread"]
        read_only_fields = ["email", "is_staff"]
        extra_kwargs = {"first_name": {"required": True, "allow_blank": False}}

    def get_reward_progress(self, user):
        return rules.reward_progress(user)

    def get_unread(self, user):
        return user.notifications.filter(read_at=None).count()


class RegisterSerializer(serializers.Serializer):
    first_name = serializers.CharField(max_length=80)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=30, required=False, allow_blank=True)
    password = serializers.CharField(max_length=128, trim_whitespace=False)

    def validate_email(self, email):
        email = email.lower()
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError("That email already has an account. Try signing in.")
        return email

    def validate(self, data):
        check_password(data["password"], User(email=data["email"], first_name=data["first_name"]))
        return data

    def create(self, data):
        return User.objects.create_user(**data)


class PetSerializer(serializers.ModelSerializer):
    color = serializers.RegexField(r"^#[0-9A-Fa-f]{6}$", required=False)

    class Meta:
        model = Pet
        exclude = ["owner", "archived", "created_at"]

    def validate_birth_date(self, value):
        if value and value > timezone.localdate():
            raise serializers.ValidationError("That date is in the future.")
        return value

    def validate_weight_lb(self, value):
        if value is not None and value <= 0:
            raise serializers.ValidationError("Weight must be more than zero.")
        return value

    def validate_species(self, value):
        if self.instance and self.instance.species != value and self.instance.bookings.exists():
            raise serializers.ValidationError("Species can't change once a pet has visits.")
        return value


class ServiceSerializer(serializers.ModelSerializer):
    needs_vaccines_for = serializers.SerializerMethodField()

    class Meta:
        model = Service
        exclude = ["id", "active", "position", "daily_capacity"]

    def get_needs_vaccines_for(self, service):
        return sorted(rules.VACCINE_SPECIES & set(service.species)) if service.kind == "daycare" else []


class UpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = VisitUpdate
        fields = ["id", "status", "message", "created_at"]


class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ["rating", "text"]


class PublicReviewSerializer(serializers.ModelSerializer):
    owner = serializers.CharField(source="booking.pet.owner.first_name", read_only=True)
    pet = serializers.CharField(source="booking.pet.name", read_only=True)
    species = serializers.CharField(source="booking.pet.species", read_only=True)
    service = serializers.CharField(source="booking.service.name", read_only=True)

    class Meta:
        model = Review
        fields = ["id", "rating", "text", "owner", "pet", "species", "service"]


class BookingSerializer(serializers.ModelSerializer):
    pet = PetSerializer(read_only=True)
    service = ServiceSerializer(read_only=True)
    updates = UpdateSerializer(many=True, read_only=True)
    can_reschedule = serializers.SerializerMethodField()
    review = ReviewSerializer(read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id", "pet", "service", "start", "end", "status", "price", "is_reward", "notes",
            "attendance_confirmed_at", "can_reschedule", "updates", "review",
        ]

    def get_can_reschedule(self, booking):
        return rules.can_reschedule(booking)


class OwnerSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["first_name", "phone", "email"]


class StaffBookingSerializer(BookingSerializer):
    owner = OwnerSerializer(source="pet.owner", read_only=True)
    has_started = serializers.SerializerMethodField()

    class Meta(BookingSerializer.Meta):
        fields = BookingSerializer.Meta.fields + ["owner", "has_started"]

    def get_has_started(self, booking):
        return booking.start <= timezone.now()


class StaffPetSerializer(PetSerializer):
    owner = OwnerSerializer(read_only=True)
    visits = serializers.IntegerField(read_only=True)
    last_visit = serializers.DateTimeField(read_only=True)

    class Meta(PetSerializer.Meta):
        exclude = ["archived", "created_at"]


class StaffReviewSerializer(PublicReviewSerializer):
    class Meta(PublicReviewSerializer.Meta):
        fields = PublicReviewSerializer.Meta.fields + ["approved", "created_at"]
        read_only_fields = ["rating", "text"]


class StaffServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ["id", "name", "kind", "species", "duration_min", "price", "daily_capacity", "active"]
        read_only_fields = ["name", "kind", "species", "duration_min"]
        extra_kwargs = {"price": {"min_value": 1}}


class StaffMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "name", "email", "message", "answered", "created_at"]
        read_only_fields = ["name", "email", "message"]


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ["id", "title", "body", "url", "read_at", "created_at"]


class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["name", "email", "message"]

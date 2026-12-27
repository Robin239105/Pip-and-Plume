from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.conf import settings
from django.db.models import Count, Max, Q
from django.middleware.csrf import get_token
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework import generics, serializers, status
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from . import booking as rules
from .models import Booking, ContactMessage, Pet, Review, Service, User, WaitlistEntry
from .serializers import (
    BookingSerializer, ContactSerializer, NotificationSerializer, PetSerializer, PublicReviewSerializer,
    RegisterSerializer, ReviewSerializer, ServiceSerializer, StaffBookingSerializer, StaffMessageSerializer,
    StaffPetSerializer, StaffReviewSerializer, StaffServiceSerializer, UserSerializer, check_password,
)


class AuthThrottle(AnonRateThrottle):
    scope = "auth"


class ContactThrottle(AnonRateThrottle):
    scope = "contact"


def read(serializer_class, request):
    s = serializer_class(data=request.data)
    s.is_valid(raise_exception=True)
    return s.validated_data


# ---- Accounts ----

@api_view(["GET", "PATCH"])
@permission_classes([AllowAny])
def me(request):
    """Who is signed in (or null). Also hands the browser its CSRF cookie."""
    get_token(request)
    if not request.user.is_authenticated:
        if request.method == "PATCH":
            return Response(status=status.HTTP_401_UNAUTHORIZED)
        return Response(None)
    if request.method == "PATCH":
        s = UserSerializer(request.user, data=request.data, partial=True)
        s.is_valid(raise_exception=True)
        s.save()
    return Response(UserSerializer(request.user).data)


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
def register(request):
    s = RegisterSerializer(data=request.data)
    s.is_valid(raise_exception=True)
    user = s.save()
    login(request, user)
    return Response(UserSerializer(user).data, status=201)


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
def sign_in(request):
    return _sign_in(request, staff=False)


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
def staff_sign_in(request):
    return _sign_in(request, staff=True)


def _sign_in(request, staff):
    """Customers and staff each have their own way in. The wrong door gives nothing away."""
    user = authenticate(
        request, email=str(request.data.get("email", "")).strip().lower(), password=str(request.data.get("password", ""))
    )
    if not user or user.is_staff != staff:
        raise ValidationError("That email and password don't match.")
    login(request, user)
    return Response(UserSerializer(user).data)


@api_view(["POST"])
def sign_out(request):
    logout(request)
    return Response(status=204)


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
def forgot_password(request):
    user = User.objects.filter(email=str(request.data.get("email", "")).strip().lower(), is_active=True).first()
    if user:
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        link = f"{settings.SITE_URL}/reset?uid={uid}&token={default_token_generator.make_token(user)}"
        send_mail("Reset your Pip & Plume password", f"Choose a new password here:\n\n{link}", None, [user.email])
    return Response(status=204)  # Same answer either way, so accounts can't be discovered.


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
def reset_password(request):
    try:
        user = User.objects.get(pk=int(urlsafe_base64_decode(str(request.data.get("uid", "")))))
    except (ValueError, OverflowError, User.DoesNotExist):
        user = None
    if not user or not default_token_generator.check_token(user, str(request.data.get("token", ""))):
        raise ValidationError("This reset link has expired. Please ask for a new one.")
    password = str(request.data.get("password", ""))
    check_password(password, user)
    user.set_password(password)
    user.save()
    return Response({"sign_in": "/staff/login" if user.is_staff else "/login"})


# ---- Public catalogue ----

class Services(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ServiceSerializer
    queryset = Service.objects.filter(active=True)


class Reviews(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicReviewSerializer

    def get_queryset(self):
        return Review.objects.filter(approved=True).select_related("booking__pet__owner", "booking__service")[:6]


class SlotQuery(serializers.Serializer):
    service = serializers.SlugRelatedField(slug_field="slug", queryset=Service.objects.filter(active=True))
    date = serializers.DateField()


@api_view(["GET"])
@permission_classes([AllowAny])
def availability(request):
    q = SlotQuery(data=request.query_params)
    q.is_valid(raise_exception=True)
    found = rules.slots(q.validated_data["service"], q.validated_data["date"])
    local = timezone.localtime
    return Response([{**s, "start": local(s["start"]).isoformat(), "end": local(s["end"]).isoformat()} for s in found])


class Contact(generics.CreateAPIView):
    permission_classes = [AllowAny]
    throttle_classes = [ContactThrottle]
    serializer_class = ContactSerializer


# ---- Pets ----

class MyPets:
    serializer_class = PetSerializer

    def get_queryset(self):
        return Pet.objects.filter(owner=self.request.user, archived=False)


class Pets(MyPets, generics.ListCreateAPIView):
    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class PetDetail(MyPets, generics.RetrieveUpdateDestroyAPIView):
    def perform_destroy(self, pet):
        if pet.bookings.filter(status__in=rules.HOLDS_PLACE).exists():
            raise ValidationError(f"{pet.name} has an upcoming visit. Cancel it first.")
        if pet.bookings.exists():
            pet.archived = True
            pet.save()
        else:
            pet.delete()


# ---- Bookings ----

def my_bookings(request):
    return (
        Booking.objects.filter(pet__owner=request.user).select_related("pet", "service", "review").prefetch_related("updates")
    )


class BookingInput(SlotQuery):
    pet = serializers.IntegerField()
    date = None
    start = serializers.DateTimeField()
    notes = serializers.CharField(max_length=500, required=False, allow_blank=True)


class Bookings(generics.ListAPIView):
    serializer_class = BookingSerializer

    def get_queryset(self):
        return my_bookings(self.request)

    def post(self, request):
        data = read(BookingInput, request)
        pet = get_object_or_404(Pet, pk=data["pet"], owner=request.user, archived=False)
        booking = rules.create_booking(pet, data["service"], data["start"], data.get("notes", ""))
        return Response(BookingSerializer(booking).data, status=201)


class BookingDetail(generics.RetrieveAPIView):
    serializer_class = BookingSerializer

    def get_queryset(self):
        return my_bookings(self.request)


class StartInput(serializers.Serializer):
    start = serializers.DateTimeField()


@api_view(["POST"])
def booking_action(request, pk, action):
    booking = get_object_or_404(my_bookings(request), pk=pk)
    if action == "cancel":
        rules.set_status(booking, Booking.Status.CANCELLED)
    elif action == "reschedule":
        rules.reschedule(booking, read(StartInput, request)["start"])
    else:  # confirm
        Booking.objects.filter(pk=pk, status=Booking.Status.CONFIRMED, attendance_confirmed_at=None).update(
            attendance_confirmed_at=timezone.now()
        )
    return Response(BookingSerializer(my_bookings(request).get(pk=pk)).data)


@api_view(["POST"])
def review_visit(request, pk):
    booking = get_object_or_404(my_bookings(request), pk=pk)
    if booking.status != Booking.Status.PICKED_UP:
        raise ValidationError("You can leave a review once the visit is finished.")
    # Editing sends the review back for approval.
    Review.objects.update_or_create(booking=booking, defaults={**read(ReviewSerializer, request), "approved": False})
    return Response(BookingSerializer(my_bookings(request).get(pk=pk)).data)


class WaitlistInput(SlotQuery):
    pet = serializers.IntegerField()


@api_view(["POST"])
def join_waitlist(request):
    data = read(WaitlistInput, request)
    pet = get_object_or_404(Pet, pk=data["pet"], owner=request.user, archived=False)
    if pet.species not in data["service"].species or not rules.bookable_day(data["date"]):
        raise ValidationError("We can't add that to the waitlist.")
    WaitlistEntry.objects.update_or_create(
        pet=pet, service=data["service"], date=data["date"], defaults={"notified_at": None}
    )
    return Response(status=204)


# ---- Notifications ----

@api_view(["GET", "POST"])
def notifications(request):
    """List recent notices; POST marks them all as read."""
    if request.method == "POST":
        request.user.notifications.filter(read_at=None).update(read_at=timezone.now())
    return Response(NotificationSerializer(request.user.notifications.all()[:20], many=True).data)


# ---- Staff ----

class DayQuery(serializers.Serializer):
    date = serializers.DateField(required=False)


def staff_bookings():
    return Booking.objects.select_related("pet__owner", "service", "review").prefetch_related("updates")


@api_view(["GET"])
@permission_classes([IsAdminUser])
def staff_day(request):
    """One day's visits; without a date, today at the shop. Today also carries over earlier visits nobody finished."""
    q = DayQuery(data=request.query_params)
    q.is_valid(raise_exception=True)
    today = timezone.localdate()
    day = q.validated_data.get("date") or today
    wanted = Q(start__date=day)
    if day == today:
        wanted |= Q(start__date__lt=today, status__in=rules.HOLDS_PLACE)
    found = staff_bookings().filter(wanted).exclude(status=Booking.Status.CANCELLED)
    return Response({"date": day, "today": today, "bookings": StaffBookingSerializer(found, many=True).data})


class StatusInput(serializers.Serializer):
    status = serializers.ChoiceField(choices=Booking.Status)
    message = serializers.CharField(max_length=300, required=False, allow_blank=True)


@api_view(["POST"])
@permission_classes([IsAdminUser])
def staff_status(request, pk):
    data = read(StatusInput, request)
    rules.set_status(get_object_or_404(Booking, pk=pk), data["status"], data.get("message", ""))
    return Response(StaffBookingSerializer(staff_bookings().get(pk=pk)).data)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def staff_waiting(request):
    """How much is waiting for someone on the team."""
    return Response({
        "reviews": Review.objects.filter(approved=False).count(),
        "messages": ContactMessage.objects.filter(answered=False).count(),
    })


class StaffPets(generics.ListAPIView):
    """Search by pet, owner, phone or email."""
    permission_classes = [IsAdminUser]
    serializer_class = StaffPetSerializer

    def get_queryset(self):
        pets = Pet.objects.filter(archived=False).select_related("owner")
        for word in self.request.query_params.get("q", "").split()[:5]:
            pets = pets.filter(
                Q(name__icontains=word) | Q(breed__icontains=word) | Q(owner__first_name__icontains=word)
                | Q(owner__phone__icontains=word) | Q(owner__email__icontains=word)
            )
        done = Q(bookings__status=Booking.Status.PICKED_UP)
        return pets.annotate(
            visits=Count("bookings", filter=done), last_visit=Max("bookings__start", filter=done)
        ).order_by("name", "pk")[:60]


class StaffReviews(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = StaffReviewSerializer
    queryset = Review.objects.select_related("booking__pet__owner", "booking__service")


class StaffReview(generics.UpdateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = StaffReviewSerializer
    queryset = StaffReviews.queryset
    http_method_names = ["patch"]


class StaffMessages(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = StaffMessageSerializer
    queryset = ContactMessage.objects.all()


class StaffMessage(generics.UpdateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = StaffMessageSerializer
    queryset = ContactMessage.objects.all()
    http_method_names = ["patch"]


class StaffServices(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = StaffServiceSerializer
    queryset = Service.objects.all()


class StaffService(generics.UpdateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = StaffServiceSerializer
    queryset = Service.objects.all()
    http_method_names = ["patch"]

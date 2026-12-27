from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models.functions import Lower


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra):
        user = self.model(email=email.strip().lower(), **extra)
        user.set_password(password)
        user.save()
        return user

    def create_superuser(self, email, password=None, **extra):
        return self.create_user(email, password, is_staff=True, is_superuser=True, **extra)


class User(AbstractUser):
    username = None
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=30, blank=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []
    objects = UserManager()

    class Meta:
        constraints = [models.UniqueConstraint(Lower("email"), name="unique_email_ci")]


class Species(models.TextChoices):
    DOG = "dog", "Dog"
    CAT = "cat", "Cat"
    BIRD = "bird", "Bird"
    RABBIT = "rabbit", "Rabbit"
    SMALL = "small", "Small pet"


class Pet(models.Model):
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="pets")
    name = models.CharField(max_length=40)
    species = models.CharField(max_length=10, choices=Species)
    breed = models.CharField(max_length=60, blank=True)
    birth_date = models.DateField(null=True, blank=True)
    weight_lb = models.DecimalField(max_digits=5, decimal_places=1, null=True, blank=True)
    color = models.CharField(max_length=7, default="#E9A45B", help_text="Avatar colour, #RRGGBB")
    allergies = models.CharField(max_length=300, blank=True)
    medications = models.CharField(max_length=300, blank=True)
    care_notes = models.TextField(max_length=1000, blank=True)
    vaccines_expire_on = models.DateField(null=True, blank=True)
    vet_name = models.CharField(max_length=80, blank=True)
    vet_phone = models.CharField(max_length=30, blank=True)
    emergency_name = models.CharField(max_length=80, blank=True)
    emergency_phone = models.CharField(max_length=30, blank=True)
    # Pets with visit history are hidden rather than deleted.
    archived = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.name} ({self.get_species_display()})"


class Service(models.Model):
    class Kind(models.TextChoices):
        GROOM = "groom", "Grooming"
        DAYCARE = "daycare", "Daycare"

    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=60)
    kind = models.CharField(max_length=10, choices=Kind)
    species = models.JSONField(default=list, help_text='For example ["dog", "cat"]')
    tagline = models.CharField(max_length=140)
    description = models.TextField()
    includes = models.JSONField(default=list)
    price = models.DecimalField(max_digits=6, decimal_places=2)
    duration_min = models.PositiveIntegerField(help_text="Used for grooming slots")
    daily_capacity = models.PositiveIntegerField(default=0, help_text="Daycare places per day")
    rebook_weeks = models.PositiveIntegerField(null=True, blank=True)
    active = models.BooleanField(default=True)
    position = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["position"]

    def __str__(self):
        return self.name


class Booking(models.Model):
    class Status(models.TextChoices):
        CONFIRMED = "confirmed", "Confirmed"
        CHECKED_IN = "checked_in", "Checked in"
        IN_CARE = "in_care", "In care"
        READY = "ready", "Ready for pickup"
        PICKED_UP = "picked_up", "Picked up"
        CANCELLED = "cancelled", "Cancelled"
        NO_SHOW = "no_show", "Missed"

    pet = models.ForeignKey(Pet, on_delete=models.PROTECT, related_name="bookings")
    service = models.ForeignKey(Service, on_delete=models.PROTECT, related_name="bookings")
    start = models.DateTimeField(db_index=True)
    end = models.DateTimeField()
    status = models.CharField(max_length=12, choices=Status, default=Status.CONFIRMED)
    price = models.DecimalField(max_digits=6, decimal_places=2)
    is_reward = models.BooleanField(default=False)
    notes = models.TextField(max_length=500, blank=True)
    attendance_confirmed_at = models.DateTimeField(null=True, blank=True)
    reminded_3d_at = models.DateTimeField(null=True, blank=True)
    reminded_1d_at = models.DateTimeField(null=True, blank=True)
    rebook_nudged_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["start"]

    def __str__(self):
        return f"{self.pet.name}: {self.service.name} at {self.start:%Y-%m-%d %H:%M}"


class VisitUpdate(models.Model):
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="updates")
    status = models.CharField(max_length=12, choices=Booking.Status)
    message = models.CharField(max_length=300)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]


class Review(models.Model):
    """Written by the owner after a finished visit. Shown publicly once staff approve it."""

    booking = models.OneToOneField(Booking, on_delete=models.CASCADE, related_name="review")
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    text = models.CharField(max_length=500)
    approved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class WaitlistEntry(models.Model):
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name="waitlist")
    service = models.ForeignKey(Service, on_delete=models.CASCADE)
    date = models.DateField()
    notified_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["pet", "service", "date"], name="one_waitlist_entry")]


class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="notifications")
    title = models.CharField(max_length=120)
    body = models.CharField(max_length=400)
    url = models.CharField(max_length=200, blank=True)
    read_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]


class ContactMessage(models.Model):
    name = models.CharField(max_length=80)
    email = models.EmailField()
    message = models.TextField(max_length=2000)
    answered = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

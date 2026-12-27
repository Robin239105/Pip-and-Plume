import os
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone
from django.utils.crypto import salted_hmac

from care import booking as rules
from care.models import Booking, ContactMessage, Notification, Pet, Review, Service, User, VisitUpdate

S = Booking.Status

# Reviews stay unapproved, so the public site never shows made-up praise.
REVIEWS = [
    ("Biscuit", 5, "Biscuit came home fluffy, happy and fast asleep. The updates made my whole day."),
    ("Clover", 5, "So gentle with my nervous rabbit. Clover was munching parsley when I arrived."),
    ("Daisy", 4, "Lovely round ears, just as I asked. Parking was a little tight."),
]
MESSAGES = [
    ("Hannah", "hannah@example.com", "Hi! Do you take ferrets? Mine is called Noodle and he is very wiggly.", False),
    ("Marcus", "marcus@example.com", "Could you trim two cockatiels in one visit? They get lonely apart.", False),
    ("Lucy", "lucy@example.com", "Thank you for looking after our kitten so kindly last week!", True),
]


class Command(BaseCommand):
    help = "Fill the shop with sample accounts and visits. Safe to run again: it resets them."

    @transaction.atomic
    def handle(self, **options):
        if not (settings.DEBUG or settings.SHOWCASE):
            raise CommandError("This is a real site, so it gets no sample accounts.")
        password = os.environ.get("DEMO_PASSWORD") or secrets.token_urlsafe(9)
        # The same password gives the same hash on every showcase server, so moving between them keeps you signed in.
        hashed = make_password(password, salt=salted_hmac("seed_demo", password).hexdigest()[:32])

        def account(email, **extra):
            return User.objects.create(email=email, password=hashed, **extra)

        customers = [
            # first name, phone, pets: (name, species, breed, colour, extra details)
            ("Sam", "555-0142", [
                ("Milo", "dog", "Corgi mix", "#E9A45B", {"allergies": "Chicken", "weight_lb": 26, "care_notes": "Loves squeaky toys. Nervous of hair dryers."}),
                ("Olive", "cat", "Tabby", "#8E9AA3", {"care_notes": "Purrs for chin scratches."}),
                ("Kiwi", "bird", "Budgie", "#7CC46B", {}),
            ]),
            ("Maya", "555-0117", [("Biscuit", "dog", "Golden retriever", "#F6CF65", {"care_notes": "Will sit for anyone with a treat."})]),
            ("Theo", "555-0163", [("Pepper", "cat", "Black shorthair", "#4A4E57", {"medications": "Eye drops at noon"})]),
            ("Priya", "555-0129", [("Clover", "rabbit", "Holland lop", "#F3E9DF", {"care_notes": "Likes a quiet corner and parsley."})]),
            ("Jonah", "555-0188", [("Waffles", "dog", "Beagle", "#C98A56", {"allergies": "Peanuts"})]),
            ("Elena", "555-0135", [("Mango", "bird", "Sun conure", "#F6CF65", {"care_notes": "Says hello back."})]),
            ("Grace", "555-0171", [("Peanut", "small", "Guinea pig", "#C98A56", {}), ("Daisy", "dog", "Poodle", "#F3E9DF", {"care_notes": "Short trim, round ears."})]),
        ]
        staff_email, owner_email = "staff@example.com", "sam@example.com"
        mine = [staff_email, "owner@example.com", *(f"{name.lower()}@example.com" for name, *_ in customers)]
        Booking.objects.filter(pet__owner__email__in=mine).delete()
        User.objects.filter(email__in=mine).delete()
        ContactMessage.objects.filter(email__in=[m[1] for m in MESSAGES]).delete()

        account(staff_email, first_name="Robin", is_staff=True, is_superuser=True)
        today = timezone.localdate()
        pets = {}
        for first_name, phone, theirs in customers:
            owner = account(f"{first_name.lower()}@example.com", first_name=first_name, phone=phone)
            for name, species, breed, color, extra in theirs:
                pets[name] = Pet.objects.create(owner=owner, name=name, species=species, breed=breed, color=color,
                                                vaccines_expire_on=today + timedelta(days=200), **extra)
        service = {s.slug: s for s in Service.objects.all()}

        def visit(name, slug, day, hour, status, coming=False):
            p, s = pets[name], service[slug]
            start = rules.at(day, rules.OPEN if s.kind == "daycare" else rules.GROOM_FROM) + timedelta(hours=hour)
            end = rules.at(day, rules.CLOSE) if s.kind == "daycare" else start + timedelta(minutes=s.duration_min)
            b = Booking.objects.create(pet=p, service=s, start=start, end=end, status=status, price=s.price,
                                       attendance_confirmed_at=timezone.now() if coming else None)
            for step in [S.CONFIRMED, S.CHECKED_IN, S.IN_CARE, S.READY, S.PICKED_UP]:
                VisitUpdate.objects.create(booking=b, status=step, message=rules.DEFAULT_MESSAGE[step].format(pet=p.name))
                if step == status:
                    break
            return b

        def open_day(day):
            return day + timedelta(days=1) if day.weekday() in rules.CLOSED_WEEKDAYS else day

        past = {}
        for days, name, slug in [(50, "Milo", "full-fluff"), (36, "Olive", "cat-calm-groom"), (22, "Milo", "dog-playday"),
                                 (19, "Biscuit", "full-fluff"), (15, "Clover", "bunny-and-buddies"), (12, "Daisy", "full-fluff")]:
            past[name] = visit(name, slug, open_day(today - timedelta(days=days)), 0, S.PICKED_UP)
        for name, rating, text in REVIEWS:
            Review.objects.create(booking=past[name], rating=rating, text=text)

        now = visit("Milo", "full-fluff", today, 1, S.IN_CARE)
        for name, slug, hour, status, coming in [
            ("Biscuit", "splash-and-brush", 0, S.PICKED_UP, True), ("Clover", "bunny-and-buddies", 1, S.READY, True),
            ("Pepper", "quiet-nook", 0, S.IN_CARE, True), ("Olive", "quiet-nook", 0, S.CHECKED_IN, True),
            ("Waffles", "dog-playday", 0, S.CHECKED_IN, True), ("Daisy", "full-fluff", 5, S.CONFIRMED, True),
            ("Mango", "feather-care", 6, S.CONFIRMED, False),
        ]:
            visit(name, slug, today, hour, status, coming)
        visit("Kiwi", "feather-care", open_day(today + timedelta(days=2)), 2, S.CONFIRMED)
        Notification.objects.create(user=pets["Milo"].owner, title="Milo is being pampered", body="Follow along on the visit page.",
                                    url=f"/visits/{now.pk}")
        for name, email, message, answered in MESSAGES:
            ContactMessage.objects.create(name=name, email=email, message=message, answered=answered)
        if options["verbosity"]:
            self.stdout.write(f"Customer: {owner_email} at /login  Staff: {staff_email} at /staff/login  Password: {password}")

from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from care.booking import HOLDS_PLACE, notify
from care.models import Booking

S = Booking.Status


class Command(BaseCommand):
    help = "Send 3-day and 1-day visit reminders and 'time to rebook' nudges. Run hourly; never sends twice."

    def handle(self, **options):
        now = timezone.now()
        upcoming = Booking.objects.filter(status=S.CONFIRMED, start__gt=now)
        sent = 0

        def mark(booking, field, title, body, url):
            with transaction.atomic():
                # Claim first, so overlapping runs can't both send.
                if Booking.objects.filter(pk=booking.pk, **{field: None}).update(**{field: now}):
                    notify(booking.pet.owner, title, body, url)
                    return 1
            return 0

        for b in upcoming.filter(
            Q(reminded_1d_at=None, start__lte=now + timedelta(days=1))
            | Q(reminded_3d_at=None, start__gt=now + timedelta(days=1), start__lte=now + timedelta(days=3))
        ).select_related("pet__owner", "service"):
            one_day = b.start <= now + timedelta(days=1)
            when = "{:%A, %B %-d at %-I:%M %p}".format(timezone.localtime(b.start))
            sent += mark(
                b,
                "reminded_1d_at" if one_day else "reminded_3d_at",
                f"{b.pet.name}'s visit is {'coming right up' if one_day else 'in a few days'}",
                f"{b.service.name} on {when}. Tap to confirm or change it.",
                f"/visits/{b.pk}",
            )

        done = Booking.objects.filter(
            status=S.PICKED_UP, rebook_nudged_at=None, service__rebook_weeks__isnull=False, pet__archived=False
        ).select_related("pet__owner", "service")
        for b in done:
            if b.start + timedelta(weeks=b.service.rebook_weeks) > now:
                continue
            same = Booking.objects.filter(pet=b.pet, service=b.service)
            if same.filter(Q(status__in=HOLDS_PLACE) | Q(status=S.PICKED_UP, start__gt=b.start)).exists():
                continue
            sent += mark(
                b,
                "rebook_nudged_at",
                f"{b.pet.name} is due a visit",
                f"It's been about {b.service.rebook_weeks} weeks since the last {b.service.name}.",
                f"/book?service={b.service.slug}&pet={b.pet_id}",
            )

        self.stdout.write(f"{sent} sent")

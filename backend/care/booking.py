"""Booking rules: opening hours, capacity, health checks, rewards and visit stages."""

from datetime import datetime, time, timedelta

from django.core.mail import send_mail
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from .models import Booking, Notification, Service, VisitUpdate, WaitlistEntry

S = Booking.Status

OPEN, CLOSE = time(8), time(18)
GROOM_FROM = time(9)
CLOSED_WEEKDAYS = {6}  # Sunday
SLOT_STEP = timedelta(minutes=30)
GROOM_BUFFER = timedelta(minutes=15)
GROOMERS = 2
MAX_DAYS_AHEAD = 90
FREE_CHANGE_WINDOW = timedelta(hours=24)
VISITS_PER_REWARD = 5
REWARD_PERCENT = 20
VACCINE_SPECIES = {"dog", "cat"}

HOLDS_PLACE = [S.CONFIRMED, S.CHECKED_IN, S.IN_CARE, S.READY]
NEXT_STATUS = {
    S.CONFIRMED: S.CHECKED_IN,
    S.CHECKED_IN: S.IN_CARE,
    S.IN_CARE: S.READY,
    S.READY: S.PICKED_UP,
}
DEFAULT_MESSAGE = {
    S.CONFIRMED: "You're booked in. We can't wait to meet {pet}!",
    S.CHECKED_IN: "{pet} has arrived and is settling in.",
    S.IN_CARE: "{pet} is being looked after right now.",
    S.READY: "{pet} is ready for pickup! Come on over.",
    S.PICKED_UP: "{pet} is heading home. Thanks for visiting!",
    S.CANCELLED: "This visit was cancelled.",
    S.NO_SHOW: "We missed {pet} today. Book again whenever you're ready.",
}


def at(day, t):
    return timezone.make_aware(datetime.combine(day, t))


def bookable_day(day):
    today = timezone.localdate()
    return today <= day <= today + timedelta(days=MAX_DAYS_AHEAD) and day.weekday() not in CLOSED_WEEKDAYS


def slots(service, day, ignore_booking=None):
    """Every slot of the day with the number of places left."""
    if not bookable_day(day):
        return []
    now = timezone.now()
    held = Booking.objects.filter(status__in=HOLDS_PLACE).exclude(pk=ignore_booking)

    if service.kind == Service.Kind.DAYCARE:
        start, end = at(day, OPEN), at(day, CLOSE)
        taken = held.filter(service=service, start=start).count()
        return [{"start": start, "end": end, "left": max(service.daily_capacity - taken, 0)}] if start > now else []

    duration = timedelta(minutes=service.duration_min)
    closing = at(day, CLOSE)
    busy = list(
        held.filter(service__kind=Service.Kind.GROOM, start__lt=closing + GROOM_BUFFER, end__gt=at(day, OPEN))
        .values_list("start", "end")
    )
    result, start = [], at(day, GROOM_FROM)
    while start + duration <= closing:
        end = start + duration
        if start > now:
            result.append({"start": start, "end": end, "left": max(GROOMERS - _peak(busy, start, end), 0)})
        start += SLOT_STEP
    return result


def _peak(busy, start, end):
    """Most groomers busy at once during the window, including tidy-up time."""
    clashes = [(s, e + GROOM_BUFFER) for s, e in busy if s < end + GROOM_BUFFER and e + GROOM_BUFFER > start]
    moments = [start] + [s for s, _ in clashes if s > start]
    return max(sum(s <= m < e for s, e in clashes) for m in moments)


def reward_progress(user):
    """Completed visits collected towards the next reward."""
    mine = Booking.objects.filter(pet__owner=user)
    earned = mine.filter(status=S.PICKED_UP, is_reward=False).count()
    used = mine.filter(is_reward=True).exclude(status__in=[S.CANCELLED, S.NO_SHOW]).count()
    return max(earned - used * VISITS_PER_REWARD, 0)


def _claim_slot(service, pet, start, ignore_booking=None):
    """Check every rule for this start time. Must run inside a transaction."""
    # Serialises competing bookings on databases with row locks; SQLite uses IMMEDIATE transactions.
    list(Service.objects.select_for_update().filter(kind=service.kind).order_by("pk"))
    if pet.species not in service.species:
        raise ValidationError({"service": f"{service.name} isn't suitable for {pet.name}."})
    day = timezone.localdate(start)
    if service.kind == Service.Kind.DAYCARE and pet.species in VACCINE_SPECIES:
        if not pet.vaccines_expire_on or pet.vaccines_expire_on < day:
            raise ValidationError(
                {"vaccines": f"{pet.name}'s vaccinations need to be up to date on the day of the visit."}
            )
    slot = next((s for s in slots(service, day, ignore_booking) if s["start"] == start), None)
    if not slot:
        raise ValidationError({"start": "That time isn't available. Please pick another."})
    if not slot["left"]:
        raise ValidationError({"start": "That time was just taken. Please pick another."})
    clash = Booking.objects.filter(
        pet=pet, status__in=HOLDS_PLACE, start__lt=slot["end"], end__gt=slot["start"]
    ).exclude(pk=ignore_booking)
    # A groom during a daycare day is fine; two of the same kind at once is not.
    if clash.filter(service__kind=service.kind).exists():
        raise ValidationError({"start": f"{pet.name} already has a visit at that time."})
    return slot


@transaction.atomic
def create_booking(pet, service, start, notes=""):
    slot = _claim_slot(service, pet, start)
    is_reward = reward_progress(pet.owner) >= VISITS_PER_REWARD
    price = service.price * (100 - REWARD_PERCENT) / 100 if is_reward else service.price
    booking = Booking.objects.create(
        pet=pet, service=service, start=slot["start"], end=slot["end"], price=price, is_reward=is_reward, notes=notes
    )
    WaitlistEntry.objects.filter(pet=pet, service=service, date=timezone.localdate(start)).delete()
    _record(booking, title=f"{pet.name} is booked in")
    return booking


@transaction.atomic
def reschedule(booking, start):
    booking = Booking.objects.select_for_update().get(pk=booking.pk)
    if not can_reschedule(booking):
        raise ValidationError("This visit is too close to move online. Please call us and we'll help.")
    old_day = timezone.localdate(booking.start)
    slot = _claim_slot(booking.service, booking.pet, start, ignore_booking=booking.pk)
    booking.start, booking.end = slot["start"], slot["end"]
    booking.attendance_confirmed_at = booking.reminded_3d_at = booking.reminded_1d_at = None
    booking.save()
    _record(booking, "Moved to {:%A, %B %-d at %-I:%M %p}.".format(timezone.localtime(booking.start)),
            title=f"{booking.pet.name}'s visit has moved")
    _offer_freed_place(booking.service, old_day)
    return booking


def can_reschedule(booking):
    return booking.status == S.CONFIRMED and booking.start - timezone.now() > FREE_CHANGE_WINDOW


@transaction.atomic
def set_status(booking, status, message=""):
    """The only way a visit changes stage."""
    booking = Booking.objects.select_for_update().get(pk=booking.pk)
    allowed = {NEXT_STATUS.get(booking.status)}
    if booking.status == S.CONFIRMED:
        allowed |= {S.CANCELLED, S.NO_SHOW}
    if status not in allowed:
        raise ValidationError(f"This visit can't move from {booking.get_status_display()} to {S(status).label}.")
    if status == S.NO_SHOW and booking.start > timezone.now():
        raise ValidationError("This visit hasn't started yet.")
    booking.status = status
    booking.save()
    titles = {S.READY: f"{booking.pet.name} is ready for pickup!"}
    _record(booking, message, title=titles.get(status, f"{booking.pet.name}: {booking.get_status_display()}"))
    if status == S.CANCELLED:
        _offer_freed_place(booking.service, timezone.localdate(booking.start))
    return booking


def _record(booking, message="", title=""):
    message = message or DEFAULT_MESSAGE[booking.status].format(pet=booking.pet.name)
    VisitUpdate.objects.create(booking=booking, status=booking.status, message=message)
    notify(booking.pet.owner, title, message, f"/visits/{booking.pk}")


def _offer_freed_place(service, day):
    """Tell everyone waiting for that day; the first to book gets the place."""
    if not bookable_day(day):
        return
    waiting = WaitlistEntry.objects.filter(service__kind=service.kind, date=day, notified_at=None)
    if service.kind == Service.Kind.DAYCARE:
        waiting = waiting.filter(service=service)
    for entry in waiting.select_related("pet__owner", "service"):
        if any(s["left"] for s in slots(entry.service, day)):
            notify(
                entry.pet.owner,
                "A place just opened up",
                f"{entry.service.name} has space for {entry.pet.name} on {day:%A, %B %-d}. First come, first served.",
                f"/book?service={entry.service.slug}&pet={entry.pet_id}&date={day}",
            )
            entry.notified_at = timezone.now()
            entry.save()


def notify(user, title, body, url):
    """In-app notice plus email. Email goes out only after the change is saved."""
    Notification.objects.create(user=user, title=title, body=body, url=url)
    transaction.on_commit(
        lambda: send_mail(title, f"{body}\n\n{settings.SITE_URL}{url}", None, [user.email]),
        robust=True,
    )

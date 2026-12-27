import json
from datetime import date, datetime, timedelta
from unittest.mock import patch

from django.conf import settings
from django.core import mail
from django.core.cache import cache
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from . import booking as rules
from .models import Booking, ContactMessage, Pet, Review, Service, User

MONDAY = date(2027, 3, 1)


class FlowTests(TestCase):
    def setUp(self):
        cache.clear()
        self.go_to(MONDAY, 7)
        self.owner = User.objects.create_user("a@example.com", "pw-long-enough", first_name="A")
        self.staff = User.objects.create_superuser("s@example.com", "pw-long-enough")
        self.dog = Pet.objects.create(owner=self.owner, name="Milo", species="dog", vaccines_expire_on=date(2028, 1, 1))
        self.api = APIClient()
        self.api.force_authenticate(self.owner)
        self.desk = APIClient()
        self.desk.force_authenticate(self.staff)

    def go_to(self, day, hour):
        moment = timezone.make_aware(datetime(day.year, day.month, day.day, hour))
        if hasattr(self, "clock"):
            self.clock.stop()
        self.clock = patch("django.utils.timezone.now", return_value=moment)
        self.clock.start()
        self.addCleanup(self.clock.stop)

    def start(self, days=7, hour=10):
        return rules.at(MONDAY + timedelta(days=days), datetime.min.time()) + timedelta(hours=hour)

    def book(self, pet=None, service="full-fluff", days=7, hour=10, api=None):
        return (api or self.api).post(
            "/api/bookings",
            {"pet": (pet or self.dog).pk, "service": service, "start": self.start(days, hour).isoformat()},
            format="json",
        )

    def other_dog(self, n):
        return Pet.objects.create(owner=self.owner, name=f"Dog{n}", species="dog", vaccines_expire_on=date(2028, 1, 1))

    def step(self, pk, status):
        return self.desk.post(f"/api/staff/bookings/{pk}/status", {"status": status}, format="json")

    def test_visit_from_booking_to_ready_for_pickup(self):
        with self.captureOnCommitCallbacks(execute=True):
            pk = self.book().data["id"]
            for s in ["checked_in", "in_care", "ready"]:
                self.assertEqual(self.step(pk, s).status_code, 200)
        self.assertEqual(self.api.get(f"/api/bookings/{pk}").data["status"], "ready")
        self.assertEqual(mail.outbox[-1].subject, "Milo is ready for pickup!")
        self.assertEqual(self.api.get("/api/me").data["unread"], 4)
        self.assertEqual(self.step(pk, "checked_in").status_code, 400)

    def test_staff_board_opens_on_the_shops_today(self):
        self.book(days=0, hour=10)
        board = self.desk.get("/api/staff/bookings").data
        self.assertEqual((board["date"], len(board["bookings"])), (MONDAY, 1))

    def test_unfinished_visits_carry_over_to_todays_board(self):
        pk = self.book(days=0, hour=10).data["id"]
        self.step(pk, "checked_in")
        self.go_to(MONDAY + timedelta(days=1), 9)
        self.assertEqual([b["id"] for b in self.desk.get("/api/staff/bookings").data["bookings"]], [pk])
        self.assertEqual(self.desk.get("/api/staff/bookings?date=2027-03-03").data["bookings"], [])

    def test_staff_tools(self):
        note = ContactMessage.objects.create(name="B", email="b@example.com", message="Hi")
        visit = Booking.objects.create(pet=self.dog, service=Service.objects.get(slug="full-fluff"), start=self.start(-7),
                                       end=self.start(-7, 12), status="picked_up", price=78)
        review = Review.objects.create(booking=visit, rating=5, text="Lovely")
        service = visit.service
        paths = ["waiting", "pets", "reviews", "messages", "services"]
        changes = {f"reviews/{review.pk}": {"approved": True, "text": "Edited"}, f"messages/{note.pk}": {"answered": True},
                   f"services/{service.pk}": {"price": "80.00", "active": False}}
        for p in paths:
            self.assertEqual(self.api.get(f"/api/staff/{p}").status_code, 403, p)
        for p, body in changes.items():
            self.assertEqual(self.api.patch(f"/api/staff/{p}", body, format="json").status_code, 403, p)

        self.assertEqual(self.desk.get("/api/staff/waiting").data, {"reviews": 1, "messages": 1})
        for p, body in changes.items():
            self.assertEqual(self.desk.patch(f"/api/staff/{p}", body, format="json").status_code, 200, p)
        self.assertEqual(self.desk.get("/api/staff/waiting").data, {"reviews": 0, "messages": 0})
        review.refresh_from_db()
        self.assertEqual((review.approved, review.text), (True, "Lovely"))
        service.refresh_from_db()
        self.assertEqual((service.price, service.active), (80, False))
        self.assertEqual(self.desk.patch(f"/api/staff/services/{service.pk}", {"price": "0"}, format="json").status_code, 400)

        found = self.desk.get("/api/staff/pets?q=milo a@example").data
        self.assertEqual([(p["name"], p["visits"], p["owner"]["email"]) for p in found], [("Milo", 1, "a@example.com")])
        self.assertEqual(self.desk.get("/api/staff/pets?q=nobody").data, [])

    def test_grooming_capacity_and_buffer(self):
        self.assertEqual(self.book().status_code, 201)
        self.assertEqual(self.book(self.other_dog(1)).status_code, 201)
        self.assertEqual(self.book(self.other_dog(2)).status_code, 400)
        self.assertEqual(self.book(self.other_dog(3), hour=12).status_code, 400)  # tidy-up time
        self.assertEqual(self.book(self.other_dog(4), hour=12.5).status_code, 201)

    def test_same_pet_cannot_be_double_booked(self):
        self.book()
        self.assertEqual(self.book(hour=11).status_code, 400)

    def test_daycare_capacity(self):
        Service.objects.filter(slug="dog-playday").update(daily_capacity=1)
        self.assertEqual(self.book(service="dog-playday", hour=8).status_code, 201)
        self.assertEqual(self.book(self.other_dog(1), service="dog-playday", hour=8).status_code, 400)

    def test_daycare_checks_vaccines_on_visit_day(self):
        self.dog.vaccines_expire_on = MONDAY + timedelta(days=3)
        self.dog.save()
        self.assertEqual(self.book(service="dog-playday", days=2, hour=8).status_code, 201)
        self.assertIn("vaccines", self.book(service="dog-playday", days=4, hour=8).data)

    def test_rejects_wrong_species_closed_days_and_odd_times(self):
        cat = Pet.objects.create(owner=self.owner, name="Olive", species="cat")
        self.assertEqual(self.book(cat, "dog-playday", hour=8).status_code, 400)
        self.assertEqual(self.book(days=6).status_code, 400)  # Sunday
        self.assertEqual(self.book(hour=10.2).status_code, 400)
        self.assertEqual(self.book(days=-1).status_code, 400)

    def test_other_people_cannot_see_or_change_visits_and_pets(self):
        pk = self.book().data["id"]
        stranger = APIClient()
        stranger.force_authenticate(User.objects.create_user("b@example.com", "x"))
        self.assertEqual(stranger.get(f"/api/bookings/{pk}").status_code, 404)
        self.assertEqual(stranger.post(f"/api/bookings/{pk}/cancel").status_code, 404)
        self.assertEqual(stranger.get(f"/api/pets/{self.dog.pk}").status_code, 404)
        self.assertEqual(self.book(api=stranger).status_code, 404)
        self.assertEqual(stranger.get(f"/api/staff/bookings?date={MONDAY}").status_code, 403)
        self.assertEqual(self.api.post(f"/api/staff/bookings/{pk}/status", {"status": "ready"}).status_code, 403)
        self.assertEqual(APIClient().get("/api/bookings").status_code, 401)

    def test_reviews_need_a_finished_visit_and_approval(self):
        pk = self.book().data["id"]
        send = lambda api, rating=5: api.post(
            f"/api/bookings/{pk}/review", {"rating": rating, "text": "So gentle"}, format="json"
        ).status_code
        self.assertEqual(send(self.api), 400)
        Booking.objects.filter(pk=pk).update(status="picked_up")
        self.assertEqual(send(self.api, 6), 400)
        self.assertEqual(send(self.api), 200)
        self.assertEqual(send(self.desk), 404)
        self.assertEqual(APIClient().get("/api/reviews").data, [])
        Review.objects.update(approved=True)
        self.assertEqual(APIClient().get("/api/reviews").data[0]["pet"], "Milo")
        send(self.api)
        self.assertEqual(APIClient().get("/api/reviews").data, [])

    def test_reschedule_window(self):
        pk = self.book().data["id"]
        r = self.api.post(f"/api/bookings/{pk}/reschedule", {"start": self.start(8).isoformat()}, format="json")
        self.assertEqual(r.status_code, 200)
        self.go_to(MONDAY + timedelta(days=8), 6)
        r = self.api.post(f"/api/bookings/{pk}/reschedule", {"start": self.start(9).isoformat()}, format="json")
        self.assertEqual(r.status_code, 400)
        self.assertEqual(self.api.post(f"/api/bookings/{pk}/cancel").status_code, 200)

    def test_waitlist_hears_about_freed_place(self):
        Service.objects.filter(slug="dog-playday").update(daily_capacity=1)
        pk = self.book(service="dog-playday", hour=8).data["id"]
        waiting = self.other_dog(1)
        r = self.api.post(
            "/api/waitlist", {"pet": waiting.pk, "service": "dog-playday", "date": "2027-03-08"}, format="json"
        )
        self.assertEqual(r.status_code, 204)
        self.api.post(f"/api/bookings/{pk}/cancel")
        self.assertTrue(self.owner.notifications.filter(title="A place just opened up").exists())

    def test_sixth_visit_is_rewarded_once(self):
        fluff = Service.objects.get(slug="full-fluff")
        for i in range(5):
            Booking.objects.create(pet=self.dog, service=fluff, start=self.start(-10 - i), end=self.start(-10 - i, 12),
                                   status="picked_up", price=78)
        self.assertEqual(self.book().data["price"], "62.40")
        self.assertEqual(self.book(days=8).data["price"], "78.00")

    def test_reminders_send_once(self):
        self.book()
        self.go_to(MONDAY + timedelta(days=5), 7)
        for _ in range(2):
            call_command("send_reminders", stdout=open("/dev/null", "w"))
        self.go_to(MONDAY + timedelta(days=6), 12)
        for _ in range(2):
            call_command("send_reminders", stdout=open("/dev/null", "w"))
        titles = list(self.owner.notifications.values_list("title", flat=True))
        self.assertEqual(sum("few days" in t for t in titles), 1)
        self.assertEqual(sum("right up" in t for t in titles), 1)

    def test_rebook_nudge(self):
        fluff = Service.objects.get(slug="full-fluff")
        Booking.objects.create(pet=self.dog, service=fluff, start=self.start(-60), end=self.start(-60, 12),
                               status="picked_up", price=78)
        call_command("send_reminders", stdout=open("/dev/null", "w"))
        self.assertTrue(self.owner.notifications.filter(title="Milo is due a visit").exists())

    def test_staff_and_customers_sign_in_separately(self):
        for email, door, code in [("a@example.com", "login", 200), ("a@example.com", "staff-login", 400),
                                  ("s@example.com", "login", 400), ("s@example.com", "staff-login", 200)]:
            body = {"email": email, "password": "pw-long-enough"}
            self.assertEqual(APIClient().post(f"/api/auth/{door}", body, format="json").status_code, code, (email, door))

    def test_the_sites_starter_menu_matches(self):
        """The site is built from this copy when the API isn't running. To refresh it, save the output of /api/services."""
        menu = json.loads((settings.BASE_DIR.parent / "frontend/src/lib/menu.json").read_text())
        self.assertEqual(json.loads(json.dumps(APIClient().get("/api/services").json())), menu)

    def test_sample_data(self):
        with patch.dict("os.environ", {"DEMO_PASSWORD": "a-test-password"}), override_settings(DEBUG=True):
            call_command("seed_demo", verbosity=0)
            call_command("seed_demo", verbosity=0)
        body = {"email": "sam@example.com", "password": "a-test-password"}
        self.assertEqual(APIClient().post("/api/auth/login", body, format="json").status_code, 200)

    def test_register_login_and_password_reset(self):
        c = APIClient(enforce_csrf_checks=False)
        body = {"first_name": "Jo", "email": "Jo@Example.com", "password": "123"}
        self.assertIn("password", c.post("/api/auth/register", body, format="json").data)
        body["password"] = "garden-otter-91"
        self.assertEqual(c.post("/api/auth/register", body, format="json").status_code, 201)
        self.assertEqual(c.get("/api/me").data["email"], "jo@example.com")
        c = APIClient()
        self.assertEqual(c.post("/api/auth/forgot", {"email": "jo@example.com"}, format="json").status_code, 204)
        link = mail.outbox[-1].body.split("?")[1].strip()
        parts = dict(p.split("=", 1) for p in link.split("&"))
        new = {**parts, "password": "meadow-heron-42"}
        self.assertEqual(c.post("/api/auth/reset", new, format="json").data, {"sign_in": "/login"})
        self.assertEqual(c.post("/api/auth/reset", new, format="json").status_code, 400)
        r = c.post("/api/auth/login", {"email": "JO@example.com", "password": "meadow-heron-42"}, format="json")
        self.assertEqual(r.status_code, 200)

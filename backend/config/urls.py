from django.contrib import admin
from django.urls import path, re_path

from care import views as v

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/me", v.me),
    path("api/auth/register", v.register),
    path("api/auth/login", v.sign_in),
    path("api/auth/staff-login", v.staff_sign_in),
    path("api/auth/logout", v.sign_out),
    path("api/auth/forgot", v.forgot_password),
    path("api/auth/reset", v.reset_password),
    path("api/services", v.Services.as_view()),
    path("api/reviews", v.Reviews.as_view()),
    path("api/availability", v.availability),
    path("api/contact", v.Contact.as_view()),
    path("api/pets", v.Pets.as_view()),
    path("api/pets/<int:pk>", v.PetDetail.as_view()),
    path("api/bookings", v.Bookings.as_view()),
    path("api/bookings/<int:pk>", v.BookingDetail.as_view()),
    re_path(r"^api/bookings/(?P<pk>\d+)/(?P<action>cancel|reschedule|confirm)$", v.booking_action),
    path("api/bookings/<int:pk>/review", v.review_visit),
    path("api/waitlist", v.join_waitlist),
    path("api/notifications", v.notifications),
    path("api/staff/bookings", v.staff_day),
    path("api/staff/bookings/<int:pk>/status", v.staff_status),
    path("api/staff/waiting", v.staff_waiting),
    path("api/staff/pets", v.StaffPets.as_view()),
    path("api/staff/reviews", v.StaffReviews.as_view()),
    path("api/staff/reviews/<int:pk>", v.StaffReview.as_view()),
    path("api/staff/messages", v.StaffMessages.as_view()),
    path("api/staff/messages/<int:pk>", v.StaffMessage.as_view()),
    path("api/staff/services", v.StaffServices.as_view()),
    path("api/staff/services/<int:pk>", v.StaffService.as_view()),
]

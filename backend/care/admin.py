from django.contrib import admin

from .models import Booking, ContactMessage, Pet, Review, Service, User, WaitlistEntry


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ["email", "first_name", "phone", "is_staff"]
    search_fields = ["email", "first_name"]
    exclude = ["password"]


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ["name", "kind", "price", "duration_min", "active"]


@admin.register(Pet)
class PetAdmin(admin.ModelAdmin):
    list_display = ["name", "species", "breed", "owner", "vaccines_expire_on"]
    list_filter = ["species"]
    search_fields = ["name", "owner__email"]


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ["booking", "rating", "text", "approved"]
    list_editable = ["approved"]
    list_filter = ["approved"]


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ["pet", "service", "start", "status", "attendance_confirmed_at"]
    list_filter = ["status", "service"]
    date_hierarchy = "start"
    # Stages change on the staff board, which notifies the owner.
    readonly_fields = ["status"]


admin.site.register([WaitlistEntry, ContactMessage])

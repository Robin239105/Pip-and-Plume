import os

from django.core.management import call_command
from django.core.management.base import BaseCommand

from care.models import User


class Command(BaseCommand):
    help = "Set up a fresh temporary database when a showcase server starts."

    def handle(self, **options):
        call_command("migrate", verbosity=0, interactive=False)
        # Without DEMO_PASSWORD there are no sample accounts, rather than ones anybody could guess.
        if os.environ.get("DEMO_PASSWORD") and not User.objects.exists():
            call_command("seed_demo", verbosity=0)

from django.db import migrations

MENU = [
    dict(slug="full-fluff", name="The Full Fluff", kind="groom", species=["dog"], price=78, duration_min=120, rebook_weeks=6,
         tagline="Bath, haircut and a proper pamper from nose to tail.",
         description="Our complete dog groom. We start with a chat about the look you love, then take it slowly: warm bath, gentle dry, brush-out, haircut and tidy paws. Breaks happen whenever your dog asks for one.",
         includes=["Warm bath and conditioner", "Low-noise blow dry", "Full haircut or breed trim", "Nails, ears and paw pads"]),
    dict(slug="splash-and-brush", name="Splash & Brush", kind="groom", species=["dog"], price=48, duration_min=75, rebook_weeks=4,
         tagline="A warm bath and a good brush, minus the haircut.",
         description="The in-between freshen-up. It keeps coats soft and tangles away, so the next full groom is easier on everyone.",
         includes=["Warm bath and conditioner", "Low-noise blow dry", "Full brush-out", "Nail trim"]),
    dict(slug="cat-calm-groom", name="Calm Cat Groom", kind="groom", species=["cat"], price=88, duration_min=90, rebook_weeks=8,
         tagline="Quiet room, slow hands, zero barking.",
         description="One cat, one groomer, one closed door. We brush out loose fur and small tangles at your cat's pace, and stop if they've had enough. Severe matting may need a vet, and we'll always tell you first.",
         includes=["Private cat-only room", "De-shed and brush-out", "Sanitary tidy", "Nail trim"]),
    dict(slug="bunny-and-buddies", name="Bunny & Buddies Brush", kind="groom", species=["rabbit", "small"], price=28, duration_min=30, rebook_weeks=6,
         tagline="A dry, gentle groom for the little ones.",
         description="Soft brushing and tiny nail trims for rabbits, guinea pigs and other small pets. We never bathe rabbits, because it's stressful and can chill them. Spot cleaning does the job.",
         includes=["Soft-brush groom", "Nail trim", "Spot clean, never a bath", "Quick coat and paw check"]),
    dict(slug="feather-care", name="Feather Care", kind="groom", species=["bird"], price=26, duration_min=30, rebook_weeks=10,
         tagline="Nail trims and a misting for birds of all sizes.",
         description="A calm, draft-free room and a groomer who is comfortable with beaks. We trim nails and offer a light misting. Anything to do with beaks or health goes to an avian vet.",
         includes=["Private, draft-free room", "Nail trim", "Optional light misting", "Fresh perch liner"]),
    dict(slug="tiny-toes", name="Tiny Toes Nail Trim", kind="groom", species=["dog", "cat"], price=18, duration_min=15, rebook_weeks=5,
         tagline="In, trimmed, treat, out.",
         description="Just the nails. Quick, careful and followed by a treat, if you say treats are okay.",
         includes=["Nail trim", "Edges smoothed", "Paw check"]),
    dict(slug="dog-playday", name="Dog Playday", kind="daycare", species=["dog"], price=38, duration_min=600, daily_capacity=20, rebook_weeks=1,
         tagline="Friends, fresh air and a very good nap.",
         description="A full day of small-group play with dogs of a similar size and energy. New dogs get a slow introduction first, and everyone gets proper rest time.",
         includes=["Small matched playgroups", "Outdoor garden time", "Midday nap in a quiet den", "Updates while you're away"]),
    dict(slug="quiet-nook", name="Quiet Nook Day Stay", kind="daycare", species=["cat", "rabbit", "bird", "small"], price=32, duration_min=600, daily_capacity=8, rebook_weeks=4,
         tagline="A peaceful day for pets who'd rather skip the party.",
         description="A private space in a room for your pet's own species, well away from the dogs. Bring their usual food and a blanket that smells like home.",
         includes=["Private space, never shared", "Separate room for each species", "Your own food and routine", "Updates while you're away"]),
]


def add(apps, _):
    Service = apps.get_model("care", "Service")
    for i, row in enumerate(MENU):
        Service.objects.get_or_create(slug=row["slug"], defaults={**row, "position": i})


class Migration(migrations.Migration):
    dependencies = [("care", "0001_initial")]
    operations = [migrations.RunPython(add, migrations.RunPython.noop)]

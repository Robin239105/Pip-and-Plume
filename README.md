# Pip & Plume

Grooming and daycare for every kind of pet. Owners create a pet profile, book a service, follow the visit
and hear when their pet is ready for pickup. Staff run the day from a front desk board.

![Homepage](screenshots/homepage.webp)

| Customer page | Front desk |
| --- | --- |
| ![Customer page](screenshots/customer-page.webp) | ![Front desk](screenshots/admin-today.webp) |

- `frontend/`: Next.js, React, Tailwind CSS, three.js (React Three Fiber)
- `backend/`: Django, Django REST Framework, SQLite

## Deploy to Vercel

`vercel.json` runs the site and the API together in one project, with no database to set up.

1. Import this repository in Vercel. Leave the root directory as it is, so `vercel.json` is picked up.
2. Add two environment variables:
   - `DJANGO_SECRET_KEY`: a long random text. `python3 -c "import secrets; print(secrets.token_urlsafe(50))"` makes one.
   - `DEMO_PASSWORD`: the password for the sample accounts, `sam@example.com` (customer) and `staff@example.com` (team).
     Leave it out and there are no sample accounts.
3. Deploy.

**This is a showcase, not a shop that can take real bookings.** Vercel has no permanent disk, so the API keeps its data in a
temporary database filled with sample visits. New sign-ups, bookings and changes disappear when Vercel restarts the
server, and emails only go to the log. To take real bookings, run Django on a host with a disk, or connect a hosted database.

## Run it on your computer

You need Node 24 and [uv](https://docs.astral.sh/uv/). In one terminal:

```bash
cd backend && uv run python manage.py migrate && uv run python manage.py seed_demo && uv run python manage.py runserver
```

In another:

```bash
cd frontend && npm install && npm run dev
```

Open http://localhost:3000. Emails print in the Django terminal.

`seed_demo` prints the sample logins and a new password (set `DEMO_PASSWORD` to choose it). The team signs in at
`/staff/login`, which nothing on the public site links to; customers get a "not found" page there. `/staff` has today's
board, pets and owners, reviews, messages and prices. Django's own admin, for adding services and staff accounts, is at http://localhost:8000/admin/.

## Reminders

Run this every hour with cron or your host's scheduler. It sends the 3-day and 1-day reminders and the
"time to rebook" nudges, and never sends the same one twice.

```bash
cd backend && uv run python manage.py send_reminders
```

## Tests

```bash
cd backend && uv run python manage.py test --parallel
```

```bash
cd frontend && npm run lint && npx tsc --noEmit && npm run build
```

`npm run build` reads the service menu from Django, or from `frontend/src/lib/menu.json` when the API is not running.

## Where the rules live

Opening hours, capacity, cancellation window, vaccination checks, rewards and visit stages are all in
`backend/care/booking.py`. Shop name, address and phone are in `frontend/src/lib/site.ts`.

## Photos and reviews

All photos are listed in `frontend/src/lib/photos.ts`. They are stock photos, free under the Unsplash License and
kept in `frontend/photos/`, with credits at `/credits`. They don't show your shop, team or customers, so replace them with
your own as you take them, then run `npm run photos` in `frontend/` to make the sizes the site uses. The hero pets also need an outline in `frontend/public/cutouts/`: an SVG shape with the same
proportions as the photo, which hides everything around the animal.

Owners can review a visit once their pet is home. Press "Show on the site" at `/staff/reviews` to put one on the
home page. The section stays hidden until the first one is approved.

## Before taking real bookings

- Replace the placeholder address and phone in `frontend/src/lib/site.ts`, and check prices at `/staff/prices`.
- Do a professional trademark check on the name, and ask a local vet to review the health rules.
- Set these for Django: `DJANGO_DEBUG=0`, `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `SITE_URL`,
  `SHOP_TIME_ZONE` (such as `America/New_York`), `EMAIL_HOST`, `EMAIL_USER`, `EMAIL_PASSWORD`, `DEFAULT_FROM_EMAIL`.
- Set these for Next.js: `API_URL` (Django's private address), `NEXT_PUBLIC_SITE_URL`.
- Serve Django with a production WSGI server and its static files, back up the database, and schedule `send_reminders`.
- Sign-in attempt limits are kept per process. Use a shared Django cache if you run more than one.

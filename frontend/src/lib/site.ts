// Shop details shown across the site. The address and phone are placeholders: replace before launch.
export const site = {
  name: "Pip & Plume",
  tagline: "Happy pets, from paws to plumes.",
  description:
    "Gentle grooming and daycare for dogs, cats, birds, rabbits and small pets. Book online and get an update the moment they're ready for pickup.",
  url: process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  address: "12 Meadow Lane, Your Town",
  phone: "(555) 555-0123",
  hours: "Monday to Saturday, 8am to 6pm",
};

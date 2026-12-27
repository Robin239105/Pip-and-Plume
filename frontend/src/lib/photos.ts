import type { Species } from "./pets";

export type PhotoInfo = { alt: string; by: string; page: string; focus?: string };

/**
 * Every photograph on the site. All are free to use under the Unsplash License.
 * The originals are in photos/, named after their key here; `npm run photos` makes the sizes the site uses. They are stock photos: swap in your own pets, team and rooms as you take them.
 */
export const photos = {
  corgi: { alt: "Corgi puppy with huge ears sitting against an orange wall", by: "Alvan Nee", page: "eoqnr8ikwFE", focus: "50% 60%" },
  gingerCat: { alt: "Ginger and white cat sitting against a yellow wall", by: "Kabo", page: "ng9yenZfeuI", focus: "14% 50%" },
  bengalCat: { alt: "Bengal cat with green eyes against an amber wall", by: "Ivan Yerokhin", page: "rE3Zk4pWY20", focus: "50% 40%" },
  budgies: { alt: "A blue budgie and a green budgie sitting side by side", by: "Tawhid Khan", page: "5f8uEucFP6w", focus: "36% 40%" },
  greenBudgie: { alt: "Green and yellow budgie on a branch", by: "David Clode", page: "uutHQEjfx3g", focus: "50% 22%" },
  macaw: { alt: "Scarlet macaw in profile", by: "David Clode", page: "cf2tYcXkmlI", focus: "62% 40%" },
  goldRabbit: { alt: "Golden rabbit with tall ears", by: "Nikolett Emmert", page: "gwhh2nqWdag", focus: "42% 40%" },
  lopRabbit: { alt: "Lop-eared rabbit resting on a fluffy white blanket", by: "Erik-Jan Leusink", page: "--SDX4KWIbA", focus: "50% 60%" },
  grassRabbit: { alt: "Fawn lop-eared rabbit facing the camera on grass", by: "Waranya Mooldee", page: "Efj0HGPdPKs", focus: "38% 40%" },
  guineaPigs: { alt: "Three guinea pigs in a row on a pink blanket", by: "Jaroslaw Slodkiewicz", page: "SDIIfq6nhFU" },
  singingGuineaPig: { alt: "Ginger and white guinea pig looking up from the grass", by: "Jack Catalano", page: "6aY_0S-epZQ" },
  terrier: { alt: "Black, tan and white terrier with folded ears against a pink wall", by: "Victor G", page: "N04FIfHhv_k" },
  toller: { alt: "Red-brown retriever grinning on an autumn path", by: "Jamie Street", page: "UtrE5DcgEyg", focus: "68% 45%" },
  pinkWallCat: { alt: "Black and white cat with a beauty spot against a pink wall", by: "AcidFern", page: "mrmoM9BUebw", focus: "37% 75%" },
  cockatiel: { alt: "Pale yellow cockatiel among purple flowers", by: "Atilson Souza", page: "p7WjYnGio8s", focus: "48% 40%" },
  greyLop: { alt: "White and gray lop-eared rabbit on a lawn", by: "Sandy Millar", page: "qRB6rdYQ_8Q", focus: "42% 60%" },
  hamster: { alt: "Golden hamster standing up with both paws together", by: "Ricky Kharawala", page: "adK3Vu70DEQ", focus: "49% 38%" },
  yawningCat: { alt: "Black and white cat in the middle of an enormous yawn", by: "Steffi Pereira", page: "HlI03bNHhBI", focus: "50% 45%" },

  scissors: { alt: "Groomer trimming a small white dog's face with scissors", by: "Buddy AN", page: "LpK2xddrElI", focus: "45% 50%" },
  brushOut: { alt: "Pomeranian wrapped in a pink towel being brushed", by: "Hayffield L", page: "ZVdZw2p08y4", focus: "45% 50%" },
  blowDry: { alt: "Cocker spaniel being brushed and dried on someone's lap", by: "Neakasa", page: "ndyLOhEEFuQ", focus: "50% 30%" },
  groomer: { alt: "Man brushing a fluffy white dog on a table", by: "Александр Гросс", page: "dHIRbh9En6I", focus: "58% 50%" },
  bath: { alt: "Bulldog enjoying a bath with their eyes closed", by: "Anthony Duran", page: "xypTOFe_hqc", focus: "50% 60%" },
  towelHat: { alt: "Small white dog in a bath towel and shower cap", by: "Sandy Andrade", page: "SpAdugxTZVQ", focus: "50% 40%" },
  towelDry: { alt: "Wet brown dog being dried with a blue towel", by: "Jamie Street", page: "ikv10lHZUas", focus: "50% 35%" },
  catChinRub: { alt: "Bengal cat leaning into a chin rub", by: "Paul Hanaoka", page: "C0zDWAPFT9A", focus: "70% 50%" },
  greyCat: { alt: "Fluffy gray cat relaxing while someone strokes them", by: "Maryam Tello", page: "h3zs_-eqOEQ", focus: "70% 50%" },

  playing: { alt: "Two dogs wrestling happily on a lawn", by: "Anastassia Anufrieva", page: "POHUVDUyVbc" },
  puppies: { alt: "Labrador puppies crowded into the door of a playhouse", by: "Steve Sewell", page: "tV7JNH73cJg", focus: "55% 50%" },
  friends: { alt: "Two brown and white dogs side by side under a blue sky", by: "Camilo Fierro", page: "z7rcwqCi77s" },
  running: { alt: "Two dogs running towards the camera", by: "Alvan Nee", page: "T-0EW-SEbsE" },
  reunion: { alt: "Woman smiling at her dog in the park", by: "Manuel Meza", page: "KvKop_a_EXw" },
} satisfies Record<string, PhotoInfo>;

export type PhotoName = keyof typeof photos;

export const speciesPhoto: Record<Species, PhotoName> = {
  dog: "corgi", cat: "gingerCat", bird: "budgies", rabbit: "lopRabbit", small: "guineaPigs",
};

/** Main photo for each service, by slug. New services fall back to their pet's portrait. */
const servicePhotos: Record<string, PhotoName> = {
  "full-fluff": "scissors", "splash-and-brush": "bath", "cat-calm-groom": "catChinRub", "bunny-and-buddies": "grassRabbit",
  "feather-care": "greenBudgie", "tiny-toes": "terrier", "dog-playday": "playing", "quiet-nook": "greyCat",
};
export const servicePhoto = (s: { slug: string; species: Species[] }) => servicePhotos[s.slug] ?? speciesPhoto[s.species[0]];

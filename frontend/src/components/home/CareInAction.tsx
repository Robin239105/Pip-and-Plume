import type { PhotoName } from "@/lib/photos";
import type { Doodle } from "../Doodles";
import { PhotoCard } from "../PhotoCard";

const tiles: { title: string; text: string; photo: PhotoName; href: string; className: string; color: string; doodle: Doodle }[] = [
  { title: "Haircuts and trims", text: "Slow, steady hands and as many breaks as they need.", photo: "scissors", href: "/services/full-fluff", color: "var(--color-pink)", doodle: "heart", className: "min-h-96 lg:col-span-2 lg:row-span-2" },
  { title: "Warm baths", text: "Soft water, soft towels.", photo: "bath", href: "/services/splash-and-brush", color: "var(--color-sky)", doodle: "star", className: "min-h-96 lg:row-span-2" },
  { title: "Calm cat care", text: "Behind a closed door.", photo: "catChinRub", href: "/services/cat-calm-groom", color: "var(--color-butter)", doodle: "fish", className: "min-h-80" },
  { title: "Daycare", text: "Friends, fresh air, naps.", photo: "puppies", href: "/services/dog-playday", color: "var(--color-mint)", doodle: "bone", className: "min-h-80" },
];

/** What we do, shown rather than listed. */
export function CareInAction() {
  return (
    <ul className="grid gap-x-4 gap-y-8 px-4 sm:grid-cols-2 lg:h-[58rem] lg:gap-y-7 lg:grid-cols-4 lg:grid-rows-2">
      {tiles.map((t) => (
        <li key={t.title} className={`rise grid ${t.className}`}>
          <PhotoCard href={t.href} title={t.title} photo={t.photo} color={t.color} doodle={t.doodle} sizes="(max-width: 640px) 100vw, 50vw"><p className="mt-1 text-lg font-medium">{t.text}</p></PhotoCard>
        </li>
      ))}
    </ul>
  );
}

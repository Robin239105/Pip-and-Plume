import type { Metadata } from "next";
import { PhotoCard } from "@/components/PhotoCard";
import { Scene } from "@/components/Scene";
import { guides } from "@/lib/guides";
import type { Species } from "@/lib/pets";
import { worlds } from "@/lib/worlds";
import type { PhotoName } from "@/lib/photos";

export const metadata: Metadata = { title: "Care guides", description: "Short, practical care guides for dogs, cats, birds, rabbits and guinea pigs." };

const covers: Record<Species, PhotoName> = { dog: "brushOut", cat: "bengalCat", bird: "budgies", rabbit: "lopRabbit", small: "singingGuineaPig" };

export default function Guides() {
  return (
    <>
      <Scene pet="small" word="HMMM?" title="Little guides for life at home"><p>Two-minute reads for the days between visits.</p></Scene>
      <ul className="grid gap-x-4 gap-y-8 px-4 py-14 sm:grid-cols-2 lg:grid-cols-6">
        {guides.map((g, i) => (
          <li key={g.slug} className={`rise grid ${i < 2 ? "lg:col-span-3" : "lg:col-span-2 sm:max-lg:last:col-span-2"}`}>
            <PhotoCard level="h2" href={`/guides/${g.slug}`} title={g.title} photo={covers[g.species]} color={worlds[g.species].color} sizes="(max-width: 640px) 100vw, 50vw" className="min-h-[28rem] lg:min-h-[34rem]">
              <p className="mt-2 max-w-xl text-lg font-medium">{g.intro}</p>
            </PhotoCard>
          </li>
        ))}
      </ul>
    </>
  );
}

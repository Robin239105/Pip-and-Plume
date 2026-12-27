import type { Service } from "@/lib/api";
import { duration, money } from "@/lib/format";
import { speciesOf } from "@/lib/pets";
import { servicePhoto } from "@/lib/photos";
import { worlds } from "@/lib/worlds";
import { PhotoCard } from "./PhotoCard";

export function ServiceCard({ service: s }: { service: Service }) {
  return (
    <PhotoCard href={`/services/${s.slug}`} title={s.name} photo={servicePhoto(s)} color={worlds[s.species[0]].color} doodle={s.kind === "daycare" ? "bone" : "heart"} sizes="(max-width: 640px) 100vw, 50vw" className="rise min-h-[30rem] lg:min-h-[36rem]">
      <p className="mt-2 text-lg font-medium">{s.tagline}</p>
      <p className="mt-4 flex items-end justify-between gap-3 border-t-2 border-ink/15 pt-4">
        <strong className="font-display text-5xl leading-none">{money(s.price)}</strong>
        <span className="text-right font-semibold">{s.species.map((x) => speciesOf(x).plural).join(", ")}<br />{s.kind === "daycare" ? "Full day" : duration(s.duration_min)}</span>
      </p>
    </PhotoCard>
  );
}

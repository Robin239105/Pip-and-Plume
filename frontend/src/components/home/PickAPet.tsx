"use client";

import Link from "next/link";
import { useState } from "react";
import type { Service } from "@/lib/api";
import { duration, money } from "@/lib/format";
import { speciesList, speciesOf, type Species } from "@/lib/pets";
import type { PhotoName } from "@/lib/photos";
import { Doodles, Fluff } from "../Doodles";
import { Photo } from "../Photo";

/** Not the hero's pets. On wide screens `wide` slides each one clear of the menu on the right. */
const guests: Record<Species, { photo: PhotoName; wide: string; flip?: boolean }> = {
  dog: { photo: "toller", wide: "lg:w-full", flip: true },
  cat: { photo: "pinkWallCat", wide: "lg:w-full" },
  bird: { photo: "cockatiel", wide: "lg:w-[122%]" },
  rabbit: { photo: "greyLop", wide: "lg:w-[122%]" },
  small: { photo: "hamster", wide: "lg:w-[142%]" },
};

/** Pick a pet and see only what's right for them, with prices. */
export function PickAPet({ services }: { services: Service[] }) {
  const [{ species, before }, setPick] = useState<{ species: Species; before?: Species }>({ species: "cat" });
  const menu = services.filter((s) => s.species.includes(species));

  return (
    <>
    <Fluff color="#eebcdc" />
    <section className="relative isolate overflow-hidden bg-[#eebcdc] lg:flex lg:min-h-[58.5rem] lg:items-start lg:justify-end lg:px-[max(2.5rem,3vw)] lg:pt-24 lg:pb-16">
      <div className="relative h-[21rem] overflow-hidden sm:h-[30rem] lg:absolute lg:inset-0 lg:h-auto">
        {/* The last pet stays underneath until the next one has faded in. */}
        {[before, species].map((id) => id && (
          <div key={id} className={`absolute inset-y-0 right-0 w-full ${guests[id].wide} ${guests[id].flip ? "-scale-x-100" : ""} ${id === species && before ? "fade-in" : ""}`}>
            <Photo name={guests[id].photo} alt={id === species ? undefined : ""} sizes="(max-width: 640px) 135vw, 125vw" />
          </div>
        ))}
        <Doodles key={`d-${species}`} pet={species} className="fade-in text-milk/85" />
      </div>

      <div className="relative -mt-8 rounded-t-[2.5rem] bg-milk px-5 pt-8 pb-10 sm:px-9 lg:mt-0 lg:w-[min(46%,42rem)] lg:rounded-[2.5rem] lg:pt-10 lg:pb-9">
        <h2 className="text-[clamp(2.5rem,4vw,3.75rem)] leading-[0.95]">What would yours like?</h2>
        <div role="radiogroup" aria-label="Kind of pet" className="mt-6 grid grid-cols-5 gap-3">
          {speciesList.map((s) => (
            <label key={s.id} className="group flex flex-col items-center gap-2 rounded-2xl text-center text-sm leading-tight font-bold has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-teal sm:text-base">
              <input type="radio" name="home-species" className="sr-only" checked={species === s.id} onChange={() => setPick({ species: s.id, before: species })} />
              <span className="relative aspect-square w-full max-w-20 overflow-hidden rounded-full ring-ink ring-offset-2 ring-offset-milk sm:ring-offset-3 transition-transform duration-300 ease-[cubic-bezier(0.3,1.8,0.5,1)] group-hover:scale-106 group-has-checked:ring-3 sm:group-has-checked:ring-4">
                <Photo name={guests[s.id].photo} alt="" sizes="160px" />
              </span>
              <span className="decoration-3 underline-offset-4 group-has-checked:underline">{s.plural}</span>
            </label>
          ))}
        </div>
        <ul key={species} className="pop-in mt-4 divide-y-2 divide-ink/12">
          {menu.map((s) => (
            <li key={s.slug} className="group relative flex items-center gap-4 py-4">
              <div className="flex-1">
                <h3 className="text-2xl">
                  <Link href={`/services/${s.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-3 group-hover:underline-offset-4">{s.name}</Link>
                </h3>
                <p className="mt-1">{s.tagline}</p>
              </div>
              <p className="text-right">
                <strong className="block font-display text-3xl">{money(s.price)}</strong>
                <span className="font-medium whitespace-nowrap">{s.kind === "daycare" ? "Full day" : duration(s.duration_min)}</span>
              </p>
            </li>
          ))}
        </ul>
        <Link href={`/book?species=${species}`} className="btn-main mt-3 w-full text-lg">Book for my {speciesOf(species).label.toLowerCase()}</Link>
      </div>
    </section>
    </>
  );
}

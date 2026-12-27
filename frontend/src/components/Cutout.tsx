"use client";

import { useState } from "react";
import type { Species } from "@/lib/pets";
import { photos, type PhotoName } from "@/lib/photos";
import { worlds } from "@/lib/worlds";
import { Pettable } from "./Pettable";
import { Photo } from "./Photo";

type PhotoProps = Omit<React.ComponentProps<typeof Photo>, "name" | "style">;

/** Outlines live in public/cutouts, traced from photos 800 units wide and this tall. */
const stickers = {
  dog: [worlds.dog.photo, 1180], cat: [worlds.cat.photo, 800], bird: [worlds.bird.photo, 533], rabbit: [worlds.rabbit.photo, 533], small: [worlds.small.photo, 533],
  puss: ["pinkWallCat", 533], terrier: ["terrier", 533],
} satisfies Record<string, [PhotoName, number]>;
type Sticker = keyof typeof stickers;

/** A real pet as a sticker: background snipped away, white edge all round. Fills its parent. */
export function Cutout({ who, ...rest }: { who: Sticker } & PhotoProps) {
  const [photo, tall] = stickers[who];
  // Without its photo the edge is a blank white pet, so it waits.
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {/* The white edge reaches 20 units past the photo on every side. */}
      <span aria-hidden="true" className={`sticker-edge absolute transition-opacity duration-300 ${loaded ? "" : "opacity-0"}`} style={{ inset: `${-2000 / tall}% -2.5%`, backgroundImage: `url(/cutouts/${who}-edge.svg)` }} />
      <Photo name={photo} alt={photos[photo].alt} onLoad={() => setLoaded(true)} {...rest} style={{ maskImage: `url(/cutouts/${who}.svg)`, maskSize: "100% 100%" }} />
    </>
  );
}

/** A pet standing on a stage, doing what their kind does. Pet them! The stage needs `container-type: size`. */
export function Standing({ species, snug, quiet, className = "", ...rest }: { species: Species; snug?: boolean; quiet?: boolean } & PhotoProps) {
  const w = worlds[species];
  return (
    <div className={`absolute ${snug ? w.snug : w.wide} ${className}`} style={{ aspectRatio: w.ratio }}>
      <Pettable species={species} quiet={quiet}>
        <div className={`relative size-full ${w.flip ? "-scale-x-100" : ""}`}><Cutout who={species} {...rest} /></div>
      </Pettable>
    </div>
  );
}

/** Someone nosy popping up from behind the edge below. Sits at the bottom of a positioned parent. */
export function Peek({ who, className }: { who: "puss" | "terrier"; className: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute bottom-0 aspect-[800/533] overflow-clip ${className}`}>
      <div className="peek size-full"><div className="idle-cat relative size-full"><Cutout who={who} alt="" sizes="30rem" /></div></div>
    </div>
  );
}

/** Heads only, all five in a row. Units are a share of the crowd's width. */
const places: [Species, string, number][] = [
  ["rabbit", "left-0 w-[35cqw] -bottom-[3cqw]", 35],
  ["bird", "right-0 w-[48cqw] -bottom-[7cqw]", 48],
  ["cat", "left-[20cqw] w-[44cqw] -bottom-[24cqw]", 44],
  ["dog", "left-[46cqw] w-[33cqw] -bottom-[21cqw]", 33],
  ["small", "left-[36cqw] w-[23cqw] -bottom-[2.6cqw]", 23],
];

/** Everyone peeking over an edge. Fills the width of its parent; clip whatever hangs below. */
export function Crowd({ climb }: { climb?: boolean }) {
  return places.map(([id, place, width]) => (
    <div key={id} className={`absolute ${climb ? "climb" : ""} ${place}`} style={{ aspectRatio: worlds[id].ratio }}>
      <div className={`relative size-full idle-${id}`}>
        <div className="relative size-full transition-transform duration-500 ease-[cubic-bezier(0.3,1.8,0.5,1)] hover:-translate-y-[5%]">
          <Cutout who={id} alt="" sizes={`max(${width}vw,${width * 7.2}px)`} />
        </div>
      </div>
    </div>
  ));
}

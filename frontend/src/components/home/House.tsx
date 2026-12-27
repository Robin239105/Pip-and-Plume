"use client";

import { useState } from "react";
import type { PhotoName } from "@/lib/photos";
import { Photo } from "../Photo";

const rooms: { id: string; name: string; photo: PhotoName; note: string; span?: string }[] = [
  { id: "loft", name: "Birds", photo: "budgies", span: "col-span-2",
    note: "Up top, warm and draft-free. Birds from different homes never share a cage, or a room with anything that has claws." },
  { id: "cat", name: "Cats", photo: "greyCat",
    note: "High shelves, soft light and a door that closes. One cat at a time for grooming, and no barking next door." },
  { id: "burrow", name: "Little ones", photo: "lopRabbit",
    note: "Hay, hideaways and gentle brushes. Rabbits and guinea pigs each get their own space, because they aren't good roommates." },
  { id: "wash", name: "Bath time", photo: "towelHat",
    note: "Warm water, non-slip mats and low-noise dryers. If a dog needs a breather, everything stops." },
  { id: "garden", name: "Playtime", photo: "playing",
    note: "Small playgroups matched by size and energy, with proper nap time in between." },
];

/** A house with a window for each kind of care. Tap one to read how it works. */
export function House() {
  const [open, setOpen] = useState("loft");
  const room = rooms.find((r) => r.id === open)!;
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
      <div>
        <svg viewBox="0 0 600 130" className="block w-full" aria-hidden="true">
          <path d="M430 20h52v80h-52z" fill="#F7B9C8" />
          <path d="M422 12h68v18h-68z" fill="#EF6F95" />
          <path d="M288 8 14 112c-14 6-10 18 4 18h564c14 0 18-12 4-18L312 8c-8-3-16-3-24 0Z" fill="#F98943" />
          <circle cx="300" cy="78" r="26" fill="#CFEAF2" stroke="#FBFDFB" strokeWidth="6" />
          <path d="M300 52v52M274 78h52" stroke="#FBFDFB" strokeWidth="5" />
        </svg>
        <div className="mx-[4%] grid grid-cols-2 gap-3 rounded-b-[2.25rem] bg-apricot-soft p-3">
          {rooms.map((r) => (
            <button key={r.id} type="button" aria-pressed={open === r.id} onClick={() => setOpen(r.id)}
              className={`group relative h-36 overflow-hidden rounded-[1.6rem] border-4 border-milk transition-transform duration-300 ease-[cubic-bezier(0.3,1.8,0.5,1)] hover:-rotate-1 hover:scale-102 sm:h-48 ${r.span ?? ""}`}>
              <Photo name={r.photo} alt="" sizes="(max-width: 1024px) 90vw, 50vw" className={`transition-transform duration-700 group-hover:scale-105 ${open === r.id ? "scale-105" : ""}`} />
              <span className={`absolute bottom-2.5 left-2.5 rounded-2xl px-3 py-1.5 text-left text-sm font-bold sm:text-base ${open === r.id ? "bg-apricot" : "bg-milk"}`}>{r.name}</span>
            </button>
          ))}
        </div>
      </div>
      <div key={open} className="pop-in" aria-live="polite">
        <h3 className="text-3xl sm:text-5xl">{room.name}</h3>
        <p className="mt-4 text-xl leading-relaxed">{room.note}</p>
      </div>
    </div>
  );
}

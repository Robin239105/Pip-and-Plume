"use client";

import { useRef, useState } from "react";
import { speciesOf, type Species } from "@/lib/pets";
import { worlds } from "@/lib/worlds";
import { Doodle } from "./Doodles";

type Love = { id: number; x: number; y: number; says: string };

/** Pets wiggle, say something and give off hearts when you pet them. `quiet` keeps purely decorative ones out of the tab order. */
export function Pettable({ species, quiet, children }: { species: Species; quiet?: boolean; children: React.ReactNode }) {
  const [love, setLove] = useState<Love[]>([]);
  const count = useRef(0);
  const { says } = worlds[species];

  const pet = (e: React.MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    // The keyboard has no pointer position, so aim for the middle.
    const x = e.detail ? ((e.clientX - box.x) / box.width) * 100 : 50;
    const y = e.detail ? ((e.clientY - box.y) / box.height) * 100 : 35;
    const id = count.current++;
    setLove((l) => [...l.slice(-3), { id, x, y, says: says[id % says.length] }]);
    // A timer, not animationend: with reduced motion there is no animation to end.
    setTimeout(() => setLove((l) => l.filter((a) => a.id !== id)), 1700);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      e.currentTarget.animate(
        [{ transform: "none" }, { transform: "scale(1.05,0.92)" }, { transform: "scale(0.97,1.05) rotate(-3deg)" }, { transform: "scale(1.02,0.99) rotate(2deg)" }, { transform: "none" }],
        { duration: 620, easing: "ease-out" },
      );
    }
  };

  return (
    <>
      <button type="button" onClick={pet} tabIndex={quiet ? -1 : undefined} aria-label={`Pet the ${speciesOf(species).label.toLowerCase()}`} className="pet-me block size-full origin-bottom">
        <span className={`block size-full idle-${species}`}>{children}</span>
      </button>
      {love.map((l) => (
        <span key={l.id} className="pointer-events-none absolute z-20" style={{ left: `${l.x}%`, top: `${l.y}%` }}>
          <span className="says" role={quiet ? undefined : "status"}>{l.says}</span>
          {Array.from({ length: 7 }, (_, i) => (
            <Doodle key={i} shape="heart" className="love" style={{ "--dx": `${(i - 3) * 2.1}rem`, "--dy": `${-6 - ((i * 5) % 7)}rem`, "--turn": `${(i - 3) * 14}deg`, width: `${1.2 + ((i * 3) % 4) * 0.4}rem`, animationDelay: `${i * 0.04}s` } as React.CSSProperties} />
          ))}
        </span>
      ))}
    </>
  );
}

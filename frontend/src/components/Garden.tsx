"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useState, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { speciesList, type Species } from "@/lib/pets";
import { PetFace } from "./PetFace";

const Meadow = dynamic(() => import("./meadow/Meadow"), { ssr: false });

const motionQuery = "(prefers-reduced-motion: reduce)";
const watchMotion = (cb: () => void) => {
  const q = window.matchMedia(motionQuery);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};

/** Shown if this device can't draw 3D. */
const FlatPets = () => (
  <div className="absolute inset-x-0 bottom-[14%] flex items-end justify-center gap-2 sm:gap-6">
    {speciesList.map((s) => <PetFace key={s.id} species={s.id} className="w-[17vw] max-w-40" />)}
  </div>
);

class Safe3D extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render() {
    return this.state.failed ? <FlatPets /> : this.props.children;
  }
}

async function tellGarden(action: Species | "ball") {
  const { stage } = await import("./meadow/stage");
  if (action === "ball") stage.throwBall = true;
  else stage.hop.add(action);
}

/** The interactive 3D garden. */
export function Garden() {
  const reduced = useSyncExternalStore(watchMotion, () => window.matchMedia(motionQuery).matches, () => false);
  const [choice, setChoice] = useState<boolean>();
  const [ready, setReady] = useState(false);
  const napping = choice ?? reduced;

  return (
    <section className="relative isolate -mt-20 h-[max(46rem,100svh)] overflow-hidden bg-linear-to-b from-[#a9dcec] via-sky to-[#eaf7ee] sm:h-[max(42rem,100svh)]">
      <div className="absolute inset-x-[-20%] bottom-0 -z-20 h-[24%] rounded-[50%_50%_0_0/60%_60%_0_0] bg-leaf" />
      <div className={`absolute inset-0 -z-10 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
        <Safe3D>
          <Meadow napping={napping} onReady={() => setReady(true)} />
        </Safe3D>
      </div>

      <div className="wrap pointer-events-none flex flex-col items-center pt-28 text-center sm:pt-[max(7rem,15svh)]">
        <h1 className="max-w-4xl text-[clamp(2.6rem,7vw,5.25rem)]">Come and play</h1>
        <p className="mt-4 max-w-xl text-lg font-medium sm:text-xl">
          Say hello, throw a ball, or let everyone have a nap.
        </p>
        <div className="pointer-events-auto mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/book" className="btn-main px-8 text-lg">Book a visit</Link>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-5">
        <div className="wrap flex items-center justify-center gap-2">
          <div role="group" aria-label="Say hello to the pets" className="pointer-events-auto flex gap-1 rounded-full bg-milk p-1.5">
            {speciesList.map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={napping}
                onClick={() => tellGarden(s.id)}
                aria-label={`Say hello to the ${s.label.toLowerCase()}`}
                className="grid size-11 place-items-center rounded-full transition-colors hover:bg-pink-soft disabled:opacity-50"
              >
                <PetFace species={s.id} className="size-8" />
              </button>
            ))}
            <button
              type="button"
              disabled={napping}
              onClick={() => tellGarden("ball")}
              className="hidden min-h-11 rounded-full px-4 font-bold hover:bg-pink-soft disabled:opacity-50 sm:block"
            >
              Throw a ball
            </button>
          </div>
          <button
            type="button"
            aria-pressed={napping}
            onClick={() => setChoice(!napping)}
            className="pointer-events-auto flex min-h-14 items-center gap-2 rounded-full bg-milk px-4 font-bold hover:bg-pink-soft"
          >
            {napping ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
            <span className="max-sm:sr-only">{napping ? "Wake them up" : "Let them nap"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

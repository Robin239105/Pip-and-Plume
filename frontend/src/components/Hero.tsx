"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { speciesList } from "@/lib/pets";
import { worlds } from "@/lib/worlds";
import { Cutout } from "./Cutout";
import { Doodles, Fluff } from "./Doodles";
import { Pettable } from "./Pettable";
import { Photo } from "./Photo";
import { BigWord } from "./Scene";

const stars = speciesList.map((s) => ({ ...worlds[s.id], id: s.id, plural: s.plural }));

const Backdrop = ({ star, still }: { star: (typeof stars)[number]; still?: boolean }) => (
  <div aria-hidden="true" className={`absolute inset-0 ${still ? "" : "flood"}`} style={{ background: star.color, "--pop": star.pop } as React.CSSProperties}>
    <Doodles pet={star.id} />
    <BigWord word={star.word} still={still} top={star.wordTop} cap="100cqh - 23.5rem" className="drift [--depth:-18px]" />
  </div>
);

/** Real pets, cut out of their photos, standing in front of what they'd say. */
export function Hero() {
  const [{ now, before, at }, setScene] = useState({ now: 0, before: 0, at: ["70%", "60%"] });
  const [playing, setPlaying] = useState(true);
  const section = useRef<HTMLElement>(null);
  const star = stars[now];

  const show = (next: number, at: string[]) => setScene((s) => (s.now === next ? s : { now: next, before: s.now, at }));

  useEffect(() => {
    if (!playing || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") setScene((s) => ({ now: (s.now + 1) % stars.length, before: s.now, at: ["70%", "60%"] }));
    }, 5500);
    return () => clearInterval(timer);
  }, [playing]);

  const pick = (i: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const box = section.current!.getBoundingClientRect();
    const b = e.currentTarget.getBoundingClientRect();
    setPlaying(false);
    show(i, [`${b.x + b.width / 2 - box.x}px`, `${b.y + b.height / 2 - box.y}px`]);
  };

  const lean = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const s = e.currentTarget.style;
    s.setProperty("--mx", String((e.clientX / innerWidth) * 2 - 1));
    s.setProperty("--my", String((e.clientY / innerHeight) * 2 - 1));
  };

  return (
    <section
      ref={section}
      onPointerMove={lean}
      className="relative isolate -mt-20 flex h-svh min-h-[43rem] flex-col overflow-hidden lg:max-h-[75rem]"
      style={{ "--x": at[0], "--y": at[1], background: star.color } as React.CSSProperties}
    >
      <div className="relative mt-20 flex-1 [container-type:size] max-lg:[clip-path:inset(-6rem_0_0)] lg:absolute lg:inset-0 lg:mt-0">
        <div className="absolute inset-x-0 -top-20 bottom-0 lg:top-0">
          <Backdrop key={`was-${before}`} star={stars[before]} still />
          <Backdrop key={now} star={star} />
        </div>
        {stars.map((s, i) => {
          return (
            <div
              key={s.id}
              style={{ aspectRatio: s.ratio }}
              aria-hidden={i !== now}
              className={`absolute transition-[transform,visibility] ${s.wide} ${i === now ? "delay-150 duration-[950ms] ease-[cubic-bezier(0.2,1.25,0.35,1)]" : "invisible translate-y-[115%] rotate-6 duration-500 ease-in"}`}
            >
              <div className="drift size-full [--depth:26px]">
                <Pettable species={s.id}>
                  <div className={`relative size-full ${s.flip ? "-scale-x-100" : ""}`}>
                    <Cutout
                      who={s.id}
                      sizes={s.wideSizes}
                      preload={!i}
                      loading={i ? "eager" : undefined}
                      fetchPriority={i ? "low" : "high"}
                    />
                  </div>
                </Pettable>
              </div>
            </div>
          );
        })}
      </div>

      <div className={`relative transition-colors duration-700 max-lg:-mt-6 max-lg:rounded-t-[2rem] max-lg:bg-milk max-lg:px-5 max-lg:pt-6 max-lg:pb-5 lg:mt-auto lg:ml-[max(2.5rem,3vw)] lg:max-w-[35rem] lg:pb-16`}>
        <h1 className="text-[clamp(2.1rem,4.3vw,4rem)] leading-none">Happy pets, from paws to plumes</h1>
        <p className="mt-3 max-w-md font-medium sm:text-lg">Gentle grooming and daycare for dogs, cats, birds, rabbits and all the little ones.</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link href={`/book?species=${star.id}`} className="btn-main px-8 text-lg lg:bg-milk">Book a visit</Link>
          <Link href="/services" className="inline-flex min-h-12 items-center px-3 font-bold underline decoration-2 underline-offset-4 hover:decoration-4">See prices</Link>
        </div>
        <div className="mt-5 flex items-center gap-2" role="group" aria-label="Meet the pets">
          {stars.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={s.plural}
              aria-pressed={i === now}
              onClick={(e) => pick(i, e)}
              className={`relative size-12 overflow-hidden rounded-full border-3 transition-transform duration-300 hover:scale-110 sm:size-14 ${i === now ? "scale-110 border-milk outline-3 outline-ink" : "border-milk"}`}
            >
              <Photo name={s.photo} alt="" sizes="112px" />
            </button>
          ))}
          <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the pet parade" : "Play the pet parade"} className="ml-1 grid size-11 place-items-center rounded-full bg-ink text-milk hover:scale-110">
            {playing ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />}
          </button>
        </div>
      </div>
      <div className="absolute inset-x-0 -bottom-px z-10 max-lg:hidden"><Fluff color="var(--color-milk)" /></div>
    </section>
  );
}

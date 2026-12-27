import type { Species } from "@/lib/pets";
import { worlds } from "@/lib/worlds";
import { Standing } from "./Cutout";
import { Doodles, Fluff } from "./Doodles";

/** Giant letters that spring up one by one. Sized to fit the stage whatever the word. */
export function BigWord({ word, still, top, cap, className = "" }: { word: string; still?: boolean; top: string; cap: string; className?: string }) {
  const width = `${Math.min(33, 128 / word.length)}cqw`;
  return (
    <p
      aria-hidden="true"
      className={`big-word absolute inset-x-0 text-center font-display leading-[0.95] font-extrabold whitespace-nowrap text-milk ${top} ${className}`}
      style={{ "--word": width, "--cap": cap } as React.CSSProperties}
    >
      {[...word].map((c, i) => (
        <span key={i} className={`whitespace-pre ${still ? "inline-block" : "letter"}`} style={{ "--i": i } as React.CSSProperties}>{c}</span>
      ))}
    </p>
  );
}

/**
 * A pet's world: their color, a giant word, and the real animal in front of it.
 * Opens a page, or sits between sections when `inline`.
 */
export function Scene({ pet, word, title, inline, live, below = "var(--color-milk)", children }: {
  pet: Species; word?: string; title: string; inline?: boolean; live?: boolean;
  /** Color of whatever comes next, for the fluffy edge between them. */
  below?: string; children?: React.ReactNode;
}) {
  const w = worlds[pet];
  const Title = inline ? "h2" : "h1";
  return (
    <>
    {inline && <Fluff color={w.color} />}
    <section className={`relative isolate flex flex-col overflow-hidden lg:h-[clamp(39rem,82svh,54rem)] ${inline ? "" : "-mt-20"}`} style={{ background: w.color, "--pop": w.pop } as React.CSSProperties}>
      <Doodles pet={pet} />
      <div className={`relative h-[22rem] [container-type:size] sm:h-[32rem] lg:absolute lg:inset-0 lg:h-auto ${inline ? "" : "mt-20 max-lg:[clip-path:inset(-6rem_0_0)] lg:mt-0"}`}>
        <div className={`absolute inset-x-0 bottom-0 lg:top-0 ${inline ? "-top-14" : "-top-20"}`}>
          <BigWord key={word} word={word ?? w.word} top={`${w.wordTop} ${inline ? "max-lg:top-[5.25rem]!" : "max-lg:top-[6.25rem]!"}`} cap="100cqh - 23.5rem" />
        </div>
        <Standing key={pet} species={pet} alt="" sizes={w.wideSizes} preload={!inline} className="spring-up" />
      </div>
      <div className={`relative max-lg:-mt-6 max-lg:rounded-t-[2rem] max-lg:bg-milk max-lg:px-5 max-lg:pt-7 max-lg:pb-8 sm:max-lg:px-8 lg:mt-auto lg:ml-[max(2.5rem,3vw)] lg:max-w-[35rem] lg:pb-20`}>
        <Title className="text-[clamp(2.4rem,3.9vw,3.6rem)] leading-none" aria-live={live ? "polite" : undefined}>{title}</Title>
        {children && <div className="mt-4 text-lg font-medium">{children}</div>}
      </div>
    </section>
    <Fluff color={below} />
    </>
  );
}

/** Just the pet and their word, filling whatever box it is given. The box sets size, position and color. */
export function Stage({ pet, word, className }: { pet: Species; word?: string; className: string }) {
  return (
    <div className={`[container-type:size] ${className}`} style={{ "--pop": worlds[pet].pop } as React.CSSProperties}>
      <Doodles pet={pet} />
      <BigWord key={`${pet}-${word}`} word={word ?? worlds[pet].word} top="top-[8cqh]" cap="42cqh" />
      <Standing key={pet} species={pet} snug alt="" sizes="(max-width: 1024px) 100vw, 50vw" className="spring-up" />
    </div>
  );
}

/** A smaller world: words on top, the pet below. Links inside can cover the card with `after:absolute after:inset-0 after:z-10`. */
export function WorldCard({ pet, className = "", children }: { pet: Species; className?: string; children: React.ReactNode }) {
  const w = worlds[pet];
  return (
    <div className={`group relative isolate flex flex-col overflow-hidden rounded-[2.5rem] ${className}`} style={{ background: w.color }}>
      <Doodles pet={pet} few />
      <div className="relative p-7 sm:p-8">{children}</div>
      <div className="relative mt-auto h-72 [container-type:size]">
        <Standing species={pet} snug quiet alt="" sizes={pet === "small" ? "(min-width: 1024px) 30vw, (min-width: 640px) 60vw, calc(118vw)" : "360px"} className="origin-bottom transition-transform duration-500 ease-[cubic-bezier(0.3,1.6,0.5,1)] group-hover:scale-107" />
      </div>
    </div>
  );
}

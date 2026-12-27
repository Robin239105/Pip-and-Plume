import type { Species } from "@/lib/pets";

const shapes = {
  heart: "M12 21S2.5 15 2.5 8.6A5.1 5.1 0 0 1 12 6a5.1 5.1 0 0 1 9.5 2.6C21.5 15 12 21 12 21Z",
  paw: "M12 11.5c-3.4 0-6 3-6 5.6 0 2 1.4 3.1 3 3.1 1.2 0 1.9-.6 3-.6s1.8.6 3 .6c1.6 0 3-1.1 3-3.1 0-2.6-2.6-5.6-6-5.6ZM4.6 8.2c-1.3.3-2 1.8-1.6 3.3.4 1.5 1.7 2.5 3 2.2 1.2-.3 1.9-1.8 1.5-3.3-.4-1.5-1.7-2.5-2.9-2.2Zm14.8 0c1.3.3 2 1.8 1.6 3.3-.4 1.5-1.7 2.5-3 2.2-1.2-.3-1.9-1.8-1.5-3.3.4-1.5 1.7-2.5 2.9-2.2ZM9 3.5c-1.4 0-2.4 1.4-2.4 3.2S7.6 10 9 10s2.4-1.5 2.4-3.3S10.4 3.5 9 3.5Zm6 0c1.4 0 2.4 1.4 2.4 3.2S16.4 10 15 10s-2.4-1.5-2.4-3.3 1-3.2 2.4-3.2Z",
  bone: "M6.2 6.3a2.7 2.7 0 0 0-3 4.3A2.7 2.7 0 0 0 5 15c1 .4 2 0 2.7-.7h8.6c.7.7 1.7 1.1 2.7.7a2.7 2.7 0 0 0 1.8-4.4 2.7 2.7 0 0 0-3-4.3 2.7 2.7 0 0 0-2 2.7H8.2a2.7 2.7 0 0 0-2-2.7Z",
  fish: "M2.5 12c2.6-4.2 6-6 9.5-6 2.8 0 5 1.3 6.5 3.2L22 6.5c.6-.4 1.2.1 1 .8L21.7 12l1.3 4.7c.2.7-.4 1.2-1 .8l-3.5-2.7C17 16.7 14.8 18 12 18c-3.5 0-6.9-1.8-9.5-6Zm5.3-2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z",
  feather: "M20.5 3.2c-6-.8-11.5 1.6-13.7 6-1.3 2.7-1.2 5.2-.6 7.1l-3 3.8c-.8 1 .6 2.2 1.5 1.2l3-3.6c5.8.7 10.3-2.4 11.8-7.3.8-2.6.9-5 1-7.2ZM9 15.5l6.5-7.5",
  carrot: "M14.5 8.3 17 5.8c-.4-1.5 0-2.8 1-3.8.8 1 1 2 .8 3 1.1-.3 2.2 0 3.2.8-1 1-2.3 1.4-3.8 1l-2.5 2.5c2 3-1.2 6.5-5.7 9.2-2.7 1.7-5.2 2.7-6.3 3-.7.2-1.2-.3-1-1 .3-1.1 1.3-3.6 3-6.3 2.7-4.5 6-7.8 8.8-5.9Z",
  star: "M12 2.5c.7 0 1.2.4 1.5 1l2 4.2 4.6.7c1.4.2 2 1.9 1 2.9l-3.4 3.2.8 4.6c.2 1.4-1.2 2.4-2.4 1.8L12 18.7l-4.1 2.2c-1.2.6-2.6-.4-2.4-1.8l.8-4.6-3.4-3.2c-1-1-.4-2.7 1-2.9l4.6-.7 2-4.2c.3-.6.8-1 1.5-1Z",
};
export type Doodle = keyof typeof shapes;

export function Doodle({ shape, className = "", style }: { shape: Doodle; className?: string; style?: React.CSSProperties }) {
  return <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true" className={className} style={style}><path d={shapes[shape]} /></svg>;
}

/** What each pet daydreams about. */
const dreams: Record<Species, Doodle[]> = {
  dog: ["bone", "paw", "heart"], cat: ["fish", "heart", "paw"], bird: ["feather", "star", "heart"],
  rabbit: ["carrot", "heart", "paw"], small: ["star", "heart", "carrot"],
};
const spots = [[5, 16, 3.4, -18], [91, 12, 3, 14], [48, 7, 2, 8], [15, 52, 2.2, 20], [94, 48, 3.6, -14], [36, 80, 2.8, -8], [68, 26, 1.8, 24], [80, 84, 2.4, 12]];

/** In a card, only beside the pet, clear of the words. */
const cardSpots = [[8, 52, 2.2, -16], [84, 46, 2.4, 14], [10, 78, 1.8, 18]];

/** Daydreams floating about behind a pet. Fills its positioned parent. */
export function Doodles({ pet, few, className = "text-milk/80" }: { pet: Species; few?: boolean; className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {(few ? cardSpots : spots).map(([x, y, size, turn], i) => (
        <Doodle key={i} shape={dreams[pet][i % 3]} className="float absolute" style={{ left: `${x}%`, top: `${y}%`, width: `${size}rem`, rotate: `${turn}deg`, animationDelay: `${-i * 0.9}s`, animationDuration: `${5 + (i % 3)}s` }} />
      ))}
    </div>
  );
}

/** Fluffy top edge for the section that follows, in that section's color. */
export const Fluff = ({ color }: { color: string }) => <div aria-hidden="true" className="fluff" style={{ background: color }} />;

/** Someone small just walked past. Prints land one by one as you scroll. */
export function PawTrail({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`paw-trail flex justify-around px-[4vw] pb-7 ${className}`}>
      {Array.from({ length: 12 }, (_, i) => (
        <Doodle key={i} shape="paw" className={`print w-6 sm:w-9 ${i > 7 ? "max-sm:hidden" : ""}`} style={{ rotate: "82deg", translate: `0 ${i % 2 ? 1.5 : 0}rem`, "--i": i } as React.CSSProperties} />
      ))}
    </div>
  );
}

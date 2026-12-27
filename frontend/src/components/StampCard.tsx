import { Mark } from "./Logo";

/** Five visits, then 20% off the next. Matches the reward rule in the API. */
export function StampCard({ stamps }: { stamps: number }) {
  const filled = Math.min(stamps, 5);
  return (
    <div className="rounded-[2rem] border-2 border-ink bg-milk p-5 sm:p-7">
      <ul className="grid grid-cols-6 gap-2 sm:gap-3" aria-label={`${filled} of 5 stamps collected`}>
        {Array.from({ length: 5 }, (_, i) => (
          <li key={i} className={`grid aspect-square place-items-center rounded-full border-2 ${i < filled ? "border-ink bg-sky" : "border-dashed border-ink/50"}`}>
            {i < filled ? <Mark className="w-3/4" /> : <span className="font-display text-lg font-bold">{i + 1}</span>}
          </li>
        ))}
        <li className={`grid aspect-square place-items-center rounded-full border-2 border-ink text-center font-display text-sm leading-none font-extrabold sm:text-lg ${filled === 5 ? "bg-apricot" : "bg-pink"}`}>
          <span>20%<br />off</span>
        </li>
      </ul>
    </div>
  );
}

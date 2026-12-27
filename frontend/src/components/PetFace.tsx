import type { Species } from "@/lib/pets";
import { speciesOf } from "@/lib/pets";

const INK = "#17383B";
const PINK = "#F7B9C8";

function Eyes({ y = 50, gap = 15, r = 4.5 }) {
  return (
    <g className="pet-eyes">
      {[50 - gap, 50 + gap].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill={INK} />
          <circle cx={x + 1.5} cy={y - 1.5} r={r * 0.32} fill="#fff" />
        </g>
      ))}
    </g>
  );
}

const Cheeks = ({ y = 61, gap = 25 }) => (
  <g fill={PINK}>
    <ellipse cx={50 - gap} cy={y} rx="5.5" ry="3.5" />
    <ellipse cx={50 + gap} cy={y} rx="5.5" ry="3.5" />
  </g>
);

const Mouth = ({ y = 64 }) => (
  <path d={`M43 ${y}q3.5 5 7 0q3.5 5 7 0`} stroke={INK} strokeWidth="2.5" strokeLinecap="round" fill="none" />
);

/** The site's illustrated pets. `color` is the coat the owner picked. */
export function PetFace({
  species,
  color = speciesOf(species).color,
  className = "size-16",
}: {
  species: Species;
  color?: string;
  className?: string;
}) {
  const dark = `color-mix(in oklab, ${color} 76%, ${INK})`;
  const pale = `color-mix(in oklab, ${color} 22%, #fff)`;
  return (
    <svg viewBox="0 0 100 100" className={`pet-face shrink-0 ${className}`} aria-hidden="true">
      {species === "dog" && (
        <>
          <circle cx="50" cy="54" r="34" fill={color} />
          <path d="M50 21c-5 10-6 22-5 34h10c1-12 0-24-5-34Z" fill={pale} />
          <path className="pet-ear" d="M24 27C10 26 6 42 9 57c1.5 8 11 8 14 0 2-7 4-14 9-23Z" fill={dark} />
          <path className="pet-ear" d="M76 27c14-1 18 15 15 30-1.5 8-11 8-14 0-2-7-4-14-9-23Z" fill={dark} />
          <ellipse cx="50" cy="66" rx="17" ry="13.5" fill={pale} />
          <path d="M45.5 70c0 11 9 11 9 0Z" fill="#EE7F92" />
          <Mouth y={67} />
          <ellipse cx="50" cy="60" rx="5.5" ry="4" fill={INK} />
          <Eyes y={50} gap={16} />
          <Cheeks y={62} gap={25} />
        </>
      )}
      {species === "cat" && (
        <>
          <path className="pet-ear" d="M19 48 17 17c0-4 3-5 6-3l22 16Z" fill={color} />
          <path className="pet-ear" d="m81 48 2-31c0-4-3-5-6-3L55 30Z" fill={color} />
          <path d="m23 36-1-14 11 8ZM77 36l1-14-11 8Z" fill={PINK} />
          <ellipse cx="50" cy="57" rx="36" ry="31" fill={color} />
          <path d="M50 27v10M41 28l2 8M59 28l-2 8" stroke={dark} strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="50" cy="68" rx="14" ry="10" fill={pale} />
          <path d="M46.5 60h7L50 64Z" fill="#EE7F92" stroke="#EE7F92" strokeWidth="2" strokeLinejoin="round" />
          <Mouth y={67} />
          <path d="M22 62 8 59M22 68 9 70M78 62l14-3M78 68l13 2" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          <Eyes y={53} gap={17} r={5} />
        </>
      )}
      {species === "bird" && (
        <>
          <path className="pet-ear" d="M48 24C43 14 47 7 54 6c-2 4 0 5 5 4-1 6-3 10-7 14Z" fill={dark} />
          <circle cx="50" cy="55" r="34" fill={color} />
          <path d="M50 88c-17 0-25-9-25-19 0-9 11-12 25-12s25 3 25 12c0 10-8 19-25 19Z" fill="#F9E08A" />
          <path className="pet-ear" d="M17 52c-9 8-10 21-3 29 5-3 9-9 10-16ZM83 52c9 8 10 21 3 29-5-3-9-9-10-16Z" fill={dark} />
          <path d="M42 54c5-3 11-3 16 0 2 1 2 3 .5 4.5L52 66c-1 1.3-3 1.3-4 0l-6.5-7.5C40 57 40 55 42 54Z" fill="#FF9E6D" />
          <Eyes y={48} gap={16} />
          <Cheeks y={58} gap={23} />
        </>
      )}
      {species === "rabbit" && (
        <>
          <g className="pet-ear">
            <rect x="28" y="2" width="16" height="48" rx="8" fill={color} />
            <rect x="32.5" y="8" width="7" height="34" rx="3.5" fill={PINK} />
          </g>
          <g transform="rotate(14 64 48)">
            <g className="pet-ear">
              <rect x="56" y="2" width="16" height="48" rx="8" fill={color} />
              <rect x="60.5" y="8" width="7" height="34" rx="3.5" fill={PINK} />
            </g>
          </g>
          <ellipse cx="50" cy="63" rx="31" ry="29" fill={color} />
          <ellipse cx="50" cy="73" rx="14" ry="10" fill="#fff" />
          <rect x="46" y="74" width="8" height="8" rx="2" fill="#fff" stroke={INK} strokeWidth="1.5" />
          <ellipse cx="50" cy="66" rx="4" ry="3" fill="#EE7F92" />
          <Mouth y={71} />
          <Eyes y={59} gap={15} />
          <Cheeks y={69} gap={22} />
        </>
      )}
      {species === "small" && (
        <>
          <circle className="pet-ear" cx="23" cy="33" r="11" fill={dark} />
          <circle className="pet-ear" cx="77" cy="33" r="11" fill={dark} />
          <circle cx="23" cy="34" r="5.5" fill={PINK} />
          <circle cx="77" cy="34" r="5.5" fill={PINK} />
          <ellipse cx="50" cy="58" rx="38" ry="31" fill={color} />
          <path d="M50 27c-9 5-9 20-7 32h14c2-12 2-27-7-32Z" fill="#fff" />
          <ellipse cx="50" cy="70" rx="20" ry="14" fill="#fff" />
          <ellipse cx="50" cy="62" rx="4" ry="3" fill="#EE7F92" />
          <Mouth y={66} />
          <Eyes y={54} gap={20} />
          <Cheeks y={66} gap={27} />
        </>
      )}
    </svg>
  );
}

/** Pip: a round little someone with cat ears, a beak and a feather for a tail. */
export function Mark({ className = "size-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M43 45c9 1 17-5 18-15 .6-7-3-12-8-13 2 4 1 7-2 10-4 4-8 8-8 18Z" fill="#0F6B66" />
      <path d="M45 43c5-4 9-10 10-18M50 36l6-1M53 30l5-2" stroke="#CFEAF2" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M22 55v5m0 0-3 1.5m3-1.5 3 1.5M35 55v5m0 0-3 1.5m3-1.5 3 1.5" stroke="#17383B" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M10 24 9.5 8.5c0-2 2-3 3.5-1.8L25 15h7L43.5 6.7c1.6-1.1 3.6 0 3.5 1.8L46.5 24" fill="#FF9E6D" />
      <path d="m13.5 19-.4-7.5L20 16.5ZM43 19l.4-7.5L36.5 16.5Z" fill="#F7B9C8" />
      <circle cx="28.5" cy="35" r="21.5" fill="#FF9E6D" />
      <ellipse cx="28.5" cy="45" rx="12.5" ry="9.5" fill="#FFE8DA" />
      <circle cx="20" cy="31" r="3" fill="#17383B" />
      <circle cx="37" cy="31" r="3" fill="#17383B" />
      <circle cx="21" cy="30" r="1" fill="#fff" />
      <circle cx="38" cy="30" r="1" fill="#fff" />
      <ellipse cx="14.5" cy="37" rx="3" ry="2" fill="#F7B9C8" />
      <ellipse cx="42.5" cy="37" rx="3" ry="2" fill="#F7B9C8" />
      <path d="M24.8 34.5h7.4c.9 0 1.3 1 .7 1.7l-3.2 3.6c-.6.7-1.8.7-2.4 0l-3.2-3.6c-.6-.7-.2-1.7.7-1.7Z" fill="#17383B" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <span className="idle-small"><Mark /></span>
      <span className="translate-y-0.5 font-display text-2xl font-extrabold tracking-tight whitespace-nowrap">
        Pip <span className="text-teal">&amp;</span> Plume
      </span>
    </span>
  );
}

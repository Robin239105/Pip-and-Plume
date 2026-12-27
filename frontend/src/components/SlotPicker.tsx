"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useApi, type Service, type Slot } from "@/lib/api";
import { addDays, clock, dayMonth, isoDay, longDate, weekday } from "@/lib/format";
import { Problem } from "./ui";

const LAST_DAY = 90;

export function SlotPicker({ service, value, onChange, firstDate, onWaitlist }: {
  service: Service;
  value: string | null;
  onChange: (start: string | null) => void;
  firstDate?: string | null;
  /** Offered when a day is full. */
  onWaitlist?: (date: string) => React.ReactNode;
}) {
  const today = isoDay();
  const [date, setDate] = useState(() => (firstDate && firstDate >= today && firstDate <= isoDay(LAST_DAY) ? firstDate : today));
  const [from, setFrom] = useState(date);
  const { data: slots, error } = useApi<Slot[]>(`availability?service=${service.slug}&date=${date}`);

  // Until someone picks a day, skip ahead to the first one with space.
  const [searching, setSearching] = useState(!firstDate);
  if (searching && slots) {
    if (slots.some((s) => s.left > 0) || date >= addDays(from, 6)) setSearching(false);
    else setDate(addDays(date, 1));
  }

  const pick = (d: string) => {
    setSearching(false);
    setDate(d);
    onChange(null);
  };
  const turn = (days: number) => {
    const next = [addDays(from, days), today].sort()[1];
    setFrom(next);
    pick(next);
  };

  const open = slots?.filter((s) => s.left > 0) ?? [];
  const groups = [
    ["Morning", open.filter((s) => s.start.slice(11, 13) < "12")],
    ["Afternoon", open.filter((s) => s.start.slice(11, 13) >= "12")],
  ] as const;
  const choice = (s: Slot, label: string) => (
    <button key={s.start} type="button" aria-pressed={value === s.start} onClick={() => onChange(s.start)}
      className={`min-h-12 rounded-2xl border-2 px-1 font-bold max-sm:text-sm transition-colors ${value === s.start ? "border-ink bg-ink text-milk" : "border-ink/40 bg-white hover:border-ink hover:bg-sky-soft"}`}>
      {label}
    </button>
  );

  return (
    <div>
      <div className="flex items-stretch gap-1.5">
        <button type="button" onClick={() => turn(-7)} disabled={from <= today} aria-label="Earlier days" className="grid w-8 shrink-0 sm:w-10 place-items-center rounded-2xl hover:bg-sky-soft disabled:opacity-30">
          <ChevronLeft aria-hidden />
        </button>
        <div className="grid flex-1 grid-cols-4 gap-1.5 sm:grid-cols-7">
          {Array.from({ length: 7 }, (_, i) => addDays(from, i)).map((d, i) => (
            <button key={d} type="button" aria-pressed={d === date} aria-label={longDate(d)} onClick={() => pick(d)}
              className={`rounded-2xl py-2.5 text-center ${i > 3 ? "max-sm:hidden" : ""} ${d === date ? "bg-ink text-milk" : "bg-sky-soft hover:bg-sky"}`}>
              <span className="block text-sm font-medium">{weekday(d)}</span>
              <span className="block font-display text-sm font-bold whitespace-nowrap sm:text-base">{dayMonth(d)}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => turn(window.innerWidth < 640 ? 4 : 7)} disabled={addDays(from, 7) > isoDay(LAST_DAY)} aria-label="Later days" className="grid w-8 shrink-0 sm:w-10 place-items-center rounded-2xl hover:bg-sky-soft disabled:opacity-30">
          <ChevronRight aria-hidden />
        </button>
      </div>

      <div className="mt-6 min-h-40" aria-live="polite">
        <Problem error={error} />
        {!slots && !error && <p>Checking {longDate(date)}…</p>}
        {slots && !slots.length && !searching && (
          <p className="text-lg">No times on {longDate(date)}. Try another day.</p>
        )}
        {slots && slots.length > 0 && !open.length && (
          <div className="rounded-3xl bg-pink-soft p-5">
            <p className="text-lg font-bold">{longDate(date)} is full.</p>
            {onWaitlist?.(date)}
          </div>
        )}
        {service.kind === "daycare"
          ? open.map((s) => (
              <div key={s.start} className="grid gap-2">
                {choice(s, `${longDate(date)}, all day`)}
                <p>Drop off from {clock(s.start)}, pick up by {clock(s.end)}. {s.left} {s.left === 1 ? "place" : "places"} left.</p>
              </div>
            ))
          : groups.map(([name, list]) => list.length > 0 && (
              <div key={name} className="mb-5">
                <h3 className="mb-2 text-lg">{name}</h3>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">{list.map((s) => choice(s, clock(s.start)))}</div>
              </div>
            ))}
      </div>
    </div>
  );
}

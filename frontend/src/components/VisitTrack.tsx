import { Check } from "lucide-react";
import type { Status } from "@/lib/api";

export const stages: { status: Status; label: string }[] = [
  { status: "confirmed", label: "Booked" },
  { status: "checked_in", label: "Arrived" },
  { status: "in_care", label: "In care" },
  { status: "ready", label: "Ready" },
  { status: "picked_up", label: "Home" },
];

/** Where a visit is, from booked to home. */
export function VisitTrack({ status }: { status: Status }) {
  const at = stages.findIndex((s) => s.status === status);
  return (
    <ol className="relative grid grid-cols-5">
      <li aria-hidden="true" className="absolute top-4 right-[10%] left-[10%] h-1.5 rounded-full bg-ink/15">
        <div className="h-full rounded-full bg-teal transition-[width] duration-700" style={{ width: `${(Math.max(at, 0) / 4) * 100}%` }} />
      </li>
      {stages.map((s, i) => (
        <li key={s.status} aria-current={i === at ? "step" : undefined} className="relative flex flex-col items-center gap-2 text-center">
          <span className={`grid size-9 place-items-center rounded-full border-2 transition-colors duration-500 ${
            i < at ? "border-teal bg-teal text-milk" : i === at ? "border-ink bg-apricot" : "border-ink/30 bg-milk"}`}>
            {i < at && <Check className="size-5" strokeWidth={3} aria-hidden />}
            {i === at && <span className="size-3 rounded-full bg-ink" />}
          </span>
          <span className={`text-sm ${i === at ? "font-extrabold" : "font-medium"}`}>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

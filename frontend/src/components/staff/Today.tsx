"use client";

import { ChevronLeft, ChevronRight, HeartPulse, MessageCircle, Phone, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { api, errorOf, useApi, type ApiError, type StaffBooking, type Status } from "@/lib/api";
import { addDays, clock, dayMonth, longDate } from "@/lib/format";
import { speciesOf } from "@/lib/pets";
import { PetFace } from "../PetFace";
import { Field, Problem } from "../ui";
import { Empty } from "./Shell";

const columns: { status: Status; title: string; color: string; next?: Status; action?: string }[] = [
  { status: "confirmed", title: "Expected", color: "bg-sky-soft", next: "checked_in", action: "They\u2019re here" },
  { status: "checked_in", title: "Arrived", color: "bg-butter/70", next: "in_care", action: "Start care" },
  { status: "in_care", title: "In care", color: "bg-lilac/60", next: "ready", action: "Ready for pickup" },
  { status: "ready", title: "Ready", color: "bg-apricot-soft", next: "picked_up", action: "Gone home" },
  { status: "picked_up", title: "Home", color: "bg-leaf-soft" },
];

function Card({ booking: b, column, date, onDone }: { booking: StaffBooking; column: (typeof columns)[number]; date: string; onDone: () => void }) {
  const [writing, setWriting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);

  const move = async (status: Status) => {
    setBusy(true);
    setError(undefined);
    try {
      await api(`staff/bookings/${b.id}/status`, "POST", { status, message });
    } catch (e) {
      setError(errorOf(e));
      setBusy(false);
    }
    onDone();
  };

  const notes = [b.pet.care_notes, b.notes].filter(Boolean);
  const day = b.start.slice(0, 10);
  return (
    <li className="pop-in grid gap-3 rounded-[1.75rem] bg-white p-4 shadow-[0_0.7rem_1.5rem_-1rem_rgb(23_56_59/0.45)]">
      <div className="flex items-center gap-3">
        <span className={`grid size-16 shrink-0 place-items-center rounded-full ${speciesOf(b.pet.species).tint}`}><PetFace species={b.pet.species} color={b.pet.color} className="size-13" /></span>
        <div className="min-w-0">
          <h3 className="text-2xl break-words">{b.pet.name}</h3>
          <p className="leading-snug font-medium">{day < date && <strong className="text-error">Since {dayMonth(b.start)}, </strong>}{clock(b.start)}<br />{b.service.name}</p>
        </div>
      </div>
      {b.pet.allergies && <p className="flex items-start gap-2 rounded-2xl bg-pink px-3 py-2 font-bold"><TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />Allergic: {b.pet.allergies}</p>}
      {b.pet.medications && <p className="flex items-start gap-2 rounded-2xl bg-butter px-3 py-2 font-bold"><HeartPulse className="mt-0.5 size-5 shrink-0" aria-hidden />Meds: {b.pet.medications}</p>}
      {notes.map((n) => <p key={n} className="leading-snug">{n}</p>)}
      <div className="flex flex-wrap items-center gap-x-3 font-medium">
        <span>{b.owner.first_name}</span>
        {b.owner.phone && <a href={`tel:${b.owner.phone}`} className="link inline-flex items-center gap-1 py-1"><Phone className="size-4" aria-hidden />{b.owner.phone}</a>}
      </div>
      {b.status === "confirmed" && <p className={`justify-self-start rounded-full px-3 py-1 text-sm font-bold ${b.attendance_confirmed_at ? "bg-leaf-soft" : "bg-ink/7"}`}>{b.attendance_confirmed_at ? "Owner says they\u2019re coming" : "Not confirmed yet"}</p>}
      {column.next && (
        <>
          {writing && <Field area label="Note to owner" value={message} maxLength={300} autoFocus onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setMessage(e.target.value)} />}
          <button type="button" className="btn-main px-3" disabled={busy} onClick={() => move(column.next!)}>{column.action}</button>
          <div className="flex flex-wrap justify-between gap-x-3">
            {!writing && <button type="button" className="link inline-flex items-center gap-1.5 py-1.5" onClick={() => setWriting(true)}><MessageCircle className="size-4" aria-hidden />Add a note</button>}
            {b.status === "confirmed" && b.has_started && <button type="button" className="link py-1.5" disabled={busy} onClick={() => move("no_show")}>Didn&rsquo;t come</button>}
          </div>
        </>
      )}
      <Problem error={error} />
    </li>
  );
}

/** The day at a glance. Moving a card tells the owner straight away. */
export function Today() {
  const [picked, setPicked] = useState<string>();
  const [stage, setStage] = useState<Status>();
  const { data, error, reload } = useApi<{ date: string; today: string; bookings: StaffBooking[] }>(`staff/bookings${picked ? `?date=${picked}` : ""}`, 10000);
  const [today, setToday] = useState<string>();
  if (data && data.today !== today) setToday(data.today);
  const date = picked ?? data?.date;
  const of = (s: Status) => data?.bookings.filter((b) => b.status === s) ?? [];
  const missed = of("no_show");
  // On small screens one stage shows at a time, starting with the first that has someone in it.
  const open = stage ?? columns.find((c) => of(c.status).length)?.status ?? "confirmed";
  const step = "grid size-12 shrink-0 place-items-center rounded-full bg-sky hover:bg-pink";

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl sm:text-5xl" aria-live="polite">{!date || date === today ? "Today" : longDate(date)}</h1>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Day before" className={step} disabled={!date} onClick={() => setPicked(addDays(date!, -1))}><ChevronLeft aria-hidden /></button>
          <input type="date" aria-label="Pick a day" className="field w-auto! font-bold" value={date ?? ""} onChange={(e) => e.target.value && setPicked(e.target.value)} />
          <button type="button" aria-label="Day after" className={step} disabled={!date} onClick={() => setPicked(addDays(date!, 1))}><ChevronRight aria-hidden /></button>
          {picked && picked !== today && <button type="button" className="btn-soft" onClick={() => setPicked(undefined)}>Today</button>}
        </div>
      </div>
      <Problem error={error} />
      {!data && !error && <p role="status" className="text-lg">Fetching…</p>}
      {data && !data.bookings.length && <Empty>{date === today ? "No visits today. Time for a nap in the sun." : "No visits on this day."}</Empty>}
      {data && data.bookings.length > 0 && (
        <>
          <p className="mb-5 text-lg">Owners get a message each time you move their pet along.</p>
          <div role="group" aria-label="Stage" className="mb-4 grid grid-cols-5 gap-1.5 xl:hidden">
            {columns.map((c) => (
              <button key={c.status} type="button" aria-pressed={open === c.status} onClick={() => setStage(c.status)}
                className={`rounded-2xl border-2 px-0.5 py-2 text-xs font-bold sm:text-base ${c.color} ${open === c.status ? "border-ink" : "border-transparent"}`}>
                <span className="block font-display text-2xl leading-none font-extrabold">{of(c.status).length}</span>{c.title}
              </button>
            ))}
          </div>
          <div className="grid items-start gap-4 xl:grid-cols-5">
            {columns.map((c) => {
              const list = of(c.status);
              return (
                <section key={c.status} className={`rounded-[2.25rem] p-3 ${c.color} ${open === c.status ? "" : "max-xl:hidden"}`}>
                  <h2 className="flex items-center justify-between px-3 pt-2 pb-3 text-2xl">{c.title}<span className="grid size-9 place-items-center rounded-full bg-milk text-lg">{list.length}</span></h2>
                  {/* Keyed by stage so each card starts fresh after a move. */}
                  <ul className="grid items-start gap-3 md:max-xl:grid-cols-2">{list.map((b) => <Card key={`${b.id}${b.status}`} booking={b} column={c} date={data.date} onDone={reload} />)}</ul>
                  {!list.length && <p className="px-3 pb-4">No one right now.</p>}
                </section>
              );
            })}
          </div>
          {missed.length > 0 && (
            <section className="mt-6 rounded-[2.25rem] bg-pink-soft p-6">
              <h2 className="mb-2 text-2xl">Didn&rsquo;t come</h2>
              <ul>{missed.map((b) => <li key={b.id} className="py-1"><strong>{b.pet.name}</strong>, {clock(b.start)}. {b.owner.first_name}, <a className="link" href={b.owner.phone ? `tel:${b.owner.phone}` : `mailto:${b.owner.email}`}>{b.owner.phone || b.owner.email}</a></li>)}</ul>
            </section>
          )}
        </>
      )}
    </>
  );
}

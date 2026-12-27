"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useRef, useState } from "react";
import { api, errorOf, useApi, type ApiError, type Booking } from "@/lib/api";
import { clock, dayMonth, longDate, money } from "@/lib/format";
import { site } from "@/lib/site";
import { ReviewForm } from "./ReviewForm";
import { Scene } from "./Scene";
import { SlotPicker } from "./SlotPicker";
import { Loading, Problem } from "./ui";
import { VisitTrack } from "./VisitTrack";

const headline = (b: Booking, isNew: boolean) => ({
  confirmed: isNew ? `Hooray! ${b.pet.name} is booked in` : `See you soon, ${b.pet.name}`,
  checked_in: `${b.pet.name} is here`,
  in_care: `${b.pet.name} is being pampered`,
  ready: `${b.pet.name} is ready for pickup!`,
  picked_up: `${b.pet.name} is home`,
  cancelled: "This visit was cancelled",
  no_show: `We missed ${b.pet.name}`,
})[b.status];

/** What the pet says at each stage of the visit. */
const words: Record<Booking["status"], string> = {
  confirmed: "SOON!", checked_in: "HELLO", in_care: "FLUFFY", ready: "READY!", picked_up: "HOME", cancelled: "NEXT TIME", no_show: "OH NO",
};

export function Visit({ id }: { id: string }) {
  const isNew = useSearchParams().has("new");
  const { data, error, reload } = useApi<Booking>(`bookings/${id}`, 5000);
  const [problem, setProblem] = useState<ApiError>();
  const [busy, setBusy] = useState(false);
  const [start, setStart] = useState<string | null>(null);
  const mover = useRef<HTMLDialogElement>(null);
  const canceller = useRef<HTMLDialogElement>(null);

  if (error) {
    return (
      <div className="wrap py-24 text-center">
        <h1 className="text-5xl">{error.status === 404 ? "We can't find that visit" : "That didn't load"}</h1>
        <p className="mt-4 text-lg">{error.status === 404 ? "It may belong to a different account." : error.message}</p>
        <Link href="/account" className="btn-main mt-6">Go to my pets</Link>
      </div>
    );
  }
  if (!data) return <Loading />;

  const act = async (action: string, body?: unknown) => {
    setBusy(true);
    setProblem(undefined);
    try {
      await api(`bookings/${id}/${action}`, "POST", body ?? {});
      mover.current?.close();
      canceller.current?.close();
    } catch (e) {
      setProblem(errorOf(e));
    }
    reload();
    setBusy(false);
  };

  const { pet, service, status } = data;
  const over = ["picked_up", "cancelled", "no_show"].includes(status);

  return (
    <>
      <Scene live pet={pet.species} word={isNew && status === "confirmed" ? "HOORAY" : words[status]} title={headline(data, isNew)}>
        <p>{service.name}, {longDate(data.start)}{service.kind === "daycare" ? `, drop off from ${clock(data.start)}` : ` at ${clock(data.start)}`}</p>
        {status === "ready" && <p className="mt-2 font-bold">Pick up by {service.kind === "daycare" ? clock(data.end) : "6:00 PM"} at {site.address}.</p>}
      </Scene>

      <div className="wrap grid items-start gap-10 py-16 lg:grid-cols-[1.4fr_1fr]">
        <div>
          {status !== "cancelled" && status !== "no_show" && <div className="mb-10"><VisitTrack status={status} /></div>}
          {status === "picked_up" && <ReviewForm booking={data} onSaved={reload} />}
          <h2 className="mb-5 text-5xl">Updates</h2>
          <ol className="grid gap-3" aria-live="polite">
            {[...data.updates].reverse().map((u, i) => (
              <li key={u.id} className={`rounded-3xl px-5 py-4 ${i ? "bg-sky-soft" : "bg-apricot-soft"}`}>
                <p className="text-lg font-bold">{u.message}</p>
                <p className="text-sm">{dayMonth(u.created_at)}, {clock(u.created_at)}</p>
              </li>
            ))}
          </ol>
          {!over && <p className="mt-4">This page refreshes by itself.</p>}
        </div>

        <div className="grid gap-4 rounded-[2rem] border-2 border-ink p-6">
          <h2 className="text-2xl">{over ? "Another visit?" : "Your booking"}</h2>
          <p className="flex justify-between text-lg"><span>{data.is_reward ? "With your 20% treat" : over ? "Price" : "Pay at pickup"}</span><strong>{money(data.price)}</strong></p>
          {status === "confirmed" && (
            <>
              {data.attendance_confirmed_at
                ? <p className="rounded-2xl bg-leaf-soft px-4 py-3 font-bold">You&rsquo;ve confirmed you&rsquo;re coming.</p>
                : <button className="btn-main" disabled={busy} onClick={() => act("confirm")}>We&rsquo;ll be there</button>}
              {data.can_reschedule
                ? <button className="btn-soft" onClick={() => mover.current?.showModal()}>Change the time</button>
                : <p>It&rsquo;s less than 24 hours away. To change the time, call {site.phone}.</p>}
              <button className="link justify-self-start py-2" onClick={() => canceller.current?.showModal()}>Cancel visit</button>
            </>
          )}
          {over && <Link className="btn-main" href={`/book?pet=${pet.id}&service=${service.slug}`}>Book again</Link>}
          {data.notes && <p><strong>Your note:</strong> {data.notes}</p>}
          <Problem error={problem} />
          <Link href={`/account/pets/${pet.id}`} className="link">{pet.name}&rsquo;s profile</Link>
        </div>
      </div>

      <dialog ref={mover} aria-labelledby="move-title" onClose={() => setStart(null)} className="m-auto w-[min(44rem,calc(100vw-1.5rem))] rounded-[2rem] border-2 border-ink bg-milk p-5 text-ink backdrop:bg-ink/60 sm:p-8">
        <h2 id="move-title" className="mb-5 text-3xl">Pick a new time</h2>
        <SlotPicker service={service} value={start} onChange={setStart} firstDate={data.start.slice(0, 10)} />
        <Problem error={problem} />
        <div className="mt-4 flex flex-wrap gap-3">
          <button className="btn-main" disabled={!start || busy} onClick={() => act("reschedule", { start })}>Move visit</button>
          <button className="btn-soft" onClick={() => mover.current?.close()}>Keep {clock(data.start)}</button>
        </div>
      </dialog>
      <dialog ref={canceller} aria-labelledby="cancel-title" className="m-auto w-[min(28rem,calc(100vw-1.5rem))] rounded-[2rem] border-2 border-ink bg-milk p-6 text-ink backdrop:bg-ink/60 sm:p-8">
        <h2 id="cancel-title" className="text-3xl">Cancel this visit?</h2>
        <p className="mt-3 mb-5">{pet.name}&rsquo;s place on {longDate(data.start)} will go to someone else.</p>
        <Problem error={problem} />
        <div className="flex flex-wrap gap-3">
          <button className="btn-soft" onClick={() => canceller.current?.close()}>Keep visit</button>
          <button className="btn-main" disabled={busy} onClick={() => act("cancel")}>Cancel visit</button>
        </div>
      </dialog>
    </>
  );
}

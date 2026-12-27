"use client";

import { useState } from "react";
import { useApi, type StaffService } from "@/lib/api";
import { duration } from "@/lib/format";
import { speciesOf } from "@/lib/pets";
import { PetFace } from "../PetFace";
import { Field, Problem } from "../ui";
import { Heading } from "./Shell";
import { useChange } from "./useChange";

function Row({ service: s, onDone }: { service: StaffService; onDone: () => void }) {
  const { busy, error, change } = useChange(`staff/services/${s.id}`, onDone);
  const [state, setState] = useState<"same" | "edited" | "saved">("same");
  const daycare = s.kind === "daycare";

  const save = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (await change(Object.fromEntries(new FormData(e.currentTarget)))) setState("saved");
  };
  return (
    <li className={`flex flex-col gap-4 rounded-[2.25rem] p-6 ${s.active ? speciesOf(s.species[0]).tint : "bg-ink/7"}`}>
      <div>
        <div className="mb-2 flex -space-x-3">{s.species.map((x) => <PetFace key={x} species={x} className="size-12" />)}</div>
        <h3 className="text-2xl">{s.name}</h3>
        <p className="font-medium">{daycare ? "Full day" : duration(s.duration_min)}{!s.active && ", hidden from customers"}</p>
      </div>
      <form onSubmit={save} onChange={() => setState("edited")} className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Price ($)" name="price" type="number" inputMode="decimal" min={1} max={9999} step={0.01} required defaultValue={Number(s.price)} error={error?.fields.price} />
          {daycare && <Field label="Places a day" name="daily_capacity" type="number" inputMode="numeric" min={0} max={999} step={1} required defaultValue={s.daily_capacity} error={error?.fields.daily_capacity} />}
        </div>
        <Problem error={error} shown={["price", "daily_capacity"]} />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button className="btn-main" disabled={busy || state !== "edited"}>Save</button>
          <p role="status" className="font-bold text-teal">{state === "saved" && "Saved!"}</p>
          <button type="button" className="link ml-auto py-2" disabled={busy} onClick={() => change({ active: !s.active })}>{s.active ? "Hide" : "Offer again"}</button>
        </div>
      </form>
    </li>
  );
}

export function Prices() {
  const { data, error, reload } = useApi<StaffService[]>("staff/services");
  const groups = [["groom", "Grooming"], ["daycare", "Daycare"]] as const;
  return (
    <>
      <Heading title="Prices">Visits already booked keep their old price. The site can take a minute to catch up.</Heading>
      <Problem error={error} />
      {data && groups.map(([kind, title]) => (
        <section key={kind} className="mb-10">
          <h2 className="mb-4 text-3xl">{title}</h2>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{data.filter((s) => s.kind === kind).map((s) => <Row key={s.id} service={s} onDone={reload} />)}</ul>
        </section>
      ))}
    </>
  );
}

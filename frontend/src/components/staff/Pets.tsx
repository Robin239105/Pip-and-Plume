"use client";

import { Phone, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useApi, type StaffPet } from "@/lib/api";
import { shortDate } from "@/lib/format";
import { speciesOf } from "@/lib/pets";
import { PetFace } from "../PetFace";
import { Problem } from "../ui";
import { Empty, Heading } from "./Shell";

const tel = (n: string) => <a className="link" href={`tel:${n}`}>{n}</a>;

function Profile({ pet: p }: { pet: StaffPet }) {
  const kind = speciesOf(p.species);
  const facts: [string, React.ReactNode][] = [
    ["Notes", p.care_notes],
    ["Vaccines until", p.vaccines_expire_on && shortDate(p.vaccines_expire_on)],
    ["Birthday", p.birth_date && shortDate(p.birth_date)],
    ["Weight", p.weight_lb && `${Number(p.weight_lb)} lb`],
    ["Vet", (p.vet_name || p.vet_phone) && <>{p.vet_name} {p.vet_phone && tel(p.vet_phone)}</>],
    ["Emergency", (p.emergency_name || p.emergency_phone) && <>{p.emergency_name} {p.emergency_phone && tel(p.emergency_phone)}</>],
    ["Email", <a key="email" className="link break-all" href={`mailto:${p.owner.email}`}>{p.owner.email}</a>],
  ];
  return (
    <li className={`grid content-start gap-3 rounded-[2.25rem] p-5 ${kind.tint}`}>
      <div className="flex items-center gap-4">
        <span className="grid size-20 shrink-0 place-items-center rounded-full bg-milk"><PetFace species={p.species} color={p.color} className="size-16" /></span>
        <div className="min-w-0">
          <h2 className="text-3xl break-words">{p.name}</h2>
          <p className="font-medium">{p.breed || kind.label}</p>
        </div>
      </div>
      <p className="flex flex-wrap items-center gap-x-3 font-medium">
        {p.owner.first_name}
        {p.owner.phone && <a href={`tel:${p.owner.phone}`} className="link inline-flex items-center gap-1 py-1"><Phone className="size-4" aria-hidden />{p.owner.phone}</a>}
      </p>
      {p.allergies && <p className="rounded-2xl bg-pink px-3 py-2 font-bold">Allergic: {p.allergies}</p>}
      {p.medications && <p className="rounded-2xl bg-butter px-3 py-2 font-bold">Meds: {p.medications}</p>}
      <p>{p.visits ? `${p.visits} ${p.visits === 1 ? "visit" : "visits"}, last on ${shortDate(p.last_visit!)}` : "No finished visits yet"}</p>
      <details className="rounded-2xl bg-milk/80 px-4 py-2">
        <summary className="py-1 font-bold">More about {p.name}</summary>
        <dl className="mt-1 mb-2 grid gap-2">{facts.map(([k, v]) => v && <div key={k}><dt className="text-sm font-bold">{k}</dt><dd>{v}</dd></div>)}</dl>
      </details>
    </li>
  );
}

export function Pets() {
  const [typed, setTyped] = useState("");
  const [asked, setAsked] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setAsked(typed.trim()), 250);
    return () => clearTimeout(timer);
  }, [typed]);
  const { data, error } = useApi<StaffPet[]>(`staff/pets?q=${encodeURIComponent(asked)}`);
  return (
    <>
      <Heading title="Pets and their people" />
      <label className="relative mb-6 block max-w-xl">
        <span className="sr-only">Search pets and owners</span>
        <Search className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2" aria-hidden />
        <input type="search" className="field rounded-full! py-3.5! pl-13! text-lg!" placeholder="Pet, owner, phone or email" value={typed} onChange={(e) => setTyped(e.target.value)} />
      </label>
      <Problem error={error} />
      <div aria-live="polite">
        {data && !data.length && <Empty>{asked ? `No one here called \u201c${asked}\u201d.` : "Pets show up here once their owners add them."}</Empty>}
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{data?.map((p) => <Profile key={p.id} pet={p} />)}</ul>
        {data?.length === 60 && <p className="mt-6">Showing the first 60. Search to find the rest.</p>}
      </div>
    </>
  );
}

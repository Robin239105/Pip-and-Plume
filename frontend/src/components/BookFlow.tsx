"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api, errorOf, useApi, type ApiError, type Booking, type Pet, type Service } from "@/lib/api";
import { clock, duration, longDate, money } from "@/lib/format";
import { speciesList, speciesOf, type Species } from "@/lib/pets";
import { worlds } from "@/lib/worlds";
import { AuthForm } from "./AuthForm";
import { ColorPicker, SpeciesPicker } from "./PetForm";
import { Photo } from "./Photo";
import { Stage } from "./Scene";
import { useSession } from "./Session";
import { SlotPicker } from "./SlotPicker";
import { Field, Problem } from "./ui";

type Draft = { name: string; species?: Species; color: string };
const steps = ["Pet", "Service", "Time", "Confirm"];

export function BookFlow({ services }: { services: Service[] }) {
  const { user, refresh } = useSession();
  const router = useRouter();
  const query = useSearchParams();
  const { data: pets, reload: reloadPets } = useApi<Pet[]>(user ? "pets" : null);

  const askedSpecies = speciesList.find((s) => s.id === query.get("species"));
  const [draft, setDraft] = useState<Draft>({ name: "", species: askedSpecies?.id, color: askedSpecies?.color ?? speciesList[0].color });
  // undefined: not chosen yet, "new": a pet that isn't saved yet
  const [petId, setPetId] = useState<number | "new" | undefined>(Number(query.get("pet")) || undefined);
  const [slug, setSlug] = useState(query.get("service"));
  const [start, setStart] = useState<string | null>(null);
  const [stepPicked, setStep] = useState<number>();
  const [vaccines, setVaccines] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);
  const [waitlisted, setWaitlisted] = useState<string>();

  const saved = pets?.find((p) => p.id === petId);
  // Signing in part-way through finds the pet if it's already on the account.
  const match = !saved && draft.name && pets?.find((p) => p.name.toLowerCase() === draft.name.trim().toLowerCase() && p.species === draft.species);
  const pet = saved ?? (match || undefined);
  const who = pet ?? (draft.name.trim() && draft.species ? { ...draft, species: draft.species } : undefined);
  const menu = who ? services.filter((s) => s.species.includes(who.species)) : [];
  const service = menu.find((s) => s.slug === slug);
  // "Book again" links arrive with a pet and service, so they open on the calendar.
  const step = stepPicked ?? (saved ? (service ? 2 : 1) : 0);

  const needsVaccines = !!who && !!service?.needs_vaccines_for.includes(who.species);
  const day = start?.slice(0, 10) ?? "";
  const vaccinesOk = !needsVaccines || (vaccines || pet?.vaccines_expire_on || "") >= day;
  const reward = (user?.reward_progress ?? 0) >= 5;

  const go = (n: number) => {
    setStep(n);
    setError(undefined);
    window.scrollTo({ top: 0 });
  };

  const confirm = async () => {
    if (!who || !service || !start) return;
    setBusy(true);
    setError(undefined);
    try {
      let id = pet?.id;
      if (!id) {
        id = (await api<Pet>("pets", "POST", { ...draft, name: draft.name.trim(), vaccines_expire_on: vaccines || null })).id;
        setPetId(id); // A retry must not add the pet twice.
        reloadPets();
      } else if (vaccines) {
        await api(`pets/${id}`, "PATCH", { vaccines_expire_on: vaccines });
      }
      const booking = await api<Booking>("bookings", "POST", { pet: id, service: service.slug, start, notes });
      refresh();
      router.push(`/visits/${booking.id}?new=1`);
    } catch (err) {
      const problem = errorOf(err);
      setBusy(false);
      if (problem.fields.start) {
        setStart(null);
        setStep(2);
      }
      setError(problem);
    }
  };

  const waitlist = (date: string) => {
    if (!pet || !service) return <p className="mt-1">Pick another day, or sign in and add your pet to join the waitlist.</p>;
    if (waitlisted === `${service.slug}${date}`) return <p className="mt-1" role="status">You&rsquo;re on the list. We&rsquo;ll tell you if a place opens.</p>;
    return (
      <button type="button" className="btn-soft mt-3" onClick={async () => {
        try {
          await api("waitlist", "POST", { pet: pet.id, service: service.slug, date });
          setWaitlisted(`${service.slug}${date}`);
        } catch (err) {
          setError(errorOf(err));
        }
      }}>
        Tell me if a place opens
      </button>
    );
  };

  const said = !who ? "Hi! Who's coming to see us?"
    : step === 1 ? `Nice to meet you, ${who.name}!`
    : step === 2 ? "When suits you both?"
    : step === 3 ? "Almost there!"
    : `${who.name}! What a good name.`;

  const guest = who?.species ?? draft.species ?? "dog";

  return (
    <div className="grid items-start lg:grid-cols-[1fr_minmax(24rem,36vw)]">
      <div className="mx-auto w-full max-w-4xl min-w-0 px-5 py-10 sm:px-8 lg:min-h-[calc(100svh-5rem)] lg:px-14 lg:py-14">
        <ol className="mb-8 flex gap-2" aria-label="Booking steps">
          {steps.map((name, i) => (
            <li key={name} className="flex-1" aria-current={i === step ? "step" : undefined}>
              <button type="button" disabled={i >= step} onClick={() => go(i)} className={`w-full rounded-t-lg border-b-[6px] pb-2 text-left font-bold disabled:cursor-default ${i <= step ? "border-teal" : "border-ink/15"} ${i < step ? "hover:bg-sky-soft" : ""}`}>
                {name}
              </button>
            </li>
          ))}
        </ol>

        {step === 0 && (
          <form className="pop-in grid gap-6" onSubmit={(e) => { e.preventDefault(); go(1); }}>
            <h1 className="text-5xl sm:text-7xl">Who&rsquo;s visiting?</h1>
            {!!pets?.length && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {pets.map((p) => (
                  <button key={p.id} type="button" onClick={() => { setPetId(p.id); go(1); }}
                    className={`group flex flex-col items-center rounded-3xl border-2 p-4 hover:border-ink ${speciesOf(p.species).tint} ${petId === p.id ? "border-ink" : "border-transparent"}`}>
                    <span className="relative size-24 overflow-hidden rounded-full"><Photo name={worlds[p.species].photo} alt="" sizes="192px" /></span>
                    <span className="mt-1 font-display text-xl font-bold">{p.name}</span>
                  </button>
                ))}
                <button type="button" aria-expanded={petId === "new"} onClick={() => setPetId("new")} className="min-h-40 rounded-3xl border-2 border-dashed border-ink/60 p-4 font-bold hover:border-ink hover:bg-sky-soft">
                  Someone new
                </button>
              </div>
            )}
            {(!pets?.length || petId === "new") && (
              <>
                <Field label="Their name" name="name" required maxLength={40} autoComplete="off" value={draft.name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setDraft({ ...draft, name: e.target.value }); setPetId("new"); }} />
                <SpeciesPicker value={draft.species} onChange={(species) => { setDraft({ ...draft, species, color: speciesOf(species).color }); setPetId("new"); }} />
                {draft.species && <ColorPicker value={draft.color} onChange={(color) => setDraft({ ...draft, color })} />}
                <button className="btn-main justify-self-start px-10">Choose a service</button>
              </>
            )}
          </form>
        )}

        {step === 1 && who && (
          <div className="pop-in">
            <h1 className="mb-6 text-5xl sm:text-7xl">What would {who.name} like?</h1>
            <ul className="grid gap-3">
              {menu.map((s) => (
                <li key={s.slug}>
                  <button type="button" onClick={() => { setSlug(s.slug); setStart(null); go(2); }}
                    className={`flex w-full items-center gap-4 rounded-3xl border-2 p-5 text-left hover:border-ink ${speciesOf(who.species).tint} ${slug === s.slug ? "border-ink" : "border-transparent"}`}>
                    <span className="flex-1">
                      <span className="block font-display text-2xl font-extrabold">{s.name}</span>
                      <span className="mt-1 block">{s.tagline}</span>
                    </span>
                    <span className="text-right">
                      <span className="block font-display text-2xl font-extrabold">{money(s.price)}</span>
                      <span className="font-medium whitespace-nowrap">{s.kind === "daycare" ? "Full day" : duration(s.duration_min)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {step === 2 && who && service && (
          <div className="pop-in">
            <h1 className="mb-6 text-5xl sm:text-7xl">Pick a time</h1>
            {error && <div className="mb-4"><Problem error={error} /></div>}
            <SlotPicker key={service.slug} service={service} value={start} onChange={setStart} firstDate={query.get("date")} onWaitlist={waitlist} />
            <button type="button" className="btn-main px-10" disabled={!start} onClick={() => go(3)}>Review booking</button>
          </div>
        )}

        {step === 3 && who && service && start && (
          <div className="pop-in grid gap-6">
            <h1 className="text-5xl sm:text-7xl">{user ? "Look right?" : "Where do we send updates?"}</h1>
            {!user ? (
              <div className="max-w-md"><AuthForm /></div>
            ) : (
              <>
                {needsVaccines && (
                  <Field label={`${who.name}'s vaccinations are valid until`} type="date" min={day} required
                    value={vaccines || pet?.vaccines_expire_on || ""} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setVaccines(e.target.value)}
                    error={vaccinesOk ? undefined : "They need to be valid on the day of the visit."}
                    hint="Bring the certificate on the first visit so we can check it." />
                )}
                <Field area label="Anything special this time? (optional)" name="notes" maxLength={500} value={notes}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)} />
                <Problem error={error} />
                <div>
                  <button type="button" className="btn-main px-10 text-lg" disabled={busy || !vaccinesOk || !pets} onClick={confirm}>Book this visit</button>
                  <p className="mt-3">Pay at pickup. Move it online up to 24 hours before, or cancel any time.</p>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <aside className={`relative flex flex-col overflow-hidden p-5 transition-colors duration-700 sm:p-8 lg:sticky lg:top-0 lg:-mt-20 lg:h-svh lg:min-h-[40rem] lg:pt-28 ${who ? "" : "max-lg:hidden"}`} style={{ background: worlds[guest].color }}>
        <p className="self-start rounded-3xl rounded-bl-md bg-milk px-5 py-3 font-display text-xl font-bold" aria-live="polite">{said}</p>
        <Stage pet={guest} className="relative -mx-5 h-64 sm:-mx-8 lg:h-auto lg:flex-1" />
        {who && (
          <dl className="relative -mt-3 grid gap-1 rounded-3xl bg-milk p-5 text-lg">
            <div className="flex justify-between gap-3"><dt>Pet</dt><dd className="font-bold">{who.name}</dd></div>
            {service && <div className="flex justify-between gap-3"><dt>Service</dt><dd className="text-right font-bold">{service.name}</dd></div>}
            {start && (
              <div className="flex justify-between gap-3">
                <dt>When</dt>
                <dd className="text-right font-bold">{longDate(start)}<br />{service?.kind === "daycare" ? "All day" : clock(start)}</dd>
              </div>
            )}
            {service && (
              <div className="mt-2 flex items-baseline justify-between gap-3 border-t-2 border-ink/20 pt-3">
                <dt>{reward ? "With your 20% treat" : "Total"}</dt>
                <dd className="font-display text-3xl font-extrabold">{money(Number(service.price) * (reward ? 0.8 : 1))}</dd>
              </div>
            )}
          </dl>
        )}
      </aside>
    </div>
  );
}

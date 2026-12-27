"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errorOf, type ApiError, type Pet } from "@/lib/api";
import { isoDay } from "@/lib/format";
import { coatColors, speciesList, speciesOf, type Species } from "@/lib/pets";
import { worlds } from "@/lib/worlds";
import { PetFace } from "./PetFace";
import { Photo } from "./Photo";
import { Field, Problem } from "./ui";

export function SpeciesPicker({ value, onChange }: { value?: Species; onChange: (s: Species) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-bold">What kind of pet?</legend>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {speciesList.map((s) => (
          <label key={s.id} className={`group flex flex-col items-center rounded-3xl border-2 border-transparent p-3 text-center font-bold has-checked:border-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-teal ${s.tint}`}>
            <input type="radio" name="species" value={s.id} required className="sr-only" checked={value === s.id} onChange={() => onChange(s.id)} />
            <span className={`relative mb-1 size-20 overflow-hidden rounded-full transition-transform duration-300 ${value === s.id ? "scale-108" : ""}`}><Photo name={worlds[s.id].photo} alt="" sizes="160px" /></span>
            {s.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ColorPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-bold">Closest color</legend>
      <div className="flex flex-wrap gap-2">
        {coatColors.map((c, i) => (
          <label key={c} className="grid size-11 place-items-center rounded-full border-2 border-transparent has-checked:border-ink has-focus-visible:outline-3 has-focus-visible:outline-teal">
            <input type="radio" name="color" value={c} className="sr-only" aria-label={`Colour ${i + 1}`} checked={value === c} onChange={() => onChange(c)} />
            <span className="size-8 rounded-full border border-ink/40" style={{ background: c }} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function PetForm({ pet }: { pet?: Pet }) {
  const router = useRouter();
  const [species, setSpecies] = useState<Species | undefined>(pet?.species);
  const [color, setColor] = useState(pet?.color ?? speciesList[0].color);
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(false);
  const f = error?.fields ?? {};

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setError(undefined);
    try {
      await work();
      router.push("/account");
    } catch (err) {
      setError(errorOf(err));
      setBusy(false);
    }
  };

  const submit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(
      [...new FormData(e.currentTarget)].map(([k, v]) => [k, v === "" && ["birth_date", "weight_lb", "vaccines_expire_on"].includes(k) ? null : v]),
    );
    run(() => (pet ? api(`pets/${pet.id}`, "PATCH", data) : api("pets", "POST", data)));
  };

  const text = (name: keyof Pet, label: string, extra: React.ComponentProps<"input"> & { hint?: string } = {}) => (
    <Field label={label} name={name} defaultValue={pet?.[name] ?? ""} error={f[name]} {...extra} />
  );
  const vaccines: Partial<Record<Species, string>> = {
    dog: "Usually rabies, DHPP and Bordetella. Needed for daycare.",
    cat: "Usually rabies and FVRCP. Needed for day stays.",
    rabbit: "Ask your vet about RHDV2. Not required to visit.",
  };

  return (
    <form onSubmit={submit} className="grid items-start gap-10 lg:grid-cols-[18rem_1fr]">
      <div className={`grid place-items-center rounded-[2.5rem] p-8 transition-colors lg:sticky lg:top-28 ${speciesOf(species ?? "dog").tint}`}>
        <PetFace species={species ?? "dog"} color={color} className="w-full max-w-52" />
      </div>
      <div className="grid gap-5">
        <section className="grid gap-5 rounded-[2.5rem] bg-sky-soft p-6 sm:p-8">
          <h2 className="text-3xl">The basics</h2>
          {text("name", "Name", { required: true, maxLength: 40, autoComplete: "off" })}
          <SpeciesPicker value={species} onChange={(s) => { setSpecies(s); if (!pet) setColor(speciesOf(s).color); }} />
          {f.species && <p className="font-bold text-error">{f.species}</p>}
          <ColorPicker value={color} onChange={setColor} />
          <div className="grid gap-5 sm:grid-cols-3">
            {text("breed", "Breed or type", { maxLength: 60 })}
            {text("birth_date", "Birthday", { type: "date", max: isoDay() })}
            {text("weight_lb", "Weight (lb)", { type: "number", min: 0.1, max: 999, step: 0.1 })}
          </div>
        </section>
        <section className="grid gap-5 rounded-[2.5rem] bg-pink-soft p-6 sm:p-8">
          <h2 className="text-3xl">Keeping them safe</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {text("allergies", "Allergies", { maxLength: 300 })}
            {text("medications", "Medications", { maxLength: 300 })}
          </div>
          <Field area label="Anything we should know?" name="care_notes" defaultValue={pet?.care_notes} maxLength={1000} error={f.care_notes}
            hint="Worries, favorite things, how they feel about strangers or other animals." />
          {species && vaccines[species] && text("vaccines_expire_on", "Vaccinations valid until", { type: "date", hint: vaccines[species] })}
        </section>
        <section className="grid gap-5 rounded-[2.5rem] bg-butter/60 p-6 sm:grid-cols-2 sm:p-8">
          <h2 className="text-3xl sm:col-span-2">Just in case</h2>
          {text("vet_name", "Vet or clinic", { maxLength: 80 })}
          {text("vet_phone", "Vet phone", { type: "tel", maxLength: 30 })}
          {text("emergency_name", "Emergency contact", { maxLength: 80 })}
          {text("emergency_phone", "Emergency phone", { type: "tel", maxLength: 30 })}
        </section>
        <Problem error={error} />
        <div className="flex flex-wrap items-center gap-4">
          <button className="btn-main" disabled={busy}>{pet ? "Save changes" : "Add pet"}</button>
          {pet && !removing && <button type="button" className="link" onClick={() => setRemoving(true)}>Remove {pet.name}</button>}
          {pet && removing && (
            <span className="flex flex-wrap items-center gap-3 font-bold">
              Remove {pet.name}&rsquo;s profile?
              <button type="button" className="btn-soft" disabled={busy} onClick={() => run(() => api(`pets/${pet.id}`, "DELETE"))}>Remove</button>
              <button type="button" className="link" onClick={() => setRemoving(false)}>Keep</button>
            </span>
          )}
        </div>
      </div>
    </form>
  );
}

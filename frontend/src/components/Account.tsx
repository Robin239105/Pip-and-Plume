"use client";

import Link from "next/link";
import { ArrowRight, Plus, ShieldAlert, ShieldCheck } from "lucide-react";
import { useApi, type Booking, type Pet, type User } from "@/lib/api";
import { clock, isoDay, longDate, shortDate } from "@/lib/format";
import { speciesOf } from "@/lib/pets";
import { worlds } from "@/lib/worlds";
import { Standing } from "./Cutout";
import { Doodles, Fluff, PawTrail } from "./Doodles";
import { MyDetails } from "./MyDetails";
import { PetFace } from "./PetFace";
import { WorldCard } from "./Scene";
import { StampCard } from "./StampCard";
import { Loading, Problem } from "./ui";
import { stages, VisitTrack } from "./VisitTrack";

const label = (b: Booking) =>
  b.status === "cancelled" ? "Cancelled" : b.status === "no_show" ? "Missed" : stages.find((s) => s.status === b.status)!.label;

/** What matters most right now: a pet to collect, then one who's with us, then the next visit. */
const urgency: Booking["status"][] = ["ready", "in_care", "checked_in", "confirmed"];
const over = (b: Booking) => !urgency.includes(b.status);

const greeting = (b?: Booking) =>
  !b ? "Nothing booked yet. Shall we fix that?"
  : b.status === "ready" ? `${b.pet.name} is ready to come home!`
  : b.status === "confirmed" ? `${b.pet.name}\u2019s next visit is all set.`
  : `${b.pet.name} is with us right now.`;

/** The visit that matters most, with its pet looking over the top. */
function MainVisit({ booking: b }: { booking: Booking }) {
  return (
    <div className="relative">
      <div className="relative h-52 overflow-clip [container-type:size] max-lg:-mt-10 sm:h-72"><Standing species={b.pet.species} snug alt="" sizes="30rem" className="spring-up" /></div>
      <div className="relative rounded-[2.5rem] bg-milk p-6 shadow-[0_1.5rem_3rem_-1.6rem_rgb(23_56_59/0.4)] sm:p-8">
        <h2 className="text-3xl">{b.pet.name}: {b.service.name}</h2>
        <p className="mt-1 mb-6 text-lg font-medium">{longDate(b.start)}, {clock(b.start)}</p>
        <VisitTrack status={b.status} />
        <p className="mt-6 rounded-2xl bg-sky-soft px-4 py-3 font-bold" aria-live="polite">{b.updates.at(-1)?.message}</p>
        <Link href={`/visits/${b.id}`} className="btn-main mt-5 w-full">{b.status === "confirmed" ? "See or change this visit" : "Follow the visit"}<ArrowRight className="size-5" aria-hidden /></Link>
      </div>
    </div>
  );
}

/** Dogs and cats need vaccinations for daycare, so say where theirs stand. */
function Vaccines({ pet }: { pet: Pet }) {
  if (pet.species !== "dog" && pet.species !== "cat") return null;
  const ok = (pet.vaccines_expire_on ?? "") >= isoDay();
  const Icon = ok ? ShieldCheck : ShieldAlert;
  return (
    <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-milk px-3 py-1.5 text-sm font-bold">
      <Icon className={`size-4 shrink-0 ${ok ? "text-teal" : "text-error"}`} aria-hidden />
      {ok ? `Vaccines OK to ${shortDate(pet.vaccines_expire_on!)}` : pet.vaccines_expire_on ? "Vaccines have run out" : "Add vaccine date"}
    </p>
  );
}

export function Account({ user }: { user: User }) {
  const pets = useApi<Pet[]>("pets");
  const visits = useApi<Booking[]>("bookings", 15000);
  const [main, ...others] = (visits.data ?? []).filter((b) => !over(b)).sort((a, b) => urgency.indexOf(a.status) - urgency.indexOf(b.status));
  const past = visits.data?.filter(over).reverse() ?? [];

  if ((!pets.data && !pets.error) || (!visits.data && !visits.error)) return <Loading />;

  const mood = main?.pet.species ?? pets.data?.[0]?.species ?? "dog";
  const stampsLeft = 5 - user.reward_progress;
  return (
    <>
      <div className="relative isolate -mt-20 overflow-clip pt-20" style={{ background: worlds[mood].color }}>
        <Doodles pet={mood} />
        <div className="wrap relative grid items-center gap-x-14 pt-12 pb-20 lg:grid-cols-2 lg:pt-8 lg:pb-24">
          <div>
            <h1 className="text-[clamp(3.25rem,7vw,6rem)] leading-[0.95]">Hi {user.first_name}!</h1>
            <p className="mt-4 text-xl font-medium">{greeting(main)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/book" className="btn-soft px-8 text-lg">Book a visit</Link>
              {!pets.data?.length && <Link href="/account/pets/new" className="btn-soft text-lg">Add a pet</Link>}
            </div>
          </div>
          {main ? <MainVisit key={main.id} booking={main} /> : (
            <div className="relative -mb-20 h-72 overflow-clip [container-type:size] sm:h-96 lg:-mb-24"><Standing species={mood} snug alt="" sizes="40rem" className="spring-up" /></div>
          )}
        </div>
      </div>
      <Fluff color="var(--color-milk)" />

      <div className="wrap grid gap-16 py-14 sm:gap-20 sm:py-20">
        <Problem error={pets.error ?? visits.error} />
        {others.length > 0 && (
          <section>
            <h2 className="mb-6 text-5xl sm:text-6xl">Also coming up</h2>
            <ul className="grid gap-4 md:grid-cols-2">
              {others.map((b) => (
                <li key={b.id} className={`group relative flex items-center gap-4 rounded-[2rem] p-5 ${b.status === "ready" ? "bg-apricot" : speciesOf(b.pet.species).tint}`}>
                  <PetFace species={b.pet.species} color={b.pet.color} className="size-20" />
                  <div className="min-w-0 flex-1">
                    <span className="float-right ml-2 rounded-full bg-milk px-3 py-1 text-sm font-bold">{label(b)}</span>
                    <h3 className="text-2xl"><Link href={`/visits/${b.id}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-3 group-hover:underline-offset-4">{b.pet.name}: {b.service.name}</Link></h3>
                    <p className="mt-1 font-medium">{longDate(b.start)}, {clock(b.start)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <h2 className="mb-6 text-5xl sm:text-6xl">My pets</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pets.data?.map((p) => (
              <li key={p.id} className="grid"><WorldCard pet={p.species}>
                <h3 className="text-4xl">{p.name}</h3>
                <p className="text-lg font-medium">{p.breed || speciesOf(p.species).label}</p>
                <Vaccines pet={p} />
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/book?pet=${p.id}`} className="btn-soft" aria-label={`Book a visit for ${p.name}`}>Book</Link>
                  <Link href={`/account/pets/${p.id}`} className="btn-soft" aria-label={`See and edit ${p.name}'s profile`}>Profile</Link>
                </div>
              </WorldCard></li>
            ))}
            <li>
              <Link href="/account/pets/new" className="group flex h-full min-h-48 flex-col items-center justify-center gap-3 rounded-[2.5rem] border-3 border-dashed border-ink/30 p-6 text-center font-display text-3xl font-bold hover:border-ink hover:bg-sky-soft">
                <span className="grid size-16 place-items-center rounded-full bg-pink transition-transform group-hover:scale-110 group-hover:rotate-90"><Plus className="size-8" aria-hidden /></span>
                Add a pet
              </Link>
            </li>
          </ul>
        </section>

        <PawTrail className="text-pink" />

        <div className="grid items-start gap-4 lg:grid-cols-2">
          <section className="grid content-start gap-5 rounded-[2.5rem] bg-butter p-6 sm:p-8">
            <h2 className="text-4xl">Your stamps</h2>
            <p className="text-lg">
              {stampsLeft <= 0 ? "Your next booking is 20% off. It comes off automatically." : `${stampsLeft} more ${stampsLeft === 1 ? "visit" : "visits"} until 20% off.`}
            </p>
            <StampCard stamps={user.reward_progress} />
          </section>
          <MyDetails user={user} />
        </div>

        {past.length > 0 && (
          <section>
            <h2 className="mb-6 text-5xl sm:text-6xl">Past visits</h2>
            <ul className="grid gap-3">
              {past.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[1.75rem] bg-sky-soft px-5 py-4">
                  <PetFace species={b.pet.species} color={b.pet.color} className="size-14" />
                  <div className="flex-1 basis-48">
                    <Link href={`/visits/${b.id}`} className="text-lg font-bold underline-offset-4 hover:underline">{b.pet.name}: {b.service.name}</Link>
                    <p>{shortDate(b.start)}{b.status === "picked_up" ? "" : `, ${label(b).toLowerCase()}`}</p>
                  </div>
                  {b.status === "picked_up" && !b.review && <Link href={`/visits/${b.id}`} className="link px-2 py-2">Leave a review</Link>}
                  {pets.data?.some((p) => p.id === b.pet.id) && (
                    <Link href={`/book?pet=${b.pet.id}&service=${b.service.slug}`} className="btn-soft">Book again</Link>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}

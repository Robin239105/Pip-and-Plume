import Link from "next/link";
import { getReviews } from "@/lib/services";
import { faqs } from "@/lib/faqs";
import { site } from "@/lib/site";
import type { Species } from "@/lib/pets";
import { Peek } from "../Cutout";
import { Fluff } from "../Doodles";
import { JellyPhoto } from "../JellyPhoto";
import { WorldCard } from "../Scene";

const facts: [Species, string, string][] = [
  ["small", "Every kind of pet", "Big, small, furry or feathered. All of them get a proper welcome."],
  ["bird", "Separate rooms", "Cats and birds never wait beside dogs."],
  ["cat", "Updates all the way", "Including the one you want: “ready for pickup”."],
  ["rabbit", "Easy to change", "Move a visit online up to 24 hours before."],
];

export function Facts() {
  return (
    <ul className="grid gap-4 px-4 pt-6 sm:grid-cols-2 lg:grid-cols-4">
      {facts.map(([pet, k, v]) => (
        <li key={k} className="rise grid">
          <WorldCard pet={pet}><h2 className="text-4xl">{k}</h2><p className="mt-2 text-lg font-medium">{v}</p></WorldCard>
        </li>
      ))}
    </ul>
  );
}

const promises = [
  ["We stop when they say stop", "Ears, tails and breathing tell us plenty. If a pet has had enough, we pause, and a half-finished trim is fine."],
  ["We know them before they arrive", "Allergies, sore spots, fears and favorite things are on their profile, so everyone caring for them can see."],
  ["We check vaccinations", "Dogs and cats need to be up to date on the day of a daycare visit. No exceptions."],
  ["We leave vet jobs to vets", "No sedation, no rabbit baths, no cutting out tight mats. If we spot something, we call you."],
];

export function GentleHands() {
  return (
    <>
    <Fluff color="var(--color-mint)" />
    <section className="bg-mint">
      <div className="grid items-center lg:grid-cols-2">
        <JellyPhoto name="blowDry" pet="dog" />
        <div className="flex flex-col justify-center px-5 py-16 sm:px-12 lg:px-20">
          <h2 className="big">Handled the way you would</h2>
          <dl className="mt-10 grid gap-7">
            {promises.map(([k, v]) => <div key={k}><dt className="font-display text-3xl font-extrabold">{k}</dt><dd className="mt-1 text-lg font-medium">{v}</dd></div>)}
          </dl>
          <Link href="/policies" className="btn-soft mt-9 self-start">Read our health rules</Link>
        </div>
      </div>
    </section>
    </>
  );
}

const day = [
  ["8am", "Drop-off, a sniff around and a slow hello"],
  ["Morning", "Garden play in small, matched groups"],
  ["Midday", "Lunch from home, then lights down for a nap"],
  ["Afternoon", "Round two, or a cuddle for the quieter ones"],
  ["By 6pm", "Pickup, with one tired and happy dog"],
];

export function DaycareDay() {
  return (
    <>
    <Fluff color="var(--color-lilac)" />
    <section className="bg-lilac">
      <div className="grid items-center lg:grid-cols-2 lg:py-10">
        <JellyPhoto name="friends" pet="dog" />
        <div className="px-5 pb-20 sm:px-12 lg:py-16 lg:pr-20 lg:pl-6">
          <h2 className="big">A day at daycare</h2>
          <ol className="mt-7 grid gap-2.5">
            {day.map(([t, x]) => (
              <li key={t} className="grid grid-cols-[6.5rem_1fr] items-center gap-4 rounded-3xl bg-milk py-3.5 pr-5 pl-4 text-lg font-medium sm:text-xl">
                <strong className="font-display">{t}</strong><span>{x}</span>
              </li>
            ))}
          </ol>
          <Link href="/book?species=dog&service=dog-playday" className="btn-main mt-6">Book a playday</Link>
        </div>
      </div>
    </section>
    <Fluff color="var(--color-milk)" />
    </>
  );
}

/** Only ever shows reviews real customers wrote and staff approved. Hidden until there are some. */
export async function Reviews() {
  const reviews = await getReviews();
  if (!reviews.length) return null;
  return (
    <section className="wrap pt-20 sm:pt-28">
      <h2 className="big mb-10">Kind words from pet people</h2>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((r) => (
          <li key={r.id} className="rise flex flex-col rounded-[2rem] bg-sky-soft p-7">
            <p className="text-xl tracking-widest text-teal" role="img" aria-label={`${r.rating} out of 5 stars`}>{"★".repeat(r.rating)}<span className="text-ink/25">{"★".repeat(5 - r.rating)}</span></p>
            <blockquote className="mt-3 flex-1 text-xl leading-relaxed">{r.text}</blockquote>
            <p className="mt-5"><strong>{r.owner} and {r.pet}</strong><br />{r.service}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FaqList({ items = faqs }: { items?: typeof faqs }) {
  return items.map(([q, a]) => (
    <details key={q} className="group mb-3 rounded-[1.75rem] bg-sky-soft px-5 open:bg-pink-soft sm:px-7">
      <summary className="flex list-none items-center justify-between gap-4 rounded-xl py-4 font-display text-xl font-bold sm:text-2xl [&::-webkit-details-marker]:hidden">
        {q}<span aria-hidden="true" className="text-3xl transition-transform duration-200 group-open:rotate-45">+</span>
      </summary>
      <p className="pb-6 text-lg leading-relaxed">{a}</p>
    </details>
  ));
}

export function Questions() {
  return (
    <section className="relative grid items-center lg:grid-cols-2">
      <JellyPhoto name="yawningCat" pet="cat" tint="text-butter" />
      <div className="flex flex-col justify-center px-5 py-16 sm:px-12 lg:px-20">
        <h2 className="big mb-6">Before you ask</h2>
        <FaqList items={faqs.slice(0, 5)} />
        <Link href="/faq" className="btn-soft mt-8 self-start">All questions</Link>
      </div>
    </section>
  );
}

export function VisitUs() {
  return (
    <>
    <div className="relative h-52 sm:h-64"><Peek who="puss" className="right-[2vw] w-[26rem] sm:w-[34rem]" /></div>
    <Fluff color="var(--color-butter)" />
    <section className="bg-butter">
      <div className="grid items-center lg:grid-cols-2">
        <div className="flex flex-col justify-center px-5 py-16 sm:px-12 lg:px-20 lg:py-24">
          <h2 className="big">Bring them over</h2>
          <dl className="mt-8 grid gap-5 text-xl">
            <div><dt className="font-bold">Find us</dt><dd>{site.address}</dd></div>
            <div><dt className="font-bold">Open</dt><dd>{site.hours}. Closed Sunday.</dd></div>
            <div><dt className="font-bold">Call</dt><dd><a className="underline decoration-2 underline-offset-4 hover:decoration-4" href={`tel:${site.phone.replace(/\D/g, "")}`}>{site.phone}</a></dd></div>
          </dl>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/book" className="btn-soft px-8 text-lg">Book a visit</Link>
            <Link href="/contact" className="btn border-ink bg-transparent hover:bg-milk/40">Ask us something</Link>
          </div>
        </div>
        <JellyPhoto name="reunion" pet="dog" />
      </div>
    </section>
    </>
  );
}

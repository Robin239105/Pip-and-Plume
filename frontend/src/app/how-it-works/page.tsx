import type { Metadata } from "next";
import Link from "next/link";
import { VisitStory } from "@/components/home/VisitStory";
import { Doodles, Fluff, PawTrail } from "@/components/Doodles";
import { Peek } from "@/components/Cutout";
import { Scene, WorldCard } from "@/components/Scene";
import type { Species } from "@/lib/pets";

export const metadata: Metadata = { title: "How it works", description: "From booking to the ready-for-pickup update, here's how a visit goes." };

const bring: [Species, string, string][] = [
  ["dog", "Dogs", "A lead, any medication and proof of vaccination on the first visit."],
  ["cat", "Cats", "A secure carrier with something that smells like home."],
  ["bird", "Birds", "Their travel cage, their usual food and a favorite toy."],
  ["rabbit", "Rabbits and small pets", "A carrier with hay, plus the vegetables they already eat."],
];

export default function HowItWorks() {
  return (
    <>
      <Scene pet="dog" word="HOORAY" title="From hello to home again" below="var(--color-sky)"><p>Here&rsquo;s how a visit goes, and what you&rsquo;ll hear from us along the way.</p></Scene>
      <section className="bg-sky"><div className="wrap py-10"><VisitStory /></div></section>
      <Fluff color="var(--color-milk)" />
      <section className="pt-14 pb-24">
        <PawTrail className="mb-14 text-apricot" />
        <h2 className="big mb-10 px-5 text-center">What to bring</h2>
        <ul className="grid gap-4 px-4 sm:grid-cols-2 lg:grid-cols-4">
          {bring.map(([pet, name, text]) => (
            <li key={pet} className="grid"><WorldCard pet={pet}><h3 className="text-4xl">{name}</h3><p className="mt-2 text-lg font-medium">{text}</p></WorldCard></li>
          ))}
        </ul>
      </section>
      <Fluff color="var(--color-mint)" />
      <section className="relative isolate grid justify-items-center overflow-clip bg-mint px-5 pt-24 pb-[19rem] text-center sm:pb-[25rem]">
        <Doodles pet="dog" />
        <Peek who="terrier" className="left-1/2 -ml-[17.5rem] w-[30rem] sm:-ml-[21.5rem] sm:w-[36rem]" />
        <div className="relative"><h2 className="big">Ready when they are</h2><Link href="/book" className="btn-main mt-8 px-8 text-lg">Book a visit</Link></div>
      </section>
    </>
  );
}

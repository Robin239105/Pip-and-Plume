import type { Metadata } from "next";
import Link from "next/link";
import { House } from "@/components/home/House";
import { Mark } from "@/components/Logo";
import { Fluff, PawTrail } from "@/components/Doodles";
import { JellyPhoto } from "@/components/JellyPhoto";
import { Scene } from "@/components/Scene";

export const metadata: Metadata = { title: "About", description: "Why we built a grooming and daycare house for every kind of pet." };

const promises = [
  ["We go at their speed", "If a pet has had enough, we stop. A half-finished haircut beats a frightened animal."],
  ["Everyone gets their own room", "Cats don't wait beside dogs, and birds don't share air with either. Calm starts with the building."],
  ["We say no when we should", "No rabbit baths. No sedation. No cutting out tight mats on a cat. Some jobs belong to a vet, and we'll tell you."],
  ["You always know what's happening", "Updates during the visit, and a clear message when they're ready."],
];

export default function About() {
  return (
    <>
      <Scene pet="cat" word="HOME" title="A house where every pet is the favorite" below="var(--color-sky)">
        <p>Most groomers are built for dogs. We wanted a place where a budgie, a grumpy tabby and a muddy retriever could all have a good day.</p>
      </Scene>
      <section className="bg-sky"><div className="wrap grid items-center gap-10 py-20 sm:py-28 md:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div className="idle-small mx-auto w-64 lg:w-96"><Mark className="w-full" /></div>
        <div>
          <h2 className="big">Meet Pip</h2>
          <p className="mt-4 max-w-2xl text-xl leading-relaxed">Pip has cat ears, a beak, a round belly and one very fancy feather. Nobody is sure what Pip is, and nobody minds. That&rsquo;s the whole idea: come as you are, whatever you are.</p>
        </div>
      </div></section>
      <Fluff color="var(--color-pink)" />
      <section className="bg-pink">
        <div className="grid items-center lg:grid-cols-2">
          <JellyPhoto name="groomer" pet="dog" />
          <div className="flex flex-col justify-center px-5 py-16 sm:px-12 lg:px-20">
          <h2 className="big mb-10">What we promise</h2>
          <dl className="grid gap-7">
            {promises.map(([k, v]) => <div key={k}><dt className="font-display text-3xl font-extrabold">{k}</dt><dd className="mt-1 text-lg font-medium">{v}</dd></div>)}
          </dl>
          </div>
        </div>
      </section>
      <Fluff color="var(--color-milk)" />
      <PawTrail className="mt-14 text-apricot" />
      <section className="wrap py-16 sm:py-20">
        <h2 className="big mb-12">Look around</h2>
        <House />
        <Link href="/book" className="btn-main mt-12 px-8">Book a visit</Link>
      </section>
    </>
  );
}

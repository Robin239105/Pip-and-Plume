import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Scene } from "@/components/Scene";
import { Loading } from "@/components/ui";
import { guides } from "@/lib/guides";
import { speciesOf } from "@/lib/pets";

export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const g = guides.find((x) => x.slug === slug);
  return g ? { title: g.title, description: g.intro } : {};
}

export default function Page({ params }: PageProps<"/guides/[slug]">) {
  return <Suspense fallback={<Loading />}><Article params={params} /></Suspense>;
}

async function Article({ params }: Pick<PageProps<"/guides/[slug]">, "params">) {
  const { slug } = await params;
  const g = guides.find((x) => x.slug === slug);
  if (!g) notFound();
  const pet = speciesOf(g.species);
  return (
    <article>
      <Scene pet={g.species} title={g.title}><p>{g.intro}</p></Scene>
      <div className="mx-auto max-w-3xl px-5 py-16 text-xl leading-relaxed sm:py-24">
        {g.parts.map((p) => <section key={p.heading} className="mb-12"><h2 className="mb-3 text-4xl sm:text-5xl">{p.heading}</h2><p>{p.text}</p></section>)}
        <section className="rounded-[2.5rem] bg-pink p-7 sm:p-10"><h2 className="mb-2 text-4xl">When to call a vet</h2><p>{g.callVet}</p></section>
        <p className="mt-6 text-base">General care tips, not veterinary advice.</p>
        <Link href={`/book?species=${g.species}`} className="btn-main mt-8">Book for my {pet.label.toLowerCase()}</Link>
      </div>
    </article>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Doodle, Fluff } from "@/components/Doodles";
import { JellyPhoto } from "@/components/JellyPhoto";
import { Scene } from "@/components/Scene";
import { Loading } from "@/components/ui";
import { duration, money } from "@/lib/format";
import { speciesOf } from "@/lib/pets";
import { servicePhoto } from "@/lib/photos";
import { getServices } from "@/lib/services";

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }));
}

const find = async (params: Promise<{ slug: string }>) => {
  const { slug } = await params;
  return (await getServices()).find((s) => s.slug === slug);
};

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const service = await find(params);
  return service ? { title: service.name, description: service.tagline } : {};
}

export default function Page({ params }: PageProps<"/services/[slug]">) {
  return <Suspense fallback={<Loading />}><ServiceDetail params={params} /></Suspense>;
}

async function ServiceDetail({ params }: Pick<PageProps<"/services/[slug]">, "params">) {
  const s = await find(params);
  if (!s) notFound();
  const facts = [
    ["Price", money(s.price)],
    ["Time", s.kind === "daycare" ? "Full day, 8am to 6pm" : `About ${duration(s.duration_min)}`],
    ["For", s.species.map((x) => speciesOf(x).plural.toLowerCase()).join(", ")],
    ...(s.kind === "groom" && s.rebook_weeks ? [["Come back", `Every ${s.rebook_weeks} weeks or so`]] : []),
  ];
  return (
    <>
      <Scene pet={s.species[0]} title={s.name}>
        <p>{s.tagline}</p>
        <Link href={`/book?species=${s.species[0]}&service=${s.slug}`} className="btn-main mt-6 px-8 text-lg lg:bg-milk">Book this for {money(s.price)}</Link>
      </Scene>
      <section className="grid items-center lg:grid-cols-2">
        <JellyPhoto name={servicePhoto(s)} pet={s.species[0]} tint="text-pink" />
        <div className="flex flex-col justify-center px-5 py-16 sm:px-12 lg:px-20">
          <p className="text-xl leading-relaxed font-medium sm:text-2xl">{s.description}</p>
          <dl className="mt-8 border-t-2 border-ink/15 text-lg">
            {facts.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-6 border-b-2 border-ink/15 py-4">
                <dt>{k}</dt><dd className="text-right font-display text-xl font-bold sm:text-2xl">{v}</dd>
              </div>
            ))}
          </dl>
          {s.needs_vaccines_for.length > 0 && (
            <p className="mt-8 text-lg">
              {s.needs_vaccines_for.map((x) => speciesOf(x).plural).join(" and ")} need up-to-date vaccinations on the day. <Link href="/policies" className="link">See the health rules</Link>
            </p>
          )}
        </div>
      </section>
      <Fluff color="var(--color-pink)" />
      <section className="bg-pink py-20 sm:py-28">
        <div className="wrap">
          <h2 className="big mb-10">What&rsquo;s included</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {s.includes.map((x) => <li key={x} className="flex items-center gap-4 rounded-3xl bg-milk px-5 py-4 font-display text-xl font-bold sm:text-2xl"><Doodle shape="paw" className="w-8 shrink-0 text-apricot" />{x}</li>)}
          </ul>
          <Link href={`/book?species=${s.species[0]}&service=${s.slug}`} className="btn-soft mt-10 px-8 text-lg">Pick a time</Link>
        </div>
      </section>
    </>
  );
}

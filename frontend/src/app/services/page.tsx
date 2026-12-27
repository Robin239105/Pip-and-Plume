import type { Metadata } from "next";
import { ServiceCard } from "@/components/ServiceCard";
import { Scene } from "@/components/Scene";
import { getServices } from "@/lib/services";

export const metadata: Metadata = { title: "Services and prices", description: "Grooming, nail trims and daycare for dogs, cats, birds, rabbits and small pets, with prices." };

export default async function Services() {
  const services = await getServices();
  return (
    <>
      <Scene pet="rabbit" word="FLUFF" title="Something for every coat, claw and feather">
        <p>The price you see is where most pets land. If a coat needs much more time, we&rsquo;ll ring you before we start.</p>
      </Scene>
      <div className="grid gap-20 px-4 py-16 sm:py-24">
        {(["groom", "daycare"] as const).map((kind) => (
          <section key={kind}>
            <h2 className="big mb-8 px-3 sm:px-8">{kind === "groom" ? "Grooming" : "Daycare"}</h2>
            <div className={`grid gap-x-4 gap-y-8 sm:grid-cols-2 ${kind === "groom" ? "lg:grid-cols-3" : ""}`}>
              {services.filter((s) => s.kind === kind).map((s) => <ServiceCard key={s.slug} service={s} />)}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

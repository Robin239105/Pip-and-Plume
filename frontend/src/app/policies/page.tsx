import type { Metadata } from "next";
import { Fragment } from "react";
import { Fluff } from "@/components/Doodles";
import { Scene } from "@/components/Scene";

export const metadata: Metadata = { title: "Health and booking rules", description: "Vaccinations, cancellations, late arrivals and how we use your details." };

const rules: [string, string[]][] = [
  ["Health", [
    "Dogs and cats need vaccinations that are valid on the day of a daycare visit. Please bring the certificate the first time.",
    "If your pet is coughing, sneezing, has an upset stomach or isn't eating, keep them home and move the visit.",
    "We don't sedate pets, bathe rabbits, reshape beaks or cut out severe mats. Those need a vet.",
    "Dogs new to daycare have a slow introduction. If group play isn't right for them, we'll say so.",
  ]],
  ["Bookings", [
    "You can move a visit online until 24 hours before it starts, and cancel any time before drop-off.",
    "If you're running more than 15 minutes late for grooming, call us. We may need to shorten the visit or find a new time.",
    "Daycare drop-off starts at 8am and pickup is by 6pm.",
    "Prices are for a typical coat. We'll always check with you before doing anything that costs more.",
  ]],
  ["Your details", [
    "We keep your contact details, your pets' profiles and visit history so we can care for them safely.",
    "Our team can see allergies, medications, notes and emergency contacts. We don't sell your information.",
    "To have your account deleted, send us a message from the contact page.",
  ]],
];

export default function Policies() {
  return (
    <>
      <Scene pet="cat" word="RULES" title="The house rules"><p>Short, plain and here to keep everyone safe.</p></Scene>
      {rules.map(([title, items], i) => (
          <Fragment key={title}>
          {i > 0 && <Fluff color={["", "var(--color-pink)", "var(--color-sky)"][i]} />}
          <section className={["bg-milk", "bg-pink", "bg-sky"][i]}>
            <div className="wrap grid gap-8 py-16 sm:py-24 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <h2 className="big">{title}</h2>
            <ul className="text-xl leading-relaxed font-medium">{items.map((x) => <li key={x} className={`mb-3 rounded-[1.75rem] px-6 py-4 ${i ? "bg-white/70" : "bg-sky/50"}`}>{x}</li>)}</ul>
            </div>
          </section>
          </Fragment>
        ))}
    </>
  );
}

import Link from "next/link";
import { cacheLife } from "next/cache";
import { site } from "@/lib/site";
import { Crowd } from "./Cutout";
import { Doodles, Fluff } from "./Doodles";
import { Logo } from "./Logo";

const groups = [
  { title: "Visit us", links: [["/book", "Book a visit"], ["/services", "Services and prices"], ["/how-it-works", "How it works"], ["/policies", "Health and booking rules"]] },
  { title: "Get to know us", links: [["/about", "About"], ["/guides", "Care guides"], ["/faq", "Questions"], ["/contact", "Contact"], ["/play", "Play garden"], ["/credits", "Photo credits"]] },
];

async function Year() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export function Footer() {
  return (
    <footer className="mt-auto bg-milk">
      <Fluff color="var(--color-pink)" />
      {/* Everyone turns up to say goodbye. */}
      <div aria-hidden="true" className="relative h-[20.5rem] overflow-hidden bg-pink [container-type:inline-size] [view-timeline:--goodbye] sm:h-[31vw]">
        <Doodles pet="cat" />
        <p className="absolute inset-x-0 top-8 text-center font-display text-[25cqw] leading-[0.86] font-extrabold text-milk [text-shadow:0_0.02em_0_#ef6f95,0_0.04em_0_#ef6f95,0_0.06em_0_#ef6f95] sm:top-[2.5cqw] sm:text-[14cqw] sm:whitespace-nowrap">
          See you <br className="sm:hidden" />soon!
        </p>
        <div className="absolute inset-y-0 left-1/2 w-[max(100%,45rem)] -translate-x-1/2 [container-type:inline-size]">
          <Crowd climb />
        </div>
      </div>

      <Fluff color="var(--color-sky)" />
      <div className="relative bg-sky">
        <div className="wrap grid gap-10 pt-14 pb-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-lg font-medium">{site.tagline}</p>
            <address className="mt-4 leading-7 not-italic">
              {site.address}<br />{site.hours}<br />
              <a className="font-bold underline underline-offset-4" href={`tel:${site.phone.replace(/\D/g, "")}`}>{site.phone}</a>
            </address>
            <Link href="/book" className="btn-main mt-6 px-8 text-lg">Book a visit</Link>
          </div>
          {groups.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h2 className="text-2xl">{g.title}</h2>
              <ul className="mt-3">
                {g.links.map(([href, label]) => (
                  <li key={href}><Link href={href} className="inline-block py-2 font-medium decoration-teal decoration-2 underline-offset-4 hover:underline">{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="wrap">
          <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-ink/20 py-6">
            <p>&copy; <Year /> {site.name}. All rights reserved.</p>
            <p>Developed by <a href="https://alaminrobin.com" target="_blank" rel="noopener" className="font-bold underline decoration-teal decoration-2 underline-offset-4 hover:decoration-4">Al Amin Robin</a></p>
          </div>
        </div>
      </div>
    </footer>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import type { PhotoName } from "@/lib/photos";
import { PetFace } from "../PetFace";
import { Photo } from "../Photo";
import { stages, VisitTrack } from "../VisitTrack";

const story: { time: string; text: string; title: string; body: string; photo: PhotoName }[] = [
  { time: "Tuesday, 6:12 PM", text: "You're booked in. We can't wait to meet Milo!", photo: "terrier", title: "Book in about a minute", body: "Tell us who's coming, choose a service and pick a time that's really free. We'll remind you three days before, and again the day before." },
  { time: "Friday, 9:01 AM", text: "Milo has arrived and is settling in.", photo: "reunion", title: "Drop off, no clipboard", body: "Their profile already tells us about allergies, quirks, favorite toys and who to call." },
  { time: "Friday, 9:40 AM", text: "Bath done! Milo tried to eat the bubbles.", photo: "towelDry", title: "Peek in while you're out", body: "Your groomer sends little notes as the visit goes, so you never have to wonder." },
  { time: "Friday, 11:05 AM", text: "Milo is ready for pickup! Come on over.", photo: "towelHat", title: "Know the moment they're ready", body: "You get a “ready for pickup” update by email and on your visit page. No guessing, no waiting around." },
  { time: "Friday, 11:32 AM", text: "Milo is heading home. Thanks for visiting!", photo: "running", title: "Come back when it's time", body: "We'll nudge you when they're due again. One tap books the same thing." },
];

/** The visit page, played through step by step as you scroll. */
export function VisitStory() {
  const [at, setAt] = useState(0);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setAt(steps.current.indexOf(e.target as HTMLLIElement))),
      { rootMargin: "-48% 0px -48% 0px" },
    );
    steps.current.forEach((s) => s && watch.observe(s));
    return () => watch.disconnect();
  }, []);

  return (
    <div className="grid gap-x-14 lg:grid-cols-2">
      <div className="top-28 z-10 self-start max-lg:sticky max-lg:top-24 lg:sticky lg:py-[14vh]">
        <figure className="rounded-[2.5rem] bg-milk p-5 shadow-[0_24px_60px_-34px_#17383b] sm:p-8">
          <div className="flex items-center gap-4">
            <PetFace species="dog" className="size-14 sm:size-20" />
            <div>
              <p className="font-display text-xl font-extrabold sm:text-2xl">Milo&rsquo;s Full Fluff</p>
              <p className="font-medium">Friday, 9:00 AM</p>
            </div>
          </div>
          <div className="mt-6"><VisitTrack status={stages[at].status} /></div>
          <div className="mt-6 hidden min-h-56 flex-col-reverse justify-end gap-2 sm:flex">
            {story.slice(Math.max(at - 1, 0), at + 1).map((s, i, shown) => (
              <div key={s.time} className={`pop-in rounded-3xl px-5 py-3.5 ${i === shown.length - 1 ? "bg-apricot-soft" : "bg-sky-soft"}`}>
                <p className="font-bold">{s.text}</p>
                <p className="text-sm">{s.time}</p>
              </div>
            ))}
          </div>
          <figcaption className="mt-4 text-sm">An example visit</figcaption>
        </figure>
      </div>
      <ol>
        {story.map((s, i) => (
          <li key={s.title} ref={(el) => { steps.current[i] = el; }}
            className={`flex min-h-[38vh] flex-col justify-center max-lg:py-6 transition-opacity duration-300 lg:min-h-[72vh] ${i === at ? "" : "opacity-60"}`}>
            <div className="relative mb-5 aspect-[16/10] w-full max-lg:hidden max-w-lg overflow-hidden rounded-[2.5rem] border-[0.6rem] border-milk odd:rotate-1 shadow-[0_1.4rem_2.6rem_-1.6rem_#17383b80]"><Photo name={s.photo} alt="" sizes="(max-width: 1024px) 100vw, 512px" /></div>
            <h3 className="text-3xl sm:text-4xl">{s.title}</h3>
            <p className="mt-3 max-w-md text-lg">{s.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

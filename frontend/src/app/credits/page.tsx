import type { Metadata } from "next";
import { Scene } from "@/components/Scene";
import { photos } from "@/lib/photos";

export const metadata: Metadata = { title: "Photo credits" };

export default function Credits() {
  return (
    <>
      <Scene pet="small" word="THANKS" title="Thank you, photographers"><p>The animals on this site were photographed by these people, who share their work on Unsplash.</p></Scene>
      <ul className="wrap grid gap-3 py-16 text-lg sm:grid-cols-2">
        {Object.values(photos).map((p) => (
          <li key={p.page} className="rounded-[1.5rem] bg-sky/50 px-6 py-3">
            <a href={`https://unsplash.com/photos/${p.page}`} className="link">{p.alt}</a>, by {p.by}
          </li>
        ))}
      </ul>
    </>
  );
}

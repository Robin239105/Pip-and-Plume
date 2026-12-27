import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/home/sections";
import { Scene } from "@/components/Scene";

export const metadata: Metadata = { title: "Questions", description: "Answers about bookings, health rules, payments and pickup." };

export default function Faq() {
  return (
    <>
      <Scene pet="bird" word="ASK US" title="Good questions"><p>Bookings, health rules, payments and pickup. Tap one to see the answer.</p></Scene>
      <div className="mx-auto max-w-4xl px-5 py-16 sm:py-24">
        <FaqList />
        <p className="mt-10 text-lg">Something else? <Link href="/contact" className="link">Send us a message</Link></p>
      </div>
    </>
  );
}

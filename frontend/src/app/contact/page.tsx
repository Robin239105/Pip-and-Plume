import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { Scene } from "@/components/Scene";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: `Find ${site.name}, call us or send a message.` };

export default function Contact() {
  return (
    <>
      <Scene pet="dog" word="HELLO" title="Come say hi"><p>For anything urgent about a pet who&rsquo;s with us today, please call.</p></Scene>
      <div className="wrap grid items-start gap-12 py-16 sm:py-24 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        <div><h2 className="big mb-8">Send a message</h2><ContactForm /></div>
        <address className="flex flex-col rounded-[2.5rem] bg-butter p-8 text-xl leading-9 font-medium not-italic sm:p-12">
          <h2 className="mb-2 text-5xl">Find us</h2>
          {site.address}<br />{site.hours}
          <h2 className="mt-10 mb-2 text-5xl">Call us</h2>
          <a className="self-start font-bold underline decoration-2 underline-offset-4 hover:decoration-4" href={`tel:${site.phone.replace(/\D/g, "")}`}>{site.phone}</a>
        </address>
      </div>
    </>
  );
}

"use client";

import { useState } from "react";
import { api, errorOf, type ApiError } from "@/lib/api";
import { PetFace } from "./PetFace";
import { Field, Problem } from "./ui";

export function ContactForm() {
  const [error, setError] = useState<ApiError>();
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  if (state === "sent") {
    return (
      <div role="status" className="pop-in rounded-[2rem] bg-leaf-soft p-8 text-center">
        <PetFace species="bird" className="mx-auto size-32" />
        <h2 className="mt-2 text-4xl">Message delivered</h2>
        <p className="mt-2 text-lg">Our fastest bird is on it. We&rsquo;ll reply by email.</p>
      </div>
    );
  }
  return (
    <form className="grid gap-5" onSubmit={async (e) => {
      e.preventDefault();
      setState("busy");
      setError(undefined);
      try {
        await api("contact", "POST", Object.fromEntries(new FormData(e.currentTarget)));
        setState("sent");
      } catch (err) {
        setError(errorOf(err));
        setState("idle");
      }
    }}>
      <Field label="Your name" name="name" required maxLength={80} autoComplete="name" error={error?.fields.name} />
      <Field label="Email" name="email" type="email" required autoComplete="email" error={error?.fields.email} />
      <Field area label="Message" name="message" rows={6} required maxLength={2000} error={error?.fields.message} />
      <Problem error={error} shown={["name", "email", "message"]} />
      <button className="btn-main justify-self-start px-8" disabled={state === "busy"}>Send message</button>
    </form>
  );
}

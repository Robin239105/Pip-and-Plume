"use client";

import { useState } from "react";
import { api, errorOf, type ApiError, type Booking } from "@/lib/api";
import { Field, Problem } from "./ui";

/** Ask for a review once the pet is home. */
export function ReviewForm({ booking, onSaved }: { booking: Booking; onSaved: () => void }) {
  const [rating, setRating] = useState(0);
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);

  if (booking.review) {
    return (
      <div className="mb-10 rounded-[2rem] bg-leaf-soft p-6">
        <h2 className="text-2xl">Thank you for your review</h2>
        <p className="mt-2 text-lg">{booking.review.text}</p>
      </div>
    );
  }

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = new FormData(e.currentTarget).get("text");
    setBusy(true);
    setError(undefined);
    try {
      await api(`bookings/${booking.id}/review`, "POST", { rating, text });
      onSaved();
    } catch (e) {
      setError(errorOf(e));
    }
    setBusy(false);
  };

  return (
    <form onSubmit={save} className="mb-10 grid gap-4 rounded-[2rem] bg-sky-soft p-6">
      <fieldset>
        <legend className="font-display text-2xl font-extrabold">How was {booking.pet.name}&rsquo;s visit?</legend>
        <div className="mt-2 flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className={`grid size-12 cursor-pointer place-items-center rounded-full text-4xl leading-none has-focus-visible:outline-3 has-focus-visible:outline-teal ${n <= rating ? "text-teal" : "text-ink/30"}`}>
              <input type="radio" name="rating" required className="sr-only" checked={rating === n} onChange={() => setRating(n)} aria-label={`${n} out of 5`} />
              <span aria-hidden="true">★</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field area name="text" label="Tell other pet people" required maxLength={500} error={error?.fields.text} hint={`We may show this on our site with your first name and ${booking.pet.name}'s name.`} />
      <Problem error={error} shown={["text"]} />
      <button className="btn-main justify-self-start" disabled={busy}>Send review</button>
    </form>
  );
}

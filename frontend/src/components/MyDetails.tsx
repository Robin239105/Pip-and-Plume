"use client";

import { useState } from "react";
import { api, errorOf, type ApiError, type User } from "@/lib/api";
import { useSession } from "./Session";
import { Field, Problem } from "./ui";

export function MyDetails({ user }: { user: User }) {
  const { setUser, signOut } = useSession();
  const [state, setState] = useState<"idle" | "busy" | "saved">("idle");
  const [error, setError] = useState<ApiError>();

  const run = async (work: () => Promise<unknown>, after: typeof state) => {
    setState("busy");
    setError(undefined);
    try {
      await work();
      setState(after);
    } catch (err) {
      setError(errorOf(err));
      setState("idle");
    }
  };
  const save = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    run(async () => setUser(await api<User>("me", "PATCH", data)), "saved");
  };

  return (
    <form onSubmit={save} onChange={() => setState("idle")} className="grid content-start gap-4 rounded-[2.5rem] bg-sky-soft p-6 sm:p-8">
      <h2 className="text-4xl">Your details</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name" name="first_name" defaultValue={user.first_name} required maxLength={80} autoComplete="given-name" error={error?.fields.first_name} />
        <Field label="Phone" name="phone" type="tel" defaultValue={user.phone} maxLength={30} autoComplete="tel" error={error?.fields.phone} />
      </div>
      <p>Updates go to <strong className="break-all">{user.email}</strong>.</p>
      <Problem error={error} shown={["first_name", "phone"]} />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button className="btn-main" disabled={state === "busy"}>Save</button>
        <p role="status" className="font-bold text-teal">{state === "saved" && "Saved!"}</p>
        <button type="button" className="link ml-auto py-2" disabled={state === "busy"} onClick={() => run(signOut, "idle")}>Sign out</button>
      </div>
    </form>
  );
}

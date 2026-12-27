"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Field } from "./ui";

/** A password you can check before sending. While it's hidden, the pet beside the form looks away (see `.doorway`). */
export function PasswordField(props: { label: string; hint?: string; error?: string } & React.ComponentProps<"input">) {
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;
  return (
    <Field name="password" required {...props} type={shown ? "text" : "password"} className="secret" end={
      <button type="button" aria-pressed={shown} aria-label="Show password" onClick={() => setShown(!shown)} className="absolute inset-y-1 right-1 flex items-center gap-1.5 rounded-xl px-3 text-sm font-bold hover:bg-sky-soft">
        <Icon className="size-5" aria-hidden />{shown ? "Hide" : "Show"}
      </button>
    } />
  );
}

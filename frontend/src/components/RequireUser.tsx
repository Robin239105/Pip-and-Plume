"use client";

import { useState } from "react";
import type { User } from "@/lib/api";
import type { Species } from "@/lib/pets";
import { worlds } from "@/lib/worlds";
import { AuthForm, type AuthMode } from "./AuthForm";
import { Stage } from "./Scene";
import { useSession } from "./Session";
import { Loading } from "./ui";

/** Shows the page to signed-in people and a sign-in form to everyone else. The API enforces access. */
export function RequireUser({ children }: { children: (user: User) => React.ReactNode }) {
  const { user } = useSession();
  if (user === undefined) return <Loading />;
  if (user) return children(user);
  return <SignInCard start="login" />;
}

export function SignInCard({ start }: { start: AuthMode }) {
  const [mode, setMode] = useState(start);
  const back = mode === "login";
  return (
    <Doorway pet={back ? "cat" : "dog"} word={back ? "HELLO" : "YIPPEE"} title={back ? "Welcome back" : "Join the family"}
      intro={back ? "See your pets, your visits and how today is going." : "Save your pets once, then book in a few taps."}>
      <AuthForm start={start} onMode={setMode} />
    </Doorway>
  );
}

/** A small form with a pet waiting beside it, who politely ducks while a password is typed. */
export function Doorway({ pet, word, title, intro, children }: { pet: Species; word: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <div className="doorway relative isolate -mt-20 flex flex-col overflow-hidden pt-20 lg:min-h-svh lg:justify-center lg:pt-28 lg:pb-16" style={{ background: worlds[pet].color }}>
      <Stage pet={pet} word={word} className="relative h-52 sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:left-[34rem] lg:mt-24 lg:h-auto" />
      <p aria-hidden="true" className="not-peeking pointer-events-none absolute top-[12rem] right-5 z-10 rounded-3xl rounded-br-md bg-milk px-5 py-3 font-display text-xl font-bold lg:top-auto lg:right-[22vw] lg:bottom-[38%]">Not peeking!</p>
      <div className="relative rounded-t-[2rem] bg-milk px-5 py-8 sm:px-8 lg:ml-[max(2.5rem,3vw)] lg:w-[29rem] lg:rounded-[2.5rem] lg:p-10">
        <h1 className="text-5xl">{title}</h1>
        {intro ? <p className="mt-2 mb-6 text-lg">{intro}</p> : <div className="mb-6" />}
        {children}
      </div>
    </div>
  );
}

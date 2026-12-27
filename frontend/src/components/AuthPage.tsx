"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { SignInCard } from "./RequireUser";
import { useSession } from "./Session";
import { Loading } from "./ui";

export function AuthPage(props: React.ComponentProps<typeof SignInCard>) {
  const { user } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (user) router.replace(user.is_staff ? "/staff" : "/account");
  }, [user, router]);
  return user ? <Loading /> : <SignInCard {...props} />;
}

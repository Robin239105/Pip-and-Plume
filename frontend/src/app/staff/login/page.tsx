import type { Metadata } from "next";
import { StaffSignIn } from "@/components/staff/SignIn";

export const metadata: Metadata = { title: "Team sign in" };

export default function Page() {
  return <StaffSignIn />;
}

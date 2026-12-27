import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetForm } from "@/components/PasswordForms";
import { Loading } from "@/components/ui";

// The link carries a one-time token, so it must not leak through the Referer header.
export const metadata: Metadata = { title: "New password", referrer: "no-referrer", robots: { index: false } };

export default function Page() {
  return <Suspense fallback={<Loading />}><ResetForm /></Suspense>;
}

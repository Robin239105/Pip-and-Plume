import type { Metadata } from "next";
import { AccountPage } from "@/components/Private";

export const metadata: Metadata = { title: "My pets" };

export default function Page() {
  return <AccountPage />;
}

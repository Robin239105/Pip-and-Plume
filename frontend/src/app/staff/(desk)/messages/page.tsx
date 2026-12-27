import type { Metadata } from "next";
import { Messages } from "@/components/staff/Messages";

export const metadata: Metadata = { title: "Messages" };

// The layout holds the page back until it knows you're staff.
export const instant = false;

export default function Page() {
  return <Messages />;
}

import type { Metadata } from "next";
import { Garden } from "@/components/Garden";

export const metadata: Metadata = { title: "The play garden", description: "Say hello to our 3D garden pets." };

export default function Play() {
  return <Garden />;
}

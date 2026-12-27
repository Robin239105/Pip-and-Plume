import type { Metadata } from "next";
import { NewPet } from "@/components/PetPage";

export const metadata: Metadata = { title: "Add a pet" };

export default function Page() {
  return <NewPet />;
}

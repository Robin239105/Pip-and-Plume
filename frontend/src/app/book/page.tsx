import type { Metadata } from "next";
import { Suspense } from "react";
import { BookFlow } from "@/components/BookFlow";
import { Loading } from "@/components/ui";
import { getServices } from "@/lib/services";

export const metadata: Metadata = { title: "Book a visit", description: "Tell us who's coming, pick a service and choose a free time." };

export default async function Book() {
  const services = await getServices();
  return <Suspense fallback={<Loading />}><BookFlow services={services} /></Suspense>;
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { VisitPage } from "@/components/Private";
import { Loading } from "@/components/ui";

export const metadata: Metadata = { title: "Visit" };

export default function Page({ params }: PageProps<"/visits/[id]">) {
  return <Suspense fallback={<Loading />}>{params.then(({ id }) => <VisitPage id={id} />)}</Suspense>;
}

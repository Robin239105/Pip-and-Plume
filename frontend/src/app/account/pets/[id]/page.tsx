import type { Metadata } from "next";
import { Suspense } from "react";
import { EditPet } from "@/components/PetPage";
import { Loading } from "@/components/ui";

export const metadata: Metadata = { title: "Pet profile" };

export default function Page({ params }: PageProps<"/account/pets/[id]">) {
  return <Suspense fallback={<Loading />}>{params.then(({ id }) => <EditPet id={id} />)}</Suspense>;
}

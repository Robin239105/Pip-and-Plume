"use client";

import { useApi, type Pet } from "@/lib/api";
import { PetForm } from "./PetForm";
import { RequireUser } from "./RequireUser";
import { Scene } from "./Scene";
import { Loading, Problem } from "./ui";

function Editor({ id }: { id: string }) {
  const { data, error } = useApi<Pet>(`pets/${id}`);
  if (error) return <div className="wrap py-24"><Problem error={error} /></div>;
  if (!data) return <Loading />;
  return <><Scene pet={data.species} word={data.name.toUpperCase()} title={`All about ${data.name}`} /><div className="wrap py-12"><PetForm pet={data} /></div></>;
}

export const EditPet = ({ id }: { id: string }) => <RequireUser>{() => <Editor id={id} />}</RequireUser>;

export const NewPet = () => (
  <RequireUser>{() => <><Scene pet="small" word="WHO?" title="Who's joining?" /><div className="wrap py-12"><PetForm /></div></>}</RequireUser>
);

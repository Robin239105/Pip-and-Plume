"use client";

import { useApi, type StaffReview } from "@/lib/api";
import { shortDate } from "@/lib/format";
import { speciesOf } from "@/lib/pets";
import { PetFace } from "../PetFace";
import { Problem } from "../ui";
import { Empty, Heading, useRecount } from "./Shell";
import { useChange } from "./useChange";

function Card({ review: r, onDone }: { review: StaffReview; onDone: () => void }) {
  const { busy, error, change } = useChange(`staff/reviews/${r.id}`, onDone);
  return (
    <li className={`flex flex-col gap-3 rounded-[2.25rem] p-6 ${speciesOf(r.species).tint}`}>
      <div className="flex items-center gap-3">
        <PetFace species={r.species} className="size-14" />
        <div><h3 className="text-2xl">{r.pet} and {r.owner}</h3><p>{r.service}, {shortDate(r.created_at)}</p></div>
      </div>
      <p className="text-2xl leading-none tracking-wide text-teal" role="img" aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}<span className="text-ink/20">{"★".repeat(5 - r.rating)}</span></p>
      <p className="text-lg whitespace-pre-line">{r.text}</p>
      <Problem error={error} />
      <button type="button" disabled={busy} onClick={() => change({ approved: !r.approved })} className={`mt-auto self-start ${r.approved ? "btn-soft" : "btn-main"}`}>{r.approved ? "Take off the site" : "Show on the site"}</button>
    </li>
  );
}

export function Reviews() {
  const recount = useRecount();
  const { data, error, reload } = useApi<StaffReview[]>("staff/reviews");
  const onDone = () => { reload(); recount(); };
  const groups = [
    { title: "Waiting for you", list: data?.filter((r) => !r.approved) },
    { title: "On the site", list: data?.filter((r) => r.approved) },
  ];
  return (
    <>
      <Heading title="Reviews">The six newest reviews you approve show on the home page, usually within a minute.</Heading>
      <Problem error={error} />
      {data && !data.length && <Empty>No reviews yet. Owners can leave one after a visit.</Empty>}
      {groups.map(({ title, list }) => !!list?.length && (
        <section key={title} className="mb-10">
          <h2 className="mb-4 text-3xl">{title}</h2>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{list.map((r) => <Card key={r.id} review={r} onDone={onDone} />)}</ul>
        </section>
      ))}
    </>
  );
}

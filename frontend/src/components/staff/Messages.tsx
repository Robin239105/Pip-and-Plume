"use client";

import { Check, Reply } from "lucide-react";
import { useApi, type StaffMessage } from "@/lib/api";
import { clock, dayMonth } from "@/lib/format";
import { site } from "@/lib/site";
import { Problem } from "../ui";
import { Empty, Heading, useRecount } from "./Shell";
import { useChange } from "./useChange";

function Card({ message: m, onDone }: { message: StaffMessage; onDone: () => void }) {
  const { busy, error, change } = useChange(`staff/messages/${m.id}`, onDone);
  return (
    <li className={`grid gap-3 rounded-[2.25rem] p-6 ${m.answered ? "bg-leaf-soft" : "bg-butter"}`}>
      <div>
        <h3 className="text-2xl break-words">{m.name}</h3>
        <p>{dayMonth(m.created_at)}, {clock(m.created_at)}</p>
      </div>
      <p className="text-lg break-words whitespace-pre-line">{m.message}</p>
      <Problem error={error} />
      <div className="flex flex-wrap items-center gap-3">
        <a className={m.answered ? "btn-soft" : "btn-main"} href={`mailto:${m.email}?subject=${encodeURIComponent(`Your message to ${site.name}`)}`}><Reply className="size-5" aria-hidden />Reply by email</a>
        {m.answered
          ? <button type="button" className="link py-2" disabled={busy} onClick={() => change({ answered: false })}>Not answered yet</button>
          : <button type="button" className="btn-soft" disabled={busy} onClick={() => change({ answered: true })}><Check className="size-5" aria-hidden />Mark as answered</button>}
      </div>
    </li>
  );
}

export function Messages() {
  const recount = useRecount();
  const { data, error, reload } = useApi<StaffMessage[]>("staff/messages", 30000);
  const onDone = () => { reload(); recount(); };
  const groups = [
    { title: "To answer", list: data?.filter((m) => !m.answered) },
    { title: "Answered", list: data?.filter((m) => m.answered) },
  ];
  return (
    <>
      <Heading title="Messages">Sent from the contact page.</Heading>
      <Problem error={error} />
      {data && !data.length && <Empty>The mailbox is empty.</Empty>}
      {groups.map(({ title, list }) => !!list?.length && (
        <section key={title} className="mb-10">
          <h2 className="mb-4 text-3xl">{title}</h2>
          <ul className="grid items-start gap-4 lg:grid-cols-2">{list.map((m) => <Card key={m.id} message={m} onDone={onDone} />)}</ul>
        </section>
      ))}
    </>
  );
}

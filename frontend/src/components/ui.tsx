import type { ApiError } from "@/lib/api";
import { useId } from "react";

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  /** A small control inside the right end of the field. */
  end?: React.ReactNode;
} & (({ area: true } & React.ComponentProps<"textarea">) | ({ area?: false } & React.ComponentProps<"input">));

export function Field({ label, hint, error, end, ...rest }: FieldProps) {
  const id = useId();
  const { area, ...props } = rest;
  const shared = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": hint || error ? `${id}-note` : undefined,
    className: `field ${error ? "border-error" : ""} ${end ? "pr-24" : ""} ${rest.className ?? ""}`,
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-bold">{label}</label>
      {area
        ? <textarea rows={3} {...(props as React.ComponentProps<"textarea">)} {...shared} />
        : <span className="relative block"><input {...(props as React.ComponentProps<"input">)} {...shared} />{end}</span>}
      {(error || hint) && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "font-bold text-error" : ""}`}>{error || hint}</p>
      )}
    </div>
  );
}

/** One message for errors that don't belong to a visible field. */
export function Problem({ error, shown = [] }: { error?: ApiError; shown?: string[] }) {
  if (!error) return null;
  const keys = Object.keys(error.fields);
  if (keys.length && keys.every((k) => shown.includes(k))) return null;
  return <p role="alert" className="rounded-2xl bg-pink-soft px-4 py-3 font-bold text-error">{error.message}</p>;
}

export const Loading = () => <p className="-mt-20 grid min-h-svh place-items-center bg-sky font-display text-5xl font-extrabold sm:text-7xl" role="status"><span className="idle-dog">Fetching…</span></p>;

// The API sends times with the shop's own offset. Reading the wall-clock part keeps every
// visitor on shop time, wherever they are.
const wall = (iso: string) => new Date(`${iso.slice(0, 19)}Z`);
const f = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" });
  return (iso: string) => format.format(wall(iso.length === 10 ? `${iso}T12:00:00` : iso));
};

export const longDate = f({ weekday: "long", month: "long", day: "numeric" });
export const shortDate = f({ month: "short", day: "numeric", year: "numeric" });
export const weekday = f({ weekday: "short" });
export const dayMonth = f({ month: "short", day: "numeric" });
export const clock = f({ hour: "numeric", minute: "2-digit" });

export const money = (value: string | number) => `$${Number(value).toFixed(2).replace(/\.00$/, "")}`;

export function duration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  return minutes % 60 ? `${h} hr ${minutes % 60} min` : `${h} hr`;
}

/** YYYY-MM-DD for a day relative to today, in the visitor's calendar. */
export function isoDay(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

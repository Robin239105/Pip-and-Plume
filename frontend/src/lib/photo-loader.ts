import widths from "./photo-widths.json";

/** Points at the ready-made size, so photos are plain files and need no image server. */
export default function photoLoader({ src, width }: { src: string; width: number }) {
  return `${src}-${widths.find((w) => w >= width) ?? widths.at(-1)}.avif`;
}

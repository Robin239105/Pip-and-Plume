import Image, { type ImageProps } from "next/image";
import { photos, type PhotoInfo, type PhotoName } from "@/lib/photos";

/** A photo that fills its (relatively positioned) parent. Pass alt="" when it only decorates. */
export function Photo({ name, className = "", alt, style, ...rest }: { name: PhotoName; sizes: string } & Omit<ImageProps, "src" | "alt" | "fill"> & { alt?: string }) {
  const p: PhotoInfo = photos[name];
  return (
    <Image src={`/photos/${name}.webp`} alt={alt ?? p.alt} fill className={`object-cover ${className}`} style={{ objectPosition: p.focus, ...style }} {...rest} />
  );
}

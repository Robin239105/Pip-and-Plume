import type { Species } from "@/lib/pets";
import type { PhotoName } from "@/lib/photos";
import { Doodles } from "./Doodles";
import { Photo } from "./Photo";

/** A photo in a wobbling jelly shape with daydreams around it. Takes one half of a section. */
export function JellyPhoto({ name, pet, tint = "text-milk" }: { name: PhotoName; pet: Species; tint?: string }) {
  return (
    <div className="relative grid min-h-[26rem] place-items-center p-6 sm:min-h-[36rem] sm:p-12 lg:min-h-[46rem]">
      <Doodles pet={pet} className={tint} />
      <div className="rise aspect-square w-full max-w-[40rem]">
        <div className="jelly relative size-full"><Photo name={name} sizes="(max-width: 1024px) 100vw, 640px" /></div>
      </div>
    </div>
  );
}

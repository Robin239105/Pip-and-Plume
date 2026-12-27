import type { PhotoName } from "./photos";
import type { Species } from "./pets";

export type World = {
  photo: PhotoName;
  ratio: string;
  /** What they'd say. */
  word: string;
  /** Candy color of their world, light enough for dark text. */
  color: string;
  /** A stronger shade of it, for the edge of the giant letters. */
  pop: string;
  /** Where the cut-out stands on a wide stage, leaving room for words on the left. */
  wide: string;
  /** How wide `wide` works out on screen, so the browser fetches no more photo than it shows. */
  wideSizes: string;
  /** Where it stands in a card or any other box it has to itself. */
  snug: string;
  /** Height of the giant word on a wide stage, so the pet's head overlaps it. */
  wordTop: string;
  flip?: boolean;
  /** What they say when you pet them. */
  says: string[];
};

/** Each pet's color, voice and place on stage. Outlines live in public/cutouts, traced from the photos. */
export const worlds: Record<Species, World> = {
  dog: {
    photo: "corgi", ratio: "800 / 1180", word: "WOOF", color: "#ffcba4", pop: "#f98943", says: ["Boop!", "Again! Again!", "Best day ever!"],
    wide: "w-[min(72cqh,100cqw)] -bottom-[8cqh] left-[calc(50%-min(36cqh,50cqw))] lg:left-[calc(68%-36cqh)]",
    wideSizes: "min(72vh,100vw)",
    snug: "w-[min(74cqh,90cqw)] -bottom-[32cqh] left-[calc(50%-min(37cqh,45cqw))]",
    wordTop: "top-[calc(5rem+12cqh)] lg:top-[13cqh]",
  },
  cat: {
    photo: "gingerCat", ratio: "1", word: "MEOW", color: "#ffe39a", pop: "#f0a22a", says: ["Prrrr…", "Mrrp?", "You may continue."],
    wide: "w-[min(88cqh,104cqw)] -bottom-[4cqh] left-[calc(52%-min(44cqh,52cqw))] lg:left-[calc(70%-44cqh)]",
    wideSizes: "min(88vh,104vw)",
    snug: "w-[min(88cqh,100cqw)] -bottom-[4cqh] left-[calc(50%-min(44cqh,50cqw))]",
    wordTop: "top-[calc(5rem+8cqh)] lg:top-[13cqh]",
  },
  bird: {
    photo: "macaw", ratio: "800 / 533", word: "HELLO", color: "#c3ebc4", pop: "#4aad68", says: ["Hello! Hello!", "Pretty bird!", "Got a nut?"],
    wide: "w-[min(120cqh,128cqw)] -bottom-[5cqh] right-0",
    wideSizes: "min(120vh,128vw)",
    snug: "w-[min(120cqh,135cqw)] -bottom-[5cqh] right-0",
    wordTop: "top-[calc(5rem+37cqh)] sm:top-[calc(5rem+27cqh)] lg:top-[13cqh]",
  },
  rabbit: {
    photo: "goldRabbit", ratio: "800 / 533", word: "THUMP", color: "#ffcad8", pop: "#ef6f95", flip: true, says: ["*happy hop*", "Thump thump!", "Carrot?"],
    wide: "w-[min(122cqh,128cqw)] -bottom-[5cqh] right-0",
    wideSizes: "min(122vh,128vw)",
    snug: "w-[min(118cqh,130cqw)] -bottom-[5cqh] right-0",
    wordTop: "top-[calc(5rem+24cqh)] sm:top-[calc(5rem+16cqh)] lg:top-[15cqh]",
  },
  small: {
    photo: "guineaPigs", ratio: "800 / 533", word: "WHEEK", color: "#dcd1fa", pop: "#9379dd", says: ["Wheek!", "Wheek wheek!", "Popcorn time!"],
    wide: "w-[122cqw] -right-[11cqw] -bottom-[3cqh] lg:w-[max(68cqw,110cqh)] lg:-right-[3cqw]",
    wideSizes: "(min-width: 1024px) max(68vw,110vh), calc(122vw)",
    snug: "w-[118cqw] -right-[9cqw] -bottom-[3cqh]",
    wordTop: "top-[calc(5rem+41cqh)] sm:top-[calc(5rem+27cqh)] lg:top-[max(13cqh,min(23cqh,100cqh-43rem))]",
  },
};

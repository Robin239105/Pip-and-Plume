import type { Species } from "./pets";

export type Guide = { slug: string; species: Species; title: string; intro: string; parts: { heading: string; text: string }[]; callVet: string };

export const guides: Guide[] = [
  {
    slug: "calmer-dog-grooming", species: "dog", title: "Help your dog feel calm about grooming",
    intro: "Most dogs who hate the groomer are worried about something specific. Find it, and the rest gets easier.",
    parts: [
      { heading: "Practise being touched", text: "Hold a paw for a second, give a treat, let go. Do the same with ears, tail and chin. Short and boring is the goal, a minute a day for a couple of weeks." },
      { heading: "Brush before you bathe", text: "Water tightens tangles. Brush right down to the skin first, in small sections, and work out knots from the ends inward." },
      { heading: "Let the noise be far away", text: "Play a dryer quietly in another room while your dog eats. Bring it closer over days, not minutes." },
      { heading: "Arrive with an empty tank", text: "A walk and a toilet stop before the visit makes standing still much easier." },
    ],
    callVet: "Sudden dislike of being touched, limping, sore ears or patches of missing fur need a vet before a groomer.",
  },
  {
    slug: "brushing-a-cat", species: "cat", title: "Brush a cat who doesn't want brushing",
    intro: "The trick is to stop while your cat still likes it. Ten good seconds beat ten bad minutes.",
    parts: [
      { heading: "Start where they already like it", text: "Cheeks, chin and between the ears. Leave the belly and tail for much later, or for us." },
      { heading: "Watch the tail", text: "A flicking tail or ears turning sideways means the session is over. Stopping on time builds trust." },
      { heading: "Never cut out a mat", text: "Cat skin is thin and lifts into the knot, so scissors cause nasty injuries. Leave tight mats to a professional." },
      { heading: "Make the carrier normal", text: "Leave it out with a blanket inside. A cat who naps in the carrier arrives far calmer." },
    ],
    callVet: "A cat who stops grooming themselves, or can't reach their back, may be in pain. Book a vet check.",
  },
  {
    slug: "bird-at-ease", species: "bird", title: "Keep your bird at ease away from home",
    intro: "Birds read a new room quickly. Familiar things and steady warmth help most.",
    parts: [
      { heading: "Travel small and covered", text: "Use a secure travel cage with a low perch, and cover part of it so there's a side to hide on." },
      { heading: "Bring their own food", text: "A new place is the wrong moment for a new diet. Pack what they eat at home." },
      { heading: "Mind the air", text: "Birds have delicate lungs. Keep them away from aerosols, scented candles, smoke and overheated non-stick pans." },
      { heading: "Offer varied perches", text: "Natural branches in different widths wear nails gently and keep feet healthy." },
    ],
    callVet: "Fluffed up and quiet, tail bobbing with each breath, or not eating: call an avian vet the same day.",
  },
  {
    slug: "why-rabbits-skip-baths", species: "rabbit", title: "Why rabbits should skip the bath",
    intro: "Rabbits keep themselves clean. A full bath can frighten and chill them, so there's a kinder way.",
    parts: [
      { heading: "Spot clean instead", text: "Use a damp cloth on the dirty patch only, then dry it completely with a soft towel." },
      { heading: "Brush more when they moult", text: "Rabbits swallow loose fur and can't bring it back up. Brush every day during a heavy moult." },
      { heading: "Support the back legs", text: "A rabbit who kicks while held can hurt their spine. Keep them on the floor or your lap, with a hand under the bottom." },
      { heading: "Check underneath", text: "A quick look at the bottom each day catches mess early, which matters most in warm weather." },
    ],
    callVet: "A rabbit who hasn't eaten or passed droppings for several hours is an emergency. Call a vet right away.",
  },
  {
    slug: "guinea-pig-nails", species: "small", title: "Guinea pig nails without the drama",
    intro: "Nails grow quickly and curl if they're left. Regular tiny trims are easier than one big one.",
    parts: [
      { heading: "Two people, one towel", text: "One person holds and feeds, the other trims. A towel wrap keeps everybody steady." },
      { heading: "Find the pink part", text: "In pale nails you can see the quick. On dark nails, shine a torch from behind and take only the tip." },
      { heading: "Do one foot at a time", text: "There's no rule that says all four feet happen today." },
      { heading: "Pay in vegetables", text: "A slice of bell pepper is a fair wage, and gives them vitamin C, which guinea pigs can't make themselves." },
    ],
    callVet: "Crusty skin, constant scratching, weight loss or not eating all need a vet who sees small pets.",
  },
];

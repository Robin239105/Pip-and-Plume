export type Species = "dog" | "cat" | "bird" | "rabbit" | "small";

export const speciesList: { id: Species; label: string; plural: string; color: string; tint: string }[] = [
  { id: "dog", label: "Dog", plural: "Dogs", color: "#E9A45B", tint: "bg-apricot-soft" },
  { id: "cat", label: "Cat", plural: "Cats", color: "#93A1AC", tint: "bg-sky" },
  { id: "bird", label: "Bird", plural: "Birds", color: "#7CC46B", tint: "bg-leaf-soft" },
  { id: "rabbit", label: "Rabbit", plural: "Rabbits", color: "#F3E9DF", tint: "bg-pink-soft" },
  { id: "small", label: "Small pet", plural: "Small pets", color: "#C98A56", tint: "bg-apricot-soft" },
];

export const speciesOf = (id: string) => speciesList.find((s) => s.id === id) ?? speciesList[0];

export const coatColors = [
  "#E9A45B", "#C98A56", "#7A5540", "#4A4E57", "#93A1AC", "#F3E9DF", "#F6CF65", "#7CC46B", "#6DB7DD", "#EE8F8F",
];

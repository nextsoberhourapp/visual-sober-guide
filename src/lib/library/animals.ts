import type { Pet } from "@/lib/animals";

/** Built-in Animals ideas added in the library pass. Images resolve in the route. */
export type AnimalImage = "animals" | "dogpark" | "outside" | "shelter";
export type Species = "dog" | "cat";

export type LibraryAnimal = {
  id: string;
  title: string;
  firstStep: string;
  minutes: number;
  where: "home" | "out";
  /** "pet" needs your own pet; "any" works with or without one. */
  needs: "pet" | "any";
  /** Ideas that handle an animal list exactly which species they're for. */
  species?: Species[];
  needsDestination?: true;
  image: AnimalImage;
};

export const AN_LIBRARY_IDEAS: LibraryAnimal[] = [
  { id: "an-new-walk", title: "Take your dog on a new route", firstStep: "Skip hot pavement, turn the other way today", minutes: 30, where: "out", needs: "pet", species: ["dog"], image: "dogpark" },
  { id: "an-play-session", title: "Ten minutes of play", firstStep: "Toy out, full attention", minutes: 15, where: "home", needs: "pet", image: "animals" },
  { id: "an-brush-gentle", title: "Brush your dog or cat gently", firstStep: "Use a soft brush and stop if they move away", minutes: 15, where: "home", needs: "pet", species: ["dog", "cat"], image: "animals" },
  { id: "an-treat-hunt", title: "Hide a few treats around one room", firstStep: "Use their regular treats", minutes: 15, where: "home", needs: "pet", species: ["dog", "cat"], image: "animals" },
  { id: "an-cuddle", title: "Sit with your pet, phone down", firstStep: "Sit near your pet and let them come to you", minutes: 15, where: "home", needs: "pet", image: "animals" },
  { id: "an-wildlife-doc", title: "Watch a wildlife documentary", firstStep: "One episode", minutes: 60, where: "home", needs: "any", image: "animals" },
  { id: "an-bird-watch", title: "Count birds from a window", firstStep: "Note what you see", minutes: 5, where: "home", needs: "any", image: "outside" },
  { id: "an-pet-sit", title: "Offer to walk a friend's dog", firstStep: 'Text: "need a dog walker today?"', minutes: 30, where: "out", needs: "any", species: ["dog"], image: "dogpark" },
  { id: "an-farm-visit", title: "Visit a farm or petting zoo", firstStep: "Pick the place first, then go; wash hands after", minutes: 60, where: "out", needs: "any", needsDestination: true, image: "animals" },
  { id: "an-volunteer", title: "Book a volunteer shift for animals", firstStep: "Pick the place first, then book", minutes: 30, where: "out", needs: "any", needsDestination: true, image: "shelter" },
];

/** Species and own-pet rules. A cat-only profile never sees a dog-only idea. */
export function animalIdeaFits(a: LibraryAnimal, pet: Pet): boolean {
  if (a.needs === "pet" && pet === "none") return false;
  if (a.species && pet !== "none" && !a.species.includes(pet as Species)) return false;
  return true;
}

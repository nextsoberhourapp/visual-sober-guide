import activities from "@/assets/activities.jpg";
import mocktails from "@/assets/mocktails.jpg";
import faith from "@/assets/faith.jpg";
import myself from "@/assets/myself.jpg";
import art from "@/assets/art.jpg";
import bowling from "@/assets/bowling.jpg";
import support from "@/assets/support.jpg";
import gameday from "@/assets/gameday.jpg";
import progress from "@/assets/progress.jpg";
import dating from "@/assets/dating.jpg";
import steps from "@/assets/steps.jpg";
import walk from "@/assets/walk.jpg";
import outside from "@/assets/outside.jpg";
import breathe from "@/assets/breathe.jpg";
import stretchImg from "@/assets/stretch.jpg";
import drive from "@/assets/drive.jpg";
import gym from "@/assets/gym.jpg";
import coffee from "@/assets/coffee.jpg";
import type { Category, Profile, Suggestion } from "./profile";

export const suggestions: Suggestion[] = [
  {
    id: "berry-spritz",
    title: "Berry spritz",
    caption: "2 min · in your kitchen",
    image: mocktails,
    cat: "drink",
    minutes: 5,
    energy: "low",
    social: "alone",
    cost: "cheap",
    mobility: "easy",
  },
  {
    id: "citrus-fizz",
    title: "Citrus fizz over ice",
    caption: "2 min · cold and sharp",
    image: mocktails,
    cat: "drink",
    minutes: 5,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "ginger-mule",
    title: "Ginger mule, no vodka",
    caption: "3 min · copper mug optional",
    image: mocktails,
    cat: "drink",
    minutes: 5,
    energy: "low",
    social: "people",
    cost: "cheap",
    mobility: "easy",
  },
  {
    id: "block-walk",
    title: "Walk the block",
    caption: "10 min · fresh air resets it",
    image: steps,
    cat: "outside",
    minutes: 15,
    energy: "med",
    social: "alone",
    cost: "free",
    mobility: "active",
  },
  {
    id: "porch-sit",
    title: "Sit outside, phone down",
    caption: "5 min · just breathe",
    image: outside,
    cat: "outside",
    minutes: 5,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "sunset-drive",
    title: "Drive somewhere with a view",
    caption: "30 min · windows down",
    image: drive,
    cat: "outside",
    minutes: 30,
    energy: "med",
    social: "alone",
    cost: "cheap",
    mobility: "easy",
  },
  {
    id: "box-breathe",
    title: "Box breathing",
    caption: "4 min · in 4, out 6",
    image: breathe,
    cat: "quiet",
    minutes: 5,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "ride-wave",
    title: "Ride the wave",
    caption: "20 min · it peaks, then fades",
    image: breathe,
    cat: "quiet",
    minutes: 30,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "short-prayer",
    title: "One short prayer",
    caption: "3 min · say it out loud",
    image: faith,
    cat: "faith",
    minutes: 5,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "walk-pray",
    title: "Walk and pray",
    caption: "20 min · slow pace",
    image: walk,
    cat: "faith",
    minutes: 30,
    energy: "med",
    social: "alone",
    cost: "free",
    mobility: "active",
  },
  {
    id: "serve-someone",
    title: "Do one thing for someone",
    caption: "30 min · gets you out of your head",
    image: support,
    cat: "faith",
    minutes: 30,
    energy: "med",
    social: "people",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "paint-hour",
    title: "Paint or sketch",
    caption: "45 min · nobody has to see it",
    image: art,
    cat: "creative",
    minutes: 60,
    energy: "med",
    social: "alone",
    cost: "cheap",
    mobility: "easy",
  },
  {
    id: "play-music",
    title: "Play or make a playlist",
    caption: "15 min · loud helps",
    image: art,
    cat: "creative",
    minutes: 15,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "cook-something",
    title: "Cook something real",
    caption: "40 min · hands busy",
    image: mocktails,
    cat: "creative",
    minutes: 60,
    energy: "med",
    social: "alone",
    cost: "cheap",
    mobility: "easy",
  },
  {
    id: "call-friend",
    title: "Call a friend",
    caption: "15 min · say you're white-knuckling",
    image: support,
    cat: "social",
    minutes: 15,
    energy: "low",
    social: "people",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "bowling",
    title: "Go bowling",
    caption: "60 min · loud, easy, alcohol-optional",
    image: bowling,
    cat: "social",
    minutes: 60,
    energy: "high",
    social: "people",
    cost: "cheap",
    mobility: "active",
  },
  {
    id: "coffee-meet",
    title: "Meet for coffee instead",
    caption: "30 min · same seat, better drink",
    image: coffee,
    cat: "social",
    minutes: 30,
    energy: "med",
    social: "people",
    cost: "cheap",
    mobility: "easy",
  },
  {
    id: "gym-30",
    title: "30 hard minutes at the gym",
    caption: "30 min · burn it off",
    image: gym,
    cat: "move",
    minutes: 30,
    energy: "high",
    social: "alone",
    cost: "cheap",
    mobility: "active",
  },
  {
    id: "stretch",
    title: "Stretch on the floor",
    caption: "10 min · low effort, real relief",
    image: stretchImg,
    cat: "move",
    minutes: 15,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "seat-stay",
    title: "Stay in your seat till the quarter ends",
    caption: "15 min · the bar line is the trap",
    image: gameday,
    cat: "gameday",
    minutes: 15,
    energy: "low",
    social: "people",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "halftime-coffee",
    title: "Halftime coffee run",
    caption: "10 min · move at the break",
    image: gameday,
    cat: "gameday",
    minutes: 15,
    energy: "med",
    social: "people",
    cost: "cheap",
    mobility: "active",
  },
];

function score(s: Suggestion, p: Profile) {
  let n = 0;
  if (p.interests.includes(s.cat)) n += 3;
  if (s.energy === p.energy) n += 2;
  if (s.social === p.social) n += 2;
  if (s.mobility === p.mobility) n += 1;
  if (p.budget === "free" && s.cost === "free") n += 2;
  if (s.minutes <= p.minutes) n += 2;
  if (!p.spiritual && s.cat === "faith") n -= 5;
  if (p.liked.includes(s.id)) n += 2;
  if (p.rejected.includes(s.id)) n -= 8;
  return n;
}

/** Ranked suggestions for a category (or all), best personal fit first. */
export function rankedFor(p: Profile, cat?: Category): Suggestion[] {
  return suggestions
    .filter((s) => (cat ? s.cat === cat : true))
    .filter((s) => !p.rejected.includes(s.id))
    .sort((a, b) => score(b, p) - score(a, p));
}

/** One representative photo per category, so AI-invented ideas always show an image. */
export const categoryImages: Record<Category, string> = {
  drink: mocktails,
  outside: walk,
  quiet: breathe,
  creative: art,
  social: bowling,
  move: gym,
  gameday: gameday,
  faith: faith,
};

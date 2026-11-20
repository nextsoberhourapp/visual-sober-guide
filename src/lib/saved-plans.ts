/** Saved plans: device-only storage under "nsh.plans". Never stores contacts, places, images or raw AI output. */
import { photoFor } from "@/lib/activity-photo";
import { categoryImages } from "@/lib/activity-images";
import type { Category } from "@/lib/profile";
import blueprintImg from "@/assets/blueprint.jpg";

export const PLANS_KEY = "nsh.plans";
export const MAX_PLANS = 20;
export const MAX_NAME = 40;

export type PlanIdea = { title: string; caption: string; category?: Category };

const CATEGORIES: readonly Category[] = ["drink", "outside", "quiet", "creative", "social", "move", "gameday", "faith"];
const isCategory = (v: unknown): v is Category => typeof v === "string" && (CATEGORIES as readonly string[]).includes(v);

/** Neutral picture used when no relevant, unused picture exists. */
export const NEUTRAL_PLAN_IMAGE = blueprintImg;

/** Relevant candidates in order: keyword matches, then the idea's own category picture. */
export function planImageCandidates(idea: PlanIdea): string[] {
  const cat = idea.category;
  const general = photoFor("", undefined, undefined);
  const raw = [
    photoFor(idea.title, idea.caption, cat),
    photoFor(idea.title, undefined, cat),
    photoFor(idea.caption, undefined, cat),
    cat ? categoryImages[cat] : undefined,
  ];
  // Without a category, the general default means no keyword matched: not relevant.
  const relevant = raw.filter((x): x is string => Boolean(x) && (cat !== undefined || x !== general));
  return [...new Set(relevant)];
}

/** One picture per idea; never repeats within a plan, never an unrelated activity picture. */
export function pickPlanImages(ideas: PlanIdea[]): string[] {
  const used = new Set<string>();
  return ideas.map((i) => {
    const pick = planImageCandidates(i).find((c) => !used.has(c)) ?? NEUTRAL_PLAN_IMAGE;
    used.add(pick);
    return pick;
  });
}
export type PlanDrink = { name: string; build: string };
export type SavedPlan = {
  id: string;
  name: string;
  createdAt: number;
  lastUsedAt: number;
  windowLabel: string;
  minutes: number;
  ideas: PlanIdea[];
  drink: PlanDrink | null;
};
export type SavePlanInput = {
  name?: string;
  windowLabel: string;
  minutes: number;
  ideas: { title: string; caption: string; category?: Category }[];
  drink: { name: string; build: string } | null;
};
export type SaveResult =
  | { ok: true; plan: SavedPlan }
  | { ok: false; reason: "limit" | "error" };

type Loose = { [K in "id" | "name" | "createdAt" | "lastUsedAt" | "windowLabel" | "minutes" | "ideas" | "drink" | "title" | "caption" | "build" | "category"]?: unknown };

const str = (v: unknown): v is string => typeof v === "string";
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

export function defaultPlanName(windowLabel: string) {
  return `My plan · ${windowLabel}`;
}

export function cleanName(name: string | undefined, windowLabel: string) {
  const t = (name ?? "").trim().slice(0, MAX_NAME).trim();
  return t || defaultPlanName(windowLabel);
}

function cleanIdea(i: unknown): PlanIdea | null {
  if (!i || typeof i !== "object") return null;
  const o = i as Loose;
  if (!str(o.title) || !str(o.caption)) return null;
  return isCategory(o.category) ? { title: o.title, caption: o.caption, category: o.category } : { title: o.title, caption: o.caption };
}

function cleanDrink(d: unknown): PlanDrink | null {
  if (!d || typeof d !== "object") return null;
  const o = d as Loose;
  return str(o.name) && str(o.build) ? { name: o.name, build: o.build } : null;
}

function cleanPlan(p: unknown): SavedPlan | null {
  if (!p || typeof p !== "object") return null;
  const o = p as Loose;
  if (!str(o.id) || !str(o.name) || !str(o.windowLabel)) return null;
  if (!num(o.createdAt) || !num(o.lastUsedAt) || !num(o.minutes)) return null;
  if (!Array.isArray(o.ideas)) return null;
  return {
    id: o.id,
    name: o.name,
    createdAt: o.createdAt,
    lastUsedAt: o.lastUsedAt,
    windowLabel: o.windowLabel,
    minutes: o.minutes,
    ideas: o.ideas.map(cleanIdea).filter((x): x is PlanIdea => x !== null).slice(0, 2),
    drink: cleanDrink(o.drink),
  };
}

function read(): SavedPlan[] {
  try {
    const raw = localStorage.getItem(PLANS_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw) as { v?: unknown; plans?: unknown };
    if (!data || data.v !== 1 || !Array.isArray(data.plans)) return [];
    return data.plans.map(cleanPlan).filter((x): x is SavedPlan => x !== null);
  } catch {
    return [];
  }
}

function write(plans: SavedPlan[]): boolean {
  try {
    localStorage.setItem(PLANS_KEY, JSON.stringify({ v: 1, plans }));
    return true;
  } catch {
    return false;
  }
}

function newId() {
  try {
    return crypto.randomUUID();
  } catch {
    return `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  }
}

export function listPlans(): SavedPlan[] {
  return read().sort((a, b) => b.lastUsedAt - a.lastUsedAt);
}

export function getPlan(id: string): SavedPlan | null {
  return read().find((p) => p.id === id) ?? null;
}

export function savePlan(input: SavePlanInput): SaveResult {
  const plans = read();
  if (plans.length >= MAX_PLANS) return { ok: false, reason: "limit" };
  const now = Date.now();
  // Copy only the allowed fields; everything else (images, contacts, places) is dropped.
  const plan: SavedPlan = {
    id: newId(),
    name: cleanName(input.name, input.windowLabel),
    createdAt: now,
    lastUsedAt: now,
    windowLabel: String(input.windowLabel),
    minutes: Math.max(1, Math.min(60, Math.round(Number(input.minutes) || 60))),
    ideas: input.ideas.slice(0, 2).map((i) => {
      const idea: PlanIdea = { title: String(i.title), caption: String(i.caption) };
      if (isCategory(i.category)) idea.category = i.category;
      return idea;
    }),
    drink: input.drink ? { name: String(input.drink.name), build: String(input.drink.build) } : null,
  };
  return write([...plans, plan]) ? { ok: true, plan } : { ok: false, reason: "error" };
}

export function deletePlan(id: string): boolean {
  return write(read().filter((p) => p.id !== id));
}

export function markPlanUsed(id: string): boolean {
  const plans = read();
  // Always newest, even when two taps land in the same millisecond.
  const now = Math.max(Date.now(), ...plans.map((p) => p.lastUsedAt + 1));
  let found = false;
  const next = plans.map((p) => {
    if (p.id !== id) return p;
    found = true;
    return { ...p, lastUsedAt: now };
  });
  return found && write(next);
}

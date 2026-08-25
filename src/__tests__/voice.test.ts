import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * Voice guardrails for Next Sober Hour.
 * Every user-facing route must stay in the short, immediate, next-hour voice.
 * Extend the config below when the voice rules change.
 */
export const VOICE_RULES = {
  routesDir: "src/routes",
  /** Legal + crisis copy is intentionally verbatim and exempt from tone rules. */
  exemptFiles: [
    "terms.tsx",
    "privacy.tsx",
    "__root.tsx",
    "admin.tsx",
    "beta.tsx",
    "founding-supporter.tsx",
  ],
  /** Competitor-style / tracker language that must never appear. */
  bannedPhrases: [
    "recovery journey",
    "wellness journey",
    "sobriety journey",
    "streak",
    "sober days",
    "days sober counter",
    "day count",
    "you got this",
    "stay strong",
    "one day at a time",
    "dashboard",
    "keep going",
    "you're doing it",
    "please wait",
    "proud of",

  ],
  /** Screens whose title or description must carry an immediate cue. */
  immediateScreens: [
    "index.tsx",
    "pick.tsx",
    "hour.tsx",
    "moment.tsx",
    "support.tsx",
    "progress.tsx",
    "gameday.tsx",
    "game-plan.tsx",
  ],
  immediateCues: [
    "now",
    "next hour",
    "right now",
    "tonight",
    "this hour",
    "one hour",
    "this moment",
  ],
  maxCtaWords: 5,
  maxTitleChars: 60,
  maxDescriptionChars: 160,
};

type RouteFile = { name: string; path: string; source: string };

const files: RouteFile[] = readdirSync(VOICE_RULES.routesDir)
  .filter((f) => f.endsWith(".tsx"))
  .filter((f) => !VOICE_RULES.exemptFiles.includes(f))
  .map((name) => {
    const path = join(VOICE_RULES.routesDir, name);
    return { name, path, source: readFileSync(path, "utf8") };
  });

function metaValue(source: string, key: "title" | "description"): string {
  const re =
    key === "title"
      ? /\{\s*title:\s*(["'`])([\s\S]*?)\1/
      : /\{\s*name:\s*["']description["'],\s*content:\s*(["'`])([\s\S]*?)\1/;
  const m = re.exec(source);
  return m?.[2] ?? "";
}

function ctaLabels(source: string): string[] {
  const labels: string[] = [];
  const jsx = /<(ActionButton|LinkButton)\b[^>]*>([\s\S]*?)<\/\1>/g;
  let m = jsx.exec(source);
  while (m) {
    const inner = m[2] ?? "";
    // Skip labels built from expressions — only plain text is checked.
    const looksLikeCode =
      /[{}<>()=]/.test(inner) || inner.includes("=>");
    if (!looksLikeCode) {
      const text = inner.replace(/\s+/g, " ").trim();
      if (text) labels.push(text);
    }
    m = jsx.exec(source);
  }
  const attr = /\blabel=(["'])([^"'{}]+)\1/g;
  let a = attr.exec(source);
  while (a) {
    const text = (a[2] ?? "").trim();
    if (text) labels.push(text);
    a = attr.exec(source);
  }
  return labels;
}

function wordCount(label: string): number {
  return label.split(/[\s—–-]+/).filter(Boolean).length;
}

function report(problems: string[]) {
  expect(problems, `Voice rule violations:\n${problems.join("\n")}`).toEqual([]);
}

describe("voice guardrails", () => {
  it("no tracker or competitor-style wording", () => {
    const problems: string[] = [];
    for (const file of files) {
      const lower = file.source.toLowerCase();
      for (const phrase of VOICE_RULES.bannedPhrases) {
        if (lower.includes(phrase)) {
          problems.push(`${file.path}: banned phrase "${phrase}"`);
        }
      }
    }
    report(problems);
  });

  it("every route has a short, unique title and description", () => {
    const problems: string[] = [];
    const seen = new Map<string, string>();
    for (const file of files) {
      const title = metaValue(file.source, "title");
      const description = metaValue(file.source, "description");
      if (!title) problems.push(`${file.path}: missing head title`);
      if (!description) problems.push(`${file.path}: missing head description`);
      if (title.length > VOICE_RULES.maxTitleChars) {
        problems.push(`${file.path}: title too long -> "${title}"`);
      }
      if (description.length > VOICE_RULES.maxDescriptionChars) {
        problems.push(`${file.path}: description too long -> "${description}"`);
      }
      if (title.toLowerCase().includes("lovable")) {
        problems.push(`${file.path}: placeholder title -> "${title}"`);
      }
      const prev = seen.get(title);
      if (title && prev) {
        problems.push(`${file.path}: duplicate title with ${prev} -> "${title}"`);
      } else if (title) {
        seen.set(title, file.path);
      }
    }
    report(problems);
  });

  it(`CTA labels stay at ${VOICE_RULES.maxCtaWords} words or fewer`, () => {
    const problems: string[] = [];
    for (const file of files) {
      for (const label of ctaLabels(file.source)) {
        if (wordCount(label) > VOICE_RULES.maxCtaWords) {
          problems.push(`${file.path}: long CTA -> "${label}"`);
        }
      }
    }
    report(problems);
  });

  it("main action screens lead with a next-hour cue", () => {
    const problems: string[] = [];
    for (const file of files) {
      if (!VOICE_RULES.immediateScreens.includes(file.name)) continue;
      const text = `${metaValue(file.source, "title")} ${metaValue(
        file.source,
        "description",
      )}`.toLowerCase();
      const hasCue = VOICE_RULES.immediateCues.some((c) => text.includes(c));
      if (!hasCue) {
        problems.push(`${file.path}: no immediate cue -> "${text.trim()}"`);
      }
    }
    report(problems);
  });
});

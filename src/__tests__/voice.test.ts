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

function routeFiles(): RouteFile[] {
  return readdirSync(VOICE_RULES.routesDir)
    .filter((f) => f.endsWith(".tsx"))
    .filter((f) => !VOICE_RULES.exemptFiles.includes(f))
    .map((name) => {
      const path = join(VOICE_RULES.routesDir, name);
      return { name, path, source: readFileSync(path, "utf8") };
    });
}

const files = routeFiles();

function metaValue(source: string, key: string): string | null {
  const re =
    key === "title"
      ? /\{\s*title:\s*(["'`])([\s\S]*?)\1/
      : /\{\s*name:\s*["']description["'],\s*content:\s*(["'`])([\s\S]*?)\1/;
  const m = re.exec(source);
  return m ? m[2] : null;
}

function ctaLabels(source: string): string[] {
  const labels: string[] = [];
  const jsx = /<(ActionButton|LinkButton)\b[^>]*>([\s\S]*?)<\/\1>/g;
  let m: RegExpExecArray | null;
  while ((m = jsx.exec(source))) {
    const inner = m[2];
    // Skip labels built from expressions — only plain text is checked.
    if (inner.includes("{") || inner.includes("<")) continue;
    const text = inner.replace(/\s+/g, " ").trim();
    if (text) labels.push(text);
  }
  const attr = /\blabel=(["'])([^"'{}]+)\1/g;
  while ((m = attr.exec(source))) labels.push(m[2].trim());
  return labels;
}

function wordCount(label: string): number {
  return label.split(/[\s—–-]+/).filter(Boolean).length;
}

describe("voice: banned wording", () => {
  it.each(files.map((f) => [f.name, f] as const))(
    "%s avoids tracker/competitor phrases",
    (_name, file) => {
      const lower = file.source.toLowerCase();
      const hits = VOICE_RULES.bannedPhrases.filter((p) => lower.includes(p));
      expect(
        hits,
        `${file.path} contains off-voice wording: ${hits.join(", ")}`,
      ).toEqual([]);
    },
  );
});

describe("voice: head metadata", () => {
  it.each(files.map((f) => [f.name, f] as const))(
    "%s has a short unique title and description",
    (_name, file) => {
      const title = metaValue(file.source, "title");
      const description = metaValue(file.source, "description");
      expect(title, `${file.path} is missing a head title`).toBeTruthy();
      expect(
        description,
        `${file.path} is missing a head description`,
      ).toBeTruthy();
      expect(
        title!.length,
        `${file.path} title is too long: "${title}"`,
      ).toBeLessThanOrEqual(VOICE_RULES.maxTitleChars);
      expect(
        description!.length,
        `${file.path} description is too long: "${description}"`,
      ).toBeLessThanOrEqual(VOICE_RULES.maxDescriptionChars);
      expect(
        title!.toLowerCase(),
        `${file.path} uses a placeholder title`,
      ).not.toContain("lovable");
    },
  );

  it("titles are unique across routes", () => {
    const titles = files
      .map((f) => metaValue(f.source, "title"))
      .filter(Boolean) as string[];
    expect(new Set(titles).size, "duplicate route titles found").toBe(
      titles.length,
    );
  });
});

describe("voice: CTA labels stay short", () => {
  it.each(files.map((f) => [f.name, f] as const))(
    "%s keeps button labels at %s words or fewer".replace(
      "%s words",
      `${VOICE_RULES.maxCtaWords} words`,
    ),
    (_name, file) => {
      const tooLong = ctaLabels(file.source).filter(
        (l) => wordCount(l) > VOICE_RULES.maxCtaWords,
      );
      expect(
        tooLong,
        `${file.path} has long CTA labels: ${tooLong.join(" | ")}`,
      ).toEqual([]);
    },
  );
});

describe("voice: immediate cue present", () => {
  const immediate = files.filter((f) =>
    VOICE_RULES.immediateScreens.includes(f.name),
  );

  it.each(immediate.map((f) => [f.name, f] as const))(
    "%s leads with a next-hour cue",
    (_name, file) => {
      const text = [
        metaValue(file.source, "title") ?? "",
        metaValue(file.source, "description") ?? "",
      ]
        .join(" ")
        .toLowerCase();
      const hasCue = VOICE_RULES.immediateCues.some((c) => text.includes(c));
      expect(
        hasCue,
        `${file.path} title/description has no immediate cue: "${text.trim()}"`,
      ).toBe(true);
    },
  );
});

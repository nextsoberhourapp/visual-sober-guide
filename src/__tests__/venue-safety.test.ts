import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { classifyVenue, hasAlcoholName, venueModeFor, ALCOHOL_NOTICE_TEXT, MEETING_QUERIES, RECREATION_ALLOWED, HARD_ALCOHOL } from "@/lib/venue-safety";
import { SEARCH_FIELD_MASK, SEARCH_FIELD_MASK_NO_PHOTOS } from "@/lib/nearby.functions";

const v = (name: string, primaryType: string | null, types: string[] = [], containingPlaces: unknown[] = []) => ({
  displayName: { text: name },
  primaryType,
  types: primaryType ? [primaryType, ...types] : types,
  containingPlaces,
});
const rec = (p: ReturnType<typeof v>) => classifyVenue(p, "recreation");
const meet = (p: ReturnType<typeof v>) => classifyVenue(p, "meetings");
const inside = [{ id: "host" }];

describe("classifyVenue — recreation", () => {
  it.each([
    ["Tipsy Toucan comedy", v("Windsor Laughs Comedy Club at The Tipsy Toucan", "comedy_club", [], inside), "exclude"],
    ["comedy inside unverified venue", v("Laugh Room", "comedy_club", [], inside), "exclude"],
    ["standalone comedy club", v("Laugh Room", "comedy_club"), "allow"],
    ["arcade-restaurant + bar", v("Dave & Buster's", "amusement_center", ["bar"]), "notice"],
    ["bowling + bar", v("Strike Lanes", "bowling_alley", ["bar"]), "notice"],
    ["video arcade + bar", v("Pixel Palace", "video_arcade", ["bar"]), "notice"],
    ["movie theater + bar", v("Cinema Ten", "movie_theater", ["bar"]), "notice"],
    ["restaurant + night_club", v("Late Bites", "restaurant", ["night_club"]), "exclude"],
    ["restaurant + brewery", v("Hop Kitchen", "restaurant", ["brewery"]), "exclude"],
    ["restaurant + bar", v("Maple Diner", "american_restaurant", ["bar"]), "notice"],
    ["gastropub", v("The Kitchen", "gastropub"), "exclude"],
    ["izakaya", v("Sakura", "japanese_izakaya_restaurant"), "exclude"],
    ["sports bar name", v("Champs Sports Bar & Grill", "restaurant"), "exclude"],
    ["missing primary", v("Mystery Spot", null, ["point_of_interest"]), "exclude"],
    ["generic primary", v("Mystery Spot", "establishment"), "exclude"],
    ["museum", v("City Museum", "museum"), "allow"],
    ["library", v("Main Library", "library"), "allow"],
    ["park", v("River Park", "park"), "allow"],
    ["other type + bar", v("Gift Hut", "gift_shop", ["bar"]), "exclude"],
  ])("%s", (_l, p, want) => expect(rec(p)).toBe(want));

  it("false-positive report", () => {
    expect(rec(v("Barnes & Noble", "book_store"))).toBe("allow");
    expect(rec(v("Barbara's Bakery", "bakery"))).toBe("allow");
    expect(rec(v("Winery Road Park", "park"))).toBe("exclude"); // conservative exclusion
    expect(rec(v("Beerman Family Dental", "dentist"))).toBe("exclude"); // Dentist is not a recreation category, not an alcohol-name match.
  });
});

describe("classifyVenue — meetings", () => {
  it("AA at a church inside another place → allow", () => {
    expect(meet(v("AA Tuesday Group", "church", [], inside))).toBe("allow");
  });
  it("missing primary with meeting name → allow", () => {
    expect(meet(v("Alcoholics Anonymous Group", null))).toBe("allow");
  });
  it("missing primary without evidence → exclude", () => {
    expect(meet(v("Community Room", null, ["point_of_interest"]))).toBe("exclude");
  });
  it("bypass attempts stay excluded", () => {
    expect(meet(v("AA Group", "bar"))).toBe("exclude");
    expect(meet(v("AA Group", "church", ["brewery"]))).toBe("exclude");
    expect(meet(v("Tipsy AA Group", "church"))).toBe("exclude");
  });
  it("mode is meetings only for an exact fixed query", () => {
    for (const q of MEETING_QUERIES) expect(venueModeFor(q)).toBe("meetings");
    expect(venueModeFor("AA meeting near comedy")).toBe("recreation");
    expect(venueModeFor("aa meeting")).toBe("recreation");
    // recreation rules then apply: no evidence relaxation for missing types
    expect(classifyVenue(v("Alcoholics Anonymous Group", null), venueModeFor("AA meeting tonight"))).toBe("exclude");
  });
});

describe("search field mask", () => {
  it("adds primaryType and containingPlaces, no Atmosphere fields", () => {
    for (const m of [SEARCH_FIELD_MASK, SEARCH_FIELD_MASK_NO_PHOTOS]) {
      expect(m).toContain("places.primaryType,");
      expect(m).toContain("places.containingPlaces");
      expect(m).not.toMatch(/serves|goodFor|liveMusic|outdoorSeating/);
    }
  });
});

describe("notice line on every place screen", () => {
  it.each(["nearby", "animals", "blueprint", "confidence"])("%s renders the notice", (r) => {
    const src = readFileSync(`src/routes/${r}.tsx`, "utf8");
    expect(src).toMatch(/p\.alcoholNotice && [\s\S]{0,120}\{ALCOHOL_NOTICE_TEXT\}/);
  });
  it("meeting queries match the Near me screen's fixed list", () => {
    const src = readFileSync("src/routes/nearby.tsx", "utf8");
    const list = src.match(/const meetingQueries = (\[[\s\S]*?\]);/)?.[1];
    if (!list) throw new Error("Missing fixed meeting queries");
    expect(JSON.parse(list.replace(/,\s*\]/, "]"))).toEqual([...MEETING_QUERIES]);
  });
  it("wording is exact", () => expect(ALCOHOL_NOTICE_TEXT).toBe("Alcohol may be served here."));
});

describe("final venue safety corrections", () => {
  it.each(["Bar!", "BAR", "   "])("malformed primary %s excludes in both modes", (primary) => {
    expect(rec(v("AA Group", primary, ["church"]))).toBe("exclude");
    expect(meet(v("AA Group", primary, ["church"]))).toBe("exclude");
  });
  it.each(["dentist", "tobacco_shop", "unknown_category", "madeuprestaurant"])("unlisted recreation primary %s excludes", (primary) => {
    expect(rec(v("Ordinary Place", primary))).toBe("exclude");
  });
  it.each(["bowling_alley", "video_arcade", "amusement_center"])("hosted %s excludes with either hosting signal", (primary) => {
    expect(rec(v("Fun Center", primary, [], inside))).toBe("exclude");
    expect(rec(v("Fun Center at Central Hall", primary))).toBe("exclude");
    expect(rec(v("Fun Center @ Central Hall", primary))).toBe("exclude");
  });
  it("standalone activity-first remains allowed or noticed", () => {
    expect(rec(v("Strike Lanes", "bowling_alley"))).toBe("allow");
    expect(rec(v("Fun Center", "amusement_center", ["bar"]))).toBe("notice");
  });
  it.each([
    v("AA Group at Champs", "event_venue"),
    v("AA Group", "comedy_club"), v("AA Group", "bowling_alley"),
    v("AA Group at Central Hall", "restaurant"), v("AA Group", "restaurant", [], inside),
    v("Ordinary Diner", "restaurant"), v("AA Group", "bar"),
    v("AA Group", "brewery"), v("Tipsy AA Group", "church"),
  ])("meetings bypass %j excludes", (place) => expect(meet(place)).toBe("exclude"));
  it("meeting evidence allows hosted church and missing/generic primary, never malformed", () => {
    expect(meet(v("AA at Central Church", "church", [], inside))).toBe("allow");
    expect(meet(v("Alcoholics Anonymous Group", null))).toBe("allow");
    expect(meet(v("Alcoholics Anonymous Group", ""))).toBe("allow");
    expect(meet(v("AA Group", "establishment"))).toBe("allow");
    expect(meet(v("Community Room", "church"))).toBe("allow");
    expect(meet(v("Ordinary Diner", "restaurant", [], inside))).toBe("exclude");
  });
  it.each(["recreation", "meetings"] as const)("vineyard overrides every %s exception", (mode) => {
    expect(classifyVenue(v("AA Group", "vineyard"), mode)).toBe("exclude");
    expect(classifyVenue(v("AA Group", "church", ["vineyard"], inside), mode)).toBe("exclude");
    expect(classifyVenue(v("Maple Diner", "restaurant", ["vineyard", "bar"]), mode)).toBe("exclude");
  });
  it.each(["Beerman Family Dental", "Barnes & Noble", "Barbara's Bakery"])("%s has no alcohol-name match", (name) => {
    expect(hasAlcoholName(name)).toBe(false);
  });
  it("allowlist has no alcohol or forbidden recreation categories", () => {
    expect(RECREATION_ALLOWED.some((t) => HARD_ALCOHOL.includes(t))).toBe(false);
    for (const primary of ["bar", "casino", "tobacco_shop", "vape_shop", "cannabis_store", "adult_entertainment_club"]) {
      expect(rec(v("Ordinary Place", primary))).toBe("exclude");
    }
  });
});

describe("empty state", () => {
  it("nothing eligible → empty list, rules unchanged", () => {
    const pool = [v("Tipsy", "bar"), v("Spot", null), v("Hall", "comedy_club", [], inside)];
    expect(pool.filter((p) => rec(p) !== "exclude")).toEqual([]);
  });
});

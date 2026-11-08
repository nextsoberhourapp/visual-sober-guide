import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  isMeetingsState,
  meetingsState,
  URL_EXCLUDED_PICK_CATEGORIES,
} from "@/lib/nav-state";

const read = (p: string) => readFileSync(p, "utf8");
const pick = read("src/routes/pick.tsx");
const support = read("src/routes/support.tsx");
const nearby = read("src/routes/nearby.tsx");
const myself = read("src/routes/myself.tsx");
const beta = read("src/routes/beta.tsx");
const admin = read("src/routes/admin.tsx");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === "__tests__" ? [] : sourceFiles(p);
    return /\.(ts|tsx)$/.test(name) ? [p] : [];
  });
}

describe("nav-state helpers", () => {
  it("meetings travels as history state", () => {
    expect(meetingsState()).toEqual({ nshView: "meetings" });
    expect(isMeetingsState(meetingsState())).toBe(true);
    expect(isMeetingsState({ nshView: "other" })).toBe(false);
    expect(isMeetingsState(undefined)).toBe(false);
    expect(isMeetingsState(null)).toBe(false);
  });
  it("faith is excluded from Pick web addresses", () => {
    expect(URL_EXCLUDED_PICK_CATEGORIES).toEqual(["faith"]);
  });
});

describe("no app link writes sensitive values into a web address", () => {
  const files = sourceFiles("src");
  it("no faith, meetings or tester code in link search params", () => {
    for (const f of files) {
      const src = read(f);
      expect(src, f).not.toMatch(/k:\s*"faith"/);
      expect(src, f).not.toMatch(/k:\s*"meetings"\s*}/);
      expect(src, f).not.toMatch(/search=\{\{\s*to:\s*"meetings"/);
      expect(src, f).not.toMatch(/\/beta\?code=/);
    }
  });
});

describe("Pick: faith is not accepted from the address", () => {
  it("validator rejects excluded categories and old links are cleaned", () => {
    expect(pick).toContain("!URL_EXCLUDED_PICK_CATEGORIES.includes(k)");
    expect(pick).toContain('void navigate({ to: "/pick", search: {}, replace: true });');
    expect(pick).toContain("c !== k && !URL_EXCLUDED_PICK_CATEGORIES.includes(c)");
  });
});

describe("Meetings chain uses history state", () => {
  it("Myself passes state, not search", () => {
    expect(myself).toMatch(/to="\/support"\s+state=\{meetingsState\(\)\}/);
    expect(myself).toContain("state={state}");
  });
  it("Support reads state after load, links to Nearby with state, cleans old links", () => {
    expect(support).toContain("isMeetingsState(s.location.state)");
    expect(support).toContain("{meetingsView ? (");
    expect(support).not.toContain('{to === "meetings" ? (');
    expect(support).toMatch(/to="\/nearby"\s+state=\{meetingsState\(\)\}/);
    expect(support).toContain(
      'void navigate({ to: "/support", search: {}, state: meetingsState(), replace: true });',
    );
  });
  it("Nearby reads state after load and cleans old links; validator unchanged", () => {
    expect(nearby).toContain("isMeetingsState(s.location.state)");
    expect(nearby).toContain("const [meetings, setMeetings] = useState(false);");
    expect(nearby).toContain(
      'void navigate({ to: "/nearby", search: {}, state: meetingsState(), replace: true });',
    );
    expect(nearby).toContain('return k === "meetings" || k === "scenic" ? { k } : {};');
  });
});

describe("Beta: code is typed and sent in the request body", () => {
  it("has a code field and redeems from memory", () => {
    expect(beta).toContain('id="tester-code"');
    expect(beta).toContain("redeemTesterCode({ data: { code } })");
    expect(beta).not.toContain("missing:");
  });
  it("old ?code= links are cleaned right away", () => {
    expect(beta).toContain('void navigate({ to: "/beta", search: {}, replace: true });');
  });
  it("a mistyped code never removes existing access", () => {
    expect(beta).toContain("if (fromLink) clearBeta();");
  });
  it("admin copies a plain link and the code separately", () => {
    expect(admin).toContain("function inviteLink() {");
    expect(admin).toContain("writeText(inviteLink())");
    expect(admin).toContain("writeText(t.code)");
  });
});

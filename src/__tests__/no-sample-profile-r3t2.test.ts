import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defaultProfile, loadProfile, saveProfile } from "@/lib/profile";

const read = (p: string) => readFileSync(resolve(__dirname, "..", p), "utf8");

const store = new Map<string, string>();
const ls = {
  getItem: vi.fn((k: string) => store.get(k) ?? null),
  setItem: vi.fn((k: string, v: string) => void store.set(k, v)),
  removeItem: vi.fn((k: string) => void store.delete(k)),
  clear: () => store.clear(),
};

beforeEach(() => {
  store.clear();
  ls.setItem.mockClear();
  vi.stubGlobal("window", { localStorage: ls });
  vi.stubGlobal("localStorage", ls);
});

describe("R3-T2 no sample name or contacts", () => {
  it("defaultProfile has an empty name and no contacts", () => {
    expect(defaultProfile.name).toBe("");
    expect(defaultProfile.contacts).toEqual([]);
  });

  it("the three allowed files hold no sample people", () => {
    for (const f of ["lib/profile.ts", "routes/profile.tsx", "routes/support.tsx"]) {
      const src = read(f);
      expect(src).not.toContain("Coach Mike");
      expect(src).not.toContain("Pastor Ruiz");
      expect(src).not.toMatch(/name:\s*"Jess"/);
      expect(src).not.toMatch(/name:\s*"Alex"/);
    }
  });

  it("loadProfile keeps saved data unchanged and never writes", () => {
    const saved = { name: "Sam", contacts: [{ id: "c1", name: "Jess", role: "Sister", phone: "" }] };
    store.set("nsh.profile", JSON.stringify(saved));
    const p = loadProfile();
    expect(p.name).toBe("Sam");
    expect(p.contacts).toEqual(saved.contacts);
    expect(ls.setItem).not.toHaveBeenCalled();
    expect(store.get("nsh.profile")).toBe(JSON.stringify(saved));
  });

  it("profile screen shows the new placeholder, empty line and Add contact", () => {
    const src = read("routes/profile.tsx");
    expect(src).toContain('placeholder="Add your name"');
    expect(src).toContain('aria-label="Your name"');
    expect(src).toContain("Add the people you trust. They stay on this phone.");
    expect(src).toContain("Add contact");
  });

  it("adding and editing a contact persists through save and load", () => {
    const added = { ...defaultProfile, contacts: [{ id: "n1", name: "", role: "Friend", phone: "" }] };
    saveProfile(added);
    const edited = { ...loadProfile() };
    edited.contacts = edited.contacts.map((c) => ({ ...c, name: "Rosa", role: "Sponsor", phone: "555 0100" }));
    saveProfile(edited);
    expect(loadProfile().contacts).toEqual([{ id: "n1", name: "Rosa", role: "Sponsor", phone: "555 0100" }]);
  });

  it("support starts empty and keeps its safety links", () => {
    const src = read("routes/support.tsx");
    expect(src).toContain("useState<Contact[]>([])");
    expect(src).not.toContain("defaultProfile");
    expect(src).toContain("Add my person");
    expect(src).toContain("tel:988");
    expect(src).toContain("Crisis help line");
  });
});

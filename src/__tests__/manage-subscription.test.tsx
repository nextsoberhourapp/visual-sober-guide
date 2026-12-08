import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const calls: string[] = [];
vi.mock("@/lib/iap", () => new Proxy({}, { get: (_t, k) => () => { calls.push(`iap.${String(k)}`); } }));
vi.mock("@/lib/iap-android", () => new Proxy({}, { get: (_t, k) => () => { calls.push(`android.${String(k)}`); } }));

import * as links from "@/lib/store-links";
import { ManageSubscription, ManageSubscriptionView } from "@/components/ManageSubscription";

const html = (p: "android" | "ios" | "web") => renderToStaticMarkup(<ManageSubscriptionView platform={p} />);
const hrefOf = (h: string, label: string) => {
  const m = h.match(new RegExp(`<a href="([^"]+)"[^>]*>(?:(?!</a>).)*${label.replace(/'/g, "&#x27;")}`));
  return m?.[1]?.replace(/&amp;/g, "&");
};
const read = (p: string) => readFileSync(p, "utf8");

describe("manage or cancel subscription", () => {
  it("URL constants are exact and PLAY_STORE_URL unchanged", () => {
    expect(links.PLAY_STORE_URL).toBe("https://play.google.com/store/apps/details?id=com.mmlegacyholdings.nextsoberhour");
    expect(links.PLAY_MANAGE_SUB_URL).toBe("https://play.google.com/store/account/subscriptions?sku=next_sober_hour_plus&package=com.mmlegacyholdings.nextsoberhour");
    expect(links.PLAY_SUBS_CENTER_URL).toBe("https://play.google.com/store/account/subscriptions");
    expect(links.APPLE_MANAGE_SUB_URL).toBe("https://apps.apple.com/account/subscriptions");
    expect(links.APPLE_SUB_HELP_URL).toBe("https://support.apple.com/118428");
  });

  it("Android app: button to Play manage, small link to all subscriptions", () => {
    const h = html("android");
    expect(hrefOf(h, "Manage or cancel subscription")).toBe(links.PLAY_MANAGE_SUB_URL);
    expect(hrefOf(h, "All Google Play subscriptions")).toBe(links.PLAY_SUBS_CENTER_URL);
    expect(h).not.toContain("apple.com");
  });

  it("iPhone app: button to Apple manage, small link to Apple help", () => {
    const h = html("ios");
    expect(hrefOf(h, "Manage or cancel subscription")).toBe(links.APPLE_MANAGE_SUB_URL);
    expect(hrefOf(h, "Apple's cancellation help")).toBe(links.APPLE_SUB_HELP_URL);
    expect(h).not.toContain("play.google.com");
  });

  it("website / unknown: heading plus both labeled store buttons and small links", () => {
    const h = renderToStaticMarkup(<ManageSubscription />); // before mount = unknown
    expect(h).toBe(html("web"));
    expect(h).toContain("Manage or cancel subscription</h2>");
    expect(hrefOf(h, "Subscribed on Google Play")).toBe(links.PLAY_MANAGE_SUB_URL);
    expect(hrefOf(h, "Subscribed on Apple")).toBe(links.APPLE_MANAGE_SUB_URL);
    expect(hrefOf(h, "All Google Play subscriptions")).toBe(links.PLAY_SUBS_CENTER_URL);
    expect(hrefOf(h, "Apple's cancellation help")).toBe(links.APPLE_SUB_HELP_URL);
  });

  it("every link opens externally, full-width primary buttons, no status gating", () => {
    for (const p of ["android", "ios", "web"] as const) {
      const h = html(p);
      const as = h.match(/<a [^>]+>/g) ?? [];
      expect(as.length).toBeGreaterThan(1);
      for (const a of as) expect(a).toMatch(/target="_blank" rel="noopener noreferrer"/);
      expect(h).toContain("w-full");
    }
    const src = read("src/components/ManageSubscription.tsx");
    expect(src).not.toMatch(/cachedPlus|cachedAndroidPlus|checkAndroidEntitlement|usePlusAccess|@\/lib\/iap/);
  });

  it("rendering calls no purchase, restore or entitlement function", () => {
    for (const p of ["android", "ios", "web"] as const) html(p);
    renderToStaticMarkup(<ManageSubscription />);
    expect(calls).toEqual([]);
  });

  it("/profile renders it unconditionally, after Go Plus and before the name input", () => {
    const you = read("src/routes/profile.tsx");
    const goPlus = you.indexOf("Go Plus");
    const manage = you.indexOf("<ManageSubscription />");
    expect(goPlus).toBeGreaterThan(-1);
    expect(manage).toBeGreaterThan(goPlus);
    expect(manage).toBeLessThan(you.indexOf('placeholder="Add your name"'));
    expect(manage).toBeLessThan(you.indexOf("<PhotoPicker"));
    // outside the androidPlus conditional
    expect(you.slice(goPlus, manage)).toMatch(/\)\}\s*<div className="px-5 pb-4">\s*$/);
  });

  it("/plus renders it after Restore purchases (apps) and after Get it on Google Play (website)", () => {
    const plus = read("src/routes/plus.tsx");
    const restore = plus.indexOf("Restore purchases\n");
    const play = plus.indexOf("Get it on Google Play");
    const first = plus.indexOf("<ManageSubscription />");
    const second = plus.indexOf("<ManageSubscription />", first + 1);
    expect(first).toBeGreaterThan(restore);
    expect(first).toBeLessThan(play);
    expect(plus.slice(restore, first)).not.toMatch(/\{[a-zA-Z]+ \?/);
    expect(second).toBeGreaterThan(play);
    expect(plus.slice(play, second)).toMatch(/^Get it on Google Play\s*<\/a>\s*<div className="pt-3">\s*$/);
  });

  it("Terms subscription lines are exact and in order", () => {
    const t = read("src/routes/terms.tsx");
    const lines = [
      "Monthly plan: no free trial. Yearly plan: eligible new subscribers may get 7 days free. The store shows your actual offer at checkout.",
      "Billing is handled by the store you subscribed through: Google Play or Apple.",
      "Manage or cancel anytime with the Manage or cancel subscription button on the You and Plus pages, or directly in your Google Play or Apple account. No purchase or support contact is needed.",
      "After you cancel, access generally continues until the end of the period you already paid for.",
      "Approved beta testers get full access at no charge.",
    ];
    let at = -1;
    for (const l of lines) {
      const i = t.indexOf(`"${l}"`);
      expect(i).toBeGreaterThan(at);
      at = i;
    }
    expect(t).not.toMatch(/Free trial first|not in the app\.|you keep access until the period ends/);
  });
});

import { describe, expect, it } from "vitest";
import { ipHeaderStatus } from "@/lib/rate-limit-core";

describe("visitor address check", () => {
  it("reports IPv4 without returning the address", () => {
    const r = ipHeaderStatus(new Headers({ "cf-connecting-ip": "203.0.113.9" }));
    expect(r).toEqual({ present: true, valid: true, family: "v4" });
    expect(JSON.stringify(r)).not.toContain("203.0.113");
  });
  it("reports IPv6", () => {
    const r = ipHeaderStatus(new Headers({ "cf-connecting-ip": "2001:db8::1" }));
    expect(r).toEqual({ present: true, valid: true, family: "v6" });
    expect(JSON.stringify(r)).not.toContain("2001");
  });
  it("reports missing, and ignores X-Forwarded-For", () => {
    expect(ipHeaderStatus(new Headers({ "x-forwarded-for": "203.0.113.9" }))).toEqual({
      present: false,
      valid: false,
      family: null,
    });
  });
  it("reports present but invalid", () => {
    expect(ipHeaderStatus(new Headers({ "cf-connecting-ip": "nonsense" }))).toEqual({
      present: true,
      valid: false,
      family: null,
    });
  });
});

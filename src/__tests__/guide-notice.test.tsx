import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { GuideComposer } from "@/components/GuideComposer";
import { GUIDE_PRIVACY_NOTICE } from "@/lib/guide-notice";

describe("Guide privacy notice", () => {
  const html = renderToStaticMarkup(<GuideComposer text="" setText={() => {}} onSend={() => {}} />);

  it("has the exact approved text", () => {
    expect(GUIDE_PRIVACY_NOTICE).toBe(
      "What you type is sent to an outside AI service. Leave out names, contact details and anything you'd rather keep private.",
    );
  });

  it("is rendered before any typing, above the input", () => {
    const notice = html.indexOf('id="guide-privacy-notice"');
    const input = html.indexOf("<input");
    expect(notice).toBeGreaterThan(-1);
    expect(html).toContain(GUIDE_PRIVACY_NOTICE.replace("'", "&#x27;"));
    expect(input).toBeGreaterThan(notice);
  });

  it("input references the notice through aria-describedby", () => {
    expect(html).toMatch(/<input[^>]*aria-describedby="guide-privacy-notice"/);
  });

  it("the Guide screen uses this composer", () => {
    expect(readFileSync("src/routes/guide.tsx", "utf8")).toContain("<GuideComposer");
  });
});

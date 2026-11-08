import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  AI_CHOICE_DETAIL,
  AI_CHOICE_SHORT,
  AI_SENT_FIELDS,
} from "@/components/AiChoiceSheet";

const src = readFileSync("src/components/AiChoiceDrawer.tsx", "utf8");
const handlerFor = (label: string) => {
  const at = src.search(new RegExp(`>\\s*${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*<`));
  const start = src.lastIndexOf("onClick={", at);
  return src.slice(start, src.indexOf("}", src.indexOf("=>", start)) + 1);
};
const detailText = Object.values(AI_CHOICE_DETAIL).flat().join(" ");

describe("AI choice sheet layers", () => {
  it("first layer is the approved short copy", () => {
    expect(AI_CHOICE_SHORT).toEqual([
      "Some features use AI to personalize suggestions. If you choose AI, information needed for that feature is sent to outside AI services, which may retain it under their own policies. Depending on the feature, this can include your time, interests, feelings or triggers, urge level, faith preferences, or confidence goals, plus anything you type in Guide. You can save trusted contacts in YOU at the bottom-right of the page. When using Guide, avoid typing names, phone numbers, email addresses, or other details that could identify you or someone else.",
      "We don't intentionally add your saved name, photo, contacts, stories, wins, or GPS location.",
      "Listen and Find Nearby work separately.",
    ]);
    expect(src).toContain("SEE WHAT'S SENT");
    expect(src).toContain("BACK");
  });

  it("detail names the providers, Guide warning, Moment not GPS, separate services", () => {
    expect(detailText).toContain("Lovable AI Gateway");
    expect(detailText).toContain("Google Gemini");
    expect(detailText).toContain(
      "we can't guarantee every identifying detail will be caught. Avoid typing details that identify you.",
    );
    expect(AI_CHOICE_DETAIL.momentNote).toMatch(/place category you choose is not GPS location/);
    expect(AI_CHOICE_DETAIL.separate).toMatch(/Listen/);
    expect(AI_CHOICE_DETAIL.separate).toMatch(/Find Nearby/);
  });

  it("SEE WHAT'S SENT and BACK only toggle local showDetail", () => {
    expect(src).toMatch(/const \[showDetail, setShowDetail\] = useState\(false\)/);
    expect(handlerFor("SEE WHAT'S SENT")).toBe("onClick={() => setShowDetail(true)}");
    expect(handlerFor("BACK")).toBe("onClick={() => setShowDetail(false)}");
  });

  it("choice and dismiss wiring is unchanged", () => {
    expect(handlerFor("USE AI IDEAS")).toBe('onClick={() => answerAiChoice("yes")}');
    expect(handlerFor("USE BUILT-IN IDEAS")).toBe('onClick={() => answerAiChoice("no")}');
    expect(src).toMatch(/if \(!o\) answerAiChoice\("dismiss"\)/);
  });

  it("sent list never claims GPS, mood, typed cause, liked/rejected history or intimacy focus", () => {
    for (const f of AI_SENT_FIELDS) {
      expect(f).not.toMatch(/gps|coordinate|precise location|mood|cause|liked|rejected|history|intimacy/i);
    }
    expect(AI_CHOICE_DETAIL.sent).toBe(AI_SENT_FIELDS);
  });
});

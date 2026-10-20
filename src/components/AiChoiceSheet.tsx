import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { RefreshCw, Sparkles } from "lucide-react";

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { AI_OFF, answerAiChoice, useAiConsent, useAiSheetHost } from "@/lib/ai-consent";

/** First layer: short copy shown when the sheet opens. */
export const AI_CHOICE_SHORT = [
  "Some features use AI to personalize suggestions. If you choose AI, information needed for that feature is sent to outside AI services, which may retain it under their own policies. Depending on the feature, this can include your time, interests, feelings or triggers, urge level, faith preferences, or confidence goals, plus anything you type in Guide. Please don't type names or contact details.",
  "We don't intentionally add your saved name, photo, contacts, stories, wins, or GPS location.",
  "Listen and Find Nearby work separately.",
] as const;

/** Fields that may be sent, matched to src/lib/ai-payload.ts. Positive claims only. */
export const AI_SENT_FIELDS = [
  "Time you have",
  "Energy",
  "Body and movement",
  "Budget",
  "Alone or with people",
  "Mobility",
  "Interests",
  "Trigger or feeling tags you pick from the app's list",
  "Whether faith matters to you",
  "Moment: the place category you pick (like home alone, in my car, at work)",
  "Moment: how strong the urge is",
  "Animals: your pet choice",
  "Animals: home or out",
  "Dating & Confidence: the confidence goal you pick",
  "Faith & Quiet: your selected faith tradition",
  "Faith & Quiet: reading style",
  "Faith & Quiet: what you need",
  "Faith & Quiet: how you feel right now",
  "Guide: what you type",
] as const;

export const AI_GUIDE_WARNING =
  "We try to remove phone numbers, email addresses and saved contact names from Guide text, but we can't guarantee every identifying detail will be caught. Avoid typing details that identify you.";

/** Second layer: SEE WHAT'S SENT. */
export const AI_CHOICE_DETAIL = {
  where:
    "AI requests go through the Lovable AI Gateway to Google Gemini. These outside services may retain requests under their own policies.",
  sentIntro: "Depending on the feature, these may be sent:",
  sent: AI_SENT_FIELDS,
  momentNote: "In Moment, the place category you choose is not GPS location.",
  notAdded:
    "We don't intentionally add your saved name, photo, contacts, stories, wins or GPS location to AI requests.",
  guide: AI_GUIDE_WARNING,
  separate:
    "Listen (read aloud) works separately from this choice. Find Nearby (Google Maps) works separately from this choice.",
} as const;

export function AiChoiceSheet({ open }: { open: boolean }) {
  const [showDetail, setShowDetail] = useState(false);
  useEffect(() => {
    if (!open) setShowDetail(false);
  }, [open]);
  return (
    <Drawer
      open={open}
      onOpenChange={(o) => {
        if (!o) answerAiChoice("dismiss");
      }}
    >
      <DrawerContent className="mx-auto max-w-md">
        <DrawerHeader className="text-left">
          <DrawerTitle className="flex items-center gap-2 text-base">
            <Sparkles className="size-4 text-primary" /> AI ideas &amp; Guide
          </DrawerTitle>
          <DrawerDescription asChild>
            {showDetail ? (
              <div className="max-h-[45vh] space-y-2 overflow-y-auto text-sm leading-relaxed text-muted-foreground">
                <p>{AI_CHOICE_DETAIL.where}</p>
                <p>{AI_CHOICE_DETAIL.sentIntro}</p>
                <ul className="list-disc space-y-0.5 pl-5">
                  {AI_CHOICE_DETAIL.sent.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <p>{AI_CHOICE_DETAIL.momentNote}</p>
                <p>{AI_CHOICE_DETAIL.notAdded}</p>
                <p>{AI_CHOICE_DETAIL.guide}</p>
                <p>{AI_CHOICE_DETAIL.separate}</p>
              </div>
            ) : (
              <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                {AI_CHOICE_SHORT.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            )}
          </DrawerDescription>
          {showDetail ? (
            <button
              type="button"
              onClick={() => setShowDetail(false)}
              className="mt-1 min-h-11 self-start text-xs font-semibold text-primary"
            >
              BACK
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowDetail(true)}
              className="mt-1 min-h-11 self-start text-xs font-semibold text-primary"
            >
              SEE WHAT'S SENT
            </button>
          )}
        </DrawerHeader>
        <DrawerFooter className="grid grid-cols-2 gap-2.5 pt-0">
          <button
            type="button"
            onClick={() => answerAiChoice("yes")}
            className="min-h-12 rounded-2xl bg-surface-2 text-sm font-semibold"
          >
            USE AI IDEAS
          </button>
          <button
            type="button"
            onClick={() => answerAiChoice("no")}
            className="min-h-12 rounded-2xl bg-surface-2 text-sm font-semibold"
          >
            USE BUILT-IN IDEAS
          </button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

/**
 * Mount once per AI screen. Shows the shared sheet when this is the first host,
 * and refreshes "off" results after the person turns AI on.
 */
export function AiChoiceHost() {
  const { consent } = useAiConsent();
  const sheetOpen = useAiSheetHost();
  const qc = useQueryClient();
  const prev = useRef(consent);
  useEffect(() => {
    if (prev.current !== "yes" && consent === "yes") {
      void qc.invalidateQueries({
        predicate: (q) => (q.state.data as { error?: unknown } | undefined)?.error === AI_OFF,
      });
    }
    prev.current = consent;
  }, [consent, qc]);
  return <AiChoiceSheet open={sheetOpen} />;
}

export const AI_OFF_TEXT = "AI ideas are off.";
export const AI_OFF_LINK = "Turn on in You";
export const AI_UNAVAILABLE_TEXT = "Ideas aren't available right now.";

/** Neutral states only: no coaching content. */
export function AiNeutralState({
  mode,
  onRetry,
}: {
  mode: "off" | "unavailable";
  onRetry?: () => void;
}) {
  return (
    <div className="space-y-2.5">
      <p className="text-sm text-muted-foreground">
        {mode === "off" ? AI_OFF_TEXT : AI_UNAVAILABLE_TEXT}
      </p>
      <div className="flex flex-wrap gap-2">
        {mode === "off" ? (
          <Link
            to="/profile"
            className="flex min-h-11 items-center rounded-full bg-surface-2 px-4 text-xs font-semibold"
          >
            {AI_OFF_LINK}
          </Link>
        ) : onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="flex min-h-11 items-center gap-1.5 rounded-full bg-surface-2 px-4 text-xs font-semibold"
          >
            <RefreshCw className="size-3.5" /> Try again
          </button>
        ) : null}
        <Link
          to="/"
          className="flex min-h-11 items-center rounded-full bg-surface-2 px-4 text-xs font-semibold"
        >
          Back home
        </Link>
      </div>
    </div>
  );
}

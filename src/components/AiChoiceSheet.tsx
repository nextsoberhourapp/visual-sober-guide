import { useEffect, useRef } from "react";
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

/** Technical working copy, matched to the fields in src/lib/ai-payload.ts. Not final legal text. */
export const AI_CHOICE_COPY = [
  "Some ideas come from AI. When you use an AI feature, the choices you tap there are sent to our AI provider: time, energy, body and movement, budget, alone or with people, mobility, interests, whether faith matters to you, and trigger or feeling tags you pick from the app's list (for example Stress, Loneliness, Relationship problems).",
  "Depending on the screen, that also includes where you are and how strong the urge is (Moment), your pet and home-or-out choice (Animals), and the goal you tap in Dating & Confidence, including intimacy goals.",
  "In Faith & Quiet, your selected faith tradition, reading style, what you need and how you feel are sent when you ask for a reading.",
  "In Guide, what you type is sent.",
  "We don't intentionally add your saved name, photo, contacts, stories, wins or precise GPS location to AI requests.",
  "We try to remove phone numbers, email addresses and saved contact names from what you type, but we can't guarantee that every identifying detail will be caught, so avoid typing details that identify you.",
  "This choice covers AI ideas and Guide only. Listen (read aloud) and Find nearby work separately.",
] as const;

export function AiChoiceSheet({ open }: { open: boolean }) {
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
            <div className="max-h-[45vh] space-y-2 overflow-y-auto text-sm leading-relaxed text-muted-foreground">
              {AI_CHOICE_COPY.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => answerAiChoice("yes")}
            className="min-h-12 rounded-2xl bg-surface-2 text-sm font-semibold"
          >
            Use AI ideas
          </button>
          <button
            type="button"
            onClick={() => answerAiChoice("no")}
            className="min-h-12 rounded-2xl bg-surface-2 text-sm font-semibold"
          >
            Use built-in ideas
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

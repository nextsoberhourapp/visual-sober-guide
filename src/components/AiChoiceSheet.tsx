import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";

import { AI_OFF, useAiConsent, useAiSheetHost } from "@/lib/ai-consent";
import { AI_OFF_LINK, AI_OFF_TEXT, AI_UNAVAILABLE_TEXT } from "@/lib/ai-choice-copy";

export {
  AI_CHOICE_DETAIL,
  AI_CHOICE_SHORT,
  AI_GUIDE_WARNING,
  AI_OFF_LINK,
  AI_OFF_TEXT,
  AI_SENT_FIELDS,
  AI_UNAVAILABLE_TEXT,
} from "@/lib/ai-choice-copy";

// The drawer (vaul) is ~21 KB gzip; most visits never show the sheet.
const AiChoiceDrawer = lazy(() => import("./AiChoiceDrawer"));

/**
 * Requests the drawer only once the sheet has been open on this mount, and keeps it
 * mounted afterwards so the close animation still plays. Never preloads.
 */
export function AiChoiceSheet({ open }: { open: boolean }) {
  const [everOpened, setEverOpened] = useState(open);
  useEffect(() => {
    if (open) setEverOpened(true);
  }, [open]);
  if (!open && !everOpened) return null;
  return (
    <Suspense fallback={null}>
      <AiChoiceDrawer open={open} />
    </Suspense>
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

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { AI_CHOICE_DETAIL, AI_CHOICE_SHORT } from "@/lib/ai-choice-copy";
import { answerAiChoice } from "@/lib/ai-consent";

/** Heavy drawer layer, loaded only when the AI choice sheet is actually shown. */
export default function AiChoiceDrawer({ open }: { open: boolean }) {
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

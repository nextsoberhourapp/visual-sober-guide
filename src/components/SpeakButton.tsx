import { Loader2, Square, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useVoice } from "@/lib/voice";

/** Reads a block of text aloud. Loaded on demand so voice code stays out of the app shell. */
export default function SpeakButton({
  text,
  label = "Listen",
  className,
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const { toggle, speaking, loading, failed } = useVoice();
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return null;
  return (
    <button
      type="button"
      onClick={() => toggle(clean)}
      aria-label={speaking ? "Stop reading aloud" : "Read this aloud"}
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 text-[11px] font-semibold tracking-wide uppercase",
        className,
      )}
    >
      {loading ? (
        <Loader2 className="size-3.5 animate-spin text-primary" />
      ) : speaking ? (
        <Square className="size-3.5 text-primary" />
      ) : (
        <Volume2 className="size-3.5 text-primary" />
      )}
      <span>{failed ? "Try again" : speaking ? "Stop" : label}</span>
    </button>
  );
}

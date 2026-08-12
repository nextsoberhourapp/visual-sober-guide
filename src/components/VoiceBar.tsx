import { useState } from "react";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

const voices = ["Calm", "Warm", "Steady"] as const;

export function VoiceBar({ text }: { text: string }) {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [autoplay, setAutoplay] = useState(true);
  const [voice, setVoice] = useState<(typeof voices)[number]>("Calm");

  return (
    <div className="mx-5 rounded-2xl bg-surface p-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={playing ? "Pause voice" : "Listen"}
          onClick={() => setPlaying((p) => !p)}
          className="flex size-10 shrink-0 items-center justify-center rounded-full grad-calm text-primary-foreground"
        >
          {playing ? <Pause className="size-4.5" /> : <Play className="size-4.5" />}
        </button>
        <p className="flex-1 text-sm leading-snug">{text}</p>
        <button
          type="button"
          aria-label={muted ? "Unmute voice" : "Mute voice"}
          onClick={() => setMuted((m) => !m)}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-2 text-foreground"
        >
          {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        </button>
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        {voices.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setVoice(v)}
            className={cn(
              "rounded-full px-3 py-1.5 text-[11px] font-semibold",
              voice === v
                ? "grad-calm text-primary-foreground"
                : "bg-surface-2 text-muted-foreground",
            )}
          >
            {v}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setAutoplay((a) => !a)}
          aria-pressed={autoplay}
          className={cn(
            "ml-auto rounded-full px-3 py-1.5 text-[11px] font-semibold",
            autoplay ? "grad-warm text-accent-foreground" : "bg-surface-2 text-muted-foreground",
          )}
        >
          Autoplay {autoplay ? "on" : "off"}
        </button>
      </div>
    </div>
  );
}

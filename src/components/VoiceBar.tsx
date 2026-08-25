import { useEffect, useRef } from "react";
import { Play, Pause, Volume2, VolumeX, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useVoice, voiceNames } from "@/lib/voice";

export function VoiceBar({ text }: { text: string }) {
  const v = useVoice();
  const spoken = useRef("");

  useEffect(() => {
    if (!v.autoplay || v.muted || spoken.current === text) return;
    spoken.current = text;
    // Wait for the screen to settle so audio never competes with the first paint.
    const idle = (
      window as unknown as { requestIdleCallback?: (cb: () => void, o?: object) => number }
    ).requestIdleCallback;
    const id = idle
      ? idle(() => void v.speak(text), { timeout: 1500 })
      : window.setTimeout(() => void v.speak(text), 400);
    return () => {
      const cancel = (window as unknown as { cancelIdleCallback?: (id: number) => void })
        .cancelIdleCallback;
      if (idle && cancel) cancel(id);
      else window.clearTimeout(id);
    };
    // Autoplay once per line; browsers may block until the first tap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, v.autoplay, v.muted]);


  return (
    <div className="mx-5 rounded-2xl bg-surface p-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={v.speaking ? "Pause voice" : "Listen"}
          onClick={() => v.toggle(text)}
          className="flex size-12 shrink-0 items-center justify-center rounded-full grad-calm text-primary-foreground"
        >
          {v.loading ? (
            <Loader2 className="size-5 animate-spin" />
          ) : v.speaking ? (
            <Pause className="size-5" />
          ) : (
            <Play className="size-5" />
          )}
        </button>
        <p className="flex-1 text-base leading-snug">{text}</p>
        <button
          type="button"
          aria-label={v.muted ? "Unmute voice" : "Mute voice"}
          onClick={() => {
            if (!v.muted) v.setMuted(true);
            else v.setMuted(false);
          }}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-foreground"
        >
          {v.muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
        </button>
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        {voiceNames.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => v.setVoice(name)}
            className={cn(
              "min-h-11 rounded-full px-3 py-1.5 text-xs font-semibold",
              v.voice === name
                ? "grad-calm text-primary-foreground"
                : "bg-surface-2 text-muted-foreground",
            )}
          >
            {name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => v.setAutoplay(!v.autoplay)}
          aria-pressed={v.autoplay}
          className={cn(
            "ml-auto min-h-11 rounded-full px-3 py-1.5 text-xs font-semibold",
            v.autoplay ? "grad-warm text-accent-foreground" : "bg-surface-2 text-muted-foreground",
          )}
        >
          Autoplay {v.autoplay ? "on" : "off"}
        </button>
      </div>

      {v.failed ? (
        <p className="mt-2 text-xs text-muted-foreground">
          Voice is unavailable right now — the text above still says it all.
        </p>
      ) : null}
    </div>
  );

}

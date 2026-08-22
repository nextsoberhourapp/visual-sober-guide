import { loadProfile } from "./profile";

/**
 * Short, generated celebration chime (two warm bell tones).
 * No audio file, no licensing. Silent when sound is turned off in settings.
 */
export function playCelebrationChime() {
  if (typeof window === "undefined") return;
  if (!loadProfile().autoplay) return;

  try {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;

    // Gentle major arpeggio: C6, E6, G6
    [1046.5, 1318.5, 1568.0].forEach((freq, i) => {
      const t = now + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.75);
    });

    window.setTimeout(() => void ctx.close().catch(() => {}), 1400);
  } catch {
    /* audio blocked — celebration still shows */
  }
}

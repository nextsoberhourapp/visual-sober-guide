import { useCallback, useEffect, useRef, useState } from "react";
import { loadProfile, saveProfile, type VoiceName } from "@/lib/profile";

export const voiceNames: VoiceName[] = ["Calm", "Warm", "Steady"];

/** Hard-split one piece to <= maxChars UTF-16 units: last space, else by code point. */
function splitLong(piece: string, maxChars: number): string[] {
  const out: string[] = [];
  let rest = piece.trim();
  while (rest.length > maxChars) {
    const space = rest.lastIndexOf(" ", maxChars);
    if (space > 0) {
      out.push(rest.slice(0, space).trim());
      rest = rest.slice(space + 1).trim();
      continue;
    }
    let cut = "";
    for (const cp of Array.from(rest)) {
      if (cut.length + cp.length > maxChars) break;
      cut += cp;
    }
    out.push(cut);
    rest = rest.slice(cut.length).trim();
  }
  if (rest) out.push(rest);
  return out;
}

/** Split long text at sentence boundaries; no piece ever exceeds maxChars (server cap 900). */
export function chunkForSpeech(text: string, maxChars = 900): string[] {
  const sentences = text.match(/[^.!?]+[.!?]*\s*/g) ?? [text];
  const chunks: string[] = [];
  let current = "";
  for (const s of sentences) {
    if (current && current.length + s.length > maxChars) {
      chunks.push(current.trim());
      current = "";
    }
    current += s;
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.flatMap((c) => (c.length > maxChars ? splitLong(c, maxChars) : [c]));
}

/**
 * Narrow device-side safety net before text leaves for read-aloud: removes only
 * email-shaped words and phone-shaped runs of 7+ digits. Names are never rewritten.
 * Everything else is returned unchanged.
 */
export function speakableText(text: string): string {
  let changed = false;
  let out = text
    .split(/(\s+)/)
    .map((tok) => {
      const at = tok.indexOf("@");
      if (at > 0 && tok.indexOf(".", at + 2) > at + 1 && !/\s/.test(tok)) {
        changed = true;
        return "";
      }
      return tok;
    })
    .join("");
  out = out.replace(/\+?\(?\d[\d\s().-]{5,}\d/g, (m) => {
    if (m.replace(/\D/g, "").length < 7) return m;
    changed = true;
    return "";
  });
  return changed ? out.replace(/[ \t]{2,}/g, " ").trim() : text;
}

const cache = new Map<string, string>();
/** Bumped by clearVoiceCache(); a clip fetched under an older generation is discarded. */
let voiceGen = 0;
const inflight = new Map<string, Promise<string>>();
let currentAudio: HTMLAudioElement | null = null;
let currentFetch: AbortController | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

export function stopVoice() {
  if (currentFetch) {
    currentFetch.abort();
    currentFetch = null;
  }
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  notify();
}

/**
 * Delete Everything: stop playback, abort the fetch, release every audio link and
 * empty the replay cache. A late fetch that finishes afterwards is never cached or played.
 */
export function clearVoiceCache() {
  voiceGen += 1;
  stopVoice();
  inflight.clear();
  for (const url of cache.values()) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      /* ignore */
    }
  }
  cache.clear();
}

export function __voiceCacheSizeForTests() {
  return cache.size;
}

async function fetchClip(text: string, voice: VoiceName): Promise<string> {
  const gen = voiceGen;
  const key = `${voice}::${text}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const pending = inflight.get(key);
  if (pending) return pending;

  const controller = new AbortController();
  currentFetch = controller;
  const req = (async () => {
    const res = await fetch("/api/voice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: speakableText(text), voice }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`voice ${res.status}`);
    const blob = await res.blob();
    if (gen !== voiceGen) throw new DOMException("cleared", "AbortError");
    const url = URL.createObjectURL(blob);
    if (gen !== voiceGen) {
      URL.revokeObjectURL(url);
      throw new DOMException("cleared", "AbortError");
    }
    cache.set(key, url);
    return url;
  })();
  inflight.set(key, req);
  try {
    const url = await req;
    if (gen !== voiceGen) {
      // Cleared while this clip was in flight: never keep or play it.
      // (clearVoiceCache already revoked links that were in the cache.)
      if (cache.get(key) === url) {
        cache.delete(key);
        URL.revokeObjectURL(url);
      }
      throw new DOMException("cleared", "AbortError");
    }
    return url;
  } finally {
    if (inflight.get(key) === req) inflight.delete(key);
    if (currentFetch === controller) currentFetch = null;
  }
}


function playUrl(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = new Audio(url);
    currentAudio = audio;
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      notify();
      resolve();
    };
    audio.onerror = () => reject(new Error("playback failed"));
    void audio.play().catch(reject);
    notify();
  });
}

export type VoiceState = {
  voice: VoiceName;
  autoplay: boolean;
  muted: boolean;
  speaking: boolean;
  loading: boolean;
  failed: boolean;
  setVoice: (v: VoiceName) => void;
  setAutoplay: (a: boolean) => void;
  setMuted: (m: boolean) => void;
  speak: (text: string) => Promise<void>;
  toggle: (text: string) => void;
};

/** Shared voice controller — only one line plays at a time app-wide. */
export function useVoice(): VoiceState {
  const [voice, setVoiceState] = useState<VoiceName>("Calm");
  const [autoplay, setAutoplayState] = useState(true);
  const [muted, setMuted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [, force] = useState(0);
  const mounted = useRef(true);

  useEffect(() => {
    const p = loadProfile();
    setVoiceState(p.voice);
    setAutoplayState(p.autoplay);
  }, []);

  useEffect(() => {
    mounted.current = true;
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => {
      mounted.current = false;
      listeners.delete(l);
    };
  }, []);

  const setVoice = useCallback((v: VoiceName) => {
    setVoiceState(v);
    stopVoice();
    saveProfile({ ...loadProfile(), voice: v });
  }, []);

  const setAutoplay = useCallback((a: boolean) => {
    setAutoplayState(a);
    saveProfile({ ...loadProfile(), autoplay: a });
  }, []);

  const speak = useCallback(
    async (text: string) => {
      if (!text.trim() || muted) return;
      stopVoice();
      setFailed(false);
      setLoading(true);
      try {
        for (const chunk of chunkForSpeech(text)) {
          const url = await fetchClip(chunk, voice);
          if (!mounted.current) return;
          setLoading(false);
          await playUrl(url);
        }
      } catch (err) {
        const aborted = err instanceof DOMException && err.name === "AbortError";
        if (mounted.current && !aborted) setFailed(true);

      } finally {
        if (mounted.current) setLoading(false);
      }
    },
    [voice, muted],
  );

  const toggle = useCallback(
    (text: string) => {
      if (currentAudio) {
        stopVoice();
        return;
      }
      void speak(text);
    },
    [speak],
  );

  return {
    voice,
    autoplay,
    muted,
    speaking: currentAudio !== null,
    loading,
    failed,
    setVoice,
    setAutoplay,
    setMuted,
    speak,
    toggle,
  };
}

export const __fetchClipForTests = fetchClip;

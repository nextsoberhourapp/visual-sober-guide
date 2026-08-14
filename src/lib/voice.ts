import { useCallback, useEffect, useRef, useState } from "react";
import { loadProfile, saveProfile, type VoiceName } from "@/lib/profile";

export const voiceNames: VoiceName[] = ["Calm", "Warm", "Steady"];

/** Split long text at sentence boundaries so each request stays small. */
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
  return chunks;
}

const cache = new Map<string, string>();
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

async function fetchClip(text: string, voice: VoiceName): Promise<string> {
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
      body: JSON.stringify({ text, voice }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`voice ${res.status}`);
    const url = URL.createObjectURL(await res.blob());
    cache.set(key, url);
    return url;
  })();
  inflight.set(key, req);
  try {
    return await req;
  } finally {
    inflight.delete(key);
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

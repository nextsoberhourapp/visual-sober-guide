import { checkOrigin } from "./rate-limit-core";
import { checkRateLimitFor, type Hit } from "./rate-limit.server";

const VOICE_IDS: Record<string, string> = {
  Calm: "pFZP5JQG7iQjIQuC4Bku", // Lily — soft, gentle
  Warm: "cgSgspJ2msm6clMCkdW9", // Jessica — warm, friendly
  Steady: "nPczCjzI2devNBz1zQrb", // Brian — low, grounded
};

/** Matches chunkForSpeech's maximum piece size in src/lib/voice.ts. */
export const VOICE_MAX_CHARS = 900;

const noStore = { "Cache-Control": "no-store", Pragma: "no-cache" };

export async function handleVoice(
  request: Request,
  env: {
    apiKey?: string | undefined;
    secret?: string | undefined;
    dev?: boolean | undefined;
    hit?: Hit | undefined;
    fetchImpl?: typeof fetch | undefined;
  },
): Promise<Response> {
  if (checkOrigin(request.headers, env.dev ?? false) === "reject") {
    console.error("VOICE_ORIGIN_REJECTED");
    return new Response("Forbidden", { status: 403, headers: noStore });
  }
  if (!env.apiKey) {
    return new Response("Voice service is not connected", { status: 503 });
  }

  let payload: { text?: unknown; voice?: unknown };
  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return new Response("Invalid JSON body", { status: 400 });
  }

  const text = typeof payload.text === "string" ? payload.text.trim() : "";
  if (!text || text.length > VOICE_MAX_CHARS) {
    return new Response("Missing or oversized text", { status: 400 });
  }
  const voiceKey = typeof payload.voice === "string" ? payload.voice : "Calm";
  const voiceId = VOICE_IDS[voiceKey] ?? VOICE_IDS["Calm"]!;

  const limit = await checkRateLimitFor("voice", request.headers, {
    secret: env.secret,
    hit: env.hit,
  });
  if (!limit.ok) {
    if (limit.reason === "limited") {
      return new Response("Too many requests", {
        status: 429,
        headers: { ...noStore, "Retry-After": String(limit.retryAfter) },
      });
    }
    return new Response("Voice unavailable", { status: 503, headers: noStore });
  }

  const upstream = await (env.fetchImpl ?? fetch)(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": env.apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        model_id: "eleven_turbo_v2_5",
        voice_settings: { stability: 0.6, similarity_boost: 0.75, use_speaker_boost: true },
      }),
    },
  );

  if (!upstream.ok || !upstream.body) {
    // Do not log the response body or the spoken text.
    console.error(`ElevenLabs TTS failed [${upstream.status}]`);
    return new Response("Voice unavailable", { status: 502 });
  }

  // Read-aloud audio may contain sensitive text: never let browsers, the WebView
  // or a CDN store it. This does not control ElevenLabs' own retention.
  return new Response(upstream.body, {
    headers: { "Content-Type": "audio/mpeg", ...noStore },
  });
}

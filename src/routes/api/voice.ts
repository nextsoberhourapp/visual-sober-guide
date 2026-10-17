import { createFileRoute } from "@tanstack/react-router";

const VOICE_IDS: Record<string, string> = {
  Calm: "pFZP5JQG7iQjIQuC4Bku", // Lily — soft, gentle
  Warm: "cgSgspJ2msm6clMCkdW9", // Jessica — warm, friendly
  Steady: "nPczCjzI2devNBz1zQrb", // Brian — low, grounded
};

export const Route = createFileRoute("/api/voice")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env["ELEVENLABS_API_KEY"];
        if (!apiKey) {
          return new Response("Voice service is not connected", { status: 503 });
        }

        let payload: { text?: unknown; voice?: unknown };
        try {
          payload = (await request.json()) as typeof payload;
        } catch {
          return new Response("Invalid JSON body", { status: 400 });
        }

        const text = typeof payload.text === "string" ? payload.text.trim() : "";
        if (!text || text.length > 2500) {
          return new Response("Missing or oversized text", { status: 400 });
        }
        const voiceKey = typeof payload.voice === "string" ? payload.voice : "Calm";
        const voiceId = VOICE_IDS[voiceKey] ?? VOICE_IDS["Calm"]!;

        const upstream = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream?output_format=mp3_44100_128`,
          {
            method: "POST",
            headers: {
              "xi-api-key": apiKey,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              text,
              model_id: "eleven_turbo_v2_5",
              voice_settings: {
                stability: 0.6,
                similarity_boost: 0.75,
                use_speaker_boost: true,
              },
            }),
          },
        );

        if (!upstream.ok || !upstream.body) {
          // Do not log the response body or the spoken text.
          console.error(`ElevenLabs TTS failed [${upstream.status}]`);
          return new Response("Voice unavailable", { status: 502 });
        }

        // Read-aloud audio may contain sensitive text: never let browsers, the WebView
        // or a CDN store it. (Session-only replay stays in memory in src/lib/voice.ts.)
        // This does not control ElevenLabs' own retention.
        return new Response(upstream.body, {
          headers: {
            "Content-Type": "audio/mpeg",
            "Cache-Control": "no-store",
            Pragma: "no-cache",
          },
        });
      },
    },
  },
});

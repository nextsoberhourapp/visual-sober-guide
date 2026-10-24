import { createFileRoute } from "@tanstack/react-router";
import { handleVoice } from "@/lib/voice-route.server";

export const Route = createFileRoute("/api/voice")({
  server: {
    handlers: {
      POST: async ({ request }) =>
        handleVoice(request, {
          apiKey: process.env["ELEVENLABS_API_KEY"],
          secret: process.env["SESSION_SECRET"],
          dev: import.meta.env.DEV,
        }),
    },
  },
});

import { createServerFn } from "@tanstack/react-start";
import { checkRateLimit } from "./rate-limit.server";
import { streamText } from "ai";
import { sanitizeGuideInput, type GuideWire } from "./ai-payload";

const appMap = [
  "Home (/): pick 15/30/60 minutes to start an hour; cards for Help me stay sober, I need to leave, I can handle this, Game day, Triggers, Faith & quiet, Drink ideas, Dating & confidence, and quick tiles for Voice, Safe ride, Do this, Plan ahead.",
  "The hour (/hour): a guided countdown with breathing, voice support and things to do instead.",
  "Sober companion (/companion): the in-the-moment AI support chat for cravings and hard feelings.",
  "Picked for you (/pick): AI-generated personal activity suggestions with TRY THIS / SOMETHING DIFFERENT.",
  "Activities (/activities): browse things to do by time.",
  "I need to leave (/leave): safe ride, exit excuses, share location.",
  "I can handle this (/myself): low-key tools to ride out an urge alone.",
  "Game day (/gameday), Triggers (/triggers), Faith & quiet (/faith), Drink ideas (/mocktails), Dating & confidence (/confidence).",
  "Blueprint (/blueprint): plan ahead for an upcoming event.",
  "Proof of the hour (/progress) and Sober flex (/flex): hours you protected and a card you can share. Reach them from You → My hours won, then Show my flex.",
  "Sober stories (/stories): short real testimonials. Reach them from You → Real sober stories.",
  "Support (/support): trusted contacts (call/text), safe ride, crisis line.",
  "Profile (/profile): adventure setup (energy, body & movement, time, solo/social, budget, faith), triggers, voice settings (choose voice, autoplay on/off, mute) and trusted contact phone numbers.",
  "Sober Hour Plus (/plus): subscription plans and free trial.",
].join("\n");

export const askGuide = createServerFn({ method: "POST" })
  // At most 3 messages (previous user, previous reply, current user). Longer or older
  // payloads are trimmed, not rejected; emails and phone numbers are redacted on a copy.
  .inputValidator((input: { messages: GuideWire[] }) => sanitizeGuideInput(input))
  .handler(async ({ data }) => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { text: "", error: "unavailable" as const };
    if (!data.messages.length) return { text: "", error: "unavailable" as const };
    const rl = await checkRateLimit("ai");
    if (!rl.ok) {
      return rl.reason === "limited"
        ? { text: "", error: "busy" as const }
        : { text: "", error: "unavailable" as const };
    }

    const { createLovableAiGatewayProvider } = await import("./ai-gateway.server");
    const gateway = createLovableAiGatewayProvider(key);

    const system = [
      "You are the Next Sober Hour Guide. Your ONLY job is explaining how this app works:",
      "features, where to find them, navigation, settings, and how to use them.",
      "Tone: calm, modern, direct, friendly. Answer in 1-3 short sentences. Name the screen to tap.",
      "VOICE: present tense, right now. Never talk about forever, a journey, streaks or day counts.",

      "You do NOT give craving support, coping advice, counselling, medical or recovery guidance.",
      "If someone is struggling, wants a drink, or needs emotional support, say one warm line and point",
      "them to the Sober companion screen (Quick help > Voice, or the companion chat), the trusted",
      "contacts on Support, or Safe ride on the I need to leave screen. Then stop.",
      "If a question is not about this app, say that's outside what you cover and offer app help instead.",
      "Never invent features that are not listed below.",
      "",
      "App map:",
      appMap,
    ].join("\n");

    try {
      const result = streamText({
        model: gateway("google/gemini-3.6-flash"),
        system,
        messages: data.messages,
      });
      return { text: await result.text, error: null };
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message.includes("429")) return { text: "", error: "busy" as const };
      if (message.includes("402")) return { text: "", error: "credits" as const };
      console.error(`askGuide failed: ${error instanceof Error ? error.name : "unknown"}`);
      return { text: "", error: "unavailable" as const };
    }
  });

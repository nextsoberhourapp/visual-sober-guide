import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, LifeBuoy, Car, Volume2 } from "lucide-react";
import companion from "@/assets/companion.jpg";
import {
  DisclaimerButton,
  LinkButton,
  MedicalDisclaimer,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";
import { VoiceBar } from "@/components/VoiceBar";
import { useVoice } from "@/lib/voice";
import {
  defaultProfile,
  loadProfile,
  type Profile,
} from "@/lib/profile";
import {
  rankedFor,
} from "@/lib/activity-images";

export const Route = createFileRoute("/companion")({
  head: () => ({
    meta: [
      { title: "AI Sober Companion — Talk It Out" },
      {
        name: "description",
        content:
          "Type or talk. A calm, nonjudgmental companion that knows your triggers and suggests your next sober step.",
      },
      { property: "og:title", content: "AI Sober Companion" },
      { property: "og:description", content: "Type or talk. No judgment." },
    ],
  }),
  component: Companion,
});

type Msg = { from: "you" | "ai"; text: string };

function reply(input: string, p: Profile): string {
  const t = input.toLowerCase();
  const top = rankedFor(p)[0];
  if (/drive|driving|car|keys/.test(t))
    return "Don't drive tonight. Tap Safe ride below and I'll stay with you until it's booked.";
  if (/help|scared|bad|can't|cant|slip|drink/.test(t))
    return `You're not failing — this is the loud part and it fades. ${p.minutes} minutes is all we're doing. Want your person, or something to do?`;
  if (/bored|nothing/.test(t))
    return top
      ? `Boredom is your usual one. Try this: ${top.title} — ${top.caption}.`
      : "Let's start a short hour together.";
  if (/lonely|alone/.test(t))
    return "Alone makes it heavier. Text one person — even 'rough night' counts. Support is one tap below.";
  return `Got it. Nothing to fix right now, just get through the next ${p.minutes} minutes. Start the hour and I'll check in.`;
}

function Companion() {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "ai", text: "I'm here. What's going on right now?" },
  ]);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const voice = useVoice();

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  function send(value: string) {
    const v = value.trim();
    if (!v) return;
    setMsgs((m) => [...m, { from: "you", text: v }]);
    setText("");
    setTimeout(() => {
      const answer = reply(v, profile);
      setMsgs((m) => [...m, { from: "ai", text: answer }]);
      if (voice.autoplay && !voice.muted) void voice.speak(answer);
    }, 450);
  }

  const quick = ["I want a drink", "I'm bored", "I feel alone"];

  return (
    <Screen>
      <TopBar title="Sober companion" />

      <div className="px-5 pb-3">
        <DisclaimerButton />
      </div>

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={companion}
          alt="A calm face at a kitchen table"
          loading="lazy" decoding="async"
          className="h-44 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold">
          Type or talk. No judgment.
        </p>
      </section>

      <div className="pt-4">
        <VoiceBar text="I'm here with you. Tell me what's going on right now." />
      </div>

      <div className="mt-4 grid gap-2.5 px-5">
        {msgs.map((m, i) =>
          m.from === "ai" ? (
            <div
              key={i}
              className="flex max-w-[85%] items-start gap-2 rounded-2xl bg-surface p-3.5 text-sm"
            >
              <p className="flex-1">{m.text}</p>
              <button
                type="button"
                aria-label="Play this reply"
                onClick={() => void voice.speak(m.text)}
                className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-muted-foreground"
              >
                <Volume2 className="size-3.5" />
              </button>
            </div>
          ) : (
            <div
              key={i}
              className="ml-auto max-w-[85%] rounded-2xl grad-calm p-3.5 text-sm text-primary-foreground"
            >
              {m.text}
            </div>
          ),
        )}
        <div ref={endRef} />
      </div>


      <div className="mt-3 flex gap-2 overflow-x-auto px-5 no-scrollbar">
        {quick.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => send(q)}
            className="shrink-0 rounded-full bg-surface-2 px-4 py-2 text-xs font-semibold"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        className="mt-3 flex items-center gap-2 px-5"
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Say anything"
          className="flex-1 rounded-full bg-surface px-4 py-3 text-sm outline-none"
        />
        <button
          type="submit"
          aria-label="Send"
          className="flex size-11 items-center justify-center rounded-full grad-calm text-primary-foreground"
        >
          <Send className="size-4.5" />
        </button>
      </form>

      <SectionTitle>Next step</SectionTitle>
      <div className="grid gap-2.5 px-5">
        <LinkButton to="/pick" icon={Sparkles}>
          Show me something to do
        </LinkButton>
        <Link
          to="/support"
          className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-sm font-semibold"
        >
          <LifeBuoy className="size-5 text-primary" />
          Talk to a real person
        </Link>
        <Link
          to="/leave"
          className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-sm font-semibold"
        >
          <Car className="size-5 text-accent" />
          Safe ride or exit
        </Link>
      </div>
      <MedicalDisclaimer className="px-5 pt-6" />
    </Screen>
  );
}

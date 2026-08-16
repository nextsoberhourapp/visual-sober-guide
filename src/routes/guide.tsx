import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Send, LifeBuoy, Mic } from "lucide-react";
import { Screen, SectionTitle, TopBar, SpeakButton } from "@/components/visual";
import { askGuide } from "@/lib/guide.functions";

export const Route = createFileRoute("/guide")({
  head: () => ({
    meta: [
      { title: "App Guide — How Next Sober Hour Works" },
      {
        name: "description",
        content:
          "Ask how to use Next Sober Hour: find features, set up your profile, voice settings, trusted contacts and safe ride.",
      },
      { property: "og:title", content: "Next Sober Hour Guide" },
      {
        property: "og:description",
        content: "Ask how anything in the app works.",
      },
    ],
  }),
  component: Guide,
});

type Msg = { role: "user" | "assistant"; content: string };

function Guide() {
  const ask = useServerFn(askGuide);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "I explain how this app works. Ask me where to find anything or how to set it up.",
    },
  ]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, busy]);

  async function send(value: string) {
    const v = value.trim();
    if (!v || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: v }];
    setMsgs(next);
    setText("");
    setBusy(true);
    try {
      const res = await ask({
        data: { messages: next.slice(-10).map((m) => ({ role: m.role, content: m.content })) },
      });
      setMsgs((m) => [
        ...m,
        {
          role: "assistant",
          content:
            res.text ||
            (res.error === "busy"
              ? "A lot of people are asking right now — try again in a moment."
              : "I can't reach the guide right now. The Profile screen has your setup, and Support has your people."),
        },
      ]);
    } catch {
      setMsgs((m) => [
        ...m,
        { role: "assistant", content: "Something went wrong. Try that again." },
      ]);
    } finally {
      setBusy(false);
    }
  }

  const quick = [
    "How do I start an hour?",
    "Where do I add my people?",
    "How do I change the voice?",
  ];

  return (
    <Screen>
      <TopBar title="App guide" />

      <p className="px-5 text-sm text-muted-foreground">
        Questions about the app only. For cravings, use the sober companion.
      </p>

      <div className="mt-4 grid gap-2.5 px-5">
        {msgs.map((m, i) => (
          <div
            key={i}
            className={
              m.role === "assistant"
                ? "max-w-[85%] rounded-2xl bg-surface p-3.5 text-sm"
                : "ml-auto max-w-[85%] rounded-2xl grad-calm p-3.5 text-sm text-primary-foreground"
            }
          >
            {m.content}
            {m.role === "assistant" && m.content.length > 120 ? (
              <div className="mt-2">
                <SpeakButton text={m.content} />
              </div>
            ) : null}
          </div>
        ))}
        {busy && (
          <div className="max-w-[85%] rounded-2xl bg-surface p-3.5 text-sm text-muted-foreground">
            Looking that up…
          </div>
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
          placeholder="Ask how something works"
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

      <SectionTitle>Need support instead?</SectionTitle>
      <div className="grid gap-2.5 px-5">
        <Link
          to="/companion"
          className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-sm font-semibold"
        >
          <Mic className="size-5 text-primary" />
          Sober companion
        </Link>
        <Link
          to="/support"
          className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-sm font-semibold"
        >
          <LifeBuoy className="size-5 text-accent" />
          Talk to a real person
        </Link>
      </div>
    </Screen>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Play, Pause } from "lucide-react";

import story from "@/assets/story.jpg";
import myself from "@/assets/myself.jpg";
import gameday from "@/assets/gameday.jpg";
import faith from "@/assets/faith.jpg";
import { LinkButton, Screen, SectionTitle, TopBar } from "@/components/visual";

export const Route = createFileRoute("/stories")({
  head: () => ({
    meta: [
      { title: "Sober Stories — 90-Second Real Talk" },
      {
        name: "description",
        content:
          "Short, honest stories from adults who got through the same hour you're in right now.",
      },
      { property: "og:title", content: "Sober Stories" },
      { property: "og:description", content: "90 seconds. Real people." },
    ],
  }),
  component: Stories,
});

const stories = [
  { img: story, name: "Dana, 44", line: "I left at halftime. Best call I made." },
  { img: myself, name: "Marcus, 38", line: "Walked the block. Urge gone." },
  { img: gameday, name: "Ray, 51", line: "Sober seats, still loud." },
  { img: faith, name: "Ana, 33", line: "One quiet minute saved my night." },
];

function Stories() {
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <Screen>
      <TopBar title="Sober stories" />

      <SectionTitle>90 seconds each</SectionTitle>
      <div className="grid gap-3 px-5">
        {stories.map((s) => {
          const isPlaying = playing === s.name;
          return (
            <button
              key={s.name}
              type="button"
              aria-pressed={isPlaying}
              aria-label={isPlaying ? `Pause ${s.name}` : `Play ${s.name}`}
              onClick={() => setPlaying(isPlaying ? null : s.name)}
              className="relative overflow-hidden rounded-2xl text-left shadow-soft"
            >
              <img src={s.img} alt="" loading="lazy" className="h-44 w-full object-cover" />
              <div className="absolute inset-0 scrim" />
              <span className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-full bg-background/60 backdrop-blur-sm">
                {isPlaying ? (
                  <Pause className="size-4 text-primary" />
                ) : (
                  <Play className="size-4 text-primary" />
                )}
              </span>
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-base font-semibold">"{s.line}"</p>
                <p className="text-xs text-muted-foreground">{s.name}</p>
              </div>
            </button>
          );
        })}
      </div>


      <div className="px-5 pt-6">
        <LinkButton to="/hour">Start my own hour</LinkButton>
      </div>
    </Screen>
  );
}

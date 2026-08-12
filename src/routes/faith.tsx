import { createFileRoute } from "@tanstack/react-router";
import { Church, BookOpen, HeartHandshake, Sun } from "lucide-react";
import faith from "@/assets/faith.jpg";
import progress from "@/assets/progress.jpg";
import support from "@/assets/support.jpg";
import activities from "@/assets/activities.jpg";
import {
  ImageRow,
  LinkButton,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";

export const Route = createFileRoute("/faith")({
  head: () => ({
    meta: [
      { title: "Faith & Quiet — Spiritual Support" },
      {
        name: "description",
        content:
          "Short prayers, scripture, meditation and faith-based activities for the next sober hour.",
      },
      { property: "og:title", content: "Faith & Quiet" },
      { property: "og:description", content: "A calm, faith-friendly way through the hour." },
    ],
  }),
  component: Faith,
});

function Faith() {
  return (
    <Screen>
      <TopBar title="Faith & quiet" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={faith}
          alt="Candle and open book in morning light"
          loading="lazy"
          className="h-56 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold">
          One quiet minute.
        </p>
      </section>

      <SectionTitle>Choose a way in</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/pick" search={{ k: "faith" }} image={faith} title="Short prayer" icon={Church} />
        <PhotoCard to="/pick" search={{ k: "faith" }} image={progress} title="Verse for now" icon={BookOpen} />
        <PhotoCard to="/pick" search={{ k: "quiet" }} image={activities} title="Gratitude" icon={Sun} />
        <PhotoCard to="/support" image={support} title="Call a mentor" icon={HeartHandshake} />
      </div>

      <SectionTitle>Faith-based activities</SectionTitle>
      <ImageRow
        items={[
          { image: faith, title: "Sit in a pew", caption: "15 min", to: "/pick", search: { k: "faith" } },
          { image: activities, title: "Serve someone", caption: "30 min", to: "/pick", search: { k: "faith" } },
          { image: progress, title: "Walk & pray", caption: "20 min", to: "/pick", search: { k: "faith" } },
        ]}
      />

      <div className="px-5 pt-6">
        <LinkButton to="/hour" icon={Church}>
          Start a quiet hour
        </LinkButton>
      </div>
    </Screen>
  );
}

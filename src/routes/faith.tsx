import { createFileRoute, useNavigate } from "@tanstack/react-router";
import faith from "@/assets/faith.jpg";
import { Screen, TopBar } from "@/components/visual";
import { SpiritualFlow } from "@/components/SpiritualFlow";

export const Route = createFileRoute("/faith")({
  head: () => ({
    meta: [
      { title: "Faith & Quiet — Spiritual Support" },
      {
        name: "description",
        content:
          "Short prayers, scripture, reflection and faith-based activities for the next sober hour.",
      },
      { property: "og:title", content: "Faith & Quiet" },
      {
        property: "og:description",
        content: "A calm, faith-friendly way through the hour.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Faith,
});

function Faith() {
  const navigate = useNavigate();

  return (
    <Screen>
      <TopBar title="Faith & quiet" />

      <section className="relative mx-4 overflow-hidden rounded-3xl">
        <img
          src={faith}
          alt="Candle and open book in morning light"
          loading="lazy" decoding="async"
          className="h-44 w-full object-cover"
        />
        <div className="absolute inset-0 scrim-warm" />
        <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold">
          One quiet minute.
        </p>
      </section>

      <div className="mt-5">
        <SpiritualFlow
          onContinue={(mins) =>
            navigate({ to: "/hour", search: { m: mins, a: "Spiritual practice" } })
          }
        />
      </div>
    </Screen>
  );
}

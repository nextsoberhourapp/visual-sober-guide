import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { LinkButton } from "@/components/visual";
import { usePlusAccess } from "@/lib/access";
import { isNativeAndroid, isNativeIOS } from "@/lib/native";
import type { PlusFeatureId } from "@/lib/plus-features";

export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.mmlegacyholdings.nextsoberhour";

export function PlusGate({
  feature,
  children,
  preview,
}: {
  feature: PlusFeatureId;
  children: ReactNode;
  preview: { title: string; line: string };
}) {
  const access = usePlusAccess();
  if (access.level === "plus") return <>{children}</>;
  if (access.checking) {
    return <div data-plus-gate="checking" aria-busy="true" className="min-h-24 rounded-3xl bg-surface" />;
  }
  const native = isNativeAndroid() || isNativeIOS();
  return (
    <div data-plus-gate={feature} className="space-y-3 rounded-3xl bg-surface p-5">
      <div className="flex items-center gap-2 text-primary">
        <Sparkles className="size-5" aria-hidden />
        <h3 className="text-lg font-semibold text-foreground">{preview.title}</h3>
      </div>
      <p className="text-base leading-relaxed text-muted-foreground">{preview.line}</p>
      {native ? (
        <LinkButton to="/plus">Unlock with Plus</LinkButton>
      ) : (
        <p className="text-base text-muted-foreground">
          Plus is available in the Android app.{" "}
          <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
            Get it on Google Play
          </a>
        </p>
      )}
    </div>
  );
}

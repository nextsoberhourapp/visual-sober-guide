import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { isNativeAndroid, isNativeIOS } from "@/lib/native";
import {
  APPLE_MANAGE_SUB_URL,
  APPLE_SUB_HELP_URL,
  PLAY_MANAGE_SUB_URL,
  PLAY_SUBS_CENTER_URL,
} from "@/lib/store-links";

// Always shown, never gated on subscription status: canceling is as easy as subscribing.
export type Platform = "android" | "ios" | "web";

const btn =
  "flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card px-5 py-3 font-semibold text-foreground";
const small = "text-[12px] text-muted-foreground underline";

function Ext({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

export function ManageSubscription() {
  // Resolved after mount (like /plus); website layout until then.
  const [platform, setPlatform] = useState<Platform>("web");
  useEffect(() => {
    setPlatform(isNativeIOS() ? "ios" : isNativeAndroid() ? "android" : "web");
  }, []);
  return <ManageSubscriptionView platform={platform} />;
}

export function ManageSubscriptionView({ platform }: { platform: Platform }) {
  if (platform === "android" || platform === "ios") {
    const android = platform === "android";
    return (
      <div className="space-y-2" data-testid="manage-subscription">
        <Ext href={android ? PLAY_MANAGE_SUB_URL : APPLE_MANAGE_SUB_URL} className={btn}>
          <ExternalLink className="size-5" />
          Manage or cancel subscription
        </Ext>
        <p className="text-center">
          <Ext href={android ? PLAY_SUBS_CENTER_URL : APPLE_SUB_HELP_URL} className={small}>
            {android ? "All Google Play subscriptions" : "Apple's cancellation help"}
          </Ext>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2" data-testid="manage-subscription">
      <h2 className="text-center text-sm font-semibold">Manage or cancel subscription</h2>
      <Ext href={PLAY_MANAGE_SUB_URL} className={btn}>
        <ExternalLink className="size-5" />
        Subscribed on Google Play
      </Ext>
      <Ext href={APPLE_MANAGE_SUB_URL} className={btn}>
        <ExternalLink className="size-5" />
        Subscribed on Apple
      </Ext>
      <p className="flex justify-center gap-4">
        <Ext href={PLAY_SUBS_CENTER_URL} className={small}>All Google Play subscriptions</Ext>
        <Ext href={APPLE_SUB_HELP_URL} className={small}>Apple's cancellation help</Ext>
      </p>
    </div>
  );
}

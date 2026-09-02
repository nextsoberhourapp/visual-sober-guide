// Native iOS bridges (Capacitor). Every helper checks the platform first and
// falls back to the existing web behavior everywhere else, so the Android and
// web apps keep working exactly as before.
import { Capacitor } from "@capacitor/core";

export function isNativeIOS() {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "ios";
}

// Same signature/behavior as navigator.geolocation.getCurrentPosition so the
// Nearby screen keeps its exact flow; on native iOS it uses Core Location.
export async function getPosition(options?: {
  timeout?: number;
}): Promise<{ lat: number; lng: number } | null> {
  if (isNativeIOS()) {
    try {
      const { Geolocation } = await import("@capacitor/geolocation");
      const pos = await Geolocation.getCurrentPosition({
        timeout: options?.timeout ?? 10000,
      });
      return { lat: pos.coords.latitude, lng: pos.coords.longitude };
    } catch {
      return null;
    }
  }
  if (typeof navigator === "undefined" || !navigator.geolocation) return null;
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => resolve(null),
      { timeout: options?.timeout ?? 10000 },
    );
  });
}

// Native iOS Share Sheet on device; existing navigator.share on web/Android.
export async function shareText(data: { title?: string; text: string }) {
  if (isNativeIOS()) {
    try {
      const { Share } = await import("@capacitor/share");
      await Share.share(data);
    } catch {
      // User dismissed the sheet — nothing to do.
    }
    return;
  }
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share(data);
    } catch {
      // User dismissed — nothing to do.
    }
  }
}

// Two subtle haptics only: timer start (light) and celebration (success).
// No-ops off native iOS.
export async function hapticLight() {
  if (!isNativeIOS()) return;
  try {
    const { Haptics, ImpactStyle } = await import("@capacitor/haptics");
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {}
}

export async function hapticSuccess() {
  if (!isNativeIOS()) return;
  try {
    const { Haptics, NotificationType } = await import("@capacitor/haptics");
    await Haptics.notification({ type: NotificationType.Success });
  } catch {}
}

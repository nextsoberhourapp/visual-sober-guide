// Native iOS bridges (Capacitor). Every helper checks the platform first and
// falls back to the existing web behavior everywhere else, so the Android and
// web apps keep working exactly as before.
import { Capacitor } from "@capacitor/core";
import { classifyGeoError, type GeoResult } from "./location-state";

export function isNativeIOS() {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "ios";
}

export function isNativeAndroid() {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}

// Typed result so callers can tell denied from timeout/unavailable.
// On native iOS it uses Core Location.
export async function getPosition(options?: { timeout?: number }): Promise<GeoResult> {
  if (isNativeIOS()) {
    try {
      const { Geolocation } = await import("@capacitor/geolocation");
      const pos = await Geolocation.getCurrentPosition({
        timeout: options?.timeout ?? 10000,
      });
      return { status: "ok", lat: pos.coords.latitude, lng: pos.coords.longitude };
    } catch (err) {
      return { status: classifyGeoError(err) };
    }
  }
  if (typeof navigator === "undefined" || !navigator.geolocation) return { status: "unavailable" };
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ status: "ok", lat: p.coords.latitude, lng: p.coords.longitude }),
      (err) => resolve({ status: classifyGeoError(err) }),
      { timeout: options?.timeout ?? 10000 },
    );
  });
}

// Native iOS Share Sheet on device; existing navigator.share on web/Android.
// Returns true when a share UI was shown, false so callers can fall back
// (clipboard copy / sms link) exactly as they do today.
export async function shareText(data: {
  title?: string;
  text: string;
}): Promise<boolean> {
  if (isNativeIOS()) {
    try {
      const { Share } = await import("@capacitor/share");
      await Share.share(data);
    } catch {
      // User dismissed the sheet — nothing to do.
    }
    return true;
  }
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share(data);
    } catch {
      // User dismissed — nothing to do.
    }
    return true;
  }
  return false;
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

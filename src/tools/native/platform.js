/**
 * Web-safe Capacitor runtime detection.
 * Works identically before and after @capacitor/core is installed,
 * and degrades cleanly in SSR / Vitest Node environments.
 */
export function getCapacitorGlobal() {
  if (typeof window === "undefined") return null;
  return window.Capacitor ?? null;
}

export function isNativePlatform() {
  const cap = getCapacitorGlobal();
  if (!cap) return false;
  if (typeof cap.isNativePlatform === "function") {
    return Boolean(cap.isNativePlatform());
  }
  const platform =
    typeof cap.getPlatform === "function" ? cap.getPlatform() : "web";
  return platform === "android" || platform === "ios";
}

export function getNativePlatform() {
  const cap = getCapacitorGlobal();
  if (!cap || typeof cap.getPlatform !== "function") {
    return "web";
  }
  const platform = cap.getPlatform();
  if (platform === "android" || platform === "ios") {
    return platform;
  }
  return "web";
}

export function isAndroidNative() {
  return isNativePlatform() && getNativePlatform() === "android";
}

export function isIosNative() {
  return isNativePlatform() && getNativePlatform() === "ios";
}

import { isNativePlatform } from "../native/platform.js";

export const SW_UPDATE_EVENT = "miqatak:sw-update";

let waitingRegistration = null;
let reloadingForUpdate = false;
let initialized = false;

function notifyUpdateAvailable(registration) {
  waitingRegistration = registration;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SW_UPDATE_EVENT));
  }
}

export function hasPendingSwUpdate() {
  return Boolean(waitingRegistration?.waiting);
}

export function applySwUpdate() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return false;
  }

  const waiting = waitingRegistration?.waiting;
  if (!waiting) return false;

  navigator.serviceWorker.addEventListener(
    "controllerchange",
    () => {
      if (reloadingForUpdate) return;
      reloadingForUpdate = true;
      window.location.reload();
    },
    { once: true },
  );

  waiting.postMessage({ type: "SKIP_WAITING" });
  return true;
}

export function initServiceWorker() {
  if (initialized) return;
  initialized = true;

  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }

  // Native Capacitor bundles dist/ locally on disk; never layer a Service Worker over it
  if (isNativePlatform()) {
    return;
  }

  // Keep Vite DEV/HMR 100% free of stale service workers
  if (!import.meta.env.PROD) {
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        for (const reg of registrations) {
          if (reg.active?.scriptURL?.endsWith("/sw.js")) {
            reg.unregister().catch(() => {});
          }
        }
      })
      .catch(() => {});
    return;
  }

  const register = async () => {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
        updateViaCache: "none",
      });

      if (registration.waiting && navigator.serviceWorker.controller) {
        notifyUpdateAvailable(registration);
      }

      registration.addEventListener("updatefound", () => {
        const installing = registration.installing;
        if (!installing) return;

        installing.addEventListener("statechange", () => {
          if (
            installing.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            notifyUpdateAvailable(registration);
          }
        });
      });
    } catch {
      // Degrade silently in restricted/private browser contexts
    }
  };

  if (document.readyState === "complete") {
    register();
  } else {
    window.addEventListener("load", register, { once: true });
  }
}

import * as z from "zod";
import { isAndroidNative } from "./platform.js";

export const UPDATE_MANIFEST_URL =
  "https://miqatak-prayer.vercel.app/app-update.json";
export const ALLOWED_APK_URL_PREFIX =
  "https://github.com/mohamadomary588-tech/Miqatak-Prayer-/releases/download/";
export const UPDATE_LOCK_STORAGE_KEY = "miqatak:required-update-v1";

export const appUpdateManifestSchema = z.object({
  schemaVersion: z.literal(1),
  platform: z.literal("android"),
  latestVersionName: z.string().trim().min(1).max(32),
  latestVersionCode: z.number().int().positive(),
  minSupportedVersionCode: z.number().int().positive(),
  forceUpdate: z.boolean().default(true),
  releasedAt: z.string().trim().min(1).max(64),
  apkUrl: z
    .string()
    .trim()
    .refine(
      (url) => url.startsWith(ALLOWED_APK_URL_PREFIX) && url.endsWith(".apk"),
      "APK URL must be an HTTPS GitHub Release asset for Miqatak",
    ),
  apkSha256: z
    .string()
    .trim()
    .refine((v) => v === "" || /^[a-fA-F0-9]{64}$/.test(v), "Invalid SHA-256"),
  apkSizeBytes: z.number().int().nonnegative().default(0),
  title: z.object({
    en: z.string().trim().min(1).max(120),
    ar: z.string().trim().min(1).max(120),
  }),
  changelog: z.object({
    en: z.array(z.string().trim().min(1).max(200)).max(8),
    ar: z.array(z.string().trim().min(1).max(200)).max(8),
  }),
});

/**
 * Pure verdict engine — unit-tested in Vitest without Android mocks.
 */
export function evaluateUpdateRequirement(installedVersionCode, manifest) {
  if (
    !Number.isInteger(installedVersionCode) ||
    installedVersionCode <= 0 ||
    !manifest
  ) {
    return {
      updateAvailable: false,
      mustBlockApp: false,
    };
  }

  const updateAvailable = manifest.latestVersionCode > installedVersionCode;
  const belowMinimum = installedVersionCode < manifest.minSupportedVersionCode;
  const mustBlockApp =
    belowMinimum || (Boolean(manifest.forceUpdate) && updateAvailable);

  return {
    updateAvailable,
    mustBlockApp,
  };
}

let cachedUpdaterPlugin = null;

async function getUpdaterPlugin() {
  if (!isAndroidNative()) return null;
  if (cachedUpdaterPlugin) return cachedUpdaterPlugin;
  const { registerPlugin } = await import("@capacitor/core");
  cachedUpdaterPlugin = registerPlugin("MiqatakAppUpdater");
  return cachedUpdaterPlugin;
}

function loadPersistedManifest() {
  if (typeof window === "undefined" || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(UPDATE_LOCK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = appUpdateManifestSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function savePersistedManifest(manifest) {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    if (!manifest) {
      window.localStorage.removeItem(UPDATE_LOCK_STORAGE_KEY);
    } else {
      window.localStorage.setItem(
        UPDATE_LOCK_STORAGE_KEY,
        JSON.stringify(manifest),
      );
    }
  } catch {
    // Ignore storage quota errors
  }
}

const listeners = new Set();

let snapshot = Object.freeze({
  supported: isAndroidNative(),
  checking: false,
  installedVersionCode: 0,
  installedVersionName: "",
  canInstallPackages: true,
  manifest: null,
  updateAvailable: false,
  mustBlockApp: false,
  downloadPhase: "idle", // idle | needs_install_permission | downloading | verifying | installer_launched | error
  downloadPercent: 0,
  error: null,
});

function emit(patch) {
  snapshot = Object.freeze({
    ...snapshot,
    ...patch,
  });
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeAppUpdate(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAppUpdateSnapshot() {
  return snapshot;
}

async function fetchRemoteManifest() {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return null;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${UPDATE_MANIFEST_URL}?t=${Date.now()}`, {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const json = await res.json();
    const parsed = appUpdateManifestSchema.safeParse(json);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function checkNativeAppUpdate() {
  if (!isAndroidNative()) {
    emit({ supported: false, mustBlockApp: false, checking: false });
    return snapshot;
  }

  emit({ checking: true, error: null });

  try {
    const plugin = await getUpdaterPlugin();
    if (!plugin) {
      emit({ checking: false });
      return snapshot;
    }

    const info = await plugin.getInstalledVersion();
    const installedVersionCode = Number(info?.versionCode) || 1;
    const installedVersionName = String(info?.versionName || "1.0.0");
    const canInstallPackages = Boolean(info?.canInstallPackages);

    // 1. Check any cached manifest detected in background by WorkManager or prior launch
    let cachedManifest = loadPersistedManifest();
    if (info?.cachedManifestJson) {
      try {
        const parsedBg = appUpdateManifestSchema.safeParse(
          JSON.parse(info.cachedManifestJson),
        );
        if (
          parsedBg.success &&
          (!cachedManifest ||
            parsedBg.data.latestVersionCode >= cachedManifest.latestVersionCode)
        ) {
          cachedManifest = parsedBg.data;
        }
      } catch {
        // Ignore malformed background cache
      }
    }

    // 2. Fetch live manifest when online; fall back to cached mandatory manifest if offline
    const remoteManifest = await fetchRemoteManifest();
    const activeManifest = remoteManifest ?? cachedManifest;
    const verdict = evaluateUpdateRequirement(
      installedVersionCode,
      activeManifest,
    );

    if (verdict.mustBlockApp && activeManifest) {
      savePersistedManifest(activeManifest);
    } else if (remoteManifest && !verdict.updateAvailable) {
      savePersistedManifest(null);
      await plugin.clearCachedUpdate().catch(() => {});
    }

    emit({
      supported: true,
      checking: false,
      installedVersionCode,
      installedVersionName,
      canInstallPackages,
      manifest: verdict.updateAvailable ? activeManifest : null,
      updateAvailable: verdict.updateAvailable,
      mustBlockApp: verdict.mustBlockApp,
      error: null,
    });
  } catch (err) {
    emit({
      checking: false,
      error: err?.message || "UPDATE_CHECK_FAILED",
    });
  }

  return snapshot;
}

export async function startNativeUpdateDownload() {
  if (!isAndroidNative() || !snapshot.manifest) return;

  try {
    const plugin = await getUpdaterPlugin();
    if (!plugin) return;

    emit({
      downloadPhase: "downloading",
      downloadPercent: 0,
      error: null,
    });

    const handle = await plugin.addListener("updateDownloadProgress", (evt) => {
      emit({
        downloadPhase: evt?.phase === "verifying" ? "verifying" : "downloading",
        downloadPercent: Number(evt?.percent) || 0,
      });
    });

    try {
      const res = await plugin.downloadAndInstallUpdate({
        apkUrl: snapshot.manifest.apkUrl,
        apkSha256: snapshot.manifest.apkSha256 || "",
      });

      if (res?.status === "needs_install_permission") {
        emit({
          downloadPhase: "needs_install_permission",
          canInstallPackages: false,
        });
        await plugin.openInstallUnknownAppsSettings();
        return;
      }

      emit({
        downloadPhase: "installer_launched",
        downloadPercent: 100,
      });
    } finally {
      await handle?.remove?.();
    }
  } catch (err) {
    emit({
      downloadPhase: "error",
      error: err?.message || "UPDATE_DOWNLOAD_FAILED",
    });
  }
}

export async function openUpdateInBrowserFallback() {
  if (!isAndroidNative()) return;
  const plugin = await getUpdaterPlugin();
  if (!plugin) return;
  await plugin.openReleasePage({
    url:
      snapshot.manifest?.apkUrl ||
      "https://github.com/mohamadomary588-tech/Miqatak-Prayer-/releases",
  });
}

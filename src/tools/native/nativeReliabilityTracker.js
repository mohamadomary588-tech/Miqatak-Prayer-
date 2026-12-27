import * as z from "zod";
import {
  openNativeAutoStartSettings,
  openNativeExactAlarmSystemSettings,
  openNativeNotificationSettings,
  queryNativeDeviceSetupStatus,
  requestNativeIgnoreBatteryOptimizations,
} from "./nativeDeviceSetup.js";
import { requestNativeAdhanPermission } from "./nativeAdhanScheduler.js";
import { isAndroidNative, isNativePlatform } from "./platform.js";

export const RELIABILITY_STORAGE_KEY = "miqatak:native-setup-v1";

export const RELIABILITY_PILLAR_IDS = Object.freeze([
  "notifications",
  "batteryOptimization",
  "autoStart",
]);

const pillarIdSchema = z.enum([
  "notifications",
  "batteryOptimization",
  "autoStart",
]);

const persistedSetupSchema = z.object({
  version: z.literal(1).default(1),
  onboardingDismissedAt: z.number().nullable().default(null),
  autoStartOpened: z.boolean().default(false),
  autoStartConfirmed: z.boolean().default(false),
  skippedPillars: z.array(pillarIdSchema).default([]),
});

const DEFAULT_PERSISTED = Object.freeze({
  version: 1,
  onboardingDismissedAt: null,
  autoStartOpened: false,
  autoStartConfirmed: false,
  skippedPillars: [],
});

function loadPersistedSetup() {
  if (typeof window === "undefined" || !window.localStorage) {
    return { ...DEFAULT_PERSISTED, skippedPillars: [] };
  }
  try {
    const raw = window.localStorage.getItem(RELIABILITY_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PERSISTED, skippedPillars: [] };
    const parsed = persistedSetupSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return { ...DEFAULT_PERSISTED, skippedPillars: [] };
    return {
      ...parsed.data,
      skippedPillars: Array.from(new Set(parsed.data.skippedPillars)),
    };
  } catch {
    return { ...DEFAULT_PERSISTED, skippedPillars: [] };
  }
}

function savePersistedSetup(data) {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(RELIABILITY_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore private-mode or quota errors
  }
}

/**
 * Pure deterministic evaluator — tested directly in Vitest without Android mocks.
 */
export function evaluateReliabilityState(osStatus, persisted) {
  const skippedSet = new Set(persisted?.skippedPillars || []);

  const notificationsStatus = osStatus.notificationsEnabled
    ? "granted"
    : skippedSet.has("notifications")
      ? "skipped"
      : "pending";

  const batteryStatus = osStatus.batteryOptimizationIgnored
    ? "granted"
    : skippedSet.has("batteryOptimization")
      ? "skipped"
      : "pending";

  const exactAlarmBlocked = osStatus.exactAlarmAllowed === false;

  let autoStartStatus;
  if (exactAlarmBlocked) {
    autoStartStatus = skippedSet.has("autoStart") ? "skipped" : "pending";
  } else if (!osStatus.oemRequiresAutoStart) {
    autoStartStatus = "not_required";
  } else if (persisted?.autoStartConfirmed) {
    autoStartStatus = "granted";
  } else if (skippedSet.has("autoStart")) {
    autoStartStatus = "skipped";
  } else if (persisted?.autoStartOpened) {
    autoStartStatus = "awaiting_confirm";
  } else {
    autoStartStatus = "pending";
  }

  const pillars = {
    notifications: notificationsStatus,
    batteryOptimization: batteryStatus,
    autoStart: autoStartStatus,
  };

  const missingPillars = RELIABILITY_PILLAR_IDS.filter((id) => {
    const state = pillars[id];
    return state !== "granted" && state !== "not_required";
  });

  const skippedPillars = RELIABILITY_PILLAR_IDS.filter(
    (id) => pillars[id] === "skipped",
  );

  const completedCount = RELIABILITY_PILLAR_IDS.length - missingPillars.length;

  return {
    pillars,
    missingPillars,
    skippedPillars,
    completedCount,
    totalCount: RELIABILITY_PILLAR_IDS.length,
    allReady: missingPillars.length === 0,
    shouldAutoOpenModal:
      osStatus.supported &&
      missingPillars.length > 0 &&
      persisted?.onboardingDismissedAt === null,
  };
}

const listeners = new Set();

let persistedState = loadPersistedSetup();
let osState = {
  supported: isAndroidNative(),
  bridgeAvailable: true,
  notificationsEnabled: !isAndroidNative(),
  batteryOptimizationIgnored: !isAndroidNative(),
  exactAlarmAllowed: true,
  manufacturer: isAndroidNative() ? "Android" : "Web",
  model: "",
  sdkInt: 0,
  oemRequiresAutoStart: isAndroidNative(),
  hasDirectAutoStartScreen: false,
};

let modalOpen =
  isAndroidNative() && persistedState.onboardingDismissedAt === null;
let initialized = false;
let refreshing = false;

function buildSnapshot() {
  const evaluated = evaluateReliabilityState(osState, persistedState);
  return Object.freeze({
    supported: isAndroidNative(),
    initialized,
    refreshing,
    modalOpen,
    os: Object.freeze({ ...osState }),
    persisted: Object.freeze({
      ...persistedState,
      skippedPillars: Object.freeze([...persistedState.skippedPillars]),
    }),
    pillars: Object.freeze(evaluated.pillars),
    missingPillars: Object.freeze(evaluated.missingPillars),
    skippedPillars: Object.freeze(evaluated.skippedPillars),
    completedCount: evaluated.completedCount,
    totalCount: evaluated.totalCount,
    allReady: evaluated.allReady,
  });
}

let snapshot = buildSnapshot();

function notify() {
  snapshot = buildSnapshot();
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeNativeReliability(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getNativeReliabilitySnapshot() {
  return snapshot;
}

export async function refreshNativeReliability({ allowAutoOpen = false } = {}) {
  if (!isAndroidNative()) {
    initialized = true;
    modalOpen = false;
    notify();
    return snapshot;
  }

  refreshing = true;
  notify();

  try {
    osState = await queryNativeDeviceSetupStatus();

    const nextSkipped = persistedState.skippedPillars.filter((id) => {
      if (id === "notifications" && osState.notificationsEnabled) return false;
      if (id === "batteryOptimization" && osState.batteryOptimizationIgnored) {
        return false;
      }
      if (
        id === "autoStart" &&
        osState.exactAlarmAllowed !== false &&
        (!osState.oemRequiresAutoStart || persistedState.autoStartConfirmed)
      ) {
        return false;
      }
      return true;
    });

    if (nextSkipped.length !== persistedState.skippedPillars.length) {
      persistedState = {
        ...persistedState,
        skippedPillars: nextSkipped,
      };
      savePersistedSetup(persistedState);
    }

    const evaluated = evaluateReliabilityState(osState, persistedState);
    if (evaluated.allReady) {
      modalOpen = false;
    } else if (allowAutoOpen && evaluated.shouldAutoOpenModal) {
      modalOpen = true;
    }

    initialized = true;
  } finally {
    refreshing = false;
    notify();
  }

  return snapshot;
}

export function openNativeSetupModal() {
  if (!isNativePlatform()) return;
  modalOpen = true;
  notify();
}

export function dismissNativeSetupModal() {
  persistedState = {
    ...persistedState,
    onboardingDismissedAt: Date.now(),
  };
  savePersistedSetup(persistedState);
  modalOpen = false;
  notify();
}

export function markReliabilityPillarSkipped(pillarId) {
  if (!RELIABILITY_PILLAR_IDS.includes(pillarId)) return;
  const nextSkipped = Array.from(
    new Set([...persistedState.skippedPillars, pillarId]),
  );
  persistedState = {
    ...persistedState,
    skippedPillars: nextSkipped,
  };
  savePersistedSetup(persistedState);
  notify();
}

export function confirmAutoStartEnabled() {
  persistedState = {
    ...persistedState,
    autoStartOpened: true,
    autoStartConfirmed: true,
    skippedPillars: persistedState.skippedPillars.filter(
      (id) => id !== "autoStart",
    ),
  };
  savePersistedSetup(persistedState);
  const evaluated = evaluateReliabilityState(osState, persistedState);
  if (evaluated.allReady) {
    modalOpen = false;
  }
  notify();
}

export async function runEnableNotificationsAction() {
  let permissionResult;
  try {
    permissionResult = await requestNativeAdhanPermission();
  } catch {
    permissionResult = "denied";
  }

  const after = await refreshNativeReliability();
  if (after.os.notificationsEnabled) {
    return { opened: true, grantedDirectly: true, snapshot: after };
  }

  const openRes = await openNativeNotificationSettings();
  return {
    opened: Boolean(openRes?.opened),
    grantedDirectly: permissionResult === "granted",
    snapshot,
  };
}

export async function runDisableBatteryOptimizationAction() {
  const openRes = await requestNativeIgnoreBatteryOptimizations();
  const after = await refreshNativeReliability();
  return {
    opened: Boolean(openRes?.opened || openRes?.alreadyIgnored),
    snapshot: after,
  };
}

export async function runOpenAutoStartAction() {
  if (osState.exactAlarmAllowed === false) {
    const exactRes = await openNativeExactAlarmSystemSettings();
    if (exactRes?.opened) {
      return { opened: true, step: "exact_alarm" };
    }
  }

  const res = await openNativeAutoStartSettings();
  if (res?.opened) {
    persistedState = {
      ...persistedState,
      autoStartOpened: true,
    };
    savePersistedSetup(persistedState);
    notify();
  }
  return res;
}

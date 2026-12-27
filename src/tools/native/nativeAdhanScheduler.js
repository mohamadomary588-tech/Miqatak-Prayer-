import {
  NATIVE_ADHAN_TRACKS,
  PRE_PRAYER_CHANNEL,
  resolveNativeAdhanTrack,
} from "./nativeAudioMap.js";
import {
  NATIVE_TEST_ALARM_ID,
  isMiqatakManagedNotificationId,
  planNativeAdhanNotifications,
} from "./nativeAdhanPlanner.js";
import {
  getNativePlatform,
  isAndroidNative,
  isNativePlatform,
} from "./platform.js";

const listeners = new Set();

let snapshot = Object.freeze({
  supported: isNativePlatform(),
  platform: getNativePlatform(),
  permission: "prompt",
  osNotificationsEnabled: true,
  exactAlarm: "unknown",
  syncing: false,
  scheduledCount: 0,
  pendingOsCount: 0,
  adhanCount: 0,
  prePrayerCount: 0,
  nextFireAtMs: null,
  coveredUntilMs: null,
  lastSyncedAt: null,
  warning: null,
  error: null,
});

let channelsRegisteredForLocale = null;
let syncQueue = Promise.resolve();

function emit(patch) {
  snapshot = Object.freeze({
    ...snapshot,
    ...patch,
  });
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeNativeAdhanState(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getNativeAdhanSnapshot() {
  return snapshot;
}

async function loadLocalNotificationsPlugin() {
  if (!isNativePlatform()) return null;
  const mod = await import("@capacitor/local-notifications");
  return mod.LocalNotifications ?? null;
}

async function loadAppPlugin() {
  if (!isNativePlatform()) return null;
  const mod = await import("@capacitor/app");
  return mod.App ?? null;
}

function normalizePermissionValue(value) {
  if (value === "granted" || value === "denied") return value;
  return "prompt";
}

function normalizeExactAlarmValue(value) {
  if (value === "granted" || value === "denied") return value;
  return "prompt";
}

/**
 * Creates all 8 per-track Adhan channels + 1 pre-prayer channel on Android 8+.
 * Uses IMPORTANCE_HIGH (4) — the legal maximum on Android 8+ — so heads-up lock-screen
 * Adhan alerts and res/raw audio bind consistently across OEM ROMs.
 */
async function ensureAndroidChannels(LocalNotifications, locale = "en") {
  if (!isAndroidNative()) return;
  const lang = locale === "ar" ? "ar" : "en";
  if (channelsRegisteredForLocale === lang) return;

  await LocalNotifications.createChannel({
    id: PRE_PRAYER_CHANNEL.id,
    name: PRE_PRAYER_CHANNEL.name[lang],
    description: PRE_PRAYER_CHANNEL.description[lang],
    importance: 4,
    visibility: 1,
    vibration: true,
    lights: true,
  });

  for (const track of NATIVE_ADHAN_TRACKS) {
    await LocalNotifications.createChannel({
      id: track.channelId,
      name: track.channelName[lang],
      description: track.channelDescription[lang],
      importance: 4,
      visibility: 1,
      sound: track.androidSoundFile,
      vibration: true,
      lights: true,
    });
  }

  channelsRegisteredForLocale = lang;
}

export async function refreshNativeAdhanPermissions() {
  if (!isNativePlatform()) {
    emit({ supported: false, platform: "web" });
    return snapshot;
  }

  try {
    const LocalNotifications = await loadLocalNotificationsPlugin();
    if (!LocalNotifications) return snapshot;

    const permRes = await LocalNotifications.checkPermissions();
    const permission = normalizePermissionValue(permRes?.display);

    let osNotificationsEnabled = permission === "granted";
    if (typeof LocalNotifications.areEnabled === "function") {
      const enabledRes = await LocalNotifications.areEnabled();
      osNotificationsEnabled = Boolean(enabledRes?.value);
    }

    let exactAlarm = "granted";
    if (
      isAndroidNative() &&
      typeof LocalNotifications.checkExactNotificationSetting === "function"
    ) {
      const exactRes = await LocalNotifications.checkExactNotificationSetting();
      exactAlarm = normalizeExactAlarmValue(exactRes?.exact_alarm);
    }

    const pendingRes = await LocalNotifications.getPending().catch(() => ({
      notifications: [],
    }));
    const pendingOsCount = (pendingRes?.notifications || []).filter((item) =>
      isMiqatakManagedNotificationId(item.id),
    ).length;

    emit({
      supported: true,
      platform: getNativePlatform(),
      permission,
      osNotificationsEnabled,
      exactAlarm,
      pendingOsCount,
      error: null,
    });
  } catch (err) {
    emit({
      error: err?.message || "NATIVE_PERMISSION_CHECK_FAILED",
    });
  }

  return snapshot;
}

export async function requestNativeAdhanPermission() {
  if (!isNativePlatform()) return "denied";

  try {
    const LocalNotifications = await loadLocalNotificationsPlugin();
    if (!LocalNotifications) return "denied";

    const permRes = await LocalNotifications.requestPermissions();
    const permission = normalizePermissionValue(permRes?.display);
    emit({ permission, error: null });
    await refreshNativeAdhanPermissions();
    return permission;
  } catch (err) {
    emit({ error: err?.message || "NATIVE_PERMISSION_REQUEST_FAILED" });
    return "denied";
  }
}

export async function openNativeExactAlarmSettings() {
  if (!isAndroidNative()) return "granted";

  try {
    const LocalNotifications = await loadLocalNotificationsPlugin();
    if (
      LocalNotifications &&
      typeof LocalNotifications.changeExactNotificationSetting === "function"
    ) {
      const res = await LocalNotifications.changeExactNotificationSetting();
      const exactAlarm = normalizeExactAlarmValue(res?.exact_alarm);
      emit({ exactAlarm, error: null });
      return exactAlarm;
    }
  } catch (err) {
    emit({ error: err?.message || "EXACT_ALARM_SETTINGS_FAILED" });
  }

  return snapshot.exactAlarm;
}

function toPluginNotificationPayload(plannedItem, platform) {
  const isAndroid = platform === "android";
  const payload = {
    id: plannedItem.id,
    title: plannedItem.title,
    body: plannedItem.body,
    schedule: plannedItem.schedule,
    extra: plannedItem.extra,
  };

  if (isAndroid) {
    payload.channelId = plannedItem.channelId;
    payload.smallIcon = "ic_stat_miqatak";
    payload.iconColor = "#0B3B38";
  } else if (plannedItem.sound) {
    payload.sound = plannedItem.sound;
  }

  return payload;
}

export function syncNativeAdhanSchedule(
  planParams,
  { allowPrompt = false } = {},
) {
  if (!isNativePlatform()) {
    return Promise.resolve(snapshot);
  }

  const run = async () => {
    emit({ syncing: true, error: null, warning: null });

    try {
      const LocalNotifications = await loadLocalNotificationsPlugin();
      if (!LocalNotifications) {
        emit({ syncing: false });
        return snapshot;
      }

      const platform = getNativePlatform();
      const permCheck = await LocalNotifications.checkPermissions();
      let permission = normalizePermissionValue(permCheck?.display);

      if (permission !== "granted" && allowPrompt) {
        const reqRes = await LocalNotifications.requestPermissions();
        permission = normalizePermissionValue(reqRes?.display);
      }

      let osNotificationsEnabled = permission === "granted";
      if (typeof LocalNotifications.areEnabled === "function") {
        const enabledRes = await LocalNotifications.areEnabled();
        osNotificationsEnabled = Boolean(enabledRes?.value);
      }

      let exactAlarm = "granted";
      if (
        isAndroidNative() &&
        typeof LocalNotifications.checkExactNotificationSetting === "function"
      ) {
        const exactRes =
          await LocalNotifications.checkExactNotificationSetting();
        exactAlarm = normalizeExactAlarmValue(exactRes?.exact_alarm);
      }

      if (permission !== "granted" || !osNotificationsEnabled) {
        emit({
          supported: true,
          platform,
          permission,
          osNotificationsEnabled,
          exactAlarm,
          syncing: false,
          scheduledCount: 0,
          pendingOsCount: 0,
          adhanCount: 0,
          prePrayerCount: 0,
          nextFireAtMs: null,
          coveredUntilMs: null,
        });
        return snapshot;
      }

      await ensureAndroidChannels(LocalNotifications, planParams.locale);

      const pendingBefore = await LocalNotifications.getPending();
      const managedToCancel = (pendingBefore?.notifications || [])
        .filter(
          (item) =>
            isMiqatakManagedNotificationId(item.id) &&
            item.id !== NATIVE_TEST_ALARM_ID,
        )
        .map((item) => ({ id: item.id }));

      if (managedToCancel.length > 0) {
        await LocalNotifications.cancel({ notifications: managedToCancel });
      }

      const plan = planNativeAdhanNotifications({
        ...planParams,
        platform,
        nowMs: Date.now(),
      });

      let scheduleWarning = null;
      if (plan.notifications.length > 0) {
        const schedRes = await LocalNotifications.schedule({
          notifications: plan.notifications.map((item) =>
            toPluginNotificationPayload(item, platform),
          ),
        });
        if (schedRes?.warning) {
          scheduleWarning =
            schedRes.warning.message ||
            schedRes.warning.code ||
            "SCHEDULE_INEXACT_WARNING";
        }
      }

      const pendingAfter = await LocalNotifications.getPending().catch(() => ({
        notifications: [],
      }));
      const pendingOsCount = (pendingAfter?.notifications || []).filter(
        (item) => isMiqatakManagedNotificationId(item.id),
      ).length;

      emit({
        supported: true,
        platform,
        permission,
        osNotificationsEnabled,
        exactAlarm,
        syncing: false,
        scheduledCount: plan.summary.totalScheduled,
        pendingOsCount,
        adhanCount: plan.summary.adhanCount,
        prePrayerCount: plan.summary.prePrayerCount,
        nextFireAtMs: plan.summary.nextFireAtMs,
        coveredUntilMs: plan.summary.coveredUntilMs,
        lastSyncedAt: Date.now(),
        warning: scheduleWarning,
        error: null,
      });
    } catch (err) {
      emit({
        syncing: false,
        error: err?.message || "NATIVE_ADHAN_SYNC_FAILED",
      });
    }

    return snapshot;
  };

  syncQueue = syncQueue.then(run, run);
  return syncQueue;
}

export async function scheduleNativeTestAdhan({
  muadhinId,
  prayerKey = "dhuhr",
  locale = "en",
  title,
  body,
  delayMs = 5_000,
}) {
  if (!isNativePlatform()) {
    return { ok: false, reason: "NOT_NATIVE" };
  }

  try {
    const LocalNotifications = await loadLocalNotificationsPlugin();
    if (!LocalNotifications) {
      return { ok: false, reason: "PLUGIN_UNAVAILABLE" };
    }

    let permission = normalizePermissionValue(
      (await LocalNotifications.checkPermissions())?.display,
    );
    if (permission !== "granted") {
      permission = normalizePermissionValue(
        (await LocalNotifications.requestPermissions())?.display,
      );
      emit({ permission });
    }
    if (permission !== "granted") {
      return { ok: false, reason: "PERMISSION_DENIED" };
    }

    const platform = getNativePlatform();
    await ensureAndroidChannels(LocalNotifications, locale);

    await LocalNotifications.cancel({
      notifications: [{ id: NATIVE_TEST_ALARM_ID }],
    }).catch(() => {});

    const track = resolveNativeAdhanTrack(muadhinId, prayerKey);
    const fireAt = new Date(Date.now() + Math.max(3_000, delayMs));

    const payload = {
      id: NATIVE_TEST_ALARM_ID,
      title,
      body,
      schedule: {
        at: fireAt,
        allowWhileIdle: true,
      },
      extra: {
        source: "miqatak-native-adhan-test",
        muadhinId: track.muadhinId,
        prayerKey,
      },
    };

    if (platform === "android") {
      payload.channelId = track.channelId;
      payload.smallIcon = "ic_stat_miqatak";
      payload.iconColor = "#0B3B38";
    } else {
      payload.sound = track.iosSoundFile;
    }

    const schedRes = await LocalNotifications.schedule({
      notifications: [payload],
    });
    const warning = schedRes?.warning
      ? schedRes.warning.message || schedRes.warning.code
      : null;

    if (warning) {
      emit({ warning });
    }

    return {
      ok: true,
      fireAtMs: fireAt.getTime(),
      channelId: track.channelId,
      warning,
    };
  } catch (err) {
    emit({ error: err?.message || "NATIVE_TEST_ALARM_FAILED" });
    return { ok: false, reason: err?.message || "NATIVE_TEST_ALARM_FAILED" };
  }
}

export async function attachNativeAppResumeListener(onResume) {
  if (!isNativePlatform() || typeof onResume !== "function") {
    return () => {};
  }

  try {
    const App = await loadAppPlugin();
    if (!App || typeof App.addListener !== "function") {
      return () => {};
    }

    const handle = await App.addListener("appStateChange", ({ isActive }) => {
      if (isActive) {
        onResume();
      }
    });

    return () => {
      handle?.remove?.();
    };
  } catch {
    return () => {};
  }
}

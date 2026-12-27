import {
  ADHAN_PRAYER_KEYS,
  normalizeLeadMinutes,
  toEpochMs,
} from "../adhan/adhanScheduler.js";
import { computeDailyPrayerSchedule } from "../prayer/prayerEngine.js";
import {
  formatTimeInZone,
  getZonedCalendarDate,
} from "../time/timezoneFormat.js";
import {
  PRE_PRAYER_CHANNEL,
  resolveNativeAdhanTrack,
} from "./nativeAudioMap.js";

export const NATIVE_NOTIF_ID_MIN = 200_000;
export const NATIVE_NOTIF_ID_MAX = 299_999;
export const NATIVE_TEST_ALARM_ID = 299_901;

export const ANDROID_DEFAULT_HORIZON_DAYS = 14;
export const ANDROID_MAX_PENDING_NOTIFICATIONS = 140;

// Apple caps pending UNUserNotificationCenter requests at 64 per app; keep 4 slots of headroom
export const IOS_DEFAULT_HORIZON_DAYS = 12;
export const IOS_MAX_PENDING_NOTIFICATIONS = 60;

export const MIN_LEAD_SCHEDULE_BUFFER_MS = 5_000;

const PRAYER_INDEX_MAP = Object.freeze({
  fajr: 0,
  dhuhr: 1,
  asr: 2,
  maghrib: 3,
  isha: 4,
});

function formatTemplate(template, vars) {
  let out = String(template || "");
  for (const [key, val] of Object.entries(vars)) {
    out = out.replaceAll(`{${key}}`, String(val));
  }
  return out;
}

export function isMiqatakManagedNotificationId(id) {
  const num = Number(id);
  return (
    Number.isInteger(num) &&
    num >= NATIVE_NOTIF_ID_MIN &&
    num <= NATIVE_NOTIF_ID_MAX
  );
}

/**
 * Deterministic 32-bit positive notification ID inside [200000, 299000].
 * typeCode: 0 = exact Adhan, 1 = pre-prayer reminder.
 */
export function buildNativeNotificationId(dayOffset, prayerKey, typeCode) {
  const prayerIdx = PRAYER_INDEX_MAP[prayerKey];
  if (
    !Number.isInteger(dayOffset) ||
    dayOffset < 0 ||
    dayOffset > 900 ||
    typeof prayerIdx !== "number" ||
    (typeCode !== 0 && typeCode !== 1)
  ) {
    throw new Error(
      `Invalid native notification ID parameters: day=${dayOffset}, prayer=${prayerKey}, type=${typeCode}`,
    );
  }
  return NATIVE_NOTIF_ID_MIN + dayOffset * 100 + prayerIdx * 10 + typeCode;
}

function buildDateKeyFromEpoch(epochMs, timeZone) {
  const { year, month, day } = getZonedCalendarDate(
    new Date(epochMs),
    timeZone,
  );
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Pure deterministic rolling planner for native OS prayer notifications.
 * Produces chronologically sorted, deduplicated payloads ready for
 * @capacitor/local-notifications on both Android and iOS.
 */
export function planNativeAdhanNotifications({
  city,
  nowMs = Date.now(),
  calculationMethod = "Auto",
  madhab = "shafi",
  locale = "en",
  timeFormat = "12h",
  settings = {},
  platform = "android",
  prayerLabels = {},
  templates = {},
  horizonDays,
  maxNotifications,
}) {
  const emptyResult = {
    notifications: [],
    summary: {
      totalScheduled: 0,
      adhanCount: 0,
      prePrayerCount: 0,
      nextFireAtMs: null,
      coveredUntilMs: null,
      horizonDays: 0,
      channelIdsUsed: [],
    },
  };

  if (!city || !Number.isFinite(nowMs)) {
    return emptyResult;
  }

  const adhanEnabled = settings.adhanEnabled !== false;
  const prePrayerAlertEnabled = settings.prePrayerAlertEnabled !== false;
  if (!adhanEnabled && !prePrayerAlertEnabled) {
    return emptyResult;
  }

  const isIos = platform === "ios";
  const resolvedHorizonDays = Math.max(
    1,
    Math.min(
      30,
      Number.isInteger(horizonDays)
        ? horizonDays
        : isIos
          ? IOS_DEFAULT_HORIZON_DAYS
          : ANDROID_DEFAULT_HORIZON_DAYS,
    ),
  );
  const resolvedMaxCount = Math.max(
    1,
    Number.isInteger(maxNotifications)
      ? maxNotifications
      : isIos
        ? IOS_MAX_PENDING_NOTIFICATIONS
        : ANDROID_MAX_PENDING_NOTIFICATIONS,
  );

  const leadMinutes = normalizeLeadMinutes(settings.leadMinutes);
  const leadMs = leadMinutes * 60_000;
  const mutedSet = new Set(settings.mutedPrayers || []);
  const muadhinId = settings.muadhinId;
  const isAr = locale === "ar";
  const cityName = isAr ? city.name.ar : city.name.en;
  const cutoffMs = nowMs + MIN_LEAD_SCHEDULE_BUFFER_MS;
  const baseDate = new Date(nowMs);

  const defaultTemplates = isAr
    ? {
        adhanTitle: "حان الآن وقت صلاة {prayer}",
        adhanBody: "{time} · {city}",
        preTitle: "بقي {minutes} دقيقة على صلاة {prayer}",
        preBody: "موعد صلاة {prayer} الساعة {time} · {city}",
      }
    : {
        adhanTitle: "Time for {prayer} Prayer",
        adhanBody: "{time} · {city}",
        preTitle: "{minutes} min until {prayer}",
        preBody: "{prayer} begins at {time} · {city}",
      };

  const resolvedTemplates = {
    ...defaultTemplates,
    ...templates,
  };

  const candidates = [];

  for (let dayOffset = 0; dayOffset < resolvedHorizonDays; dayOffset += 1) {
    const daily = computeDailyPrayerSchedule(city, {
      now: baseDate,
      dayOffset,
      calculationMethod,
      madhab,
      locale,
      timeFormat,
    });

    const times = daily?.times;
    if (!times) continue;

    for (const prayerKey of ADHAN_PRAYER_KEYS) {
      if (mutedSet.has(prayerKey)) continue;

      const prayerMs = toEpochMs(times[prayerKey]);
      if (prayerMs === null) continue;

      const prayerLabel = prayerLabels[prayerKey] || prayerKey;
      const formattedTime = formatTimeInZone(
        new Date(prayerMs),
        city.timeZone,
        { locale, timeFormat },
      );
      const dateKey = buildDateKeyFromEpoch(prayerMs, city.timeZone);

      if (adhanEnabled && prayerMs > cutoffMs) {
        const track = resolveNativeAdhanTrack(muadhinId, prayerKey);
        candidates.push({
          id: buildNativeNotificationId(dayOffset, prayerKey, 0),
          type: "adhan",
          prayerKey,
          dateKey,
          fireAtMs: prayerMs,
          title: formatTemplate(resolvedTemplates.adhanTitle, {
            prayer: prayerLabel,
            time: formattedTime,
            city: cityName,
          }),
          body: formatTemplate(resolvedTemplates.adhanBody, {
            prayer: prayerLabel,
            time: formattedTime,
            city: cityName,
          }),
          channelId: track.channelId,
          sound: isIos ? track.iosSoundFile : track.androidSoundFile,
          androidRawName: track.androidRawName,
          isFajrTrack: track.isFajrTrack,
          schedule: {
            at: new Date(prayerMs),
            allowWhileIdle: true,
          },
          extra: {
            source: "miqatak-native-adhan",
            type: "adhan",
            cityId: city.id,
            dateKey,
            prayerKey,
            muadhinId: track.muadhinId,
            prayerMs,
          },
        });
      }

      const preFireMs = prayerMs - leadMs;
      if (prePrayerAlertEnabled && preFireMs > cutoffMs) {
        candidates.push({
          id: buildNativeNotificationId(dayOffset, prayerKey, 1),
          type: "pre",
          prayerKey,
          dateKey,
          fireAtMs: preFireMs,
          title: formatTemplate(resolvedTemplates.preTitle, {
            prayer: prayerLabel,
            minutes: leadMinutes,
            time: formattedTime,
            city: cityName,
          }),
          body: formatTemplate(resolvedTemplates.preBody, {
            prayer: prayerLabel,
            minutes: leadMinutes,
            time: formattedTime,
            city: cityName,
          }),
          channelId: PRE_PRAYER_CHANNEL.id,
          sound: undefined,
          androidRawName: null,
          isFajrTrack: false,
          schedule: {
            at: new Date(preFireMs),
            allowWhileIdle: true,
          },
          extra: {
            source: "miqatak-native-adhan",
            type: "pre",
            cityId: city.id,
            dateKey,
            prayerKey,
            leadMinutes,
            prayerMs,
          },
        });
      }
    }
  }

  // Chronological sort guarantees soonest prayers are always preserved under OS queue caps
  candidates.sort((a, b) => a.fireAtMs - b.fireAtMs || a.id - b.id);
  const notifications = candidates.slice(0, resolvedMaxCount);

  let adhanCount = 0;
  let prePrayerCount = 0;
  const channelSet = new Set();

  for (const item of notifications) {
    if (item.type === "adhan") adhanCount += 1;
    else prePrayerCount += 1;
    channelSet.add(item.channelId);
  }

  return {
    notifications,
    summary: {
      totalScheduled: notifications.length,
      adhanCount,
      prePrayerCount,
      nextFireAtMs: notifications[0]?.fireAtMs ?? null,
      coveredUntilMs:
        notifications.length > 0
          ? notifications[notifications.length - 1].fireAtMs
          : null,
      horizonDays: resolvedHorizonDays,
      channelIdsUsed: Array.from(channelSet),
    },
  };
}

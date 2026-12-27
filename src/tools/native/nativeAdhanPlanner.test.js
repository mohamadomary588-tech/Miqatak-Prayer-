import { describe, expect, it } from "vitest";
import { SEED_CITIES } from "../../brain/data/seedCities.js";
import {
  ANDROID_RAW_NAME_RE,
  NATIVE_ADHAN_TRACKS,
  PRE_PRAYER_CHANNEL,
  resolveNativeAdhanTrack,
} from "./nativeAudioMap.js";
import {
  IOS_MAX_PENDING_NOTIFICATIONS,
  NATIVE_NOTIF_ID_MAX,
  NATIVE_NOTIF_ID_MIN,
  buildNativeNotificationId,
  isMiqatakManagedNotificationId,
  planNativeAdhanNotifications,
} from "./nativeAdhanPlanner.js";

const MAKKAH_CITY =
  SEED_CITIES.find((c) => c.id === "makkah") ?? SEED_CITIES[0];

describe("nativeAudioMap", () => {
  it("maps all 8 Adhan tracks to Android aapt2-legal snake_case names and unique channel IDs", () => {
    expect(NATIVE_ADHAN_TRACKS.length).toBe(8);

    const rawNames = new Set();
    const channelIds = new Set();

    for (const track of NATIVE_ADHAN_TRACKS) {
      expect(ANDROID_RAW_NAME_RE.test(track.androidRawName)).toBe(true);
      expect(track.androidSoundFile).toBe(`${track.androidRawName}.mp3`);
      expect(track.iosSoundFile).toBe(`${track.androidRawName}.caf`);
      expect(rawNames.has(track.androidRawName)).toBe(false);
      expect(channelIds.has(track.channelId)).toBe(false);
      rawNames.add(track.androidRawName);
      channelIds.add(track.channelId);
    }
  });

  it("selects dedicated Fajr channel when available and falls back to standard otherwise", () => {
    const makkahFajr = resolveNativeAdhanTrack("makkah-mulla", "fajr");
    expect(makkahFajr.isFajrTrack).toBe(true);
    expect(makkahFajr.androidRawName).toBe("makkah_mulla_fajr");
    expect(makkahFajr.channelId).toBe("miqatak_adhan_makkah_mulla_fajr_v2");

    const makkahDhuhr = resolveNativeAdhanTrack("makkah-mulla", "dhuhr");
    expect(makkahDhuhr.isFajrTrack).toBe(false);
    expect(makkahDhuhr.androidRawName).toBe("makkah_mulla");

    const aqsaFajr = resolveNativeAdhanTrack("aqsa-qazzaz", "fajr");
    expect(aqsaFajr.isFajrTrack).toBe(false);
    expect(aqsaFajr.androidRawName).toBe("aqsa_qazzaz");
  });
});

describe("planNativeAdhanNotifications", () => {
  const fixedNowMs = Date.UTC(2026, 11, 27, 0, 15, 0);

  it("plans chronologically sorted Android notifications with deterministic managed IDs and zero Sunrise triggers", () => {
    const plan = planNativeAdhanNotifications({
      city: MAKKAH_CITY,
      nowMs: fixedNowMs,
      calculationMethod: "UmmAlQura",
      madhab: "shafi",
      locale: "ar",
      timeFormat: "12h",
      platform: "android",
      horizonDays: 7,
      settings: {
        adhanEnabled: true,
        prePrayerAlertEnabled: true,
        leadMinutes: 15,
        muadhinId: "makkah-mulla",
        mutedPrayers: ["asr"],
      },
      prayerLabels: {
        fajr: "الفجر",
        dhuhr: "الظهر",
        asr: "العصر",
        maghrib: "المغرب",
        isha: "العشاء",
      },
    });

    expect(plan.notifications.length).toBeGreaterThan(40);
    expect(plan.summary.adhanCount).toBeGreaterThan(20);
    expect(plan.summary.prePrayerCount).toBeGreaterThan(20);

    const seenIds = new Set();
    let prevFireMs = fixedNowMs;

    for (const item of plan.notifications) {
      expect(isMiqatakManagedNotificationId(item.id)).toBe(true);
      expect(item.id).toBeGreaterThanOrEqual(NATIVE_NOTIF_ID_MIN);
      expect(item.id).toBeLessThanOrEqual(NATIVE_NOTIF_ID_MAX);
      expect(seenIds.has(item.id)).toBe(false);
      seenIds.add(item.id);

      expect(item.fireAtMs).toBeGreaterThanOrEqual(prevFireMs);
      prevFireMs = item.fireAtMs;

      expect(item.prayerKey).not.toBe("sunrise");
      expect(item.prayerKey).not.toBe("asr");
      expect(item.schedule.allowWhileIdle).toBe(true);

      if (item.type === "adhan") {
        expect(item.sound).toMatch(/\.mp3$/);
        if (item.prayerKey === "fajr") {
          expect(item.channelId).toBe("miqatak_adhan_makkah_mulla_fajr_v2");
        } else {
          expect(item.channelId).toBe("miqatak_adhan_makkah_mulla_v2");
        }
      } else {
        expect(item.channelId).toBe(PRE_PRAYER_CHANNEL.id);
      }
    }
  });

  it("strictly respects Apple's pending queue cap on iOS (<= 60 notifications) with .caf sounds", () => {
    const plan = planNativeAdhanNotifications({
      city: MAKKAH_CITY,
      nowMs: fixedNowMs,
      platform: "ios",
      locale: "en",
      settings: {
        adhanEnabled: true,
        prePrayerAlertEnabled: true,
        leadMinutes: 20,
        muadhinId: "alafasy",
        mutedPrayers: [],
      },
    });

    expect(plan.notifications.length).toBe(IOS_MAX_PENDING_NOTIFICATIONS);
    const firstAdhan = plan.notifications.find((n) => n.type === "adhan");
    expect(firstAdhan?.sound).toMatch(/\.caf$/);
  });

  it("returns an empty schedule when both Adhan and pre-prayer alerts are disabled", () => {
    const plan = planNativeAdhanNotifications({
      city: MAKKAH_CITY,
      nowMs: fixedNowMs,
      settings: {
        adhanEnabled: false,
        prePrayerAlertEnabled: false,
        muadhinId: "makkah-mulla",
      },
    });

    expect(plan.notifications).toEqual([]);
    expect(plan.summary.totalScheduled).toBe(0);
    expect(plan.summary.nextFireAtMs).toBeNull();
  });

  it("generates unique deterministic IDs across day offsets and alert types", () => {
    const fajrAdhanDay0 = buildNativeNotificationId(0, "fajr", 0);
    const fajrPreDay0 = buildNativeNotificationId(0, "fajr", 1);
    const fajrAdhanDay1 = buildNativeNotificationId(1, "fajr", 0);

    expect(fajrAdhanDay0).toBe(200_000);
    expect(fajrPreDay0).toBe(200_001);
    expect(fajrAdhanDay1).toBe(200_100);
  });
});

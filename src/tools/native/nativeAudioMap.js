import {
  MUADHIN_CATALOG,
  getAdhanTrackForPrayer,
} from "../../brain/data/adhan/muadhinCatalog.js";

export const ANDROID_RAW_NAME_RE = /^[a-z][a-z0-9_]*$/;

export const PRE_PRAYER_CHANNEL = Object.freeze({
  id: "miqatak_pre_prayer_v2",
  name: Object.freeze({
    en: "Pre-Prayer Reminders",
    ar: "تنبيهات قبل الصلاة",
  }),
  description: Object.freeze({
    en: "Advance reminders 15–30 minutes before obligatory prayers.",
    ar: "تنبيهات مسبقة قبل دخول وقت الصلاة بـ 15 إلى 30 دقيقة.",
  }),
});

/**
 * Converts a web audio path like "/audio/adhan/makkah-mulla-fajr.mp3"
 * into an Android res/raw-legal snake_case resource identifier ("makkah_mulla_fajr").
 */
export function toAndroidRawName(webSrc) {
  const base = String(webSrc || "")
    .split("/")
    .pop()
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  if (!ANDROID_RAW_NAME_RE.test(base)) {
    throw new Error(
      `Invalid Android raw resource name derived from: ${webSrc}`,
    );
  }
  return base;
}

export const NATIVE_ADHAN_TRACKS = Object.freeze(
  MUADHIN_CATALOG.flatMap((muadhin) => {
    const tracks = [];

    if (muadhin.standardSrc) {
      const rawName = toAndroidRawName(muadhin.standardSrc);
      tracks.push(
        Object.freeze({
          muadhinId: muadhin.id,
          variant: "standard",
          webSrc: muadhin.standardSrc,
          androidRawName: rawName,
          androidSoundFile: `${rawName}.mp3`,
          iosSoundFile: `${rawName}.caf`,
          channelId: `miqatak_adhan_${rawName}_v2`,
          channelName: Object.freeze({
            en: `Adhan · ${muadhin.name.en}`,
            ar: `الأذان · ${muadhin.name.ar}`,
          }),
          channelDescription: Object.freeze({
            en: `Full Adhan alert with ${muadhin.name.en}.`,
            ar: `تنبيه الأذان بصوت ${muadhin.name.ar}.`,
          }),
        }),
      );
    }

    if (muadhin.fajrSrc) {
      const rawName = toAndroidRawName(muadhin.fajrSrc);
      tracks.push(
        Object.freeze({
          muadhinId: muadhin.id,
          variant: "fajr",
          webSrc: muadhin.fajrSrc,
          androidRawName: rawName,
          androidSoundFile: `${rawName}.mp3`,
          iosSoundFile: `${rawName}.caf`,
          channelId: `miqatak_adhan_${rawName}_v2`,
          channelName: Object.freeze({
            en: `Fajr Adhan · ${muadhin.name.en}`,
            ar: `أذان الفجر · ${muadhin.name.ar}`,
          }),
          channelDescription: Object.freeze({
            en: `Dedicated Fajr Adhan alert with ${muadhin.name.en}.`,
            ar: `تنبيه أذان الفجر بصوت ${muadhin.name.ar}.`,
          }),
        }),
      );
    }

    return tracks;
  }),
);

const TRACK_BY_WEB_SRC = new Map(
  NATIVE_ADHAN_TRACKS.map((track) => [track.webSrc, track]),
);

export function resolveNativeAdhanTrack(muadhinId, prayerKey) {
  const resolved = getAdhanTrackForPrayer(muadhinId, prayerKey);
  const track = TRACK_BY_WEB_SRC.get(resolved.src) ?? NATIVE_ADHAN_TRACKS[0];
  return {
    ...track,   
    muadhin: resolved.muadhin,
    isFajrTrack: resolved.isFajrTrack,
  };
}

import {
  CalculationMethod,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  Prayer,
  PrayerTimes,
  Qibla,
  SunnahTimes,
} from 'adhan';
import { formatTimeInZone, getZonedCalendarDate } from '../time/timezoneFormat.js';

export const PRAYER_ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

const METHOD_FACTORIES = {
  UmmAlQura: () => CalculationMethod.UmmAlQura(),
  MuslimWorldLeague: () => CalculationMethod.MuslimWorldLeague(),
  Egyptian: () => CalculationMethod.Egyptian(),
  Dubai: () => CalculationMethod.Dubai(),
  Qatar: () => CalculationMethod.Qatar(),
  Kuwait: () => CalculationMethod.Kuwait(),
  MoonsightingCommittee: () => CalculationMethod.MoonsightingCommittee(),
  NorthAmerica: () => CalculationMethod.NorthAmerica(),
  Karachi: () => CalculationMethod.Karachi(),
  Singapore: () => CalculationMethod.Singapore(),
  Turkey: () => CalculationMethod.Turkey(),
};

const PRAYER_KEY_MAP = {
  [Prayer.Fajr]: 'fajr',
  [Prayer.Sunrise]: 'sunrise',
  [Prayer.Dhuhr]: 'dhuhr',
  [Prayer.Asr]: 'asr',
  [Prayer.Maghrib]: 'maghrib',
  [Prayer.Isha]: 'isha',
};

export function resolveCalculationMethod(selectedMethod, cityDefaultMethod) {
  if (selectedMethod && selectedMethod !== 'Auto' && METHOD_FACTORIES[selectedMethod]) {
    return selectedMethod;
  }
  if (cityDefaultMethod && METHOD_FACTORIES[cityDefaultMethod]) {
    return cityDefaultMethod;
  }
  return 'MuslimWorldLeague';
}

export function buildCalculationParams(methodId = 'UmmAlQura', madhabId = 'shafi', coords = null) {
  const factory = METHOD_FACTORIES[methodId] ?? METHOD_FACTORIES.MuslimWorldLeague;
  const params = factory();
  params.madhab = madhabId === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  if (coords) {
    params.highLatitudeRule = HighLatitudeRule.recommended(coords);
  }
  return params;
}

export function computeCityPrayerSnapshot(
  city,
  { now = new Date(), calculationMethod = 'Auto', madhab = 'shafi', locale = 'en', timeFormat = '12h' } = {},
) {
  const coords = new Coordinates(city.lat, city.lng);
  const resolvedMethod = resolveCalculationMethod(calculationMethod, city.defaultMethod);
  const params = buildCalculationParams(resolvedMethod, madhab, coords);

  const { year, month, day } = getZonedCalendarDate(now, city.timeZone);
  const todayAnchor = new Date(year, month - 1, day, 12, 0, 0);
  const todayTimes = new PrayerTimes(coords, todayAnchor, params);

  const rawCurrent = todayTimes.currentPrayer(now);
  const rawNext = todayTimes.nextPrayer(now);

  let nextPrayerKey = PRAYER_KEY_MAP[rawNext] ?? null;
  let nextPrayerDate = rawNext !== Prayer.None ? todayTimes.timeForPrayer(rawNext) : null;
  let isTomorrowFajr = false;

  if (!nextPrayerKey || !nextPrayerDate) {
    const tomorrowAnchor = new Date(year, month - 1, day + 1, 12, 0, 0);
    const tomorrowTimes = new PrayerTimes(coords, tomorrowAnchor, params);
    nextPrayerKey = 'fajr';
    nextPrayerDate = tomorrowTimes.fajr;
    isTomorrowFajr = true;
  }

  const sunnah = new SunnahTimes(todayTimes);
  const qiblaDegrees = Number(Qibla(coords).toFixed(1));
  const msUntilNextPrayer = Math.max(0, nextPrayerDate.getTime() - now.getTime());

  return {
    cityId: city.id,
    timeZone: city.timeZone,
    resolvedMethod,
    currentPrayerKey: PRAYER_KEY_MAP[rawCurrent] ?? 'isha',
    nextPrayerKey,
    nextPrayerDate,
    msUntilNextPrayer,
    isTomorrowFajr,
    localTimeFormatted: formatTimeInZone(now, city.timeZone, { locale, timeFormat }),
    nextPrayerFormatted: formatTimeInZone(nextPrayerDate, city.timeZone, { locale, timeFormat }),
    qiblaDegrees,
    times: {
      fajr: todayTimes.fajr,
      sunrise: todayTimes.sunrise,
      dhuhr: todayTimes.dhuhr,
      asr: todayTimes.asr,
      maghrib: todayTimes.maghrib,
      isha: todayTimes.isha,
    },
    sunnah: {
      middleOfTheNight: sunnah.middleOfTheNight,
      lastThirdOfTheNight: sunnah.lastThirdOfTheNight,
    },
  };
}

export function computeDailyPrayerSchedule(
  city,
  {
    now = new Date(),
    dayOffset = 0,
    calculationMethod = 'Auto',
    madhab = 'shafi',
    locale = 'en',
    timeFormat = '12h',
  } = {},
) {
  const safeDayOffset = Math.trunc(dayOffset || 0);
  const coords = new Coordinates(city.lat, city.lng);
  const resolvedMethod = resolveCalculationMethod(calculationMethod, city.defaultMethod);
  const params = buildCalculationParams(resolvedMethod, madhab, coords);

  const { year, month, day } = getZonedCalendarDate(now, city.timeZone);
  const targetAnchor = new Date(year, month - 1, day + safeDayOffset, 12, 0, 0);
  const targetTimes = new PrayerTimes(coords, targetAnchor, params);
  const sunnah = new SunnahTimes(targetTimes);

  const isToday = safeDayOffset === 0;
  let currentPrayerKey = null;
  let currentPrayerStart = null;
  let nextPrayerKey = null;
  let nextPrayerDate = null;
  let isTomorrowFajr = false;
  let isPreFajr = false;

  if (isToday) {
    const rawCurrent = targetTimes.currentPrayer(now);
    const rawNext = targetTimes.nextPrayer(now);

    if (now.getTime() < targetTimes.fajr.getTime() || rawCurrent === Prayer.None) {
      const yesterdayAnchor = new Date(year, month - 1, day - 1, 12, 0, 0);
      const yesterdayTimes = new PrayerTimes(coords, yesterdayAnchor, params);
      isPreFajr = true;
      currentPrayerKey = 'isha';
      currentPrayerStart = yesterdayTimes.isha;
      nextPrayerKey = 'fajr';
      nextPrayerDate = targetTimes.fajr;
    } else if (rawNext === Prayer.None) {
      const tomorrowAnchor = new Date(year, month - 1, day + 1, 12, 0, 0);
      const tomorrowTimes = new PrayerTimes(coords, tomorrowAnchor, params);
      currentPrayerKey = 'isha';
      currentPrayerStart = targetTimes.isha;
      nextPrayerKey = 'fajr';
      nextPrayerDate = tomorrowTimes.fajr;
      isTomorrowFajr = true;
    } else {
      currentPrayerKey = PRAYER_KEY_MAP[rawCurrent];
      currentPrayerStart = targetTimes.timeForPrayer(rawCurrent);
      nextPrayerKey = PRAYER_KEY_MAP[rawNext];
      nextPrayerDate = targetTimes.timeForPrayer(rawNext);
    }
  }

  const nowTime = now.getTime();
  const msUntilNextPrayer =
    isToday && nextPrayerDate ? Math.max(0, nextPrayerDate.getTime() - nowTime) : 0;

  let progressRatio = 0;
  if (isToday && currentPrayerStart && nextPrayerDate) {
    const span = Math.max(1, nextPrayerDate.getTime() - currentPrayerStart.getTime());
    progressRatio = Math.min(1, Math.max(0, (nowTime - currentPrayerStart.getTime()) / span));
  }

  const timesMap = {
    fajr: targetTimes.fajr,
    sunrise: targetTimes.sunrise,
    dhuhr: targetTimes.dhuhr,
    asr: targetTimes.asr,
    maghrib: targetTimes.maghrib,
    isha: targetTimes.isha,
  };

  const entries = PRAYER_ORDER.map((key) => {
    const time = timesMap[key];
    let status = 'upcoming';

    if (safeDayOffset < 0) {
      status = 'passed';
    } else if (safeDayOffset > 0) {
      status = 'upcoming';
    } else if (nextPrayerKey === key && !isTomorrowFajr) {
      status = 'next';
    } else if (currentPrayerKey === key && !isPreFajr) {
      status = 'current';
    } else if (time.getTime() <= nowTime) {
      status = 'passed';
    }

    return {
      key,
      time,
      formattedTime: formatTimeInZone(time, city.timeZone, { locale, timeFormat }),
      status,
      isObligatory: key !== 'sunrise',
      msRemaining: status === 'next' ? Math.max(0, time.getTime() - nowTime) : null,
    };
  });

  const duhaStart = new Date(targetTimes.sunrise.getTime() + 15 * 60 * 1000);
  const daylightDurationMs = Math.max(
    0,
    targetTimes.maghrib.getTime() - targetTimes.sunrise.getTime(),
  );

  return {
    cityId: city.id,
    timeZone: city.timeZone,
    dayOffset: safeDayOffset,
    isToday,
    resolvedMethod,
    qiblaDegrees: Number(Qibla(coords).toFixed(1)),
    currentPrayerKey,
    currentPrayerStart,
    nextPrayerKey,
    nextPrayerDate,
    nextPrayerFormatted: nextPrayerDate
      ? formatTimeInZone(nextPrayerDate, city.timeZone, { locale, timeFormat })
      : null,
    isTomorrowFajr,
    msUntilNextPrayer,
    progressRatio,
    entries,
    times: timesMap,
    sunnah: {
      duhaStart,
      middleOfTheNight: sunnah.middleOfTheNight,
      lastThirdOfTheNight: sunnah.lastThirdOfTheNight,
      daylightDurationMs,
    },
  };
}

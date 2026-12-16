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

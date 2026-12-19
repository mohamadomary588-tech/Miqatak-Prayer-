import { Coordinates, PrayerTimes, SunnahTimes } from "adhan";
import {
  formatDurationHM,
  formatTimeInZone,
  getZonedCalendarDate,
} from "../time/timezoneFormat.js";
import {
  buildCalculationParams,
  resolveCalculationMethod,
} from "./prayerEngine.js";

const POST_SUNRISE_PROHIBITED_MIN = 15;
const PRE_DHUHR_ZENITH_MIN = 10;
const PRE_MAGHRIB_SUNSET_MIN = 15;
const MINUTE_MS = 60_000;

function computeWindowStatus(startDate, endDate, nowMs, dayOffset) {
  if (dayOffset < 0) return "passed";
  if (dayOffset > 0) return "upcoming";
  if (nowMs >= startDate.getTime() && nowMs < endDate.getTime())
    return "active";
  if (nowMs >= endDate.getTime()) return "passed";
  return "upcoming";
}

function clampBetween(valueMs, minMs, maxMs) {
  return Math.max(minMs, Math.min(maxMs, valueMs));
}

function detectActivePhase({
  nowMs,
  todayTimes,
  nightStart,
  firstThirdEnd,
  middleOfTheNight,
  lastThirdOfTheNight,
  nightEnd,
  postSunriseStart,
  postSunriseEnd,
  duhaStart,
  duhaEnd,
  zenithStart,
  zenithEnd,
  preSunsetStart,
  preSunsetEnd,
}) {
  if (nowMs < todayTimes.fajr.getTime()) {
    if (nowMs >= lastThirdOfTheNight.getTime()) {
      return {
        key: "lastThird",
        kind: "voluntary",
        start: lastThirdOfTheNight,
        end: nightEnd,
        nextPhaseKey: "fajrWindow",
      };
    }
    if (nowMs >= middleOfTheNight.getTime()) {
      return {
        key: "middleNight",
        kind: "night",
        start: middleOfTheNight,
        end: lastThirdOfTheNight,
        nextPhaseKey: "lastThird",
      };
    }
    if (nowMs >= firstThirdEnd.getTime()) {
      return {
        key: "beforeMidnight",
        kind: "night",
        start: firstThirdEnd,
        end: middleOfTheNight,
        nextPhaseKey: "middleNight",
      };
    }
    return {
      key: "firstThird",
      kind: "night",
      start: nightStart,
      end: firstThirdEnd,
      nextPhaseKey: "middleNight",
    };
  }

  if (nowMs < postSunriseStart.getTime()) {
    return {
      key: "fajrWindow",
      kind: "standard",
      start: todayTimes.fajr,
      end: postSunriseStart,
      nextPhaseKey: "prohibitedSunrise",
    };
  }

  if (nowMs < postSunriseEnd.getTime()) {
    return {
      key: "prohibitedSunrise",
      kind: "prohibited",
      start: postSunriseStart,
      end: postSunriseEnd,
      nextPhaseKey: "duha",
    };
  }

  if (nowMs < duhaEnd.getTime()) {
    return {
      key: "duha",
      kind: "voluntary",
      start: duhaStart,
      end: duhaEnd,
      nextPhaseKey: "prohibitedZenith",
    };
  }

  if (nowMs < zenithEnd.getTime()) {
    return {
      key: "prohibitedZenith",
      kind: "prohibited",
      start: zenithStart,
      end: zenithEnd,
      nextPhaseKey: "dhuhrAsrWindow",
    };
  }

  if (nowMs < preSunsetStart.getTime()) {
    return {
      key: "dhuhrAsrWindow",
      kind: "standard",
      start: todayTimes.dhuhr,
      end: preSunsetStart,
      nextPhaseKey: "prohibitedSunset",
    };
  }

  if (nowMs < preSunsetEnd.getTime()) {
    return {
      key: "prohibitedSunset",
      kind: "prohibited",
      start: preSunsetStart,
      end: preSunsetEnd,
      nextPhaseKey: "firstThird",
    };
  }

  if (nowMs < firstThirdEnd.getTime()) {
    return {
      key: "firstThird",
      kind: "night",
      start: nightStart,
      end: firstThirdEnd,
      nextPhaseKey: "middleNight",
    };
  }

  if (nowMs < middleOfTheNight.getTime()) {
    return {
      key: "beforeMidnight",
      kind: "night",
      start: firstThirdEnd,
      end: middleOfTheNight,
      nextPhaseKey: "middleNight",
    };
  }

  if (nowMs < lastThirdOfTheNight.getTime()) {
    return {
      key: "middleNight",
      kind: "night",
      start: middleOfTheNight,
      end: lastThirdOfTheNight,
      nextPhaseKey: "lastThird",
    };
  }

  return {
    key: "lastThird",
    kind: "voluntary",
    start: lastThirdOfTheNight,
    end: nightEnd,
    nextPhaseKey: "fajrWindow",
  };
}

export function computeSunnahSchedule(
  city,
  {
    now = new Date(),
    dayOffset = 0,
    calculationMethod = "Auto",
    madhab = "shafi",
    locale = "en",
    timeFormat = "12h",
  } = {},
) {
  const safeDayOffset = Math.trunc(dayOffset || 0);
  const isToday = safeDayOffset === 0;
  const nowMs = now.getTime();

  const coords = new Coordinates(city.lat, city.lng);
  const resolvedMethod = resolveCalculationMethod(
    calculationMethod,
    city.defaultMethod,
  );
  const params = buildCalculationParams(resolvedMethod, madhab, coords);

  const { year, month, day } = getZonedCalendarDate(now, city.timeZone);
  const targetAnchor = new Date(year, month - 1, day + safeDayOffset, 12, 0, 0);
  const targetTimes = new PrayerTimes(coords, targetAnchor, params);

  const isPreFajrNight = isToday && nowMs < targetTimes.fajr.getTime();

  let nightStart;
  let nightEnd;
  let nightSunnah;

  if (isPreFajrNight) {
    const yesterdayAnchor = new Date(year, month - 1, day - 1, 12, 0, 0);
    const yesterdayTimes = new PrayerTimes(coords, yesterdayAnchor, params);
    nightSunnah = new SunnahTimes(yesterdayTimes);
    nightStart = yesterdayTimes.maghrib;
    nightEnd = targetTimes.fajr;
  } else {
    const tomorrowAnchor = new Date(
      year,
      month - 1,
      day + safeDayOffset + 1,
      12,
      0,
      0,
    );
    const tomorrowTimes = new PrayerTimes(coords, tomorrowAnchor, params);
    nightSunnah = new SunnahTimes(targetTimes);
    nightStart = targetTimes.maghrib;
    nightEnd = tomorrowTimes.fajr;
  }

  const nightStartMs = nightStart.getTime();
  const nightEndMs = Math.max(nightStartMs + MINUTE_MS, nightEnd.getTime());
  const nightDurationMs = nightEndMs - nightStartMs;

  const firstThirdEnd = new Date(
    nightStartMs + Math.round(nightDurationMs / 3),
  );
  const middleOfTheNight = new Date(
    clampBetween(
      nightSunnah.middleOfTheNight.getTime(),
      firstThirdEnd.getTime(),
      nightEndMs,
    ),
  );
  const lastThirdOfTheNight = new Date(
    clampBetween(
      nightSunnah.lastThirdOfTheNight.getTime(),
      middleOfTheNight.getTime(),
      nightEndMs,
    ),
  );

  // Daytime voluntary & prohibited solar boundaries
  const postSunriseStart = targetTimes.sunrise;
  const postSunriseEnd = new Date(
    postSunriseStart.getTime() + POST_SUNRISE_PROHIBITED_MIN * MINUTE_MS,
  );
  const zenithEnd = targetTimes.dhuhr;
  const zenithStart = new Date(
    Math.max(
      postSunriseEnd.getTime(),
      zenithEnd.getTime() - PRE_DHUHR_ZENITH_MIN * MINUTE_MS,
    ),
  );
  const duhaStart = postSunriseEnd;
  const duhaEnd = zenithStart;
  const duhaDurationMs = Math.max(0, duhaEnd.getTime() - duhaStart.getTime());

  const preSunsetEnd = targetTimes.maghrib;
  const preSunsetStart = new Date(
    Math.max(
      targetTimes.asr.getTime(),
      preSunsetEnd.getTime() - PRE_MAGHRIB_SUNSET_MIN * MINUTE_MS,
    ),
  );
  const daylightDurationMs = Math.max(
    0,
    targetTimes.maghrib.getTime() - targetTimes.sunrise.getTime(),
  );

  const fmt = (dateVal) =>
    formatTimeInZone(dateVal, city.timeZone, { locale, timeFormat });

  const activePhase = isToday
    ? detectActivePhase({
        nowMs,
        todayTimes: targetTimes,
        nightStart,
        firstThirdEnd,
        middleOfTheNight,
        lastThirdOfTheNight,
        nightEnd,
        postSunriseStart,
        postSunriseEnd,
        duhaStart,
        duhaEnd,
        zenithStart,
        zenithEnd,
        preSunsetStart,
        preSunsetEnd,
      })
    : null;

  const isDuringNight = isToday && nowMs >= nightStartMs && nowMs < nightEndMs;
  const nightProgressRatio = isDuringNight
    ? Math.min(1, Math.max(0, (nowMs - nightStartMs) / nightDurationMs))
    : 0;

  const nightMilestones = {
    maghrib: { time: nightStart, formatted: fmt(nightStart), ratio: 0 },
    firstThirdEnd: {
      time: firstThirdEnd,
      formatted: fmt(firstThirdEnd),
      ratio: (firstThirdEnd.getTime() - nightStartMs) / nightDurationMs,
    },
    middleOfTheNight: {
      time: middleOfTheNight,
      formatted: fmt(middleOfTheNight),
      ratio: (middleOfTheNight.getTime() - nightStartMs) / nightDurationMs,
    },
    lastThirdOfTheNight: {
      time: lastThirdOfTheNight,
      formatted: fmt(lastThirdOfTheNight),
      ratio: (lastThirdOfTheNight.getTime() - nightStartMs) / nightDurationMs,
    },
    fajr: { time: nightEnd, formatted: fmt(nightEnd), ratio: 1 },
  };

  const voluntaryWindows = [
    {
      id: "duha",
      start: duhaStart,
      end: duhaEnd,
      formattedStart: fmt(duhaStart),
      formattedEnd: fmt(duhaEnd),
      durationFormatted: formatDurationHM(duhaDurationMs, { locale }),
      status: computeWindowStatus(duhaStart, duhaEnd, nowMs, safeDayOffset),
      featured: false,
    },
    {
      id: "firstThird",
      start: nightStart,
      end: firstThirdEnd,
      formattedStart: fmt(nightStart),
      formattedEnd: fmt(firstThirdEnd),
      durationFormatted: formatDurationHM(
        firstThirdEnd.getTime() - nightStartMs,
        {
          locale,
        },
      ),
      status: computeWindowStatus(
        nightStart,
        firstThirdEnd,
        nowMs,
        safeDayOffset,
      ),
      featured: false,
    },
    {
      id: "midnight",
      start: nightStart,
      end: middleOfTheNight,
      formattedStart: fmt(middleOfTheNight),
      formattedEnd: null,
      durationFormatted: formatDurationHM(
        middleOfTheNight.getTime() - nightStartMs,
        { locale },
      ),
      status: computeWindowStatus(
        middleOfTheNight,
        lastThirdOfTheNight,
        nowMs,
        safeDayOffset,
      ),
      featured: false,
    },
    {
      id: "lastThird",
      start: lastThirdOfTheNight,
      end: nightEnd,
      formattedStart: fmt(lastThirdOfTheNight),
      formattedEnd: fmt(nightEnd),
      durationFormatted: formatDurationHM(
        nightEndMs - lastThirdOfTheNight.getTime(),
        { locale },
      ),
      status: computeWindowStatus(
        lastThirdOfTheNight,
        nightEnd,
        nowMs,
        safeDayOffset,
      ),
      featured: true,
    },
  ];

  const prohibitedWindows = [
    {
      id: "sunrise",
      start: postSunriseStart,
      end: postSunriseEnd,
      formattedStart: fmt(postSunriseStart),
      formattedEnd: fmt(postSunriseEnd),
      durationMinutes: POST_SUNRISE_PROHIBITED_MIN,
      status: computeWindowStatus(
        postSunriseStart,
        postSunriseEnd,
        nowMs,
        safeDayOffset,
      ),
    },
    {
      id: "zenith",
      start: zenithStart,
      end: zenithEnd,
      formattedStart: fmt(zenithStart),
      formattedEnd: fmt(zenithEnd),
      durationMinutes: PRE_DHUHR_ZENITH_MIN,
      status: computeWindowStatus(zenithStart, zenithEnd, nowMs, safeDayOffset),
    },
    {
      id: "sunset",
      start: preSunsetStart,
      end: preSunsetEnd,
      formattedStart: fmt(preSunsetStart),
      formattedEnd: fmt(preSunsetEnd),
      durationMinutes: PRE_MAGHRIB_SUNSET_MIN,
      status: computeWindowStatus(
        preSunsetStart,
        preSunsetEnd,
        nowMs,
        safeDayOffset,
      ),
    },
  ];

  return {
    cityId: city.id,
    timeZone: city.timeZone,
    dayOffset: safeDayOffset,
    isToday,
    isPreFajrNight,
    isDuringNight,
    resolvedMethod,
    nightDurationMs,
    nightDurationFormatted: formatDurationHM(nightDurationMs, { locale }),
    daylightDurationMs,
    daylightDurationFormatted: formatDurationHM(daylightDurationMs, { locale }),
    nightProgressRatio,
    nightMilestones,
    activePhase: activePhase
      ? {
          ...activePhase,
          formattedStart: fmt(activePhase.start),
          formattedEnd: fmt(activePhase.end),
        }
      : null,
    voluntaryWindows,
    prohibitedWindows,
  };
}

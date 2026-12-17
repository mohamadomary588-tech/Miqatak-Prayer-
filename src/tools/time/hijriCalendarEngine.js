import { getZonedCalendarDate } from "./timezoneFormat.js";

export const MIN_CALENDAR_YEAR = 1940;
export const MAX_CALENDAR_YEAR = 2075;
export const MIN_HIJRI_YEAR = 1360;
export const MAX_HIJRI_YEAR = 1497;

export const WEEK_START_OPTIONS = [
  { value: 6, key: "sat" },
  { value: 0, key: "sun" },
  { value: 1, key: "mon" },
];

export const HIJRI_MONTH_NAMES = {
  en: [
    "Muharram",
    "Safar",
    "Rabi al-Awwal",
    "Rabi al-Thani",
    "Jumada al-Ula",
    "Jumada al-Akhirah",
    "Rajab",
    "Shaban",
    "Ramadan",
    "Shawwal",
    "Dhul Qadah",
    "Dhul Hijjah",
  ],
  ar: [
    "محرم",
    "صفر",
    "ربيع الأول",
    "ربيع الآخر",
    "جمادى الأولى",
    "جمادى الآخرة",
    "رجب",
    "شعبان",
    "رمضان",
    "شوال",
    "ذو القعدة",
    "ذو الحجة",
  ],
};

export const ISLAMIC_OBSERVANCES = [
  { id: "islamicNewYear", hijriMonth: 1, hijriDay: 1 },
  { id: "ashura", hijriMonth: 1, hijriDay: 10 },
  { id: "ramadanStart", hijriMonth: 9, hijriDay: 1 },
  { id: "laylatAlQadr", hijriMonth: 9, hijriDay: 27 },
  { id: "eidAlFitr", hijriMonth: 10, hijriDay: 1 },
  { id: "dayOfArafah", hijriMonth: 12, hijriDay: 9 },
  { id: "eidAlAdha", hijriMonth: 12, hijriDay: 10 },
];

const MS_PER_DAY = 86_400_000;
const formatterCache = new Map();
let cachedIslamicCalendarId = null;

function resolveIslamicCalendarId() {
  if (cachedIslamicCalendarId) return cachedIslamicCalendarId;

  for (const candidate of ["islamic-umalqura", "islamic-civil", "islamic"]) {
    try {
      const probe = new Intl.DateTimeFormat(`en-u-ca-${candidate}-nu-latn`, {
        timeZone: "UTC",
        year: "numeric",
        month: "numeric",
        day: "numeric",
      });
      if ((probe.resolvedOptions().calendar ?? "").startsWith("islamic")) {
        cachedIslamicCalendarId = candidate;
        return candidate;
      }
    } catch {
      // Try next supported Islamic calendar
    }
  }

  cachedIslamicCalendarId = "islamic-civil";
  return cachedIslamicCalendarId;
}

function getCachedFormatter(cacheKey, localeTag, options) {
  let formatter = formatterCache.get(cacheKey);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(localeTag, options);
    formatterCache.set(cacheKey, formatter);
  }
  return formatter;
}

export function clampGregorianYear(year) {
  return Math.max(
    MIN_CALENDAR_YEAR,
    Math.min(MAX_CALENDAR_YEAR, Math.trunc(year)),
  );
}

export function formatDateKey(year, month, day) {
  const y = String(year).padStart(4, "0");
  const m = String(month).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey) {
  if (typeof dateKey !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < MIN_CALENDAR_YEAR || year > MAX_CALENDAR_YEAR) return null;
  if (month < 1 || month > 12) return null;

  const daysInMonth = getDaysInGregorianMonth(year, month);
  if (day < 1 || day > daysInMonth) return null;

  return { year, month, day };
}

export function getDaysInGregorianMonth(year, month) {
  return new Date(Date.UTC(year, month, 0, 12, 0, 0)).getUTCDate();
}

export function getDayDifference(fromYmd, toYmd) {
  const fromUtc = Date.UTC(fromYmd.year, fromYmd.month - 1, fromYmd.day);
  const toUtc = Date.UTC(toYmd.year, toYmd.month - 1, toYmd.day);
  return Math.round((toUtc - fromUtc) / MS_PER_DAY);
}

export function addDaysToYmd(ymd, deltaDays) {
  const shifted = new Date(
    Date.UTC(ymd.year, ymd.month - 1, ymd.day + deltaDays, 12, 0, 0),
  );
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

export function getHijriMonthName(monthNumber, locale = "en") {
  const lang = locale === "ar" ? "ar" : "en";
  const index = Math.max(0, Math.min(11, Number(monthNumber) - 1));
  return HIJRI_MONTH_NAMES[lang][index] ?? "";
}

export function getGregorianMonthOptions(locale = "en") {
  const langTag = locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-US";
  const formatter = getCachedFormatter(`greg-month:${langTag}`, langTag, {
    timeZone: "UTC",
    month: "long",
  });

  return Array.from({ length: 12 }, (_, idx) => ({
    value: idx + 1,
    label: formatter.format(new Date(Date.UTC(2026, idx, 15, 12, 0, 0))),
  }));
}

export function getWeekdayHeaders(weekStart = 0, locale = "en") {
  const langTag = locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-US";
  const shortFmt = getCachedFormatter(`wd-short:${langTag}`, langTag, {
    timeZone: "UTC",
    weekday: "short",
  });
  const longFmt = getCachedFormatter(`wd-long:${langTag}`, langTag, {
    timeZone: "UTC",
    weekday: "long",
  });

  // 2026-01-04 is a Sunday (UTC day 0)
  return Array.from({ length: 7 }, (_, idx) => {
    const weekdayIndex = (weekStart + idx) % 7;
    const sampleDate = new Date(Date.UTC(2026, 0, 4 + weekdayIndex, 12, 0, 0));
    return {
      weekdayIndex,
      shortLabel: shortFmt.format(sampleDate),
      longLabel: longFmt.format(sampleDate),
      isFriday: weekdayIndex === 5,
    };
  });
}

export function formatGregorianYmd(
  ymd,
  locale = "en",
  { includeWeekday = true } = {},
) {
  const langTag = locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-US";
  const key = `greg-full:${langTag}:${includeWeekday ? "wd" : "nowd"}`;
  const formatter = getCachedFormatter(key, langTag, {
    timeZone: "UTC",
    ...(includeWeekday ? { weekday: "long" } : {}),
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return formatter.format(
    new Date(Date.UTC(ymd.year, ymd.month - 1, ymd.day, 12, 0, 0)),
  );
}

export function formatHijriFull(hijri, locale = "en") {
  const era = locale === "ar" ? "هـ" : "AH";
  const monthName = getHijriMonthName(hijri.month, locale);
  return `${hijri.day} ${monthName} ${hijri.year} ${era}`;
}

export function getHijriPartsFromGregorian(
  year,
  month,
  day,
  { locale = "en", hijriOffset = 0 } = {},
) {
  const safeOffset = Math.max(-2, Math.min(2, Math.trunc(hijriOffset || 0)));
  const anchor = new Date(
    Date.UTC(year, month - 1, day + safeOffset, 12, 0, 0),
  );
  const calendarId = resolveIslamicCalendarId();

  const numericFmt = getCachedFormatter(
    `hijri-num:${calendarId}`,
    `en-u-ca-${calendarId}-nu-latn`,
    {
      timeZone: "UTC",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    },
  );

  const parts = numericFmt.formatToParts(anchor);
  const hYear = Number.parseInt(
    parts.find((p) => p.type === "year")?.value ?? "0",
    10,
  );
  const hMonth = Number.parseInt(
    parts.find((p) => p.type === "month")?.value ?? "1",
    10,
  );
  const hDay = Number.parseInt(
    parts.find((p) => p.type === "day")?.value ?? "1",
    10,
  );

  return {
    year: hYear,
    month: hMonth,
    day: hDay,
    monthName: getHijriMonthName(hMonth, locale),
    isMonthStart: hDay === 1,
  };
}

export function getObservancesForHijriDate(hijriMonth, hijriDay) {
  return ISLAMIC_OBSERVANCES.filter(
    (item) => item.hijriMonth === hijriMonth && item.hijriDay === hijriDay,
  );
}

export function buildCalendarMonthGrid({
  year,
  month,
  weekStart = 0,
  todayYmd,
  locale = "en",
  hijriOffset = 0,
}) {
  const safeYear = clampGregorianYear(year);
  const safeMonth = Math.max(1, Math.min(12, Math.trunc(month)));

  const firstAnchor = new Date(Date.UTC(safeYear, safeMonth - 1, 1, 12, 0, 0));
  const firstWeekday = firstAnchor.getUTCDay();
  const leadingDays = (firstWeekday - weekStart + 7) % 7;
  const daysInMonth = getDaysInGregorianMonth(safeYear, safeMonth);
  const totalCells = Math.ceil((leadingDays + daysInMonth) / 7) * 7;

  const cells = [];
  const hijriMonthOrder = [];
  const seenHijriSpan = new Set();

  for (let i = 0; i < totalCells; i += 1) {
    const dayNumber = 1 - leadingDays + i;
    const cellDate = new Date(
      Date.UTC(safeYear, safeMonth - 1, dayNumber, 12, 0, 0),
    );
    const gYear = cellDate.getUTCFullYear();
    const gMonth = cellDate.getUTCMonth() + 1;
    const gDay = cellDate.getUTCDate();
    const weekday = cellDate.getUTCDay();
    const isCurrentMonth = gYear === safeYear && gMonth === safeMonth;
    const isToday =
      Boolean(todayYmd) &&
      gYear === todayYmd.year &&
      gMonth === todayYmd.month &&
      gDay === todayYmd.day;

    const hijri = getHijriPartsFromGregorian(gYear, gMonth, gDay, {
      locale,
      hijriOffset,
    });
    const observances = getObservancesForHijriDate(hijri.month, hijri.day);

    if (isCurrentMonth) {
      const spanKey = `${hijri.year}-${hijri.month}`;
      if (!seenHijriSpan.has(spanKey)) {
        seenHijriSpan.add(spanKey);
        hijriMonthOrder.push({
          year: hijri.year,
          month: hijri.month,
          monthName: hijri.monthName,
        });
      }
    }

    cells.push({
      dateKey: formatDateKey(gYear, gMonth, gDay),
      gregorian: { year: gYear, month: gMonth, day: gDay, weekday },
      hijri,
      isCurrentMonth,
      isToday,
      isFriday: weekday === 5,
      observances,
    });
  }

  const gregorianLangTag =
    locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-US";
  const monthHeadingFmt = getCachedFormatter(
    `greg-heading:${gregorianLangTag}`,
    gregorianLangTag,
    {
      timeZone: "UTC",
      month: "long",
      year: "numeric",
    },
  );
  const gregorianMonthLabel = monthHeadingFmt.format(firstAnchor);

  const era = locale === "ar" ? "هـ" : "AH";
  let hijriSpanLabel = "";
  if (hijriMonthOrder.length === 1) {
    const only = hijriMonthOrder[0];
    hijriSpanLabel = `${only.monthName} ${only.year} ${era}`;
  } else if (hijriMonthOrder.length > 1) {
    const first = hijriMonthOrder[0];
    const last = hijriMonthOrder[hijriMonthOrder.length - 1];
    hijriSpanLabel =
      first.year === last.year
        ? `${first.monthName} – ${last.monthName} ${last.year} ${era}`
        : `${first.monthName} ${first.year} – ${last.monthName} ${last.year} ${era}`;
  }

  return {
    year: safeYear,
    month: safeMonth,
    weekStart,
    gregorianMonthLabel,
    hijriSpanLabel,
    weekdayHeaders: getWeekdayHeaders(weekStart, locale),
    cells,
  };
}

export function findUpcomingObservances(
  todayYmd,
  { locale = "en", hijriOffset = 0, lookaheadDays = 360 } = {},
) {
  const foundById = new Map();

  for (let delta = 0; delta <= lookaheadDays; delta += 1) {
    if (foundById.size === ISLAMIC_OBSERVANCES.length) break;
    const candidate = addDaysToYmd(todayYmd, delta);
    const hijri = getHijriPartsFromGregorian(
      candidate.year,
      candidate.month,
      candidate.day,
      { locale, hijriOffset },
    );

    const matches = getObservancesForHijriDate(hijri.month, hijri.day);
    for (const obs of matches) {
      if (!foundById.has(obs.id)) {
        foundById.set(obs.id, {
          id: obs.id,
          daysRemaining: delta,
          gregorian: candidate,
          dateKey: formatDateKey(
            candidate.year,
            candidate.month,
            candidate.day,
          ),
          gregorianFormatted: formatGregorianYmd(candidate, locale, {
            includeWeekday: false,
          }),
          hijri,
          hijriFormatted: formatHijriFull(hijri, locale),
        });
      }
    }
  }

  return Array.from(foundById.values()).sort(
    (a, b) => a.daysRemaining - b.daysRemaining,
  );
}

export function convertGregorianToHijri(
  dateKey,
  { locale = "en", hijriOffset = 0 } = {},
) {
  const parsed = parseDateKey(dateKey);
  if (!parsed) {
    return { valid: false, reason: "invalidGregorian" };
  }

  const hijri = getHijriPartsFromGregorian(
    parsed.year,
    parsed.month,
    parsed.day,
    {
      locale,
      hijriOffset,
    },
  );

  return {
    valid: true,
    gregorian: parsed,
    dateKey: formatDateKey(parsed.year, parsed.month, parsed.day),
    gregorianFormatted: formatGregorianYmd(parsed, locale),
    hijri,
    hijriFormatted: formatHijriFull(hijri, locale),
  };
}

function hijriOrdinal(year, month, day) {
  return year * 10_000 + month * 100 + day;
}

export function convertHijriToGregorian(
  { year, month, day },
  { locale = "en", hijriOffset = 0 } = {},
) {
  const hYear = Math.trunc(Number(year));
  const hMonth = Math.trunc(Number(month));
  const hDay = Math.trunc(Number(day));

  if (
    !Number.isInteger(hYear) ||
    hYear < MIN_HIJRI_YEAR ||
    hYear > MAX_HIJRI_YEAR ||
    !Number.isInteger(hMonth) ||
    hMonth < 1 ||
    hMonth > 12 ||
    !Number.isInteger(hDay) ||
    hDay < 1 ||
    hDay > 30
  ) {
    return { valid: false, reason: "invalidHijri" };
  }

  const targetOrd = hijriOrdinal(hYear, hMonth, hDay);
  const approxGregYear = Math.round(hYear * 0.970224 + 621.57);
  const approxCenterDay = Math.floor(
    Date.UTC(approxGregYear, 6, 1) / MS_PER_DAY,
  );

  let low = approxCenterDay - 450;
  let high = approxCenterDay + 450;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const candidateDate = new Date(mid * MS_PER_DAY + 12 * 3600 * 1000);
    const gYear = candidateDate.getUTCFullYear();
    const gMonth = candidateDate.getUTCMonth() + 1;
    const gDay = candidateDate.getUTCDate();

    const probeHijri = getHijriPartsFromGregorian(gYear, gMonth, gDay, {
      locale,
      hijriOffset,
    });
    const probeOrd = hijriOrdinal(
      probeHijri.year,
      probeHijri.month,
      probeHijri.day,
    );

    if (probeOrd === targetOrd) {
      if (gYear < MIN_CALENDAR_YEAR || gYear > MAX_CALENDAR_YEAR) {
        return { valid: false, reason: "invalidHijri" };
      }
      const gregorian = { year: gYear, month: gMonth, day: gDay };
      return {
        valid: true,
        gregorian,
        dateKey: formatDateKey(gYear, gMonth, gDay),
        gregorianFormatted: formatGregorianYmd(gregorian, locale),
        hijri: probeHijri,
        hijriFormatted: formatHijriFull(probeHijri, locale),
      };
    }

    if (probeOrd < targetOrd) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return { valid: false, reason: "invalidHijri" };
}

export function getTodayYmdInZone(now, timeZone) {
  return getZonedCalendarDate(now, timeZone);
}

import { Coordinates, PrayerTimes, SunnahTimes } from 'adhan';
import {
  clampGregorianYear,
  formatDateKey,
  getDaysInGregorianMonth,
  getHijriPartsFromGregorian,
} from '../time/hijriCalendarEngine.js';
import { formatTimeInZone } from '../time/timezoneFormat.js';
import {
  buildCalculationParams,
  resolveCalculationMethod,
} from './prayerEngine.js';

const formatterCache = new Map();

function getCachedFormatter(cacheKey, localeTag, options) {
  let formatter = formatterCache.get(cacheKey);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(localeTag, options);
    formatterCache.set(cacheKey, formatter);
  }
  return formatter;
}

function getMinutesOfDayInZone(date, timeZone) {
  const formatter = getCachedFormatter(`hm24:${timeZone}`, 'en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(date);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return hour * 60 + minute;
}

export function sanitizeCsvCell(rawValue) {
  const text = rawValue === null || rawValue === undefined ? '' : String(rawValue);
  const normalized = text.replace(/\r\n/g, '\n');

  const needsFormulaNeutralization =
    /^[\t\r\n ]*[=+\-@]/.test(normalized) || /^[\t\r]/.test(normalized);
  const safeText = needsFormulaNeutralization ? `'${normalized}` : normalized;

  if (/[",\n\r]/.test(safeText)) {
    return `"${safeText.replace(/"/g, '""')}"`;
  }
  return safeText;
}

export function buildTimetableCsvFilename(city, year, month) {
  const rawSlug = (city?.id || city?.name?.en || 'city')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const safeSlug = rawSlug || 'city';
  const mm = String(Math.max(1, Math.min(12, Math.trunc(month)))).padStart(2, '0');
  const yyyy = String(clampGregorianYear(year));
  return `miqatak-${safeSlug}-${yyyy}-${mm}.csv`;
}

export function buildMonthlyTimetable(
  city,
  {
    year,
    month,
    todayYmd = null,
    calculationMethod = 'Auto',
    madhab = 'shafi',
    locale = 'en',
    timeFormat = '12h',
    hijriOffset = 0,
  } = {},
) {
  const safeYear = clampGregorianYear(year);
  const safeMonth = Math.max(1, Math.min(12, Math.trunc(month)));
  const daysInMonth = getDaysInGregorianMonth(safeYear, safeMonth);

  const coords = new Coordinates(city.lat, city.lng);
  const resolvedMethod = resolveCalculationMethod(
    calculationMethod,
    city.defaultMethod,
  );
  const params = buildCalculationParams(resolvedMethod, madhab, coords);

  const gregLangTag = locale === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-US';
  const monthHeadingFmt = getCachedFormatter(
    `tt-heading:${gregLangTag}`,
    gregLangTag,
    { timeZone: 'UTC', month: 'long', year: 'numeric' },
  );
  const dayShortFmt = getCachedFormatter(
    `tt-dayshort:${gregLangTag}`,
    gregLangTag,
    { timeZone: 'UTC', day: 'numeric', month: 'short' },
  );
  const weekdayShortFmt = getCachedFormatter(
    `tt-wdshort:${gregLangTag}`,
    gregLangTag,
    { timeZone: 'UTC', weekday: 'short' },
  );

  const rows = [];
  const hijriSpanOrder = [];
  const seenHijriKeys = new Set();

  let earliestFajr = null;
  let latestMaghrib = null;

  for (let day = 1; day <= daysInMonth; day += 1) {
    const adhanAnchor = new Date(safeYear, safeMonth - 1, day, 12, 0, 0);
    const utcNoon = new Date(Date.UTC(safeYear, safeMonth - 1, day, 12, 0, 0));
    const weekday = utcNoon.getUTCDay();

    const prayerTimes = new PrayerTimes(coords, adhanAnchor, params);
    const sunnahTimes = new SunnahTimes(prayerTimes);

    const hijri = getHijriPartsFromGregorian(safeYear, safeMonth, day, {
      locale,
      hijriOffset,
    });
    const hijriKey = `${hijri.year}-${hijri.month}`;
    if (!seenHijriKeys.has(hijriKey)) {
      seenHijriKeys.add(hijriKey);
      hijriSpanOrder.push({
        year: hijri.year,
        month: hijri.month,
        monthName: hijri.monthName,
      });
    }

    const fmt = (dateVal) =>
      formatTimeInZone(dateVal, city.timeZone, { locale, timeFormat });

    const formatted = {
      fajr: fmt(prayerTimes.fajr),
      sunrise: fmt(prayerTimes.sunrise),
      dhuhr: fmt(prayerTimes.dhuhr),
      asr: fmt(prayerTimes.asr),
      maghrib: fmt(prayerTimes.maghrib),
      isha: fmt(prayerTimes.isha),
      middleOfTheNight: fmt(sunnahTimes.middleOfTheNight),
      lastThirdOfTheNight: fmt(sunnahTimes.lastThirdOfTheNight),
    };

    const dateKey = formatDateKey(safeYear, safeMonth, day);
    const gregorianShort = dayShortFmt.format(utcNoon);
    const weekdayShort = weekdayShortFmt.format(utcNoon);
    const hijriCompact = `${hijri.day} ${hijri.monthName}`;

    const isToday =
      Boolean(todayYmd) &&
      todayYmd.year === safeYear &&
      todayYmd.month === safeMonth &&
      todayYmd.day === day;

    const fajrMinutes = getMinutesOfDayInZone(prayerTimes.fajr, city.timeZone);
    if (!earliestFajr || fajrMinutes < earliestFajr.minutes) {
      earliestFajr = {
        minutes: fajrMinutes,
        day,
        dateKey,
        gregorianShort,
        formattedTime: formatted.fajr,
      };
    }

    const maghribMinutes = getMinutesOfDayInZone(
      prayerTimes.maghrib,
      city.timeZone,
    );
    if (!latestMaghrib || maghribMinutes > latestMaghrib.minutes) {
      latestMaghrib = {
        minutes: maghribMinutes,
        day,
        dateKey,
        gregorianShort,
        formattedTime: formatted.maghrib,
      };
    }

    rows.push({
      day,
      dateKey,
      gregorianShort,
      weekday,
      weekdayShort,
      isFriday: weekday === 5,
      isToday,
      hijri,
      hijriCompact,
      formatted,
    });
  }

  const era = locale === 'ar' ? 'هـ' : 'AH';
  let hijriSpanLabel = '';
  if (hijriSpanOrder.length === 1) {
    const only = hijriSpanOrder[0];
    hijriSpanLabel = `${only.monthName} ${only.year} ${era}`;
  } else if (hijriSpanOrder.length > 1) {
    const first = hijriSpanOrder[0];
    const last = hijriSpanOrder[hijriSpanOrder.length - 1];
    hijriSpanLabel =
      first.year === last.year
        ? `${first.monthName} – ${last.monthName} ${last.year} ${era}`
        : `${first.monthName} ${first.year} – ${last.monthName} ${last.year} ${era}`;
  }

  const gregorianMonthLabel = monthHeadingFmt.format(
    new Date(Date.UTC(safeYear, safeMonth - 1, 15, 12, 0, 0)),
  );

  return {
    year: safeYear,
    month: safeMonth,
    daysInMonth,
    timeZone: city.timeZone,
    resolvedMethod,
    gregorianMonthLabel,
    hijriSpanLabel,
    earliestFajr,
    latestMaghrib,
    rows,
  };
}

export function serializeTimetableToCsv(
  timetable,
  { headers, includeSunnah = false, meta = {} } = {},
) {
  const columnHeaders = [
    headers.date,
    headers.day,
    headers.hijri,
    headers.fajr,
    headers.sunrise,
    headers.dhuhr,
    headers.asr,
    headers.maghrib,
    headers.isha,
    ...(includeSunnah ? [headers.middleOfNight, headers.lastThird] : []),
  ];

  const lines = [];

  if (meta.location || meta.authority) {
    const metaRow = [
      meta.brand ?? 'Miqatak',
      meta.location ?? '',
      timetable.gregorianMonthLabel,
      timetable.hijriSpanLabel,
      meta.authority ?? timetable.resolvedMethod,
      meta.madhab ?? '',
      timetable.timeZone,
    ].map(sanitizeCsvCell);
    lines.push(metaRow.join(','));
    lines.push('');
  }

  lines.push(columnHeaders.map(sanitizeCsvCell).join(','));

  for (const row of timetable.rows) {
    const values = [
      row.dateKey,
      row.weekdayShort,
      `${row.hijri.day} ${row.hijri.monthName} ${row.hijri.year}`,
      row.formatted.fajr,
      row.formatted.sunrise,
      row.formatted.dhuhr,
      row.formatted.asr,
      row.formatted.maghrib,
      row.formatted.isha,
      ...(includeSunnah
        ? [row.formatted.middleOfTheNight, row.formatted.lastThirdOfTheNight]
        : []),
    ];
    lines.push(values.map(sanitizeCsvCell).join(','));
  }

  // UTF-8 BOM ensures Arabic characters open cleanly in Microsoft Excel
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

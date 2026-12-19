import { getZonedCalendarDate } from './timezoneFormat.js';

export function getShiftedUtcNoonDate(now, timeZone, dayDelta = 0) {
  const { year, month, day } = getZonedCalendarDate(now, timeZone);
  return new Date(Date.UTC(year, month - 1, day + dayDelta, 12, 0, 0));
}

export function formatZonedGregorianDate(
  now,
  timeZone,
  { locale = 'en', dayOffset = 0 } = {},
) {
  const anchor = getShiftedUtcNoonDate(now, timeZone, dayOffset);
  const intlLocale = locale === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-US';
  return new Intl.DateTimeFormat(intlLocale, {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(anchor);
}

function buildHijriFormatter(locale, calendarId) {
  const base = locale === 'ar' ? 'ar-SA' : 'en';
  const tag = `${base}-u-ca-${calendarId}-nu-latn`;
  return new Intl.DateTimeFormat(tag, {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatZonedHijriDate(
  now,
  timeZone,
  { locale = 'en', dayOffset = 0, hijriOffset = 0 } = {},
) {
  const safeOffset = Math.max(-2, Math.min(2, Math.trunc(hijriOffset || 0)));
  const anchor = getShiftedUtcNoonDate(now, timeZone, dayOffset + safeOffset);

  for (const calendarId of ['islamic-umalqura', 'islamic-civil', 'islamic']) {
    try {
      const formatter = buildHijriFormatter(locale, calendarId);
      const resolved = formatter.resolvedOptions().calendar ?? '';
      if (resolved.startsWith('islamic')) {
        return formatter.format(anchor);
      }
    } catch {
      // Try next Islamic calendar fallback
    }
  }

  return formatZonedGregorianDate(now, timeZone, { locale, dayOffset });
}

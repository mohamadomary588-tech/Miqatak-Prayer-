import {
  ADHAN_PRAYER_KEYS,
  normalizeLeadMinutes,
  toEpochMs,
} from './adhanScheduler.js';

function stripControlChars(input) {
  const str = String(input ?? '');
  let out = '';
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (code === 10 || code === 13 || (code >= 32 && code !== 127)) {
      out += str[i];
    }
  }
  return out;
}

function escapeIcsText(input) {
  return stripControlChars(input)
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function sanitizeUidToken(input) {
  return String(input ?? 'default')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .slice(0, 48);
}

function formatIcsUtc(epochMs) {
  const d = new Date(epochMs);
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${d.getUTCFullYear()}` +
    `${pad(d.getUTCMonth() + 1)}` +
    `${pad(d.getUTCDate())}T` +
    `${pad(d.getUTCHours())}` +
    `${pad(d.getUTCMinutes())}` +
    `${pad(d.getUTCSeconds())}Z`
  );
}

const DEFAULT_PRAYER_LABELS = Object.freeze({
  fajr: 'Fajr',
  dhuhr: 'Dhuhr',
  asr: 'Asr',
  maghrib: 'Maghrib',
  isha: 'Isha',
});

/**
 * Generates an RFC 5545 .ics calendar payload with native OS VALARM triggers
 * for offline / closed-tab lock-screen reminders on iOS, Android, macOS, and Windows.
 */
export function buildPrayerScheduleIcs({
  cityId = 'city',
  cityName = 'Miqatak',
  days = [],
  settings = {},
  prayerLabels = DEFAULT_PRAYER_LABELS,
  generatedAtMs = Date.now(),
}) {
  const adhanEnabled = settings.adhanEnabled !== false;
  const prePrayerAlertEnabled = settings.prePrayerAlertEnabled !== false;
  const leadMinutes = normalizeLeadMinutes(settings.leadMinutes);
  const mutedSet = new Set(Array.isArray(settings.mutedPrayers) ? settings.mutedPrayers : []);

  const dtStamp = formatIcsUtc(Number.isFinite(generatedAtMs) ? generatedAtMs : Date.now());
  const safeCityName = escapeIcsText(cityName);
  const safeCityUid = sanitizeUidToken(cityId);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Miqatak//Prayer Alerts//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:Miqatak — ${safeCityName}`,
  ];

  for (const day of days) {
    if (!day || !day.schedule) continue;
    const safeDateUid = sanitizeUidToken(day.dateKey || 'day');

    for (const prayerKey of ADHAN_PRAYER_KEYS) {
      if (mutedSet.has(prayerKey)) continue;
      const startMs = toEpochMs(day.schedule[prayerKey]);
      if (startMs === null) continue;

      const label = escapeIcsText(
        prayerLabels[prayerKey] || DEFAULT_PRAYER_LABELS[prayerKey] || prayerKey,
      );
      const endMs = startMs + 15 * 60_000;

      lines.push('BEGIN:VEVENT');
      lines.push(
        `UID:miqatak-${safeCityUid}-${safeDateUid}-${prayerKey}@miqatak-prayer.vercel.app`,
      );
      lines.push(`DTSTAMP:${dtStamp}`);
      lines.push(`DTSTART:${formatIcsUtc(startMs)}`);
      lines.push(`DTEND:${formatIcsUtc(endMs)}`);
      lines.push(`SUMMARY:${label} — ${safeCityName}`);
      lines.push(
        `DESCRIPTION:Prayer time reminder from Miqatak (${safeCityName}). Follow your local mosque for official Ihtiyat margins.`,
      );

      if (prePrayerAlertEnabled) {
        lines.push('BEGIN:VALARM');
        lines.push('ACTION:DISPLAY');
        lines.push(`TRIGGER:-PT${leadMinutes}M`);
        lines.push(`DESCRIPTION:${label} in ${leadMinutes} minutes`);
        lines.push('END:VALARM');
      }

      if (adhanEnabled) {
        lines.push('BEGIN:VALARM');
        lines.push('ACTION:DISPLAY');
        lines.push('TRIGGER:PT0M');
        lines.push(`DESCRIPTION:Time for ${label} prayer`);
        lines.push('END:VALARM');
      }

      lines.push('END:VEVENT');
    }
  }

  lines.push('END:VCALENDAR');
  return `${lines.join('\r\n')}\r\n`;
}

import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MUADHIN_ID,
  MUADHIN_CATALOG,
  getAdhanTrackForPrayer,
  getMuadhinById,
} from '../../brain/data/adhan/muadhinCatalog.js';
import {
  ADHAN_PRAYER_KEYS,
  buildAlertEventKey,
  evaluateAdhanTick,
  normalizeLeadMinutes,
  pruneFiredKeys,
} from './adhanScheduler.js';
import { buildPrayerScheduleIcs } from './icsReminderBuilder.js';

const BASE_SCHEDULE = {
  fajr: new Date('2026-12-26T05:15:00.000Z'),
  sunrise: new Date('2026-12-26T06:40:00.000Z'),
  dhuhr: new Date('2026-12-26T12:00:00.000Z'),
  asr: new Date('2026-12-26T15:05:00.000Z'),
  maghrib: new Date('2026-12-26T17:20:00.000Z'),
  isha: new Date('2026-12-26T18:45:00.000Z'),
};

describe('muadhinCatalog', () => {
  it('routes Fajr to dedicated Fajr track when available and falls back safely otherwise', () => {
    const makkahFajr = getAdhanTrackForPrayer('makkah-mulla', 'fajr');
    expect(makkahFajr.isFajrTrack).toBe(true);
    expect(makkahFajr.src).toBe('/audio/adhan/makkah-mulla-fajr.mp3');

    const makkahDhuhr = getAdhanTrackForPrayer('makkah-mulla', 'dhuhr');
    expect(makkahDhuhr.isFajrTrack).toBe(false);
    expect(makkahDhuhr.src).toBe('/audio/adhan/makkah-mulla.mp3');

    const aqsaFajr = getAdhanTrackForPrayer('aqsa-qazzaz', 'fajr');
    expect(aqsaFajr.isFajrTrack).toBe(false);
    expect(aqsaFajr.src).toBe('/audio/adhan/aqsa-qazzaz.mp3');
  });

  it('guards against prototype keys and unknown IDs', () => {
    expect(getMuadhinById('__proto__').id).toBe(DEFAULT_MUADHIN_ID);
    expect(getMuadhinById('constructor').id).toBe(DEFAULT_MUADHIN_ID);
    expect(getMuadhinById('unknown-voice').id).toBe(DEFAULT_MUADHIN_ID);
    expect(MUADHIN_CATALOG.every((m) => m.standardSrc.startsWith('/audio/adhan/'))).toBe(true);
  });
});

describe('adhanScheduler', () => {
  it('never includes sunrise in allowlisted Adhan keys or triggers', () => {
    expect(ADHAN_PRAYER_KEYS).not.toContain('sunrise');

    const atSunrise = evaluateAdhanTick({
      nowMs: BASE_SCHEDULE.sunrise.getTime() + 1_000,
      schedule: BASE_SCHEDULE,
      cityId: 'damascus',
      dateKey: '2026-12-26',
    });
    expect(atSunrise).toBeNull();

    const beforeSunrise = evaluateAdhanTick({
      nowMs: BASE_SCHEDULE.sunrise.getTime() - 10 * 60_000,
      schedule: BASE_SCHEDULE,
      cityId: 'damascus',
      dateKey: '2026-12-26',
      settings: { leadMinutes: 15 },
    });
    expect(beforeSunrise).toBeNull();
  });

  it('fires pre-prayer alert inside the 15-30 minute window and deduplicates', () => {
    const fired = new Set();
    const nowMs = BASE_SCHEDULE.dhuhr.getTime() - 20 * 60_000;

    const first = evaluateAdhanTick({
      nowMs,
      schedule: BASE_SCHEDULE,
      cityId: 'damascus',
      dateKey: '2026-12-26',
      settings: { leadMinutes: 25 },
      firedKeys: fired,
    });

    expect(first).not.toBeNull();
    expect(first.type).toBe('pre');
    expect(first.prayerKey).toBe('dhuhr');
    expect(first.leadMinutes).toBe(25);

    fired.add(first.eventKey);

    const second = evaluateAdhanTick({
      nowMs: nowMs + 5_000,
      schedule: BASE_SCHEDULE,
      cityId: 'damascus',
      dateKey: '2026-12-26',
      settings: { leadMinutes: 25 },
      firedKeys: fired,
    });
    expect(second).toBeNull();
  });

  it('fires exact Adhan within the 90s catch-up grace window and suppresses stale wakeups', () => {
    const insideGrace = evaluateAdhanTick({
      nowMs: BASE_SCHEDULE.asr.getTime() + 45_000,
      schedule: BASE_SCHEDULE,
      cityId: 'damascus',
      dateKey: '2026-12-26',
    });
    expect(insideGrace?.type).toBe('adhan');
    expect(insideGrace?.prayerKey).toBe('asr');

    const staleWakeup = evaluateAdhanTick({
      nowMs: BASE_SCHEDULE.asr.getTime() + 120_000,
      schedule: BASE_SCHEDULE,
      cityId: 'damascus',
      dateKey: '2026-12-26',
    });
    expect(staleWakeup).toBeNull();
  });

  it('respects muted prayers, disabled toggles, and lead minute allowlist', () => {
    expect(normalizeLeadMinutes(30)).toBe(30);
    expect(normalizeLeadMinutes(999)).toBe(15);

    const muted = evaluateAdhanTick({
      nowMs: BASE_SCHEDULE.maghrib.getTime(),
      schedule: BASE_SCHEDULE,
      cityId: 'damascus',
      dateKey: '2026-12-26',
      settings: { mutedPrayers: ['maghrib'] },
    });
    expect(muted).toBeNull();

    const disabledAdhan = evaluateAdhanTick({
      nowMs: BASE_SCHEDULE.maghrib.getTime(),
      schedule: BASE_SCHEDULE,
      cityId: 'damascus',
      dateKey: '2026-12-26',
      settings: { adhanEnabled: false },
    });
    expect(disabledAdhan).toBeNull();
  });

  it('prunes old fired keys across day rollovers to avoid memory growth', () => {
    const kOld = buildAlertEventKey({
      cityId: 'damascus',
      dateKey: '2026-12-24',
      prayerKey: 'fajr',
      type: 'adhan',
    });
    const kToday = buildAlertEventKey({
      cityId: 'damascus',
      dateKey: '2026-12-26',
      prayerKey: 'fajr',
      type: 'adhan',
    });

    const pruned = pruneFiredKeys(new Set([kOld, kToday]), ['2026-12-25', '2026-12-26']);
    expect(pruned.has(kOld)).toBe(false);
    expect(pruned.has(kToday)).toBe(true);
  });
});

describe('icsReminderBuilder', () => {
  it('builds RFC 5545 calendar events excluding sunrise and escaping injection payloads', () => {
    const ics = buildPrayerScheduleIcs({
      cityId: 'damascus-sy',
      cityName: 'Damascus; Test\nINJECTED:1',
      days: [{ dateKey: '2026-12-26', schedule: BASE_SCHEDULE }],
      settings: { adhanEnabled: true, prePrayerAlertEnabled: true, leadMinutes: 20 },
      generatedAtMs: Date.parse('2026-12-26T00:00:00.000Z'),
    });

    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(5);
    expect(ics).not.toContain('sunrise');
    expect(ics).toContain('TRIGGER:-PT20M');
    expect(ics).toContain('TRIGGER:PT0M');
    expect(ics).toContain('Damascus\\; Test\\nINJECTED:1');
  });
});

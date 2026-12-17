import { describe, expect, it } from 'vitest';
import { SEED_CITIES } from '@brain/data/seedCities.js';
import {
  computeCityPrayerSnapshot,
  computeDailyPrayerSchedule,
} from './prayerEngine.js';

describe('prayerEngine', () => {
  it('computes valid next prayer and Qibla bearing for all 8 seed cities in Auto mode', () => {
    const fixedNow = new Date('2026-12-16T20:00:00.000Z');

    for (const city of SEED_CITIES) {
      const snapshot = computeCityPrayerSnapshot(city, {
        now: fixedNow,
        calculationMethod: 'Auto',
        madhab: 'shafi',
        locale: 'en',
        timeFormat: '12h',
      });

      expect(snapshot.resolvedMethod).toBe(city.defaultMethod);
      expect(snapshot.nextPrayerKey).toBeTruthy();
      expect(snapshot.nextPrayerDate instanceof Date).toBe(true);
      expect(Number.isNaN(snapshot.nextPrayerDate.getTime())).toBe(false);
      expect(snapshot.nextPrayerDate.getTime()).toBeGreaterThan(fixedNow.getTime());
      expect(snapshot.qiblaDegrees).toBeGreaterThanOrEqual(0);
      expect(snapshot.qiblaDegrees).toBeLessThanOrEqual(360);
    }
  });

  it('rolls over cleanly to tomorrow Fajr after local Isha across timezones', () => {
    const muscat = SEED_CITIES.find((c) => c.id === 'muscat');
    const lateNightMuscat = new Date('2026-12-16T19:30:00.000Z');
    const snapshot = computeCityPrayerSnapshot(muscat, { now: lateNightMuscat });

    expect(snapshot.nextPrayerKey).toBe('fajr');
    expect(snapshot.isTomorrowFajr).toBe(true);
    expect(snapshot.nextPrayerDate.getTime()).toBeGreaterThan(lateNightMuscat.getTime());
  });

  it('computes accurate pre-Fajr window without falsely marking today Isha as current', () => {
    const damascus = SEED_CITIES.find((c) => c.id === 'damascus');
    // 00:15 Asia/Damascus (UTC+3) = 21:15 UTC previous evening
    const preFajr = new Date('2026-12-16T21:15:00.000Z');
    const schedule = computeDailyPrayerSchedule(damascus, { now: preFajr });

    expect(schedule.currentPrayerKey).toBe('isha');
    expect(schedule.nextPrayerKey).toBe('fajr');
    expect(schedule.isTomorrowFajr).toBe(false);
    expect(schedule.progressRatio).toBeGreaterThan(0);
    expect(schedule.progressRatio).toBeLessThan(1);

    const fajrRow = schedule.entries.find((e) => e.key === 'fajr');
    const ishaRow = schedule.entries.find((e) => e.key === 'isha');
    expect(fajrRow.status).toBe('next');
    expect(ishaRow.status).toBe('upcoming');
  });

  it('computes accurate post-Isha and day-offset schedules', () => {
    const makkah = SEED_CITIES.find((c) => c.id === 'makkah');
    // 23:30 Asia/Riyadh (UTC+3) = 20:30 UTC
    const postIsha = new Date('2026-12-16T20:30:00.000Z');
    const todaySchedule = computeDailyPrayerSchedule(makkah, { now: postIsha });

    expect(todaySchedule.isTomorrowFajr).toBe(true);
    expect(todaySchedule.nextPrayerKey).toBe('fajr');
    expect(todaySchedule.entries.find((e) => e.key === 'isha').status).toBe('current');
    expect(todaySchedule.progressRatio).toBeGreaterThan(0);
    expect(todaySchedule.progressRatio).toBeLessThan(1);

    const yesterday = computeDailyPrayerSchedule(makkah, { now: postIsha, dayOffset: -1 });
    expect(yesterday.entries.every((e) => e.status === 'passed')).toBe(true);

    const tomorrow = computeDailyPrayerSchedule(makkah, { now: postIsha, dayOffset: 1 });
    expect(tomorrow.entries.every((e) => e.status === 'upcoming')).toBe(true);
  });

  it('handles high-latitude summer solstice cities without invalid dates', () => {
    const london = {
      id: 'geo-2643743',
      name: { en: 'London', ar: 'لندن' },
      country: { en: 'United Kingdom', ar: 'المملكة المتحدة' },
      lat: 51.5074,
      lng: -0.1278,
      timeZone: 'Europe/London',
      defaultMethod: 'MoonsightingCommittee',
      source: 'global',
    };
    const summerSolstice = new Date('2026-06-21T12:00:00.000Z');
    const snapshot = computeCityPrayerSnapshot(london, {
      now: summerSolstice,
      calculationMethod: 'Auto',
    });

    expect(snapshot.resolvedMethod).toBe('MoonsightingCommittee');
    for (const time of Object.values(snapshot.times)) {
      expect(Number.isNaN(time.getTime())).toBe(false);
    }
  });
});

import { describe, expect, it } from 'vitest';
import {
  formatZonedGregorianDate,
  formatZonedHijriDate,
  getShiftedUtcNoonDate,
} from './hijriDate.js';

describe('hijriDate', () => {
  it('resolves distinct local dates across positive and negative timezones at the same UTC instant', () => {
    // 2026-12-16 21:30 UTC -> Dec 17 in Asia/Muscat (UTC+4), Dec 16 in America/New_York (UTC-5)
    const instant = new Date('2026-12-16T21:30:00.000Z');
    const muscatAnchor = getShiftedUtcNoonDate(instant, 'Asia/Muscat', 0);
    const nyAnchor = getShiftedUtcNoonDate(instant, 'America/New_York', 0);

    expect(muscatAnchor.getUTCDate()).toBe(17);
    expect(nyAnchor.getUTCDate()).toBe(16);
  });

  it('applies hijriOffset (-2 to +2) independently of Gregorian formatting', () => {
    const instant = new Date('2026-12-16T12:00:00.000Z');
    const baseGreg = formatZonedGregorianDate(instant, 'Asia/Riyadh', { locale: 'en' });
    const hijriZero = formatZonedHijriDate(instant, 'Asia/Riyadh', {
      locale: 'en',
      hijriOffset: 0,
    });
    const hijriPlusOne = formatZonedHijriDate(instant, 'Asia/Riyadh', {
      locale: 'en',
      hijriOffset: 1,
    });
    const hijriMinusOne = formatZonedHijriDate(instant, 'Asia/Riyadh', {
      locale: 'en',
      hijriOffset: -1,
    });

    expect(baseGreg).toContain('2026');
    expect(hijriZero).toBeTruthy();
    expect(hijriPlusOne).not.toBe(hijriZero);
    expect(hijriMinusOne).not.toBe(hijriZero);
  });

  it('formats Arabic Hijri and Gregorian dates cleanly with Latin numerals', () => {
    const instant = new Date('2026-12-16T12:00:00.000Z');
    const gregAr = formatZonedGregorianDate(instant, 'Asia/Damascus', { locale: 'ar' });
    const hijriAr = formatZonedHijriDate(instant, 'Asia/Damascus', {
      locale: 'ar',
      hijriOffset: 0,
    });

    expect(gregAr).toContain('2026');
    expect(hijriAr.length).toBeGreaterThan(5);
  });
});

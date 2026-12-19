import { describe, expect, it } from "vitest";
import {
  buildCalendarMonthGrid,
  convertGregorianToHijri,
  convertHijriToGregorian,
  findUpcomingObservances,
  getDayDifference,
  getTodayYmdInZone,
} from "./hijriCalendarEngine.js";

describe("hijriCalendarEngine", () => {
  it("marks Today accurately across distinct IANA timezones at a UTC midnight boundary", () => {
    // 2026-12-16 21:30 UTC -> Dec 17 in Asia/Muscat, Dec 16 in America/New_York
    const instant = new Date("2026-12-16T21:30:00.000Z");
    const muscatToday = getTodayYmdInZone(instant, "Asia/Muscat");
    const nyToday = getTodayYmdInZone(instant, "America/New_York");

    const muscatGrid = buildCalendarMonthGrid({
      year: 2026,
      month: 12,
      weekStart: 6,
      todayYmd: muscatToday,
      locale: "ar",
    });
    const nyGrid = buildCalendarMonthGrid({
      year: 2026,
      month: 12,
      weekStart: 0,
      todayYmd: nyToday,
      locale: "en",
    });

    expect(muscatGrid.cells.find((c) => c.isToday)?.dateKey).toBe("2026-12-17");
    expect(nyGrid.cells.find((c) => c.isToday)?.dateKey).toBe("2026-12-16");
  });

  it("builds aligned 7-column grids for leap-year February and Saturday/Sunday/Monday week starts", () => {
    for (const weekStart of [6, 0, 1]) {
      const leapGrid = buildCalendarMonthGrid({
        year: 2028,
        month: 2,
        weekStart,
        todayYmd: { year: 2028, month: 2, day: 29 },
        locale: "en",
      });

      expect(leapGrid.cells.length % 7).toBe(0);
      expect(leapGrid.weekdayHeaders[0].weekdayIndex).toBe(weekStart);
      expect(leapGrid.cells[0].gregorian.weekday).toBe(weekStart);

      const inMonth = leapGrid.cells.filter((c) => c.isCurrentMonth);
      expect(inMonth).toHaveLength(29);
      expect(inMonth[28].dateKey).toBe("2028-02-29");
      expect(inMonth[28].isToday).toBe(true);
    }
  });

  it("round-trips Gregorian <-> Hijri dates accurately with hijriOffset applied", () => {
    for (const hijriOffset of [-1, 0, 1]) {
      const toHijri = convertGregorianToHijri("2026-12-17", {
        locale: "en",
        hijriOffset,
      });
      expect(toHijri.valid).toBe(true);

      const backToGreg = convertHijriToGregorian(
        {
          year: toHijri.hijri.year,
          month: toHijri.hijri.month,
          day: toHijri.hijri.day,
        },
        { locale: "en", hijriOffset },
      );

      expect(backToGreg.valid).toBe(true);
      expect(backToGreg.dateKey).toBe("2026-12-17");
    }
  });

  it("rejects out-of-range Gregorian inputs and nonexistent day 30 on 29-day Hijri months", () => {
    expect(convertGregorianToHijri("1900-01-01").valid).toBe(false);
    expect(convertGregorianToHijri("2026-02-30").valid).toBe(false);

    // Verify at least one month in 1448 AH has 29 days and safely returns valid: false for day 30
    const thirtyDayChecks = Array.from(
      { length: 12 },
      (_, idx) =>
        convertHijriToGregorian({ year: 1448, month: idx + 1, day: 30 }).valid,
    );
    expect(thirtyDayChecks.includes(false)).toBe(true);
    expect(thirtyDayChecks.includes(true)).toBe(true);
  });

  it("finds all 7 upcoming Islamic observances sorted chronologically with valid day deltas", () => {
    const today = { year: 2026, month: 12, day: 17 };
    const upcoming = findUpcomingObservances(today, {
      locale: "en",
      hijriOffset: 0,
    });

    expect(upcoming).toHaveLength(7);
    for (let i = 1; i < upcoming.length; i += 1) {
      expect(upcoming[i].daysRemaining).toBeGreaterThanOrEqual(
        upcoming[i - 1].daysRemaining,
      );
    }
    expect(getDayDifference(today, upcoming[0].gregorian)).toBe(
      upcoming[0].daysRemaining,
    );
  });
});

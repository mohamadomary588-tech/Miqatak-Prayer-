import { describe, expect, it } from "vitest";
import { SEED_CITIES } from "@brain/data/seedCities.js";
import {
  buildMonthlyTimetable,
  buildTimetableCsvFilename,
  sanitizeCsvCell,
  serializeTimetableToCsv,
} from "./monthlyTimetableEngine.js";

const CSV_HEADERS = {
  date: "Date",
  day: "Day",
  hijri: "Hijri",
  fajr: "Fajr",
  sunrise: "Sunrise",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
  middleOfNight: "Middle of Night",
  lastThird: "Last Third",
};

describe("monthlyTimetableEngine", () => {
  it("computes 29 rows for leap-year February 2028 and 31 rows for December 2026", () => {
    const makkah = SEED_CITIES.find((c) => c.id === "makkah");

    const febLeap = buildMonthlyTimetable(makkah, {
      year: 2028,
      month: 2,
      todayYmd: { year: 2028, month: 2, day: 29 },
      locale: "en",
    });
    expect(febLeap.daysInMonth).toBe(29);
    expect(febLeap.rows).toHaveLength(29);
    expect(febLeap.rows[28].dateKey).toBe("2028-02-29");
    expect(febLeap.rows[28].isToday).toBe(true);

    const dec = buildMonthlyTimetable(makkah, {
      year: 2026,
      month: 12,
      locale: "ar",
    });
    expect(dec.daysInMonth).toBe(31);
    expect(dec.rows).toHaveLength(31);
    expect(dec.hijriSpanLabel).toContain("هـ");
  });

  it("identifies true earliest Fajr and latest Maghrib by local clock minutes", () => {
    const damascus = SEED_CITIES.find((c) => c.id === "damascus");
    // In May in the Northern Hemisphere, Fajr gets earlier through the month and Maghrib gets later
    const may = buildMonthlyTimetable(damascus, {
      year: 2026,
      month: 5,
      locale: "en",
      timeFormat: "24h",
    });

    expect(may.earliestFajr.day).toBeGreaterThan(20);
    expect(may.latestMaghrib.day).toBeGreaterThan(20);
    expect(may.earliestFajr.formattedTime).toBeTruthy();
    expect(may.latestMaghrib.formattedTime).toBeTruthy();
  });

  it("neutralizes OWASP CSV formula injection payloads and escapes RFC 4180 delimiters", () => {
    expect(sanitizeCsvCell("=cmd|' /C calc'!A0")).toBe(
      "\"'=cmd|' /C calc'!A0\"",
    );
    expect(sanitizeCsvCell("+SUM(A1:A5)")).toBe("'+SUM(A1:A5)");
    expect(sanitizeCsvCell("-1+1")).toBe("'-1+1");
    expect(sanitizeCsvCell('@IMPORTXML("http://evil")')).toBe(
      '"\'@IMPORTXML(""http://evil"")"',
    );
    expect(sanitizeCsvCell("  =1+1")).toBe("'  =1+1");
    expect(sanitizeCsvCell("\t=1+1")).toBe("'\t=1+1");
    expect(sanitizeCsvCell("Damascus, Syria")).toBe('"Damascus, Syria"');
    expect(sanitizeCsvCell("05:14 AM")).toBe("05:14 AM");
  });

  it("serializes UTF-8 BOM CSV with optional Sunnah columns and neutralized malicious metadata", () => {
    const muscat = SEED_CITIES.find((c) => c.id === "muscat");
    const timetable = buildMonthlyTimetable(muscat, {
      year: 2026,
      month: 12,
      locale: "en",
    });

    const csv = serializeTimetableToCsv(timetable, {
      headers: CSV_HEADERS,
      includeSunnah: true,
      meta: {
        brand: "Miqatak",
        location: '=HYPERLINK("https://evil.example","Click")',
        authority: "Umm Al-Qura",
        madhab: "Shafi",
      },
    });

    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain('"\'=HYPERLINK(""https://evil.example"",""Click"")"');
    expect(csv).toContain("Middle of Night,Last Third");

    const lines = csv.trim().split("\r\n");
    // 1 meta line + 1 blank line + 1 header line + 31 data rows = 34 lines
    expect(lines).toHaveLength(34);
  });

  it("builds safe filesystem slugs for CSV export filenames", () => {
    expect(
      buildTimetableCsvFilename({ id: "../evil/city name!" }, 2026, 4),
    ).toBe("miqatak-evil-city-name-2026-04.csv");
    expect(buildTimetableCsvFilename({ id: "muscat" }, 2026, 12)).toBe(
      "miqatak-muscat-2026-12.csv",
    );
  });
});

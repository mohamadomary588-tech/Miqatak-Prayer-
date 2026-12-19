import { describe, expect, it } from "vitest";
import { SEED_CITIES } from "@brain/data/seedCities.js";
import { computeSunnahSchedule } from "./sunnahTimesEngine.js";

describe("sunnahTimesEngine", () => {
  it("anchors pre-Fajr hours (02:30 local) to yesterday Maghrib -> today Fajr and detects Last Third", () => {
    const damascus = SEED_CITIES.find((c) => c.id === "damascus");
    // 02:30 Asia/Damascus (UTC+3) = 23:30 UTC previous evening
    const preFajr = new Date("2026-12-16T23:30:00.000Z");
    const result = computeSunnahSchedule(damascus, {
      now: preFajr,
      locale: "en",
      timeFormat: "24h",
    });

    expect(result.isPreFajrNight).toBe(true);
    expect(result.isDuringNight).toBe(true);
    expect(result.activePhase.key).toBe("lastThird");
    expect(result.activePhase.kind).toBe("voluntary");
    expect(result.nightProgressRatio).toBeGreaterThan(0.6);
    expect(result.nightProgressRatio).toBeLessThan(1);

    const lastThirdCard = result.voluntaryWindows.find(
      (w) => w.id === "lastThird",
    );
    expect(lastThirdCard.status).toBe("active");
    expect(result.nightMilestones.maghrib.time.getTime()).toBeLessThan(
      preFajr.getTime(),
    );
    expect(result.nightMilestones.fajr.time.getTime()).toBeGreaterThan(
      preFajr.getTime(),
    );
  });

  it("detects active Duha window at 09:30 local time and orders night milestones strictly", () => {
    const makkah = SEED_CITIES.find((c) => c.id === "makkah");
    // 09:30 Asia/Riyadh (UTC+3) = 06:30 UTC
    const morning = new Date("2026-12-17T06:30:00.000Z");
    const result = computeSunnahSchedule(makkah, {
      now: morning,
      locale: "en",
    });

    expect(result.isPreFajrNight).toBe(false);
    expect(result.isDuringNight).toBe(false);
    expect(result.activePhase.key).toBe("duha");
    expect(result.voluntaryWindows.find((w) => w.id === "duha").status).toBe(
      "active",
    );

    const m = result.nightMilestones;
    expect(m.maghrib.time.getTime()).toBeLessThan(
      m.firstThirdEnd.time.getTime(),
    );
    expect(m.firstThirdEnd.time.getTime()).toBeLessThanOrEqual(
      m.middleOfTheNight.time.getTime(),
    );
    expect(m.middleOfTheNight.time.getTime()).toBeLessThanOrEqual(
      m.lastThirdOfTheNight.time.getTime(),
    );
    expect(m.lastThirdOfTheNight.time.getTime()).toBeLessThan(
      m.fajr.time.getTime(),
    );
  });

  it("detects prohibited solar-zenith window right before Dhuhr and marks past/future day offsets accurately", () => {
    const muscat = SEED_CITIES.find((c) => c.id === "muscat");
    const middayProbe = new Date("2026-12-17T07:00:00.000Z");
    const base = computeSunnahSchedule(muscat, { now: middayProbe });
    const zenith = base.prohibitedWindows.find((w) => w.id === "zenith");

    // Step 2 minutes inside the zenith prohibited window
    const insideZenith = new Date(zenith.start.getTime() + 2 * 60_000);
    const activeZenith = computeSunnahSchedule(muscat, { now: insideZenith });
    expect(activeZenith.activePhase.key).toBe("prohibitedZenith");
    expect(activeZenith.activePhase.kind).toBe("prohibited");
    expect(
      activeZenith.prohibitedWindows.find((w) => w.id === "zenith").status,
    ).toBe("active");

    const yesterday = computeSunnahSchedule(muscat, {
      now: middayProbe,
      dayOffset: -1,
    });
    expect(yesterday.activePhase).toBeNull();
    expect(yesterday.voluntaryWindows.every((w) => w.status === "passed")).toBe(
      true,
    );
    expect(
      yesterday.prohibitedWindows.every((w) => w.status === "passed"),
    ).toBe(true);

    const tomorrow = computeSunnahSchedule(muscat, {
      now: middayProbe,
      dayOffset: 1,
    });
    expect(
      tomorrow.voluntaryWindows.every((w) => w.status === "upcoming"),
    ).toBe(true);
    expect(
      tomorrow.prohibitedWindows.every((w) => w.status === "upcoming"),
    ).toBe(true);
  });

  it("handles high-latitude summer solstice without NaN timestamps or inverted night spans", () => {
    const london = {
      id: "geo-2643743",
      name: { en: "London", ar: "لندن" },
      country: { en: "United Kingdom", ar: "المملكة المتحدة" },
      lat: 51.5074,
      lng: -0.1278,
      timeZone: "Europe/London",
      defaultMethod: "MoonsightingCommittee",
      source: "global",
    };
    const solstice = new Date("2026-06-21T22:30:00.000Z");
    const result = computeSunnahSchedule(london, {
      now: solstice,
      calculationMethod: "Auto",
    });

    expect(result.nightDurationMs).toBeGreaterThan(0);
    expect(result.daylightDurationMs).toBeGreaterThan(0);
    for (const milestone of Object.values(result.nightMilestones)) {
      expect(Number.isNaN(milestone.time.getTime())).toBe(false);
    }
  });
});

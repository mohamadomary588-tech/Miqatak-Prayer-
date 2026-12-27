import { describe, expect, it } from "vitest";
import ar from "../../brain/i18n/ar.json";
import en from "../../brain/i18n/en.json";
import { evaluateReliabilityState } from "./nativeReliabilityTracker.js";

describe("evaluateReliabilityState", () => {
  it("auto-opens on fresh Android install when all 3 pillars are pending", () => {
    const res = evaluateReliabilityState(
      {
        supported: true,
        notificationsEnabled: false,
        batteryOptimizationIgnored: false,
        oemRequiresAutoStart: true,
      },
      {
        onboardingDismissedAt: null,
        autoStartOpened: false,
        autoStartConfirmed: false,
        skippedPillars: [],
      },
    );

    expect(res.allReady).toBe(false);
    expect(res.completedCount).toBe(0);
    expect(res.missingPillars).toEqual([
      "notifications",
      "batteryOptimization",
      "autoStart",
    ]);
    expect(res.shouldAutoOpenModal).toBe(true);
  });

  it("tracks skipped pillars accurately and keeps allReady false", () => {
    const res = evaluateReliabilityState(
      {
        supported: true,
        notificationsEnabled: true,
        batteryOptimizationIgnored: false,
        oemRequiresAutoStart: true,
      },
      {
        onboardingDismissedAt: 1700000000000,
        autoStartOpened: false,
        autoStartConfirmed: false,
        skippedPillars: ["batteryOptimization", "autoStart"],
      },
    );

    expect(res.allReady).toBe(false);
    expect(res.completedCount).toBe(1);
    expect(res.pillars.notifications).toBe("granted");
    expect(res.pillars.batteryOptimization).toBe("skipped");
    expect(res.pillars.autoStart).toBe("skipped");
    expect(res.skippedPillars).toEqual(["batteryOptimization", "autoStart"]);
    expect(res.shouldAutoOpenModal).toBe(false);
  });

  it("marks allReady true when OS verifies notifications & battery and user confirms auto-start", () => {
    const res = evaluateReliabilityState(
      {
        supported: true,
        notificationsEnabled: true,
        batteryOptimizationIgnored: true,
        oemRequiresAutoStart: true,
      },
      {
        onboardingDismissedAt: null,
        autoStartOpened: true,
        autoStartConfirmed: true,
        skippedPillars: [],
      },
    );

    expect(res.allReady).toBe(true);
    expect(res.completedCount).toBe(3);
    expect(res.missingPillars).toEqual([]);
    expect(res.shouldAutoOpenModal).toBe(false);
  });

  it("auto-resolves autoStart as not_required on non-aggressive stock Android", () => {
    const res = evaluateReliabilityState(
      {
        supported: true,
        notificationsEnabled: true,
        batteryOptimizationIgnored: true,
        oemRequiresAutoStart: false,
      },
      {
        onboardingDismissedAt: null,
        autoStartOpened: false,
        autoStartConfirmed: false,
        skippedPillars: [],
      },
    );

    expect(res.pillars.autoStart).toBe("not_required");
    expect(res.allReady).toBe(true);
    expect(res.completedCount).toBe(3);
  });
});

describe("nativeSetup i18n parity", () => {
  it("has non-empty EN and AR strings for every nativeSetup key", () => {
    const enKeys = Object.keys(en.nativeSetup || {});
    const arKeys = Object.keys(ar.nativeSetup || {});
    expect(enKeys.length).toBeGreaterThan(20);
    expect(enKeys.sort()).toEqual(arKeys.sort());
    for (const key of enKeys) {
      expect(en.nativeSetup[key].trim().length).toBeGreaterThan(0);
      expect(ar.nativeSetup[key].trim().length).toBeGreaterThan(0);
    }
  });
});

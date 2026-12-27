import { describe, expect, it } from "vitest";
import ar from "../../brain/i18n/ar.json";
import en from "../../brain/i18n/en.json";
import { mapGeolocationErrorCode } from "../services/geolocationService.js";

const REQUIRED_NATIVE_ADHAN_KEYS = [
  "nativeAlarmsTitle",
  "nativeAlarmsDesc",
  "nativeActiveBadge",
  "nativeScheduledSummary",
  "nativeNextAlert",
  "nativeEnableBtn",
  "nativeExactAlarmBtn",
  "nativeTestBtn",
  "nativeTestTitle",
  "nativeTestBody",
  "nativeTestScheduled",
  "nativeTestFailed",
  "nativeBatteryHint",
];

describe("native Adhan i18n coverage", () => {
  it("defines every native Adhan settings key with non-empty EN and AR copy", () => {
    for (const key of REQUIRED_NATIVE_ADHAN_KEYS) {
      expect(typeof en.adhan?.[key]).toBe("string");
      expect(en.adhan[key].trim().length).toBeGreaterThan(0);
      expect(typeof ar.adhan?.[key]).toBe("string");
      expect(ar.adhan[key].trim().length).toBeGreaterThan(0);
    }
  });
});

describe("native Capacitor geolocation error mapping", () => {
  it("maps string permission, timeout, and disabled-service errors cleanly", () => {
    expect(
      mapGeolocationErrorCode({
        message: "User denied location permission",
      }),
    ).toBe("denied");
    expect(
      mapGeolocationErrorCode({
        message: "Location request timed out",
      }),
    ).toBe("timeout");
    expect(
      mapGeolocationErrorCode({
        message: "Location services are not enabled",
      }),
    ).toBe("unavailable");
  });
});

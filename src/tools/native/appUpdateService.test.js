import { describe, expect, it } from "vitest";
import ar from "../../brain/i18n/ar.json";
import en from "../../brain/i18n/en.json";
import {
  appUpdateManifestSchema,
  evaluateUpdateRequirement,
} from "./appUpdateService.js";

const SAMPLE_MANIFEST = {
  schemaVersion: 1,
  platform: "android",
  latestVersionName: "2.0.1",
  latestVersionCode: 20001,
  minSupportedVersionCode: 20001,
  forceUpdate: true,
  releasedAt: "2026-12-27T18:00:00Z",
  apkUrl:
    "https://github.com/mohamadomary588-tech/Miqatak-Prayer-/releases/download/v2.0.1/miqatak-v2.0.1-release.apk",
  apkSha256: "a".repeat(64),
  apkSizeBytes: 18_000_000,
  title: { en: "Miqatak v2.0.1", ar: "ميقاتك v2.0.1" },
  changelog: { en: ["Improved Adhan"], ar: ["تحسين الأذان"] },
};

describe("appUpdateManifestSchema", () => {
  it("accepts trusted GitHub Release APK URLs and rejects untrusted hosts", () => {
    expect(appUpdateManifestSchema.safeParse(SAMPLE_MANIFEST).success).toBe(
      true,
    );
    expect(
      appUpdateManifestSchema.safeParse({
        ...SAMPLE_MANIFEST,
        apkUrl: "https://evil.example.com/miqatak.apk",
      }).success,
    ).toBe(false);
  });
});

describe("evaluateUpdateRequirement", () => {
  it("locks app when installedVersionCode is older than latestVersionCode under forceUpdate", () => {
    expect(evaluateUpdateRequirement(20000, SAMPLE_MANIFEST)).toEqual({
      updateAvailable: true,
      mustBlockApp: true,
    });
  });

  it("allows app to open when installedVersionCode matches latestVersionCode", () => {
    expect(evaluateUpdateRequirement(20001, SAMPLE_MANIFEST)).toEqual({
      updateAvailable: false,
      mustBlockApp: false,
    });
  });
});

describe("appUpdate i18n parity", () => {
  it("defines matching non-empty EN and AR keys", () => {
    const enKeys = Object.keys(en.appUpdate || {}).sort();
    const arKeys = Object.keys(ar.appUpdate || {}).sort();
    expect(enKeys.length).toBeGreaterThan(8);
    expect(enKeys).toEqual(arKeys);
    for (const k of enKeys) {
      expect(en.appUpdate[k].trim().length).toBeGreaterThan(0);
      expect(ar.appUpdate[k].trim().length).toBeGreaterThan(0);
    }
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  extractFieldErrors,
  feedbackFormSchema,
  timingDiscrepancySchema,
} from "../schemas/contactSchemas.js";
import {
  MAX_MAILTO_URI_LENGTH,
  buildDiagnosticSnapshot,
  buildDiscrepancyReport,
  buildFeedbackReport,
  buildSafeMailtoUri,
  computeMinuteDifference,
  resolveContactEmail,
  roundCoordinateForPrivacy,
  sanitizeSingleLine,
} from "./contactReportBuilder.js";

describe("contactSchemas & contactReportBuilder", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reads VITE_CONTACT_EMAIL deterministically when called with zero arguments", () => {
    vi.stubEnv("VITE_CONTACT_EMAIL", "support@miqatak.app");
    expect(resolveContactEmail()).toBe("support@miqatak.app");

    vi.stubEnv("VITE_CONTACT_EMAIL", "  ");
    expect(resolveContactEmail()).toBeNull();

    vi.stubEnv("VITE_CONTACT_EMAIL", "invalid-email");
    expect(resolveContactEmail()).toBeNull();
  });

  it("validates explicit contact email arguments strictly without falling back to env", () => {
    vi.stubEnv("VITE_CONTACT_EMAIL", "env-fallback@example.com");

    expect(resolveContactEmail("support@miqatak.app")).toBe(
      "support@miqatak.app",
    );
    expect(resolveContactEmail("  hello@example.com  ")).toBe(
      "hello@example.com",
    );
    expect(resolveContactEmail("")).toBeNull();
    expect(resolveContactEmail(undefined)).toBeNull();
    expect(resolveContactEmail(null)).toBeNull();
    expect(resolveContactEmail("bad@example.com?bcc=evil@x.com")).toBeNull();
    expect(resolveContactEmail("not-an-email")).toBeNull();
  });

  it("strips CRLF and control characters from subjects while preserving Arabic text", () => {
    const dirty = "ميقاتك\r\nBcc: attacker@evil.com\t\u0007 تقرير";
    const clean = sanitizeSingleLine(dirty, 120);
    expect(clean).not.toContain("\r");
    expect(clean).not.toContain("\n");
    expect(clean).toContain("ميقاتك");
    expect(clean).toContain("تقرير");
  });

  it("rounds coordinates to 2 decimal places (~1.1 km) for privacy", () => {
    expect(roundCoordinateForPrivacy(33.5138073)).toBe(33.51);
    expect(roundCoordinateForPrivacy(-0.1277583)).toBe(-0.13);
    expect(roundCoordinateForPrivacy("invalid")).toBeNull();
  });

  it("computes accurate prayer minute differences including midnight wrap-around", () => {
    expect(computeMinuteDifference("05:10", "05:14")).toBe(4);
    expect(computeMinuteDifference("05:10", "05:06")).toBe(-4);
    expect(computeMinuteDifference("12:00", "12:00")).toBe(0);
    // Late night wrap: Miqatak 23:58 vs Observed 00:03 => +5 min
    expect(computeMinuteDifference("23:58", "00:03")).toBe(5);
    // Early morning wrap: Miqatak 00:02 vs Observed 23:59 => -3 min
    expect(computeMinuteDifference("00:02", "23:59")).toBe(-3);
    expect(computeMinuteDifference("25:99", "05:00")).toBeNull();
  });

  it("returns symbolic field error keys for invalid feedback and discrepancy submissions", () => {
    const badFeedback = feedbackFormSchema.safeParse({
      topic: "general",
      subject: "Hi",
      message: "Short",
      replyEmail: "bad-email",
    });
    expect(badFeedback.success).toBe(false);
    const fbErrors = extractFieldErrors(badFeedback.error);
    expect(fbErrors.subject).toBe("subjectTooShort");
    expect(fbErrors.message).toBe("messageTooShort");
    expect(fbErrors.replyEmail).toBe("invalidEmail");

    const badDiscrepancy = timingDiscrepancySchema.safeParse({
      prayer: "fajr",
      cityLabel: "A",
      dateIso: "19-12-2026",
      miqatakTime: "5:00",
      observedTime: "05:10",
      sourceType: "localMosque",
      sourceDetails: "No",
    });
    expect(badDiscrepancy.success).toBe(false);
    const dErrors = extractFieldErrors(badDiscrepancy.error);
    expect(dErrors.cityLabel).toBe("cityTooShort");
    expect(dErrors.dateIso).toBe("invalidDate");
    expect(dErrors.miqatakTime).toBe("invalidTime");
    expect(dErrors.sourceDetails).toBe("sourceTooShort");
  });

  it("omits diagnostics when includeDiagnostics is false and includes rounded snapshot when true", () => {
    const snapshot = buildDiagnosticSnapshot({
      city: {
        nameEn: "Damascus",
        countryCode: "SY",
        timezone: "Asia/Damascus",
        lat: 33.513807,
        lng: 36.276528,
      },
      preferences: {
        calculationMethod: "Egyptian",
        madhab: "shafi",
        highLatitudeRule: "middleOfTheNight",
        hijriOffset: -1,
      },
      scheduleHHmm: {
        fajr: "05:02",
        dhuhr: "11:36",
      },
      dateIso: "2026-12-19",
      locale: "ar",
    });

    const parsed = timingDiscrepancySchema.parse({
      prayer: "fajr",
      cityLabel: "Damascus, Syria",
      dateIso: "2026-12-19",
      miqatakTime: "05:02",
      observedTime: "05:06",
      sourceType: "localMosque",
      sourceDetails: "Umayyad Mosque official timetable",
      notes: "Observed consistently all week.",
      includeDiagnostics: true,
    });

    const withDiag = buildDiscrepancyReport(parsed, snapshot);
    expect(withDiag.diffMinutes).toBe(4);
    expect(withDiag.subject).toContain("+4 min");
    expect(withDiag.body).toContain("33.51, 36.28");
    expect(withDiag.body).not.toContain("33.513807");
    expect(withDiag.body).toContain("Hijri Day Offset: -1");

    const withoutDiag = buildDiscrepancyReport(
      { ...parsed, includeDiagnostics: false },
      snapshot,
    );
    expect(withoutDiag.body).not.toContain("Technical Snapshot");
  });

  it("enforces the 1800-character mailto URI cap cleanly with Arabic text and handles unset email", () => {
    vi.stubEnv("VITE_CONTACT_EMAIL", "env-fallback@example.com");

    const unset = buildSafeMailtoUri({
      recipientEmail: "",
      subject: "Hello",
      body: "Body",
    });
    expect(unset.canOpenMailto).toBe(false);
    expect(unset.href).toBeNull();

    const explicitUndefined = buildSafeMailtoUri({
      recipientEmail: undefined,
      subject: "Hello",
      body: "Body",
    });
    expect(explicitUndefined.canOpenMailto).toBe(false);
    expect(explicitUndefined.href).toBeNull();

    const longFeedback = feedbackFormSchema.parse({
      topic: "religiousReview",
      subject: "مراجعة تفصيلية للمنهجية",
      message: "ملاحظة مهمة حول حساب أوقات الصلاة ".repeat(50),
      includeContext: false,
    });
    const report = buildFeedbackReport(longFeedback);

    const safeUri = buildSafeMailtoUri({
      recipientEmail: "support@miqatak.app",
      subject: report.subject,
      body: report.body,
    });

    expect(safeUri.canOpenMailto).toBe(true);
    expect(safeUri.isTruncated).toBe(true);
    expect(safeUri.href.length).toBeLessThanOrEqual(MAX_MAILTO_URI_LENGTH);
    expect(() => decodeURIComponent(safeUri.href)).not.toThrow();
  });
});

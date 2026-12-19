import { contactEmailEnvSchema } from "../schemas/contactSchemas.js";

export const MAX_MAILTO_URI_LENGTH = 1800;

const HHMM_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const TOPIC_LABELS = {
  general: "General Feedback",
  bug: "Technical Bug Report",
  feature: "Feature Suggestion",
  religiousReview: "Religious Content & Accuracy Review",
};

const PRAYER_LABELS = {
  fajr: "Fajr",
  sunrise: "Sunrise (Shuruq)",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
};

const SOURCE_LABELS = {
  localMosque: "Local Mosque Adhan / Timetable",
  nationalAuthority: "National Religious Authority / Ministry",
  officialCalendar: "Printed Official Calendar",
  other: "Other Reference",
};

/**
 * Strips ASCII control characters (including CR/LF) safely without triggering
 * ESLint no-control-regex or breaking Unicode surrogate pairs.
 */
export function sanitizeSingleLine(value, maxLength = 140) {
  let cleaned = "";
  for (const ch of String(value ?? "")) {
    const code = ch.codePointAt(0);
    if (code !== undefined && code >= 0x20 && code !== 0x7f) {
      cleaned += ch;
    } else {
      cleaned += " ";
    }
  }
  const collapsed = cleaned.replace(/\s+/g, " ").trim();
  const codePoints = Array.from(collapsed);
  if (codePoints.length <= maxLength) {
    return collapsed;
  }
  return codePoints.slice(0, maxLength).join("").trim();
}

export function resolveContactEmail(...args) {
  const rawEmail =
    args.length > 0
      ? args[0]
      : typeof import.meta !== 'undefined'
        ? import.meta.env?.VITE_CONTACT_EMAIL
        : undefined;

  const parsed = contactEmailEnvSchema.safeParse(rawEmail);
  return parsed.success ? parsed.data : null;
}


/**
 * Rounds coordinates to 2 decimal places (~1.1 km city precision) to protect privacy.
 */
export function roundCoordinateForPrivacy(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return Number(num.toFixed(2));
}

/**
 * Computes signed difference in minutes (observed - miqatak) with midnight wrap handling.
 * Positive => observed/mosque time is later than Miqatak.
 * Negative => observed/mosque time is earlier than Miqatak.
 */
export function computeMinuteDifference(miqatakHHmm, observedHHmm) {
  const mMatch = HHMM_PATTERN.exec(String(miqatakHHmm ?? "").trim());
  const oMatch = HHMM_PATTERN.exec(String(observedHHmm ?? "").trim());
  if (!mMatch || !oMatch) return null;

  const mTotal = Number(mMatch[1]) * 60 + Number(mMatch[2]);
  const oTotal = Number(oMatch[1]) * 60 + Number(oMatch[2]);

  let diff = oTotal - mTotal;
  if (diff > 720) diff -= 1440;
  if (diff < -720) diff += 1440;
  return diff;
}

export function formatMinuteDelta(diffMinutes) {
  if (typeof diffMinutes !== "number" || !Number.isFinite(diffMinutes)) {
    return "N/A";
  }
  if (diffMinutes === 0) return "0 min (exact match)";
  const sign = diffMinutes > 0 ? "+" : "";
  return `${sign}${diffMinutes} min`;
}

/**
 * Builds a privacy-minimized, transparent diagnostic snapshot from active app state.
 */
export function buildDiagnosticSnapshot({
  city = null,
  preferences = null,
  scheduleHHmm = null,
  dateIso = null,
  locale = "en",
} = {}) {
  const lat = roundCoordinateForPrivacy(city?.lat ?? city?.latitude);
  const lng = roundCoordinateForPrivacy(
    city?.lng ?? city?.longitude ?? city?.lon,
  );

  const approxCoords =
    lat !== null && lng !== null
      ? `${lat.toFixed(2)}, ${lng.toFixed(2)}`
      : null;

  const cleanSchedule = {};
  if (scheduleHHmm && typeof scheduleHHmm === "object") {
    for (const key of ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"]) {
      const val = scheduleHHmm[key];
      if (typeof val === "string" && HHMM_PATTERN.test(val.trim())) {
        cleanSchedule[key] = val.trim();
      }
    }
  }

  return {
    cityName: sanitizeSingleLine(city?.nameEn || city?.name || "Unknown", 80),
    countryCode: sanitizeSingleLine(
      city?.countryCode || city?.country || "N/A",
      12,
    ),
    timezone: sanitizeSingleLine(city?.timezone || city?.timeZone || "UTC", 64),
    approxCoords,
    calculationMethod: sanitizeSingleLine(
      preferences?.calculationMethod || "auto",
      48,
    ),
    madhab: sanitizeSingleLine(preferences?.madhab || "shafi", 24),
    highLatitudeRule: sanitizeSingleLine(
      preferences?.highLatitudeRule || "middleOfTheNight",
      32,
    ),
    hijriOffset: Number.isInteger(preferences?.hijriOffset)
      ? preferences.hijriOffset
      : 0,
    dateIso: dateIso || new Date().toISOString().slice(0, 10),
    locale: locale === "ar" ? "ar" : "en",
    scheduleHHmm: cleanSchedule,
  };
}

export function formatDiagnosticBlock(snapshot) {
  if (!snapshot) return "";
  const lines = [
    "--- Technical Snapshot (Privacy-Safe) ---",
    `Location: ${snapshot.cityName} (${snapshot.countryCode})`,
    `Timezone: ${snapshot.timezone}`,
    `Approx. Coordinates (~1km): ${snapshot.approxCoords ?? "Omitted"}`,
    `Calculation Method: ${snapshot.calculationMethod}`,
    `Asr Madhab: ${snapshot.madhab}`,
    `High-Latitude Rule: ${snapshot.highLatitudeRule}`,
    `Hijri Day Offset: ${snapshot.hijriOffset >= 0 ? `+${snapshot.hijriOffset}` : snapshot.hijriOffset}`,
    `Date: ${snapshot.dateIso}`,
    `UI Locale: ${snapshot.locale}`,
  ];

  const scheduleEntries = Object.entries(snapshot.scheduleHHmm ?? {});
  if (scheduleEntries.length > 0) {
    const formatted = scheduleEntries
      .map(([k, v]) => `${PRAYER_LABELS[k] ?? k}: ${v}`)
      .join(" | ");
    lines.push(`Computed Schedule (24h): ${formatted}`);
  }

  return lines.join("\n");
}

export function buildFeedbackReport(validatedForm, snapshot = null) {
  const topicLabel = TOPIC_LABELS[validatedForm.topic] ?? validatedForm.topic;
  const subject = sanitizeSingleLine(
    `[Miqatak · ${topicLabel}] ${validatedForm.subject}`,
    120,
  );

  const sections = [
    "MIQATAK — CONTACT & FEEDBACK REPORT",
    `Category: ${topicLabel}`,
    `Name: ${validatedForm.name || "Anonymous"}`,
    `Reply Email: ${validatedForm.replyEmail || "Not provided"}`,
    "",
    "--- Message ---",
    validatedForm.message,
  ];

  if (validatedForm.includeContext && snapshot) {
    sections.push("", formatDiagnosticBlock(snapshot));
  }

  return {
    subject,
    body: sections.join("\n"),
  };
}

export function buildDiscrepancyReport(validatedForm, snapshot = null) {
  const prayerLabel =
    PRAYER_LABELS[validatedForm.prayer] ?? validatedForm.prayer;
  const sourceLabel =
    SOURCE_LABELS[validatedForm.sourceType] ?? validatedForm.sourceType;
  const diffMinutes = computeMinuteDifference(
    validatedForm.miqatakTime,
    validatedForm.observedTime,
  );
  const deltaText = formatMinuteDelta(diffMinutes);

  const subject = sanitizeSingleLine(
    `[Miqatak Timing Report] ${prayerLabel} (${deltaText}) — ${validatedForm.cityLabel}`,
    120,
  );

  const sections = [
    "MIQATAK — PRAYER TIMING DISCREPANCY REPORT",
    `City / Area: ${validatedForm.cityLabel}`,
    `Date: ${validatedForm.dateIso}`,
    `Affected Prayer: ${prayerLabel}`,
    `Miqatak Displayed Time (24h): ${validatedForm.miqatakTime}`,
    `Observed / Official Time (24h): ${validatedForm.observedTime}`,
    `Difference (Observed - Miqatak): ${deltaText}`,
    `Reference Source Type: ${sourceLabel}`,
    `Reference Details: ${validatedForm.sourceDetails}`,
  ];

  if (validatedForm.notes) {
    sections.push("", "--- Additional Notes ---", validatedForm.notes);
  }

  if (validatedForm.includeDiagnostics && snapshot) {
    sections.push("", formatDiagnosticBlock(snapshot));
  }

  return {
    subject,
    body: sections.join("\n"),
    diffMinutes,
  };
}

/**
 * Builds an RFC-safe mailto: URI capped at MAX_MAILTO_URI_LENGTH to prevent silent
 * truncation in mobile/desktop email clients.
 */
export function buildSafeMailtoUri({
  recipientEmail,
  subject,
  body,
  maxLength = MAX_MAILTO_URI_LENGTH,
}) {
  const safeRecipient = resolveContactEmail(recipientEmail);
  if (!safeRecipient) {
    return {
      canOpenMailto: false,
      href: null,
      isTruncated: false,
    };
  }

  const safeSubject = sanitizeSingleLine(subject, 120);
  const basePrefix = `mailto:${safeRecipient}?subject=${encodeURIComponent(safeSubject)}&body=`;

  const fullHref = `${basePrefix}${encodeURIComponent(String(body ?? ""))}`;
  if (fullHref.length <= maxLength) {
    return {
      canOpenMailto: true,
      href: fullHref,
      isTruncated: false,
    };
  }

  const suffix =
    "\n\n[Truncated for mailto limit — please paste full copied report.]";
  const encodedSuffix = encodeURIComponent(suffix);
  const budget = Math.max(
    0,
    maxLength - basePrefix.length - encodedSuffix.length,
  );

  // Binary search on Unicode code points so we never split surrogate pairs or Arabic chars
  const chars = Array.from(String(body ?? ""));
  let low = 0;
  let high = chars.length;
  let best = "";

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const candidate = chars.slice(0, mid).join("");
    if (encodeURIComponent(candidate).length <= budget) {
      best = candidate;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return {
    canOpenMailto: true,
    href: `${basePrefix}${encodeURIComponent(best)}${encodedSuffix}`,
    isTruncated: true,
  };
}

import * as z from "zod";

export const FEEDBACK_TOPICS = ["general", "bug", "feature", "religiousReview"];

export const DISCREPANCY_PRAYERS = [
  "fajr",
  "sunrise",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

export const DISCREPANCY_SOURCES = [
  "localMosque",
  "nationalAuthority",
  "officialCalendar",
  "other",
];

const HHMM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const optionalEmailSchema = z
  .string()
  .trim()
  .max(120, "emailTooLong")
  .refine((val) => val === "" || z.string().email().safeParse(val).success, {
    message: "invalidEmail",
  });

export const contactEmailEnvSchema = z
  .string()
  .trim()
  .min(5)
  .max(254)
  .email()
  .refine((val) => !/[?&\s]/.test(val), {
    message: "invalidContactEnvEmail",
  });

export const feedbackFormSchema = z.object({
  topic: z.enum(FEEDBACK_TOPICS, { message: "invalidTopic" }),
  name: z.string().trim().max(80, "nameTooLong").default(""),
  replyEmail: optionalEmailSchema.default(""),
  subject: z
    .string()
    .trim()
    .min(4, "subjectTooShort")
    .max(120, "subjectTooLong"),
  message: z
    .string()
    .trim()
    .min(15, "messageTooShort")
    .max(2000, "messageTooLong"),
  includeContext: z.boolean().default(true),
});

export const timingDiscrepancySchema = z.object({
  prayer: z.enum(DISCREPANCY_PRAYERS, { message: "invalidPrayer" }),
  cityLabel: z.string().trim().min(2, "cityTooShort").max(120, "cityTooLong"),
  dateIso: z.string().trim().regex(ISO_DATE_REGEX, "invalidDate"),
  miqatakTime: z.string().trim().regex(HHMM_REGEX, "invalidTime"),
  observedTime: z.string().trim().regex(HHMM_REGEX, "invalidTime"),
  sourceType: z.enum(DISCREPANCY_SOURCES, { message: "invalidSource" }),
  sourceDetails: z
    .string()
    .trim()
    .min(3, "sourceTooShort")
    .max(200, "sourceTooLong"),
  notes: z.string().trim().max(1200, "notesTooLong").default(""),
  includeDiagnostics: z.boolean().default(true),
});

/**
 * Extracts a flat { [fieldName]: errorKey } map from a Zod safeParse failure.
 */
export function extractFieldErrors(zodError) {
  const errors = {};
  if (!zodError?.issues) return errors;
  for (const issue of zodError.issues) {
    const field = issue.path?.[0];
    if (typeof field === "string" && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

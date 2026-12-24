import { z } from "zod";
import { DUA_CATEGORY_IDS } from "@brain/data/dua/categories.js";

export const DUA_PROVENANCE_TYPES = ["quran", "hadith", "general"];

const PLACEHOLDER_PATTERN = /\b(POPULATE|TODO|TBD|PLACEHOLDER)\b/i;

const nonEmptyBilingualSchema = z.object({
  en: z
    .string()
    .trim()
    .min(1)
    .refine((val) => !PLACEHOLDER_PATTERN.test(val), {
      message: "Placeholder text is not allowed in English field",
    }),
  ar: z
    .string()
    .trim()
    .min(1)
    .refine((val) => /[\u0600-\u06FF]/.test(val), {
      message: "Arabic field must contain Arabic characters",
    })
    .refine((val) => !PLACEHOLDER_PATTERN.test(val), {
      message: "Placeholder text is not allowed in Arabic field",
    }),
});

export const duaCategorySchema = z.object({
  id: z.enum(DUA_CATEGORY_IDS),
  slug: z.enum(DUA_CATEGORY_IDS),
  iconKey: z.enum(DUA_CATEGORY_IDS),
  accent: z.enum(["emerald", "gold"]),
  titleKey: z.string().trim().min(1),
  shortTitleKey: z.string().trim().min(1),
  descKey: z.string().trim().min(1),
  metaDescription: nonEmptyBilingualSchema,
});

export const duaItemSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Dua id must be a lowercase kebab-case slug",
    }),
  category: z.enum(DUA_CATEGORY_IDS),
  provenanceType: z.enum(DUA_PROVENANCE_TYPES),
  arabic: z
    .string()
    .trim()
    .min(4)
    .refine((val) => /[\u0600-\u06FF]/.test(val), {
      message: "Arabic text must contain Arabic script",
    })
    .refine((val) => !PLACEHOLDER_PATTERN.test(val), {
      message: "Placeholder text is not allowed in Arabic text",
    }),
  transliteration: z
    .string()
    .trim()
    .min(4)
    .refine((val) => !PLACEHOLDER_PATTERN.test(val), {
      message: "Placeholder text is not allowed in transliteration",
    }),
  meaning: nonEmptyBilingualSchema,
  source: nonEmptyBilingualSchema,
  repeat: z.number().int().min(1).max(1000).nullable(),
});

export function normalizeArabicKey(text) {
  return String(text ?? "")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[،,.؛:!؟()«»"']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

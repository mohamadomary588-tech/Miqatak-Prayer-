import * as z from "zod";
import {
  DEFAULT_MUADHIN_ID,
  MUADHIN_IDS,
} from "../../brain/data/adhan/muadhinCatalog.js";
import {
  ADHAN_PRAYER_KEYS,
  DEFAULT_LEAD_MINUTES,
  LEAD_MINUTE_OPTIONS,
} from "../adhan/adhanScheduler.js";

export const CALCULATION_METHOD_IDS = [
  'UmmAlQura',
  'MuslimWorldLeague',
  'Egyptian',
  'Dubai',
  'Qatar',
  'Kuwait',
  'MoonsightingCommittee',
  'NorthAmerica',
  'Karachi',
  'Singapore',
  'Turkey',
];

export const CALCULATION_SETTING_IDS = ['Auto', ...CALCULATION_METHOD_IDS];

export const MADHAB_IDS = ['shafi', 'hanafi'];

export const HIJRI_OFFSETS = [-2, -1, 0, 1, 2];

export const ADHAN_LEAD_MINUTES = [...LEAD_MINUTE_OPTIONS];
export const ADHAN_PRAYER_IDS = [...ADHAN_PRAYER_KEYS];
export const ADHAN_MUADHIN_IDS = [...MUADHIN_IDS];

export const MAX_PINNED_CITIES = 16;
export const MAX_CUSTOM_CITIES = 24;
export const MAX_CUSTOM_DHIKR = 20;
export const MAX_TASBIH_TARGET = 10000;
export const TASBIH_STORAGE_KEY = 'miqatak:tasbih';

export const localizedTextSchema = z.object({
  en: z.string().trim().min(1).max(120),
  ar: z.string().trim().min(1).max(120),
});

export const citySchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: localizedTextSchema,
  admin1: localizedTextSchema.optional(),
  country: localizedTextSchema,
  countryCode: z.string().trim().length(2).optional(),
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180),
  timeZone: z.string().trim().min(1).max(80),
  defaultMethod: z.enum(CALCULATION_METHOD_IDS),
  source: z.enum(['seed', 'global']).default('global'),
});

export const preferencesSchema = z.object({
  locale: z.enum(['en', 'ar']).default('en'),
  theme: z.enum(['light', 'dark', 'system']).default('dark'),
  calculationMethod: z.enum(CALCULATION_SETTING_IDS).default('Auto'),
  madhab: z.enum(MADHAB_IDS).default('shafi'),
  timeFormat: z.enum(['12h', '24h']).default('12h'),
  hijriOffset: z.number().int().min(-2).max(2).default(0),
  adhanAlert: z.boolean().default(false),
  adhanEnabled: z.boolean().default(true),
  prePrayerAlertEnabled: z.boolean().default(true),
  adhanLeadMinutes: z
    .union([z.literal(15), z.literal(20), z.literal(25), z.literal(30)])
    .default(DEFAULT_LEAD_MINUTES),
  muadhinId: z.enum(ADHAN_MUADHIN_IDS).default(DEFAULT_MUADHIN_ID),
  adhanVolume: z.number().finite().min(0).max(1).default(0.85),
  mutedAdhanPrayers: z.array(z.enum(ADHAN_PRAYER_IDS)).max(5).default([]),
});

export const locationsStateSchema = z.object({
  activeCityId: z.string().min(1),
  pinnedCityIds: z.array(z.string().min(1)).min(1).max(MAX_PINNED_CITIES),
  stripPage: z.number().int().min(0).default(0),
  customCities: z.record(z.string().min(1), citySchema).default({}),
});

export const customDhikrSchema = z.object({
  id: z.string().trim().min(1).max(64),
  arabic: z.string().trim().min(1).max(120),
  transliteration: z.string().trim().max(120).default(''),
  meaning: z.string().trim().max(160).default(''),
  defaultTarget: z.number().int().min(0).max(MAX_TASBIH_TARGET).default(33),
});

export const tasbihProgressEntrySchema = z.object({
  count: z.number().int().min(0).max(1_000_000).default(0),
  target: z.number().int().min(0).max(MAX_TASBIH_TARGET).default(33),
  cycles: z.number().int().min(0).max(100_000).default(0),
});

export const tasbihStateSchema = z.object({
  activeDhikrId: z.string().trim().min(1).max(64).default('subhanallah'),
  progressById: z.record(z.string().min(1), tasbihProgressEntrySchema).default({}),
  customDhikr: z.array(customDhikrSchema).max(MAX_CUSTOM_DHIKR).default([]),
  lifetimeTotal: z.number().int().min(0).max(100_000_000).default(0),
  hapticsEnabled: z.boolean().default(true),
  showTransliteration: z.boolean().default(true),
  adhkarDateKey: z.string().trim().max(16).default(''),
  adhkarCounts: z.record(z.string().min(1), z.number().int().min(0).max(1000)).default({}),
});


export const MAX_QURAN_BOOKMARKS = 50;
export const QURAN_STORAGE_KEY = 'miqatak:quran';
export const QURAN_FONT_SCALES = ['sm', 'md', 'lg', 'xl'];
export const QURAN_READING_MODES = ['cards', 'flow'];

export const quranBookmarkSchema = z.object({
  key: z.string().trim().regex(/^\d{1,3}:\d{1,3}$/),
  surahNumber: z.number().int().min(1).max(114),
  ayahNumber: z.number().int().min(1).max(286),
  surahNameAr: z.string().trim().min(1).max(120),
  surahNameEn: z.string().trim().min(1).max(120),
  savedAt: z.number().int().nonnegative(),
});

export const quranLastReadSchema = z.object({
  surahNumber: z.number().int().min(1).max(114),
  ayahNumber: z.number().int().min(1).max(286).default(1),
  surahNameAr: z.string().trim().min(1).max(120),
  surahNameEn: z.string().trim().min(1).max(120),
  updatedAt: z.number().int().nonnegative(),
});

export const quranPrefsSchema = z.object({
  fontScale: z.enum(QURAN_FONT_SCALES).default('md'),
  showTranslation: z.boolean().default(true),
  readingMode: z.enum(QURAN_READING_MODES).default('cards'),
  lastRead: quranLastReadSchema.nullable().default(null),
  bookmarks: z.array(quranBookmarkSchema).max(MAX_QURAN_BOOKMARKS).default([]),
});

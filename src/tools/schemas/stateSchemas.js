import { z } from 'zod';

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

export const MAX_PINNED_CITIES = 16;
export const MAX_CUSTOM_CITIES = 24;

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
});

export const locationsStateSchema = z.object({
  activeCityId: z.string().min(1),
  pinnedCityIds: z.array(z.string().min(1)).min(1).max(MAX_PINNED_CITIES),
  stripPage: z.number().int().min(0).default(0),
  customCities: z.record(z.string().min(1), citySchema).default({}),
});

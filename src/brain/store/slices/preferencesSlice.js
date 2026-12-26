import { createSlice } from '@reduxjs/toolkit';
import { APP_STORAGE_KEYS } from '@brain/config/prayerConfig.js';
import {
  ADHAN_LEAD_MINUTES,
  ADHAN_MUADHIN_IDS,
  ADHAN_PRAYER_IDS,
  CALCULATION_SETTING_IDS,
  preferencesSchema,
} from '@tools/schemas/stateSchemas.js';
import { loadValidatedState } from '@tools/storage/safeStorage.js';

const VALID_METHODS = new Set(CALCULATION_SETTING_IDS);
const VALID_LEAD_MINUTES = new Set(ADHAN_LEAD_MINUTES);
const VALID_MUADHINS = new Set(ADHAN_MUADHIN_IDS);
const VALID_ADHAN_PRAYERS = new Set(ADHAN_PRAYER_IDS);
const DEFAULT_PREFERENCES = preferencesSchema.parse({});

const initialState = loadValidatedState(
  APP_STORAGE_KEYS.preferences,
  preferencesSchema,
  DEFAULT_PREFERENCES,
);

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    setLocale(state, action) {
      if (action.payload === 'en' || action.payload === 'ar') {
        state.locale = action.payload;
      }
    },
    setTheme(state, action) {
      if (['light', 'dark', 'system'].includes(action.payload)) {
        state.theme = action.payload;
      }
    },
    setCalculationMethod(state, action) {
      if (VALID_METHODS.has(action.payload)) {
        state.calculationMethod = action.payload;
      }
    },
    setMadhab(state, action) {
      if (action.payload === 'shafi' || action.payload === 'hanafi') {
        state.madhab = action.payload;
      }
    },
    setTimeFormat(state, action) {
      if (action.payload === '12h' || action.payload === '24h') {
        state.timeFormat = action.payload;
      }
    },
    setHijriOffset(state, action) {
      const value = Number(action.payload);
      if (Number.isInteger(value) && value >= -2 && value <= 2) {
        state.hijriOffset = value;
      }
    },
    setAdhanEnabled(state, action) {
      if (typeof action.payload === 'boolean') {
        state.adhanEnabled = action.payload;
      }
    },
    setPrePrayerAlertEnabled(state, action) {
      if (typeof action.payload === 'boolean') {
        state.prePrayerAlertEnabled = action.payload;
      }
    },
    setAdhanLeadMinutes(state, action) {
      const value = Number(action.payload);
      if (VALID_LEAD_MINUTES.has(value)) {
        state.adhanLeadMinutes = value;
      }
    },
    setMuadhinId(state, action) {
      if (VALID_MUADHINS.has(action.payload)) {
        state.muadhinId = action.payload;
      }
    },
    setAdhanVolume(state, action) {
      const value = Number(action.payload);
      if (Number.isFinite(value)) {
        state.adhanVolume = Math.round(Math.min(1, Math.max(0, value)) * 100) / 100;
      }
    },
    toggleMutedAdhanPrayer(state, action) {
      const prayerKey = action.payload;
      if (!VALID_ADHAN_PRAYERS.has(prayerKey)) return;
      const current = Array.isArray(state.mutedAdhanPrayers)
        ? state.mutedAdhanPrayers
        : [];
      if (current.includes(prayerKey)) {
        state.mutedAdhanPrayers = current.filter((item) => item !== prayerKey);
      } else {
        state.mutedAdhanPrayers = [...current, prayerKey];
      }
    },
  },
});

export const {
  setLocale,
  setTheme,
  setCalculationMethod,
  setMadhab,
  setTimeFormat,
  setHijriOffset,
  setAdhanEnabled,
  setPrePrayerAlertEnabled,
  setAdhanLeadMinutes,
  setMuadhinId,
  setAdhanVolume,
  toggleMutedAdhanPrayer,
} = preferencesSlice.actions;

export default preferencesSlice.reducer;

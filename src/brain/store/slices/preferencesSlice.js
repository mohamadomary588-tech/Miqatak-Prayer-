import { createSlice } from '@reduxjs/toolkit';
import { APP_STORAGE_KEYS } from '@brain/config/prayerConfig.js';
import { CALCULATION_SETTING_IDS, preferencesSchema } from '@tools/schemas/stateSchemas.js';
import { loadValidatedState } from '@tools/storage/safeStorage.js';

const VALID_METHODS = new Set(CALCULATION_SETTING_IDS);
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
  },
});

export const {
  setLocale,
  setTheme,
  setCalculationMethod,
  setMadhab,
  setTimeFormat,
  setHijriOffset,
} = preferencesSlice.actions;

export default preferencesSlice.reducer;

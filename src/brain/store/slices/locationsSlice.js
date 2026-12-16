import { createSelector, createSlice } from '@reduxjs/toolkit';
import { APP_STORAGE_KEYS } from '@brain/config/prayerConfig.js';
import {
  DEFAULT_ACTIVE_CITY_ID,
  DEFAULT_PINNED_CITY_IDS,
  SEED_CITIES,
} from '@brain/data/seedCities.js';
import {
  MAX_CUSTOM_CITIES,
  MAX_PINNED_CITIES,
  citySchema,
  locationsStateSchema,
} from '@tools/schemas/stateSchemas.js';
import { isValidTimeZone } from '@tools/services/geocodingService.js';
import { loadValidatedState } from '@tools/storage/safeStorage.js';

const SEED_ID_SET = new Set(SEED_CITIES.map((city) => city.id));

const DEFAULT_LOCATIONS = {
  activeCityId: DEFAULT_ACTIVE_CITY_ID,
  pinnedCityIds: DEFAULT_PINNED_CITY_IDS,
  stripPage: 0,
  customCities: {},
};

function isKnownCityId(state, id) {
  return SEED_ID_SET.has(id) || Boolean(state.customCities[id]);
}

function registerValidCustomCity(state, rawCity) {
  const parsed = citySchema.safeParse(rawCity);
  if (!parsed.success) return null;
  const city = parsed.data;
  if (!isValidTimeZone(city.timeZone)) return null;

  if (!SEED_ID_SET.has(city.id)) {
    const keys = Object.keys(state.customCities);
    if (!state.customCities[city.id] && keys.length >= MAX_CUSTOM_CITIES) {
      const evictId =
        keys.find((k) => k !== state.activeCityId && !state.pinnedCityIds.includes(k)) ??
        keys.find((k) => k !== state.activeCityId) ??
        keys[0];
      if (evictId) {
        delete state.customCities[evictId];
      }
    }
    state.customCities[city.id] = city;
  }

  return city.id;
}

function ensurePinned(state, id) {
  if (state.pinnedCityIds.includes(id)) return;
  if (state.pinnedCityIds.length >= MAX_PINNED_CITIES) {
    const removeIdx = [...state.pinnedCityIds]
      .reverse()
      .findIndex((item) => item !== state.activeCityId);
    if (removeIdx !== -1) {
      state.pinnedCityIds.splice(state.pinnedCityIds.length - 1 - removeIdx, 1);
    } else {
      state.pinnedCityIds.pop();
    }
  }
  state.pinnedCityIds.unshift(id);
}

function hydrateLocations() {
  const loaded = loadValidatedState(
    APP_STORAGE_KEYS.locations,
    locationsStateSchema,
    DEFAULT_LOCATIONS,
  );

  const sanitizedCustom = {};
  for (const [key, city] of Object.entries(loaded.customCities ?? {})) {
    if (Object.keys(sanitizedCustom).length >= MAX_CUSTOM_CITIES) break;
    if (!SEED_ID_SET.has(key) && isValidTimeZone(city.timeZone)) {
      sanitizedCustom[key] = city;
    }
  }

  const isValidId = (id) => SEED_ID_SET.has(id) || Boolean(sanitizedCustom[id]);
  const validPinned = loaded.pinnedCityIds.filter(isValidId).slice(0, MAX_PINNED_CITIES);
  const pinnedCityIds = validPinned.length > 0 ? validPinned : DEFAULT_PINNED_CITY_IDS;
  const activeCityId = isValidId(loaded.activeCityId)
    ? loaded.activeCityId
    : pinnedCityIds[0];

  return {
    activeCityId,
    pinnedCityIds,
    stripPage: loaded.stripPage,
    customCities: sanitizedCustom,
  };
}

const locationsSlice = createSlice({
  name: 'locations',
  initialState: hydrateLocations(),
  reducers: {
    setActiveCity(state, action) {
      const id = action.payload;
      if (!isKnownCityId(state, id)) return;
      state.activeCityId = id;
      if (!state.pinnedCityIds.includes(id)) {
        ensurePinned(state, id);
        state.stripPage = 0;
      }
    },
    selectGlobalCity(state, action) {
      const id = registerValidCustomCity(state, action.payload);
      if (!id) return;
      state.activeCityId = id;
      if (!state.pinnedCityIds.includes(id)) {
        ensurePinned(state, id);
        state.stripPage = 0;
      }
    },
    togglePinCity(state, action) {
      const id = action.payload;
      if (!isKnownCityId(state, id)) return;
      const exists = state.pinnedCityIds.includes(id);
      if (exists) {
        if (state.pinnedCityIds.length <= 1) return;
        state.pinnedCityIds = state.pinnedCityIds.filter((item) => item !== id);
        if (state.activeCityId === id) {
          state.activeCityId = state.pinnedCityIds[0];
        }
      } else {
        ensurePinned(state, id);
      }
      state.stripPage = 0;
    },
    togglePinGlobalCity(state, action) {
      const id = registerValidCustomCity(state, action.payload);
      if (!id) return;
      const exists = state.pinnedCityIds.includes(id);
      if (exists) {
        if (state.pinnedCityIds.length <= 1) return;
        state.pinnedCityIds = state.pinnedCityIds.filter((item) => item !== id);
        if (state.activeCityId === id) {
          state.activeCityId = state.pinnedCityIds[0];
        }
      } else {
        ensurePinned(state, id);
      }
      state.stripPage = 0;
    },
    setStripPage(state, action) {
      const next = Number(action.payload);
      if (Number.isInteger(next) && next >= 0) {
        state.stripPage = next;
      }
    },
  },
});

export const {
  setActiveCity,
  selectGlobalCity,
  togglePinCity,
  togglePinGlobalCity,
  setStripPage,
} = locationsSlice.actions;

const selectCustomCities = (state) => state.locations.customCities;
const selectPinnedCityIds = (state) => state.locations.pinnedCityIds;
const selectActiveCityId = (state) => state.locations.activeCityId;

export const selectCityMap = createSelector([selectCustomCities], (customCities) => {
  const map = new Map();
  for (const city of SEED_CITIES) {
    map.set(city.id, city);
  }
  for (const city of Object.values(customCities)) {
    if (!map.has(city.id)) {
      map.set(city.id, city);
    }
  }
  return map;
});

export const selectActiveCity = createSelector(
  [selectCityMap, selectActiveCityId],
  (cityMap, activeId) => cityMap.get(activeId) ?? SEED_CITIES[0],
);

export const selectPinnedCities = createSelector(
  [selectCityMap, selectPinnedCityIds],
  (cityMap, pinnedIds) => pinnedIds.map((id) => cityMap.get(id)).filter(Boolean),
);

export const selectSavedCitiesList = createSelector([selectCityMap], (cityMap) =>
  Array.from(cityMap.values()),
);

export default locationsSlice.reducer;

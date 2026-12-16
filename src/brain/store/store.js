import { configureStore } from "@reduxjs/toolkit";
import { APP_STORAGE_KEYS } from "@brain/config/prayerConfig.js";
import {
  locationsStateSchema,
  preferencesSchema,
} from "@tools/schemas/stateSchemas.js";
import { saveValidatedState } from "@tools/storage/safeStorage.js";
import preferencesReducer from "./slices/preferencesSlice.js";
import locationsReducer from "./slices/locationsSlice.js";
import uiReducer from "./slices/uiSlice.js";

export const store = configureStore({
  reducer: {
    preferences: preferencesReducer,
    locations: locationsReducer,
    ui: uiReducer,
  },
});

let lastPreferencesRef = store.getState().preferences;
let lastLocationsRef = store.getState().locations;

store.subscribe(() => {
  const { preferences, locations } = store.getState();

  if (preferences !== lastPreferencesRef) {
    lastPreferencesRef = preferences;
    saveValidatedState(
      APP_STORAGE_KEYS.preferences,
      preferencesSchema,
      preferences,
    );
  }

  if (locations !== lastLocationsRef) {
    lastLocationsRef = locations;
    saveValidatedState(
      APP_STORAGE_KEYS.locations,
      locationsStateSchema,
      locations,
    );
  }
});

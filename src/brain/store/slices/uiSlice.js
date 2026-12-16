import { createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    drawerOpen: false,
    settingsModalOpen: false,
  },
  reducers: {
    openDrawer(state) {
      state.drawerOpen = true;
    },
    closeDrawer(state) {
      state.drawerOpen = false;
    },
    toggleDrawer(state) {
      state.drawerOpen = !state.drawerOpen;
    },
    openSettingsModal(state) {
      state.settingsModalOpen = true;
      state.drawerOpen = false;
    },
    closeSettingsModal(state) {
      state.settingsModalOpen = false;
    },
  },
});

export const {
  openDrawer,
  closeDrawer,
  toggleDrawer,
  openSettingsModal,
  closeSettingsModal,
} = uiSlice.actions;

export default uiSlice.reducer;

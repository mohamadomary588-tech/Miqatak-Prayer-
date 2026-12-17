import {
  MAX_CUSTOM_DHIKR,
  MAX_TASBIH_TARGET,
  TASBIH_STORAGE_KEY,
  customDhikrSchema,
  tasbihStateSchema,
} from "../schemas/stateSchemas.js";

export const QUICK_TARGETS = [33, 99, 100, 0];

export function createDefaultTasbihState(todayKey = "") {
  return tasbihStateSchema.parse({
    adhkarDateKey: todayKey,
  });
}

export function loadTasbihState(todayKey = "") {
  const fallback = createDefaultTasbihState(todayKey);
  if (typeof window === "undefined" || !window.localStorage) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(TASBIH_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = tasbihStateSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return fallback;
    return syncAdhkarDateKey(parsed.data, todayKey);
  } catch {
    return fallback;
  }
}

export function saveTasbihState(state) {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    const validated = tasbihStateSchema.safeParse(state);
    if (!validated.success) return;
    window.localStorage.setItem(
      TASBIH_STORAGE_KEY,
      JSON.stringify(validated.data),
    );
  } catch {
    // Ignore storage quota or private browsing write failures
  }
}

export function syncAdhkarDateKey(state, todayKey) {
  if (!todayKey || state.adhkarDateKey === todayKey) {
    return state;
  }
  return {
    ...state,
    adhkarDateKey: todayKey,
    adhkarCounts: {},
  };
}

export function getEntryProgress(state, dhikrId, fallbackTarget = 33) {
  const existing = state.progressById[dhikrId];
  if (existing) return existing;
  return {
    count: 0,
    target: fallbackTarget,
    cycles: 0,
  };
}

export function incrementTasbih(state, dhikrId, fallbackTarget = 33) {
  const current = getEntryProgress(state, dhikrId, fallbackTarget);
  const nextCountRaw = current.count + 1;
  const hasTarget = current.target > 0;
  const completedCycle = hasTarget && nextCountRaw >= current.target;

  const updatedEntry = {
    ...current,
    count: completedCycle ? 0 : nextCountRaw,
    cycles: completedCycle ? current.cycles + 1 : current.cycles,
  };

  return {
    completedCycle,
    state: {
      ...state,
      lifetimeTotal: state.lifetimeTotal + 1,
      progressById: {
        ...state.progressById,
        [dhikrId]: updatedEntry,
      },
    },
  };
}

export function decrementTasbih(state, dhikrId, fallbackTarget = 33) {
  const current = getEntryProgress(state, dhikrId, fallbackTarget);
  if (current.count <= 0) {
    return state;
  }

  return {
    ...state,
    lifetimeTotal: Math.max(0, state.lifetimeTotal - 1),
    progressById: {
      ...state.progressById,
      [dhikrId]: {
        ...current,
        count: current.count - 1,
      },
    },
  };
}

export function resetCurrentTasbih(state, dhikrId, fallbackTarget = 33) {
  const current = getEntryProgress(state, dhikrId, fallbackTarget);
  return {
    ...state,
    progressById: {
      ...state.progressById,
      [dhikrId]: {
        ...current,
        count: 0,
      },
    },
  };
}

export function updateTasbihTarget(
  state,
  dhikrId,
  nextTarget,
  fallbackTarget = 33,
) {
  const safeTarget = Math.max(
    0,
    Math.min(MAX_TASBIH_TARGET, Math.trunc(Number(nextTarget) || 0)),
  );
  const current = getEntryProgress(state, dhikrId, fallbackTarget);
  const adjustedCount =
    safeTarget > 0 && current.count >= safeTarget
      ? current.count % safeTarget
      : current.count;

  return {
    ...state,
    progressById: {
      ...state.progressById,
      [dhikrId]: {
        ...current,
        target: safeTarget,
        count: adjustedCount,
      },
    },
  };
}

export function addCustomDhikrItem(state, draft) {
  if (state.customDhikr.length >= MAX_CUSTOM_DHIKR) {
    return { ok: false, reason: "limitReached", state };
  }

  const candidate = {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    arabic: String(draft?.arabic ?? "").trim(),
    transliteration: String(draft?.transliteration ?? "").trim(),
    meaning: String(draft?.meaning ?? "").trim(),
    defaultTarget: Math.max(
      0,
      Math.min(
        MAX_TASBIH_TARGET,
        Math.trunc(Number(draft?.defaultTarget) || 33),
      ),
    ),
  };

  const parsed = customDhikrSchema.safeParse(candidate);
  if (!parsed.success) {
    return { ok: false, reason: "invalidInput", state };
  }

  const item = parsed.data;
  return {
    ok: true,
    item,
    state: {
      ...state,
      activeDhikrId: item.id,
      customDhikr: [...state.customDhikr, item],
      progressById: {
        ...state.progressById,
        [item.id]: {
          count: 0,
          target: item.defaultTarget,
          cycles: 0,
        },
      },
    },
  };
}

export function removeCustomDhikrItem(
  state,
  itemId,
  defaultPresetId = "subhanallah",
) {
  const remaining = state.customDhikr.filter((item) => item.id !== itemId);
  const nextProgress = { ...state.progressById };
  delete nextProgress[itemId];

  return {
    ...state,
    activeDhikrId:
      state.activeDhikrId === itemId ? defaultPresetId : state.activeDhikrId,
    customDhikr: remaining,
    progressById: nextProgress,
  };
}

export function incrementAdhkarItemCount(state, itemId, target, todayKey) {
  const synced = syncAdhkarDateKey(state, todayKey);
  const currentCount = synced.adhkarCounts[itemId] ?? 0;
  if (currentCount >= target) {
    return { reachedTarget: false, state: synced };
  }

  const nextCount = currentCount + 1;
  return {
    reachedTarget: nextCount === target,
    state: {
      ...synced,
      lifetimeTotal: synced.lifetimeTotal + 1,
      adhkarCounts: {
        ...synced.adhkarCounts,
        [itemId]: nextCount,
      },
    },
  };
}

export function resetAdhkarCategoryCounts(state, itemIds, todayKey) {
  const synced = syncAdhkarDateKey(state, todayKey);
  const nextCounts = { ...synced.adhkarCounts };
  for (const id of itemIds) {
    delete nextCounts[id];
  }
  return {
    ...synced,
    adhkarCounts: nextCounts,
  };
}

export function isHapticsSupported() {
  return (
    typeof navigator !== "undefined" && typeof navigator.vibrate === "function"
  );
}

export function triggerHapticPulse(enabled, pattern = 12) {
  if (!enabled || !isHapticsSupported()) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore restricted vibration permissions
  }
}

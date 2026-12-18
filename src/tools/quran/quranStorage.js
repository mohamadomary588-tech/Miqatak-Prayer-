import {
  MAX_QURAN_BOOKMARKS,
  QURAN_STORAGE_KEY,
  quranBookmarkSchema,
  quranLastReadSchema,
  quranPrefsSchema,
} from "../schemas/stateSchemas.js";

export function buildBookmarkKey(surahNumber, ayahNumber) {
  return `${surahNumber}:${ayahNumber}`;
}

export function createDefaultQuranPrefs() {
  return quranPrefsSchema.parse({});
}

export function loadQuranPrefs() {
  const fallback = createDefaultQuranPrefs();
  if (typeof window === "undefined" || !window.localStorage) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(QURAN_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = quranPrefsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

export function saveQuranPrefs(prefs) {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    const validated = quranPrefsSchema.safeParse(prefs);
    if (!validated.success) return;
    window.localStorage.setItem(
      QURAN_STORAGE_KEY,
      JSON.stringify(validated.data),
    );
  } catch {
    // Ignore storage quota or private browsing write failures
  }
}

export function isAyahBookmarked(prefs, surahNumber, ayahNumber) {
  const key = buildBookmarkKey(surahNumber, ayahNumber);
  return prefs.bookmarks.some((item) => item.key === key);
}

export function toggleQuranBookmark(
  prefs,
  { surahNumber, ayahNumber, surahNameAr, surahNameEn, nowMs = Date.now() },
) {
  const key = buildBookmarkKey(surahNumber, ayahNumber);
  const exists = prefs.bookmarks.some((item) => item.key === key);

  if (exists) {
    return {
      added: false,
      limitReached: false,
      prefs: {
        ...prefs,
        bookmarks: prefs.bookmarks.filter((item) => item.key !== key),
      },
    };
  }

  if (prefs.bookmarks.length >= MAX_QURAN_BOOKMARKS) {
    return {
      added: false,
      limitReached: true,
      prefs,
    };
  }

  const parsed = quranBookmarkSchema.safeParse({
    key,
    surahNumber,
    ayahNumber,
    surahNameAr,
    surahNameEn,
    savedAt: nowMs,
  });

  if (!parsed.success) {
    return {
      added: false,
      limitReached: false,
      prefs,
    };
  }

  return {
    added: true,
    limitReached: false,
    prefs: {
      ...prefs,
      bookmarks: [parsed.data, ...prefs.bookmarks],
    },
  };
}

export function removeQuranBookmark(prefs, key) {
  return {
    ...prefs,
    bookmarks: prefs.bookmarks.filter((item) => item.key !== key),
  };
}

export function updateLastRead(
  prefs,
  { surahNumber, ayahNumber = 1, surahNameAr, surahNameEn, nowMs = Date.now() },
) {
  const parsed = quranLastReadSchema.safeParse({
    surahNumber,
    ayahNumber,
    surahNameAr,
    surahNameEn,
    updatedAt: nowMs,
  });

  if (!parsed.success) {
    return prefs;
  }

  return {
    ...prefs,
    lastRead: parsed.data,
  };
}

export function updateQuranDisplayPrefs(prefs, patch) {
  const parsed = quranPrefsSchema.safeParse({
    ...prefs,
    ...patch,
  });
  return parsed.success ? parsed.data : prefs;
}

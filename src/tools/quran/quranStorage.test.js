import { describe, expect, it } from "vitest";
import { MAX_QURAN_BOOKMARKS } from "../schemas/stateSchemas.js";
import {
  buildBookmarkKey,
  createDefaultQuranPrefs,
  isAyahBookmarked,
  removeQuranBookmark,
  toggleQuranBookmark,
  updateLastRead,
  updateQuranDisplayPrefs,
} from "./quranStorage.js";

describe("quranStorage", () => {
  it("toggles bookmarks cleanly, deduplicates keys, and enforces the 50-bookmark cap", () => {
    let prefs = createDefaultQuranPrefs();

    const first = toggleQuranBookmark(prefs, {
      surahNumber: 2,
      ayahNumber: 255,
      surahNameAr: "سورة البقرة",
      surahNameEn: "Al-Baqara",
      nowMs: 1000,
    });
    expect(first.added).toBe(true);
    expect(first.limitReached).toBe(false);
    expect(isAyahBookmarked(first.prefs, 2, 255)).toBe(true);

    // Toggling the same Ayah removes it
    const removed = toggleQuranBookmark(first.prefs, {
      surahNumber: 2,
      ayahNumber: 255,
      surahNameAr: "سورة البقرة",
      surahNameEn: "Al-Baqara",
      nowMs: 2000,
    });
    expect(removed.added).toBe(false);
    expect(isAyahBookmarked(removed.prefs, 2, 255)).toBe(false);

    // Fill to MAX_QURAN_BOOKMARKS
    prefs = removed.prefs;
    for (let i = 1; i <= MAX_QURAN_BOOKMARKS; i += 1) {
      const res = toggleQuranBookmark(prefs, {
        surahNumber: 2,
        ayahNumber: i,
        surahNameAr: "سورة البقرة",
        surahNameEn: "Al-Baqara",
        nowMs: 3000 + i,
      });
      expect(res.added).toBe(true);
      prefs = res.prefs;
    }

    const overflow = toggleQuranBookmark(prefs, {
      surahNumber: 3,
      ayahNumber: 1,
      surahNameAr: "سورة آل عمران",
      surahNameEn: "Aal-i-Imraan",
      nowMs: 9999,
    });
    expect(overflow.added).toBe(false);
    expect(overflow.limitReached).toBe(true);
    expect(overflow.prefs.bookmarks).toHaveLength(MAX_QURAN_BOOKMARKS);

    const afterRemove = removeQuranBookmark(prefs, buildBookmarkKey(2, 1));
    expect(afterRemove.bookmarks).toHaveLength(MAX_QURAN_BOOKMARKS - 1);
  });

  it("updates lastRead and validates display preference patches", () => {
    let prefs = createDefaultQuranPrefs();
    prefs = updateLastRead(prefs, {
      surahNumber: 18,
      ayahNumber: 10,
      surahNameAr: "سورة الكهف",
      surahNameEn: "Al-Kahf",
      nowMs: 5000,
    });
    expect(prefs.lastRead?.surahNumber).toBe(18);
    expect(prefs.lastRead?.ayahNumber).toBe(10);

    const updated = updateQuranDisplayPrefs(prefs, {
      fontScale: "xl",
      readingMode: "flow",
      showTranslation: false,
    });
    expect(updated.fontScale).toBe("xl");
    expect(updated.readingMode).toBe("flow");
    expect(updated.showTranslation).toBe(false);

    // Invalid patch is safely ignored
    const invalid = updateQuranDisplayPrefs(updated, { fontScale: "giant" });
    expect(invalid.fontScale).toBe("xl");
  });
});

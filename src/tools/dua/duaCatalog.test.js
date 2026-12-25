import { describe, expect, it } from "vitest";
import {
  ALL_DUAS,
  DUA_BY_CATEGORY,
  DUA_CATEGORIES,
  DUA_CATEGORY_IDS,
  getDuaCategory,
  getDuasForCategory,
  isValidDuaCategory,
} from "@brain/data/dua/index.js";
import {
  duaCategorySchema,
  duaItemSchema,
  normalizeArabicKey,
} from "./duaSchema.js";

describe("Comprehensive Duas catalog & allowlist integrity", () => {
  it("defines exactly the 5 ordered categories and validates every category contract", () => {
    expect(DUA_CATEGORY_IDS).toEqual([
      "quran",
      "ramadan",
      "travel",
      "friday",
      "healing",
    ]);
    expect(DUA_CATEGORIES).toHaveLength(5);

    for (const category of DUA_CATEGORIES) {
      const parsed = duaCategorySchema.safeParse(category);
      expect(parsed.success).toBe(true);
      expect(category.id).toBe(category.slug);
    }
  });

  it("enforces strict prototype-safe category allowlist lookups", () => {
    for (const slug of DUA_CATEGORY_IDS) {
      expect(isValidDuaCategory(slug)).toBe(true);
      expect(getDuaCategory(slug)?.slug).toBe(slug);
      expect(Array.isArray(getDuasForCategory(slug))).toBe(true);
    }

    for (const invalid of [
      "unknown",
      "constructor",
      "toString",
      "__proto__",
      "valueOf",
      "",
      null,
      undefined,
    ]) {
      expect(isValidDuaCategory(invalid)).toBe(false);
      expect(getDuaCategory(invalid)).toBeNull();
      expect(getDuasForCategory(invalid)).toEqual([]);
    }
  });

  it("keeps ALL_DUAS synchronized with DUA_BY_CATEGORY and validates every populated entry", () => {
    const combinedCount = DUA_CATEGORY_IDS.reduce(
      (sum, slug) => sum + DUA_BY_CATEGORY[slug].length,
      0,
    );
    expect(ALL_DUAS).toHaveLength(combinedCount);

    const globalIds = new Set();

    for (const slug of DUA_CATEGORY_IDS) {
      const seenArabic = new Set();
      for (const item of DUA_BY_CATEGORY[slug]) {
        const parsed = duaItemSchema.safeParse(item);
        expect(parsed.success).toBe(true);
        expect(item.category).toBe(slug);

        expect(globalIds.has(item.id)).toBe(false);
        globalIds.add(item.id);

        const normalizedArabic = normalizeArabicKey(item.arabic);
        expect(normalizedArabic.length).toBeGreaterThan(0);
        expect(seenArabic.has(normalizedArabic)).toBe(false);
        seenArabic.add(normalizedArabic);
      }
    }
  });

  it("locks exact 45 sequential Quranic Duas with verified provenance and Surah/Ayah citations", () => {
    const quranItems = DUA_BY_CATEGORY.quran;
    expect(quranItems).toHaveLength(45);

    quranItems.forEach((item, index) => {
      const expectedId = `dua-quran-${String(index + 1).padStart(2, "0")}`;
      expect(item.id).toBe(expectedId);
      expect(item.provenanceType).toBe("quran");
      expect(item.repeat).toBeNull();
      expect(item.source.en).toMatch(
        /^Surah .+ — Ayahs? \d+(?:–\d+)? \(\d+:\d+(?:–\d+)?\)$/,
      );
      expect(item.source.ar).toMatch(
        /^سورة .+ — (?:الآية \d+|(?:الآيتان|الآيات) \d+–\d+)$/,
      );
    });
  });

  it("locks exact 30 sequential Ramadan Duas with transparent general provenance", () => {
    const ramadanItems = DUA_BY_CATEGORY.ramadan;
    expect(ramadanItems).toHaveLength(30);

    ramadanItems.forEach((item, index) => {
      const expectedId = `dua-ramadan-${String(index + 1).padStart(2, "0")}`;
      expect(item.id).toBe(expectedId);
      expect(item.provenanceType).toBe("general");
      expect(item.repeat).toBeNull();
      expect(item.source.en).toMatch(
        new RegExp(`^Day ${index + 1} of Ramadan — General Supplication$`),
      );
      expect(item.source.ar).toMatch(/^اليوم .+ من رمضان — دعاء عام$/);
    });
  });

  it("locks exact 10 sequential Traveling Duas with verified Quranic & Sahih Hadith provenance", () => {
    const travelItems = DUA_BY_CATEGORY.travel;
    expect(travelItems).toHaveLength(10);

    travelItems.forEach((item, index) => {
      const expectedId = `dua-travel-${String(index + 1).padStart(2, "0")}`;
      expect(item.id).toBe(expectedId);
      expect(item.repeat).toBeNull();
      expect(item.provenanceType).toBe(index === 1 ? "quran" : "hadith");
    });
  });

  it("locks exact 10 sequential Friday Duas with transparent general & Sahih Hadith provenance", () => {
    const fridayItems = DUA_BY_CATEGORY.friday;
    expect(fridayItems).toHaveLength(10);

    fridayItems.forEach((item, index) => {
      const expectedId = `dua-friday-${String(index + 1).padStart(2, "0")}`;
      expect(item.id).toBe(expectedId);
      expect(item.repeat).toBeNull();
      expect(item.provenanceType).toBe(index < 4 ? "general" : "hadith");
    });
  });

  it("locks exact 24 sequential Healing Duas with verified provenance and Sunnah repeat counts", () => {
    const healingItems = DUA_BY_CATEGORY.healing;
    expect(healingItems).toHaveLength(24);
    expect(ALL_DUAS).toHaveLength(119);

    healingItems.forEach((item, index) => {
      const expectedId = `dua-healing-${String(index + 1).padStart(2, "0")}`;
      expect(item.id).toBe(expectedId);
      expect(item.repeat).toBe(index === 3 ? 7 : null);
    });

    expect(healingItems[3].provenanceType).toBe("hadith");
    expect(healingItems[4].provenanceType).toBe("quran");
    expect(healingItems[9].provenanceType).toBe("hadith");
    expect(healingItems[21].provenanceType).toBe("quran");
    expect(healingItems[22].provenanceType).toBe("hadith");
  });
});

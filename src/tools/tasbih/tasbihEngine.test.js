import { describe, expect, it } from "vitest";
import {
  ADHKAR_CATEGORIES,
  ADHKAR_ITEMS,
} from "../../brain/data/adhkarCatalog.js";
import {
  MAX_CUSTOM_DHIKR,
  tasbihStateSchema,
} from "../schemas/stateSchemas.js";
import {
  addCustomDhikrItem,
  createDefaultTasbihState,
  decrementTasbih,
  getEntryProgress,
  incrementAdhkarItemCount,
  incrementTasbih,
  removeCustomDhikrItem,
  resetAdhkarCategoryCounts,
  resetCurrentTasbih,
  syncAdhkarDateKey,
  updateTasbihTarget,
} from "./tasbihEngine.js";

function normalizeArabicForDedup(value) {
  return value
    .normalize("NFC")
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

describe("tasbihEngine", () => {
  it("increments counts, rolls over cleanly on target completion, and tracks cycles & lifetimeTotal", () => {
    let state = createDefaultTasbihState("2026-12-17");
    state = updateTasbihTarget(state, "subhanallah", 3, 33);

    const step1 = incrementTasbih(state, "subhanallah", 33);
    expect(step1.completedCycle).toBe(false);
    expect(getEntryProgress(step1.state, "subhanallah").count).toBe(1);

    const step2 = incrementTasbih(step1.state, "subhanallah", 33);
    const step3 = incrementTasbih(step2.state, "subhanallah", 33);

    expect(step3.completedCycle).toBe(true);
    expect(getEntryProgress(step3.state, "subhanallah")).toEqual({
      count: 0,
      target: 3,
      cycles: 1,
    });
    expect(step3.state.lifetimeTotal).toBe(3);
  });

  it("supports unlimited free-count mode (target = 0), undo clamping, and safe reset", () => {
    let state = createDefaultTasbihState("2026-12-17");
    state = updateTasbihTarget(state, "tahlil", 0, 100);

    const step1 = incrementTasbih(state, "tahlil", 100);
    const step2 = incrementTasbih(step1.state, "tahlil", 100);
    expect(step2.completedCycle).toBe(false);
    expect(getEntryProgress(step2.state, "tahlil").count).toBe(2);

    const undone = decrementTasbih(step2.state, "tahlil", 100);
    expect(getEntryProgress(undone, "tahlil").count).toBe(1);
    expect(undone.lifetimeTotal).toBe(1);

    const reset = resetCurrentTasbih(undone, "tahlil", 100);
    expect(getEntryProgress(reset, "tahlil").count).toBe(0);
    expect(decrementTasbih(reset, "tahlil", 100).lifetimeTotal).toBe(1);
  });

  it("validates custom dhikr items, enforces the 20-item cap, and falls back cleanly on delete", () => {
    let state = createDefaultTasbihState("2026-12-17");

    const invalid = addCustomDhikrItem(state, { arabic: "   " });
    expect(invalid.ok).toBe(false);
    expect(invalid.reason).toBe("invalidInput");

    let lastCreatedId = null;
    for (let i = 0; i < MAX_CUSTOM_DHIKR; i += 1) {
      const res = addCustomDhikrItem(state, {
        arabic: `ذكر مخصص ${i + 1}`,
        transliteration: `Custom ${i + 1}`,
        meaning: "Custom remembrance",
        defaultTarget: 33,
      });
      expect(res.ok).toBe(true);
      state = res.state;
      lastCreatedId = res.item.id;
    }

    const overflow = addCustomDhikrItem(state, { arabic: "زيادة" });
    expect(overflow.ok).toBe(false);
    expect(overflow.reason).toBe("limitReached");

    const afterDelete = removeCustomDhikrItem(
      state,
      lastCreatedId,
      "subhanallah",
    );
    expect(afterDelete.customDhikr).toHaveLength(MAX_CUSTOM_DHIKR - 1);
    expect(afterDelete.activeDhikrId).toBe("subhanallah");
  });

  it("tracks daily Adhkar progress, resets per category, and clears cleanly on local date rollover", () => {
    let state = createDefaultTasbihState("2026-12-17");

    const r1 = incrementAdhkarItemCount(
      state,
      "after-subhanallah",
      2,
      "2026-12-17",
    );
    expect(r1.reachedTarget).toBe(false);

    const r2 = incrementAdhkarItemCount(
      r1.state,
      "after-subhanallah",
      2,
      "2026-12-17",
    );
    expect(r2.reachedTarget).toBe(true);
    expect(r2.state.adhkarCounts["after-subhanallah"]).toBe(2);

    // Extra click past target does not over-increment
    const r3 = incrementAdhkarItemCount(
      r2.state,
      "after-subhanallah",
      2,
      "2026-12-17",
    );
    expect(r3.state.adhkarCounts["after-subhanallah"]).toBe(2);

    // Category reset clears only specified IDs
    const rOther = incrementAdhkarItemCount(
      r3.state,
      "morning-tasbih",
      3,
      "2026-12-17",
    );
    const afterCatReset = resetAdhkarCategoryCounts(
      rOther.state,
      ["after-subhanallah"],
      "2026-12-17",
    );
    expect(afterCatReset.adhkarCounts["after-subhanallah"]).toBeUndefined();
    expect(afterCatReset.adhkarCounts["morning-tasbih"]).toBe(1);

    // Next local day clears all daily counts while keeping lifetimeTotal
    const nextDay = syncAdhkarDateKey(afterCatReset, "2026-12-18");
    expect(nextDay.adhkarDateKey).toBe("2026-12-18");
    expect(nextDay.adhkarCounts).toEqual({});
    expect(nextDay.lifetimeTotal).toBe(3);
  });
});

describe("ADHKAR_ITEMS catalog & morning expansion integrity", () => {
  const validCategoryIds = new Set(ADHKAR_CATEGORIES.map((cat) => cat.id));
  const morningItems = ADHKAR_ITEMS.filter(
    (item) => item.category === "morning",
  );

  it("preserves legacy afterPrayer IDs, enforces expanded coverage, validates Zod persistence, and resets afterPrayer without touching Morning counts", () => {
    const afterPrayerItems = ADHKAR_ITEMS.filter(
      (item) => item.category === "afterPrayer",
    );
    const afterPrayerIds = afterPrayerItems.map((item) => item.id);

    expect(afterPrayerItems.length).toBeGreaterThanOrEqual(13);
    for (const legacyId of [
      "after-istighfar",
      "after-subhanallah",
      "after-alhamdulillah",
      "after-allahuakbar",
    ]) {
      expect(afterPrayerIds).toContain(legacyId);
    }

    // Confirm corrected Sunnah targets for Fajr/Maghrib and post-Fajr items
    expect(
      afterPrayerItems.find((item) => item.id === "after-tahlil-yuhyi-yumit")
        ?.target,
    ).toBe(10);
    expect(
      afterPrayerItems.find((item) => item.id === "after-ilman-nafian")?.target,
    ).toBe(1);

    let state = createDefaultTasbihState("2026-12-23");
    state = incrementAdhkarItemCount(
      state,
      "morning-tasbih",
      100,
      "2026-12-23",
    ).state;

    // Complete a single-target Quranic item (Ayat al-Kursi) and verify clamping
    const kursi = incrementAdhkarItemCount(
      state,
      "after-ayat-kursi",
      1,
      "2026-12-23",
    );
    expect(kursi.reachedTarget).toBe(true);
    const kursiRepeat = incrementAdhkarItemCount(
      kursi.state,
      "after-ayat-kursi",
      1,
      "2026-12-23",
    );
    expect(kursiRepeat.reachedTarget).toBe(false);
    expect(kursiRepeat.state.adhkarCounts["after-ayat-kursi"]).toBe(1);

    // Populate all afterPrayer IDs and confirm Zod persistence accepts the full map
    state = kursiRepeat.state;
    for (const item of afterPrayerItems) {
      state = incrementAdhkarItemCount(
        state,
        item.id,
        item.target,
        "2026-12-23",
      ).state;
    }

    expect(tasbihStateSchema.safeParse(state).success).toBe(true);

    // Resetting afterPrayer clears all afterPrayer counts while keeping morning-tasbih intact
    const resetState = resetAdhkarCategoryCounts(
      state,
      afterPrayerIds,
      "2026-12-23",
    );
    for (const id of afterPrayerIds) {
      expect(resetState.adhkarCounts[id]).toBeUndefined();
    }
    expect(resetState.adhkarCounts["morning-tasbih"]).toBe(1);
  });

  it("preserves legacy evening IDs, verifies corrected evening wording and targets, validates Zod persistence, and isolates evening resets", () => {
    const eveningItems = ADHKAR_ITEMS.filter(
      (item) => item.category === "evening",
    );
    const eveningIds = eveningItems.map((item) => item.id);

    expect(eveningItems.length).toBeGreaterThanOrEqual(11);
    for (const legacyId of [
      "evening-tasbih",
      "evening-protection",
      "evening-hawqala",
    ]) {
      expect(eveningIds).toContain(legacyId);
    }

    // Regression guards for defects corrected from reference source
    const amsayna = eveningItems.find(
      (item) => item.id === "evening-amsayna-mulk",
    );
    expect(amsayna?.arabic).toContain("اللَّيْلَةِ");
    expect(amsayna?.arabic).not.toContain("الْيَوْمِ");

    const yaHayyu = eveningItems.find((item) => item.id === "evening-ya-hayyu");
    expect(yaHayyu?.arabic).toContain("بِرَحْمَتِكَ");
    expect(yaHayyu?.arabic).not.toContain("بِرَحْمَتِكِ");

    expect(
      eveningItems.find((item) => item.id === "evening-tahlil-100")?.target,
    ).toBe(100);

    let state = createDefaultTasbihState("2026-12-23");
    state = incrementAdhkarItemCount(
      state,
      "after-subhanallah",
      33,
      "2026-12-23",
    ).state;

    // Single-target clamping on evening-amsayna-mulk
    const first = incrementAdhkarItemCount(
      state,
      "evening-amsayna-mulk",
      1,
      "2026-12-23",
    );
    expect(first.reachedTarget).toBe(true);
    const repeat = incrementAdhkarItemCount(
      first.state,
      "evening-amsayna-mulk",
      1,
      "2026-12-23",
    );
    expect(repeat.reachedTarget).toBe(false);
    expect(repeat.state.adhkarCounts["evening-amsayna-mulk"]).toBe(1);

    // Populate all evening IDs and confirm Zod persistence accepts the full map
    state = repeat.state;
    for (const item of eveningItems) {
      state = incrementAdhkarItemCount(
        state,
        item.id,
        item.target,
        "2026-12-23",
      ).state;
    }

    expect(tasbihStateSchema.safeParse(state).success).toBe(true);

    // Resetting evening clears all evening counts without touching after-subhanallah
    const resetState = resetAdhkarCategoryCounts(
      state,
      eveningIds,
      "2026-12-23",
    );
    for (const id of eveningIds) {
      expect(resetState.adhkarCounts[id]).toBeUndefined();
    }
    expect(resetState.adhkarCounts["after-subhanallah"]).toBe(1);
  });

  it("ensures every catalog entry has a valid category, unique ID, verified bilingual fields, and no per-category Arabic duplicates", () => {
    expect(ADHKAR_ITEMS.length).toBeGreaterThan(0);
    expect(morningItems.length).toBeGreaterThanOrEqual(10);
    expect(morningItems.some((item) => item.target === 1)).toBe(true);
    expect(morningItems.some((item) => item.target > 1)).toBe(true);

    const seenIds = new Set();
    const seenCategoryTexts = new Set();

    for (const item of ADHKAR_ITEMS) {
      expect(typeof item.id, "Missing string id").toBe("string");
      expect(item.id.trim(), `Whitespace in id: ${item.id}`).toBe(item.id);
      expect(item.id.length, "Empty id").toBeGreaterThan(0);
      expect(seenIds.has(item.id), `Duplicate id: ${item.id}`).toBe(false);
      seenIds.add(item.id);

      expect(
        validCategoryIds.has(item.category),
        `Unknown category "${item.category}" on ${item.id}`,
      ).toBe(true);

      expect(typeof item.arabic, `Missing arabic on ${item.id}`).toBe("string");
      expect(
        item.arabic.trim().length,
        `Short arabic on ${item.id}`,
      ).toBeGreaterThan(5);
      expect(item.arabic, `Arabic script missing on ${item.id}`).toMatch(
        /[\u0600-\u06FF]/,
      );
      expect(
        item.arabic,
        `Unpopulated placeholder on ${item.id}`,
      ).not.toContain("POPULATE_FROM_VERIFIED_EDITION");

      const dedupKey = `${item.category}:${normalizeArabicForDedup(item.arabic)}`;
      expect(
        seenCategoryTexts.has(dedupKey),
        `Duplicate Arabic text in category "${item.category}" on ${item.id}`,
      ).toBe(false);
      seenCategoryTexts.add(dedupKey);

      expect(
        typeof item.transliteration,
        `Missing transliteration on ${item.id}`,
      ).toBe("string");
      expect(
        item.transliteration.trim().length,
        `Empty transliteration on ${item.id}`,
      ).toBeGreaterThan(2);
      expect(
        item.transliteration,
        `Unpopulated transliteration placeholder on ${item.id}`,
      ).not.toContain("POPULATE_FROM_VERIFIED_EDITION");

      expect(
        item.meaning?.en?.trim().length ?? 0,
        `Missing EN meaning on ${item.id}`,
      ).toBeGreaterThan(0);
      expect(
        item.meaning?.ar?.trim().length ?? 0,
        `Missing AR meaning on ${item.id}`,
      ).toBeGreaterThan(0);
      expect(
        item.source?.en?.trim().length ?? 0,
        `Missing EN source on ${item.id}`,
      ).toBeGreaterThan(0);
      expect(
        item.source?.ar?.trim().length ?? 0,
        `Missing AR source on ${item.id}`,
      ).toBeGreaterThan(0);

      expect(
        Number.isInteger(item.target),
        `Non-integer target on ${item.id}`,
      ).toBe(true);
      expect(item.target, `Target < 1 on ${item.id}`).toBeGreaterThanOrEqual(1);
      expect(item.target, `Target > 1000 on ${item.id}`).toBeLessThanOrEqual(
        1000,
      );
    }
  });

  it("handles single-target completion, multi-target clamping, Zod persistence, and isolated category reset across all Morning IDs", () => {
    let state = createDefaultTasbihState("2026-12-23");

    // Seed a non-morning item to confirm Morning reset does not touch other categories
    const nonMorningItem = ADHKAR_ITEMS.find(
      (item) => item.category !== "morning",
    );
    if (nonMorningItem) {
      state = incrementAdhkarItemCount(
        state,
        nonMorningItem.id,
        nonMorningItem.target,
        "2026-12-23",
      ).state;
    }

    // 1. Single-read item (target = 1) completes on first tap and clamps on repeat
    const singleTargetItem = morningItems.find((item) => item.target === 1);
    expect(singleTargetItem).toBeDefined();

    const singleFirst = incrementAdhkarItemCount(
      state,
      singleTargetItem.id,
      singleTargetItem.target,
      "2026-12-23",
    );
    expect(singleFirst.reachedTarget).toBe(true);
    expect(singleFirst.state.adhkarCounts[singleTargetItem.id]).toBe(1);

    const singleRepeat = incrementAdhkarItemCount(
      singleFirst.state,
      singleTargetItem.id,
      singleTargetItem.target,
      "2026-12-23",
    );
    expect(singleRepeat.reachedTarget).toBe(false);
    expect(singleRepeat.state.adhkarCounts[singleTargetItem.id]).toBe(1);

    // 2. Multi-count Morning item (target > 1) reaches target on exact count and clamps
    const multiTargetItem = morningItems.find(
      (item) => item.target > 1 && item.target <= 10,
    );
    expect(multiTargetItem).toBeDefined();

    let nextState = singleRepeat.state;
    for (let step = 1; step <= multiTargetItem.target; step += 1) {
      const res = incrementAdhkarItemCount(
        nextState,
        multiTargetItem.id,
        multiTargetItem.target,
        "2026-12-23",
      );
      expect(res.reachedTarget).toBe(step === multiTargetItem.target);
      nextState = res.state;
    }

    const multiOverflow = incrementAdhkarItemCount(
      nextState,
      multiTargetItem.id,
      multiTargetItem.target,
      "2026-12-23",
    );
    expect(multiOverflow.reachedTarget).toBe(false);
    expect(multiOverflow.state.adhkarCounts[multiTargetItem.id]).toBe(
      multiTargetItem.target,
    );

    // 3. Populate every Morning ID and confirm Zod persistence accepts the full map
    state = multiOverflow.state;
    for (const item of morningItems) {
      state = incrementAdhkarItemCount(
        state,
        item.id,
        item.target,
        "2026-12-23",
      ).state;
    }

    const parsed = tasbihStateSchema.safeParse(state);
    expect(parsed.success).toBe(true);

    // 4. Resetting the Morning category clears all Morning keys while preserving other categories
    const morningIds = morningItems.map((item) => item.id);
    const resetState = resetAdhkarCategoryCounts(
      state,
      morningIds,
      "2026-12-23",
    );
    for (const id of morningIds) {
      expect(resetState.adhkarCounts[id]).toBeUndefined();
    }
    if (nonMorningItem) {
      expect(resetState.adhkarCounts[nonMorningItem.id]).toBe(1);
    }
  });
  it("preserves legacy sleep IDs, enforces exact Sunnah sleep targets, validates Zod persistence, and isolates sleep resets", () => {
    const sleepItems = ADHKAR_ITEMS.filter((item) => item.category === "sleep");
    const sleepIds = sleepItems.map((item) => item.id);

    // Exact count: 3 legacy Fatimah Tasbih + 7 net-new bedtime supplications = 10
    expect(sleepItems.length).toBe(10);

    const expectedTargets = {
      "sleep-fatimah-subhan": 33,
      "sleep-fatimah-hamd": 33,
      "sleep-fatimah-takbir": 34,
      "sleep-bismika-rabbi": 1,
      "sleep-khalaqta-nafsi": 1,
      "sleep-qini-adhabak": 3,
      "sleep-bismika-amut": 1,
      "sleep-alhamdulillah-atamana": 1,
      "sleep-alim-ghayb": 1,
      "sleep-aslamtu-nafsi": 1,
    };

    for (const [id, target] of Object.entries(expectedTargets)) {
      const entry = sleepItems.find((item) => item.id === id);
      expect(entry).toBeDefined();
      expect(entry?.target).toBe(target);
    }

    // Confirm #06 stayed consistent with morning-alim-ghayb
    const morningAlim = ADHKAR_ITEMS.find(
      (item) => item.id === "morning-alim-ghayb",
    );
    const sleepAlim = sleepItems.find((item) => item.id === "sleep-alim-ghayb");
    expect(sleepAlim?.arabic).toBe(morningAlim?.arabic);
    expect(sleepAlim?.transliteration).toBe(morningAlim?.transliteration);

    let state = createDefaultTasbihState("2026-12-23");
    state = incrementAdhkarItemCount(
      state,
      "evening-tasbih",
      100,
      "2026-12-23",
    ).state;

    // Single-target clamping on sleep-bismika-amut (corrected from 33 -> 1)
    const first = incrementAdhkarItemCount(
      state,
      "sleep-bismika-amut",
      1,
      "2026-12-23",
    );
    expect(first.reachedTarget).toBe(true);
    const repeat = incrementAdhkarItemCount(
      first.state,
      "sleep-bismika-amut",
      1,
      "2026-12-23",
    );
    expect(repeat.reachedTarget).toBe(false);
    expect(repeat.state.adhkarCounts["sleep-bismika-amut"]).toBe(1);

    // Populate all 10 sleep IDs and confirm Zod persistence accepts the full map
    state = repeat.state;
    for (const item of sleepItems) {
      state = incrementAdhkarItemCount(
        state,
        item.id,
        item.target,
        "2026-12-23",
      ).state;
    }

    expect(tasbihStateSchema.safeParse(state).success).toBe(true);

    // Resetting sleep clears all sleep counts without touching evening-tasbih
    const resetState = resetAdhkarCategoryCounts(state, sleepIds, "2026-12-23");
    for (const id of sleepIds) {
      expect(resetState.adhkarCounts[id]).toBeUndefined();
    }
    expect(resetState.adhkarCounts["evening-tasbih"]).toBe(1);
  });
});

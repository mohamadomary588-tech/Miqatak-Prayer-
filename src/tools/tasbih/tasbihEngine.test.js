import { describe, expect, it } from "vitest";
import { MAX_CUSTOM_DHIKR } from "../schemas/stateSchemas.js";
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

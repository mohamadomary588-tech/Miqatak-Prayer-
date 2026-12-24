import { DUA_CATEGORIES, DUA_CATEGORY_IDS } from "./categories.js";
import { QURAN_DUAS } from "./quranDuas.js";
import { RAMADAN_DUAS } from "./ramadanDuas.js";
import { TRAVEL_DUAS } from "./travelDuas.js";
import { FRIDAY_DUAS } from "./fridayDuas.js";
import { HEALING_DUAS } from "./healingDuas.js";

export { DUA_CATEGORIES, DUA_CATEGORY_IDS };

export const DUA_BY_CATEGORY = {
  quran: QURAN_DUAS,
  ramadan: RAMADAN_DUAS,
  travel: TRAVEL_DUAS,
  friday: FRIDAY_DUAS,
  healing: HEALING_DUAS,
};

export const ALL_DUAS = DUA_CATEGORY_IDS.flatMap(
  (id) => DUA_BY_CATEGORY[id] ?? [],
);

export function isValidDuaCategory(slug) {
  return typeof slug === "string" && DUA_CATEGORY_IDS.includes(slug);
}

export function getDuaCategory(slug) {
  if (!isValidDuaCategory(slug)) return null;
  return DUA_CATEGORIES.find((cat) => cat.slug === slug) ?? null;
}

export function getDuasForCategory(slug) {
  if (!isValidDuaCategory(slug)) return [];
  return DUA_BY_CATEGORY[slug] ?? [];
}

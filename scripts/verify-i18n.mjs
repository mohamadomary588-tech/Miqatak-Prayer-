import fs from "node:fs";
import path from "node:path";

const enPath = path.resolve("src/brain/i18n/en.json");
const arPath = path.resolve("src/brain/i18n/ar.json");

const en = JSON.parse(fs.readFileSync(enPath, "utf8"));
const ar = JSON.parse(fs.readFileSync(arPath, "utf8"));

function flatten(obj, prefix = "") {
  const out = {};
  for (const [key, val] of Object.entries(obj)) {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (val && typeof val === "object" && !Array.isArray(val)) {
      Object.assign(out, flatten(val, nextKey));
    } else {
      out[nextKey] = val;
    }
  }
  return out;
}

const enFlat = flatten(en);
const arFlat = flatten(ar);

const missingInAr = Object.keys(enFlat).filter((k) => !(k in arFlat));
const extraInAr = Object.keys(arFlat).filter((k) => !(k in enFlat));
const emptyEn = Object.entries(enFlat).filter(
  ([, v]) => typeof v !== "string" || v.trim() === "",
);
const emptyAr = Object.entries(arFlat).filter(
  ([, v]) => typeof v !== "string" || v.trim() === "",
);

if (
  missingInAr.length ||
  extraInAr.length ||
  emptyEn.length ||
  emptyAr.length
) {
  console.error("i18n verification failed:", {
    missingInAr,
    extraInAr,
    emptyEn,
    emptyAr,
  });
  process.exit(1);
}

console.log(
  `verify:i18n passed (${Object.keys(enFlat).length} bilingual keys matched 100%).`,
);

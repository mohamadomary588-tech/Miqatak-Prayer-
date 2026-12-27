import { describe, expect, it } from "vitest";
import {
  CANONICAL_SURAH_AYAH_COUNTS,
  EXPECTED_AYAH_COUNT,
  EXPECTED_SURAH_COUNT,
  QURAN_OFFLINE_EDITION,
  computeQuranIntegrityDigest,
  validateFullArabicQuranPayload,
} from "./quranVault.js";

function buildValidMockQuranPayload() {
  const counts = Array.from({ length: EXPECTED_SURAH_COUNT }, () => 50);

  for (const [surahNum, ayahCount] of Object.entries(
    CANONICAL_SURAH_AYAH_COUNTS,
  )) {
    counts[Number(surahNum) - 1] = ayahCount;
  }

  const currentTotal = counts.reduce((sum, n) => sum + n, 0);
  counts[2] += EXPECTED_AYAH_COUNT - currentTotal;

  let globalAyahNumber = 1;
  const surahs = counts.map((ayahCount, idx) => {
    const number = idx + 1;
    const ayahs = Array.from({ length: ayahCount }, (_, aIdx) => ({
      number: globalAyahNumber++,
      numberInSurah: aIdx + 1,
      text: `آية ${number}:${aIdx + 1}`,
      juz: 1,
      page: 1,
      hizbQuarter: 1,
      sajda: false,
      translation: "MUST_NOT_BE_STORED",
    }));

    return {
      number,
      name: `سورة ${number}`,
      englishName: `Surah ${number}`,
      englishNameTranslation: `Translation ${number}`,
      revelationType: "Meccan",
      ayahs,
    };
  });

  return {
    code: 200,
    status: "OK",
    data: { surahs },
  };
}

describe("quranVault integrity validation", () => {
  it("accepts a complete 114-surah / 6236-ayah Arabic payload and strips non-Arabic fields", () => {
    const payload = buildValidMockQuranPayload();
    const result = validateFullArabicQuranPayload(payload);

    expect(result.ok).toBe(true);
    expect(result.surahCount).toBe(114);
    expect(result.ayahCount).toBe(6236);
    expect(result.surahs[0].edition).toBe(QURAN_OFFLINE_EDITION);
    expect(result.surahs[0].ayahs[0].text).toBe("آية 1:1");
    expect(result.surahs[0].ayahs[0]).not.toHaveProperty("translation");
  });

  it("rejects truncated payloads missing surahs", () => {
    const payload = buildValidMockQuranPayload();
    payload.data.surahs.pop();
    const result = validateFullArabicQuranPayload(payload);

    expect(result.ok).toBe(false);
    expect(result.reason).toBe("INVALID_SURAH_COUNT");
  });

  it("rejects canonical ayah count mismatches (e.g. altered Al-Fatihah)", () => {
    const payload = buildValidMockQuranPayload();
    payload.data.surahs[0].ayahs.pop();
    const result = validateFullArabicQuranPayload(payload);

    expect(result.ok).toBe(false);
    expect(result.reason).toBe("CANONICAL_AYAH_COUNT_MISMATCH");
  });

  it("rejects empty Arabic ayah text", () => {
    const payload = buildValidMockQuranPayload();
    payload.data.surahs[10].ayahs[0].text = "   ";
    const result = validateFullArabicQuranPayload(payload);

    expect(result.ok).toBe(false);
    expect(result.reason).toBe("INVALID_AYAH_ENTRY");
  });

  it("produces deterministic SHA-256 digests that detect any single-character text tamper", async () => {
    const payloadA = buildValidMockQuranPayload();
    const payloadB = buildValidMockQuranPayload();
    payloadB.data.surahs[113].ayahs[5].text = "آية معدلة";

    const validA = validateFullArabicQuranPayload(payloadA);
    const validB = validateFullArabicQuranPayload(payloadB);

    const hashA1 = await computeQuranIntegrityDigest(validA.surahs);
    const hashA2 = await computeQuranIntegrityDigest(validA.surahs);
    const hashB = await computeQuranIntegrityDigest(validB.surahs);

    expect(hashA1.algorithm).toBe("SHA-256");
    expect(hashA1.digest).toBe(hashA2.digest);
    expect(hashA1.digest).not.toBe(hashB.digest);
  });
});

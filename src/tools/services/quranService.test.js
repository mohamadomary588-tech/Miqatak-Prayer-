import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CANONICAL_UTHMANI_BISMILLAH,
  MAX_CACHED_SURAHS,
  QURAN_ARABIC_EDITION,
  QURAN_ENGLISH_EDITION,
  QuranServiceError,
  clampSurahNumber,
  clearQuranServiceCache,
  extractLeadingBismillah,
  fetchSurahDetail,
  fetchSurahIndex,
  formatArabicIndicDigits,
} from "./quranService.js";

function makeMockSurahIndex() {
  return {
    code: 200,
    status: "OK",
    data: Array.from({ length: 114 }, (_, idx) => ({
      number: idx + 1,
      name: `سورة ${idx + 1}`,
      englishName: `Surah ${idx + 1}`,
      englishNameTranslation: `Chapter ${idx + 1}`,
      numberOfAyahs: 3,
      revelationType: idx % 2 === 0 ? "Meccan" : "Medinan",
    })),
  };
}

function makeDualSurahResponse(
  surahNumber,
  { arabicTexts, englishTexts, sajdaAtFirst = false } = {},
) {
  const arList = arabicTexts ?? ["[SYNTHETIC_AR_1]", "[SYNTHETIC_AR_2]"];
  const enList = englishTexts ?? ["[SYNTHETIC_EN_1]", "[SYNTHETIC_EN_2]"];

  return {
    code: 200,
    status: "OK",
    data: [
      {
        number: surahNumber,
        name: `سورة ${surahNumber}`,
        englishName: `Surah ${surahNumber}`,
        englishNameTranslation: `Chapter ${surahNumber}`,
        revelationType: "Meccan",
        numberOfAyahs: arList.length,
        edition: {
          identifier: QURAN_ARABIC_EDITION,
          language: "ar",
          name: "Uthmani",
          englishName: "Uthmani",
        },
        ayahs: arList.map((text, idx) => ({
          number: surahNumber * 10 + idx + 1,
          numberInSurah: idx + 1,
          text,
          juz: 1,
          page: 1,
          sajda: idx === 0 ? sajdaAtFirst : false,
        })),
      },
      {
        number: surahNumber,
        name: `سورة ${surahNumber}`,
        englishName: `Surah ${surahNumber}`,
        englishNameTranslation: `Chapter ${surahNumber}`,
        revelationType: "Meccan",
        numberOfAyahs: enList.length,
        edition: {
          identifier: QURAN_ENGLISH_EDITION,
          language: "en",
          name: "Saheeh International",
          englishName: "Saheeh International",
        },
        ayahs: enList.map((text, idx) => ({
          number: surahNumber * 10 + idx + 1,
          numberInSurah: idx + 1,
          text,
          juz: 1,
          page: 1,
          sajda: false,
        })),
      },
    ],
  };
}

describe("quranService", () => {
  beforeEach(() => {
    clearQuranServiceCache();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("clamps invalid Surah inputs safely and converts digits to Arabic-Indic", () => {
    expect(clampSurahNumber(114)).toBe(114);
    expect(clampSurahNumber(0)).toBe(1);
    expect(clampSurahNumber(999)).toBe(1);
    expect(clampSurahNumber("abc", 36)).toBe(36);
    expect(formatArabicIndicDigits(286)).toBe("٢٨٦");
  });

  it("enforces sacred Bismillah separation rules across Surah 1, 2, 9, and Ayah 2+", () => {
    // Surah 1 (Al-Fatihah): never separate Bismillah from Ayah 1
    const fatihah = extractLeadingBismillah(
      1,
      1,
      `\uFEFF${CANONICAL_UTHMANI_BISMILLAH}`,
    );
    expect(fatihah.extractedBismillah).toBeNull();
    expect(fatihah.ayahText).toBe(CANONICAL_UTHMANI_BISMILLAH);

    // Surah 9 (At-Tawbah): never extract or alter Ayah 1
    const tawbah = extractLeadingBismillah(9, 1, "[SYNTHETIC_TAWBAH_1]");
    expect(tawbah.extractedBismillah).toBeNull();
    expect(tawbah.ayahText).toBe("[SYNTHETIC_TAWBAH_1]");

    // Surah 2 Ayah 1 with Tanzil shadda-before-fatha order + BOM: extracts cleanly without mutating body
    const tanzilBismillah = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
    const baqarah = extractLeadingBismillah(
      2,
      1,
      `\uFEFF${tanzilBismillah} [SYNTHETIC_AYAH_1_BODY]`,
    );
    expect(baqarah.extractedBismillah).toBe(tanzilBismillah);
    expect(baqarah.ayahText).toBe("[SYNTHETIC_AYAH_1_BODY]");

    // Surah 27 Ayah 30 (Ayah > 1): never touched even if Bismillah appears
    const naml30 = extractLeadingBismillah(
      27,
      30,
      `${CANONICAL_UTHMANI_BISMILLAH} [SYNTHETIC_BODY]`,
    );
    expect(naml30.extractedBismillah).toBeNull();
    expect(naml30.ayahText).toBe(
      `${CANONICAL_UTHMANI_BISMILLAH} [SYNTHETIC_BODY]`,
    );
  });

  it("validates and caches the 114-Surah directory", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => makeMockSurahIndex(),
    });

    const first = await fetchSurahIndex({ fetchImpl: fetchMock });
    const second = await fetchSurahIndex({ fetchImpl: fetchMock });

    expect(first).toHaveLength(114);
    expect(second).toBe(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("parses valid dual-edition Surahs including Sajdah objects and omits banner on Surah 1 & 9", async () => {
    const fetchMock = vi.fn(async (url) => {
      if (url.includes("/surah/9/")) {
        return { ok: true, json: async () => makeDualSurahResponse(9) };
      }
      return {
        ok: true,
        json: async () =>
          makeDualSurahResponse(32, {
            arabicTexts: [
              `${CANONICAL_UTHMANI_BISMILLAH} [SYNTHETIC_1]`,
              "[SYNTHETIC_2]",
            ],
            sajdaAtFirst: { id: 10, recommended: false, obligatory: true },
          }),
      };
    });

    const surah32 = await fetchSurahDetail(32, { fetchImpl: fetchMock });
    expect(surah32.showBismillahBanner).toBe(true);
    expect(surah32.bismillahText).toBe(CANONICAL_UTHMANI_BISMILLAH);
    expect(surah32.ayahs[0].arabicText).toBe("[SYNTHETIC_1]");
    expect(surah32.ayahs[0].hasSajda).toBe(true);
    expect(surah32.ayahs[0].sajdaObligatory).toBe(true);

    const surah9 = await fetchSurahDetail(9, { fetchImpl: fetchMock });
    expect(surah9.showBismillahBanner).toBe(false);
    expect(surah9.bismillahText).toBeNull();
  });

  it("rejects misaligned Arabic/English Ayah arrays to prevent shifted translations", async () => {
    const mismatched = makeDualSurahResponse(112, {
      arabicTexts: ["[AR_1]", "[AR_2]"],
      englishTexts: ["[EN_1]"],
    });
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mismatched,
    });

    await expect(
      fetchSurahDetail(112, { fetchImpl: fetchMock }),
    ).rejects.toMatchObject({
      name: "QuranServiceError",
      code: "ALIGNMENT_ERROR",
    });
  });

  it("evicts the least-recently-used Surah when exceeding the 12-Surah LRU cap", async () => {
    const fetchMock = vi.fn(async (url) => {
      const match = url.match(/\/surah\/(\d+)\//);
      const num = Number(match[1]);
      return { ok: true, json: async () => makeDualSurahResponse(num) };
    });

    for (let i = 1; i <= MAX_CACHED_SURAHS; i += 1) {
      await fetchSurahDetail(i, { fetchImpl: fetchMock });
    }
    expect(fetchMock).toHaveBeenCalledTimes(MAX_CACHED_SURAHS);

    // Touch Surah 1 to refresh recency so Surah 2 becomes oldest
    await fetchSurahDetail(1, { fetchImpl: fetchMock });
    expect(fetchMock).toHaveBeenCalledTimes(MAX_CACHED_SURAHS);

    // Fetch Surah 13 -> evicts Surah 2 (not Surah 1)
    await fetchSurahDetail(13, { fetchImpl: fetchMock });
    expect(fetchMock).toHaveBeenCalledTimes(MAX_CACHED_SURAHS + 1);

    // Surah 1 is still cached; Surah 2 requires a fresh network fetch
    await fetchSurahDetail(1, { fetchImpl: fetchMock });
    expect(fetchMock).toHaveBeenCalledTimes(MAX_CACHED_SURAHS + 1);

    await fetchSurahDetail(2, { fetchImpl: fetchMock });
    expect(fetchMock).toHaveBeenCalledTimes(MAX_CACHED_SURAHS + 2);
  });

  it("aborts cleanly on caller abort or request timeout", async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      fetchSurahDetail(1, { signal: controller.signal, fetchImpl: vi.fn() }),
    ).rejects.toBeInstanceOf(QuranServiceError);

    const hangingFetch = vi.fn(
      (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => {
            const abortErr = new Error("Aborted");
            abortErr.name = "AbortError";
            reject(abortErr);
          });
        }),
    );

    await expect(
      fetchSurahDetail(1, { fetchImpl: hangingFetch, timeoutMs: 20 }),
    ).rejects.toMatchObject({ code: "TIMEOUT" });
  });
});

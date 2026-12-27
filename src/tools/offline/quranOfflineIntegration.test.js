import { describe, expect, it } from "vitest";
import {
  CANONICAL_UTHMANI_BISMILLAH,
  QURAN_ARABIC_EDITION,
  buildSurahDetailFromVaultRecord,
} from "../services/quranService.js";

describe("buildSurahDetailFromVaultRecord (Arabic-only offline reader)", () => {
  it("preserves Surah 1 (Al-Fatihah) without separate Bismillah banner and with zero translation", () => {
    const detail = buildSurahDetailFromVaultRecord({
      number: 1,
      name: "سُورَةُ ٱلْفَاتِحَةِ",
      englishName: "Al-Faatiha",
      englishNameTranslation: "The Opening",
      revelationType: "Meccan",
      numberOfAyahs: 1,
      edition: QURAN_ARABIC_EDITION,
      ayahs: [
        {
          number: 1,
          numberInSurah: 1,
          text: CANONICAL_UTHMANI_BISMILLAH,
          juz: 1,
          page: 1,
          sajda: false,
        },
      ],
    });

    expect(detail).not.toBeNull();
    expect(detail.offlineOnly).toBe(true);
    expect(detail.showBismillahBanner).toBe(false);
    expect(detail.bismillahText).toBeNull();
    expect(detail.editions).toEqual({
      arabic: QURAN_ARABIC_EDITION,
      english: null,
    });
    expect(detail.ayahs[0].arabicText).toBe(CANONICAL_UTHMANI_BISMILLAH);
    expect(detail.ayahs[0].englishText).toBe("");
  });

  it("extracts leading Bismillah cleanly on Surah 2 Ayah 1 and preserves Sajda flags", () => {
    const detail = buildSurahDetailFromVaultRecord({
      number: 2,
      name: "سُورَةُ البَقَرَةِ",
      englishName: "Al-Baqara",
      englishNameTranslation: "The Cow",
      revelationType: "Medinan",
      numberOfAyahs: 1,
      edition: QURAN_ARABIC_EDITION,
      ayahs: [
        {
          number: 8,
          numberInSurah: 1,
          text: `${CANONICAL_UTHMANI_BISMILLAH} الٓمٓ`,
          juz: 1,
          page: 2,
          sajda: { id: 1, obligatory: true },
        },
      ],
    });

    expect(detail.showBismillahBanner).toBe(true);
    expect(detail.bismillahText).toBe(CANONICAL_UTHMANI_BISMILLAH);
    expect(detail.ayahs[0].arabicText).toBe("الٓمٓ");
    expect(detail.ayahs[0].englishText).toBe("");
    expect(detail.ayahs[0].hasSajda).toBe(true);
    expect(detail.ayahs[0].sajdaObligatory).toBe(true);
  });

  it("never renders a Bismillah banner for Surah 9 (At-Tawbah)", () => {
    const detail = buildSurahDetailFromVaultRecord({
      number: 9,
      name: "سُورَةُ التَّوْبَةِ",
      englishName: "At-Tawba",
      englishNameTranslation: "The Repentance",
      revelationType: "Medinan",
      numberOfAyahs: 1,
      edition: QURAN_ARABIC_EDITION,
      ayahs: [
        {
          number: 1236,
          numberInSurah: 1,
          text: "بَرَآءَةٌ مِّنَ ٱللَّهِ وَرَسُولِهِۦ",
          juz: 10,
          page: 187,
          sajda: false,
        },
      ],
    });

    expect(detail.showBismillahBanner).toBe(false);
    expect(detail.bismillahText).toBeNull();
  });

  it("rejects corrupted vault records with broken ayah sequencing", () => {
    const detail = buildSurahDetailFromVaultRecord({
      number: 112,
      name: "سُورَةُ الإِخْلَاصِ",
      revelationType: "Meccan",
      numberOfAyahs: 1,
      ayahs: [{ number: 6222, numberInSurah: 2, text: "ٱللَّهُ ٱلصَّمَدُ" }],
    });

    expect(detail).toBeNull();
  });
});

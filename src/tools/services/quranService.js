import * as z from 'zod';
import {
  getSurahFromVault,
  getSurahIndexFromVault,
  isIndexedDbSupported,
  saveSingleSurahToVault,
  saveSurahIndexToVault,
} from '../offline/quranVault.js';

export const QURAN_API_BASE = 'https://api.alquran.cloud/v1';
export const QURAN_ARABIC_EDITION = 'quran-uthmani';
export const QURAN_ENGLISH_EDITION = 'en.sahih';
export const QURAN_REQUEST_TIMEOUT_MS = 8000;
export const MAX_CACHED_SURAHS = 12;

export const CANONICAL_UTHMANI_BISMILLAH =
  'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const UTHMANI_BISMILLAH_NFC = CANONICAL_UTHMANI_BISMILLAH.normalize('NFC');

const surahSummarySchema = z.object({
  number: z.number().int().min(1).max(114),
  name: z.string().trim().min(1),
  englishName: z.string().trim().min(1),
  englishNameTranslation: z.string().trim().min(1),
  numberOfAyahs: z.number().int().min(1).max(286),
  revelationType: z.enum(['Meccan', 'Medinan']),
});

const surahIndexResponseSchema = z.object({
  code: z.literal(200),
  status: z.literal('OK'),
  data: z.array(surahSummarySchema).length(114),
});

const sajdaFieldSchema = z
  .union([
    z.boolean(),
    z.object({
      id: z.number().int().positive(),
      recommended: z.boolean().optional(),
      obligatory: z.boolean().optional(),
    }),
  ])
  .optional()
  .default(false);

const rawAyahSchema = z.object({
  number: z.number().int().min(1).max(6236),
  text: z.string().min(1),
  numberInSurah: z.number().int().min(1).max(286),
  juz: z.number().int().min(1).max(30),
  page: z.number().int().min(1).max(604),
  hizbQuarter: z.number().int().min(1).max(240).optional(),
  sajda: sajdaFieldSchema,
});

const rawEditionSurahSchema = z.object({
  number: z.number().int().min(1).max(114),
  name: z.string().trim().min(1),
  englishName: z.string().trim().min(1),
  englishNameTranslation: z.string().trim().min(1),
  revelationType: z.enum(['Meccan', 'Medinan']),
  numberOfAyahs: z.number().int().min(1).max(286),
  ayahs: z.array(rawAyahSchema).min(1),
  edition: z.object({
    identifier: z.string().trim().min(1),
    language: z.string().trim().min(2),
    name: z.string().trim().min(1),
    englishName: z.string().trim().min(1),
  }),
});

const dualEditionResponseSchema = z.object({
  code: z.literal(200),
  status: z.literal('OK'),
  data: z.tuple([rawEditionSurahSchema, rawEditionSurahSchema]),
});

let surahIndexCache = null;
const surahDetailCache = new Map();
let inFlightIndexPromise = null;
const inFlightSurahPromises = new Map();

export class QuranServiceError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'QuranServiceError';
    this.code = code;
  }
}

export function clearQuranServiceCache() {
  surahIndexCache = null;
  surahDetailCache.clear();
  inFlightIndexPromise = null;
  inFlightSurahPromises.clear();
}

export function normalizeSurahNumber(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 114) {
    return null;
  }
  return num;
}

export function clampSurahNumber(value, fallback = 1) {
  return normalizeSurahNumber(value) ?? fallback;
}

export function formatArabicIndicDigits(value) {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
}

function isBrowserOffline() {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

function isRecoverableOfflineError(err) {
  return (
    err instanceof QuranServiceError &&
    (err.code === 'NETWORK_ERROR' || err.code === 'TIMEOUT')
  );
}

/**
 * Separates the leading Uthmani Bismillah ONLY on Ayah 1 of Surahs 2–8 and 10–114
 * when the API embeds it inside Ayah 1. Never mutates Surah 1 (Al-Fatihah),
 * Surah 9 (At-Tawbah), or Ayah 2+ (including Surah 27:30).
 */
export function extractLeadingBismillah(
  surahNumber,
  ayahNumberInSurah,
  rawArabicText,
) {
  const cleanText = String(rawArabicText).replace(/^\uFEFF/, '').trim();

  if (surahNumber === 1 || surahNumber === 9 || ayahNumberInSurah !== 1) {
    return {
      extractedBismillah: null,
      ayahText: cleanText,
    };
  }

  const match = cleanText.match(/^(\S+\s+\S+\s+\S+\s+\S+)\s+([\s\S]+)$/);
  if (match && match[1].normalize('NFC') === UTHMANI_BISMILLAH_NFC) {
    const remainder = match[2].trim();
    if (remainder.length > 0) {
      return {
        extractedBismillah: match[1],
        ayahText: remainder,
      };
    }
  }

  return {
    extractedBismillah: null,
    ayahText: cleanText,
  };
}

/**
 * Converts a verified Arabic-only IndexedDB vault record into the exact
 * SurahDetail contract consumed by QuranReaderPage, with zero translations.
 */
export function buildSurahDetailFromVaultRecord(record) {
  if (!record || !Array.isArray(record.ayahs) || record.ayahs.length === 0) {
    return null;
  }

  const surahNumber = normalizeSurahNumber(record.number);
  if (surahNumber === null) return null;

  let bismillahBannerText = null;
  const ayahs = [];

  for (let i = 0; i < record.ayahs.length; i += 1) {
    const ar = record.ayahs[i];
    if (
      !ar ||
      ar.numberInSurah !== i + 1 ||
      typeof ar.text !== 'string' ||
      ar.text.trim().length === 0
    ) {
      return null;
    }

    const { extractedBismillah, ayahText } = extractLeadingBismillah(
      surahNumber,
      ar.numberInSurah,
      ar.text,
    );

    if (i === 0 && extractedBismillah) {
      bismillahBannerText = extractedBismillah;
    }

    const hasSajda = Boolean(ar.sajda);
    const sajdaObligatory =
      typeof ar.sajda === 'object' &&
      ar.sajda !== null &&
      Boolean(ar.sajda.obligatory);

    ayahs.push({
      globalNumber: ar.number,
      numberInSurah: ar.numberInSurah,
      arabicText: ayahText,
      englishText: '',
      juz: ar.juz ?? 1,
      page: ar.page ?? 1,
      hasSajda,
      sajdaObligatory,
    });
  }

  const showBismillahBanner = surahNumber !== 1 && surahNumber !== 9;

  return {
    number: surahNumber,
    name: record.name,
    englishName: record.englishName || `Surah ${surahNumber}`,
    englishNameTranslation: record.englishNameTranslation || '',
    revelationType:
      record.revelationType === 'Medinan' ? 'Medinan' : 'Meccan',
    numberOfAyahs: ayahs.length,
    showBismillahBanner,
    bismillahText: showBismillahBanner
      ? bismillahBannerText ?? CANONICAL_UTHMANI_BISMILLAH
      : null,
    editions: {
      arabic: record.edition || QURAN_ARABIC_EDITION,
      english: null,
    },
    offlineOnly: true,
    ayahs,
  };
}

function getCachedSurah(surahNumber) {
  if (!surahDetailCache.has(surahNumber)) return null;
  const cached = surahDetailCache.get(surahNumber);
  surahDetailCache.delete(surahNumber);
  surahDetailCache.set(surahNumber, cached);
  return cached;
}

function setCachedSurah(surahNumber, payload) {
  if (surahDetailCache.has(surahNumber)) {
    surahDetailCache.delete(surahNumber);
  } else if (surahDetailCache.size >= MAX_CACHED_SURAHS) {
    const oldestKey = surahDetailCache.keys().next().value;
    if (oldestKey !== undefined) {
      surahDetailCache.delete(oldestKey);
    }
  }
  surahDetailCache.set(surahNumber, payload);
}

function raceWithAbortSignal(promise, signal) {
  if (!signal) return promise;
  if (signal.aborted) {
    return Promise.reject(
      new QuranServiceError('ABORTED', 'Request was aborted.'),
    );
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => {
      reject(new QuranServiceError('ABORTED', 'Request was aborted.'));
    };
    signal.addEventListener('abort', onAbort, { once: true });

    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      },
    );
  });
}

async function fetchJsonWithTimeout(
  url,
  { signal, timeoutMs = QURAN_REQUEST_TIMEOUT_MS, fetchImpl = fetch } = {},
) {
  if (signal?.aborted) {
    throw new QuranServiceError('ABORTED', 'Request was aborted.');
  }

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new QuranServiceError(
        'HTTP_ERROR',
        `Quran API returned HTTP ${response.status}.`,
      );
    }

    try {
      return await response.json();
    } catch {
      throw new QuranServiceError(
        'INVALID_JSON',
        'Quran API returned malformed JSON.',
      );
    }
  } catch (err) {
    if (err instanceof QuranServiceError) throw err;
    if (timedOut) {
      throw new QuranServiceError('TIMEOUT', 'Quran API request timed out.');
    }
    if (signal?.aborted || err?.name === 'AbortError') {
      throw new QuranServiceError('ABORTED', 'Request was aborted.');
    }
    throw new QuranServiceError('NETWORK_ERROR', 'Unable to reach Quran API.');
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function fetchSurahIndex({
  signal,
  fetchImpl = fetch,
  timeoutMs = QURAN_REQUEST_TIMEOUT_MS,
} = {}) {
  if (surahIndexCache) {
    return surahIndexCache;
  }

  if (signal?.aborted) {
    throw new QuranServiceError('ABORTED', 'Request was aborted.');
  }

  const useSharedInFlight = fetchImpl === fetch;
  const canUseVault = useSharedInFlight && isIndexedDbSupported();

  if (canUseVault && isBrowserOffline()) {
    const offlineIndex = await getSurahIndexFromVault();
    if (offlineIndex) {
      surahIndexCache = offlineIndex;
      return offlineIndex;
    }
  }

  if (useSharedInFlight && inFlightIndexPromise) {
    return raceWithAbortSignal(inFlightIndexPromise, signal);
  }

  const requestPromise = (async () => {
    try {
      const json = await fetchJsonWithTimeout(`${QURAN_API_BASE}/surah`, {
        signal: useSharedInFlight ? undefined : signal,
        fetchImpl,
        timeoutMs,
      });

      const parsed = surahIndexResponseSchema.safeParse(json);
      if (!parsed.success) {
        throw new QuranServiceError(
          'INVALID_PAYLOAD',
          'Surah directory failed schema validation.',
        );
      }

      const sorted = [...parsed.data.data].sort((a, b) => a.number - b.number);
      for (let i = 0; i < sorted.length; i += 1) {
        if (sorted[i].number !== i + 1) {
          throw new QuranServiceError(
            'INVALID_PAYLOAD',
            'Surah directory numbering is incomplete.',
          );
        }
      }

      surahIndexCache = sorted;
      if (canUseVault) {
        saveSurahIndexToVault(sorted).catch(() => {});
      }
      return sorted;
    } catch (err) {
      if (canUseVault && isRecoverableOfflineError(err)) {
        const offlineIndex = await getSurahIndexFromVault();
        if (offlineIndex) {
          surahIndexCache = offlineIndex;
          return offlineIndex;
        }
      }
      throw err;
    }
  })();

  if (useSharedInFlight) {
    inFlightIndexPromise = requestPromise;
    requestPromise.catch(() => {});
    requestPromise.finally(() => {
      if (inFlightIndexPromise === requestPromise) {
        inFlightIndexPromise = null;
      }
    });
    return raceWithAbortSignal(requestPromise, signal);
  }

  return requestPromise;
}

export async function fetchSurahDetail(
  surahNumberInput,
  { signal, fetchImpl = fetch, timeoutMs = QURAN_REQUEST_TIMEOUT_MS } = {},
) {
  const surahNumber = normalizeSurahNumber(surahNumberInput);
  if (surahNumber === null) {
    throw new QuranServiceError(
      'INVALID_SURAH',
      'Surah number must be an integer between 1 and 114.',
    );
  }

  const cached = getCachedSurah(surahNumber);
  if (cached) {
    return cached;
  }

  if (signal?.aborted) {
    throw new QuranServiceError('ABORTED', 'Request was aborted.');
  }

  const useSharedInFlight = fetchImpl === fetch;
  const canUseVault = useSharedInFlight && isIndexedDbSupported();

  // Instant Arabic-only read when device is offline (does not pollute online LRU cache)
  if (canUseVault && isBrowserOffline()) {
    const vaultRecord = await getSurahFromVault(surahNumber);
    const offlineDetail = buildSurahDetailFromVaultRecord(vaultRecord);
    if (offlineDetail) {
      return offlineDetail;
    }
  }

  if (useSharedInFlight && inFlightSurahPromises.has(surahNumber)) {
    return raceWithAbortSignal(inFlightSurahPromises.get(surahNumber), signal);
  }

  const requestPromise = (async () => {
    try {
      const url = `${QURAN_API_BASE}/surah/${surahNumber}/editions/${QURAN_ARABIC_EDITION},${QURAN_ENGLISH_EDITION}`;
      const json = await fetchJsonWithTimeout(url, {
        signal: useSharedInFlight ? undefined : signal,
        fetchImpl,
        timeoutMs,
      });

      const parsed = dualEditionResponseSchema.safeParse(json);
      if (!parsed.success) {
        throw new QuranServiceError(
          'INVALID_PAYLOAD',
          'Surah response failed schema validation.',
        );
      }

      const [firstEdition, secondEdition] = parsed.data.data;
      const arabicEdition =
        firstEdition.edition.identifier === QURAN_ARABIC_EDITION
          ? firstEdition
          : secondEdition.edition.identifier === QURAN_ARABIC_EDITION
            ? secondEdition
            : null;
      const englishEdition =
        firstEdition.edition.identifier === QURAN_ENGLISH_EDITION
          ? firstEdition
          : secondEdition.edition.identifier === QURAN_ENGLISH_EDITION
            ? secondEdition
            : null;

      if (!arabicEdition || !englishEdition) {
        throw new QuranServiceError(
          'EDITION_MISMATCH',
          'Expected Uthmani Arabic and Sahih English editions.',
        );
      }

      if (
        arabicEdition.number !== surahNumber ||
        englishEdition.number !== surahNumber ||
        arabicEdition.ayahs.length !== arabicEdition.numberOfAyahs ||
        arabicEdition.ayahs.length !== englishEdition.ayahs.length
      ) {
        throw new QuranServiceError(
          'ALIGNMENT_ERROR',
          'Arabic and English Ayah counts do not match.',
        );
      }

      let bismillahBannerText = null;
      const ayahs = [];

      for (let i = 0; i < arabicEdition.ayahs.length; i += 1) {
        const ar = arabicEdition.ayahs[i];
        const en = englishEdition.ayahs[i];

        if (
          ar.numberInSurah !== i + 1 ||
          en.numberInSurah !== i + 1 ||
          ar.number !== en.number
        ) {
          throw new QuranServiceError(
            'ALIGNMENT_ERROR',
            'Ayah numbering mismatch between editions.',
          );
        }

        const { extractedBismillah, ayahText } = extractLeadingBismillah(
          surahNumber,
          ar.numberInSurah,
          ar.text,
        );

        if (i === 0 && extractedBismillah) {
          bismillahBannerText = extractedBismillah;
        }

        const hasSajda = Boolean(ar.sajda);
        const sajdaObligatory =
          typeof ar.sajda === 'object' &&
          ar.sajda !== null &&
          Boolean(ar.sajda.obligatory);

        ayahs.push({
          globalNumber: ar.number,
          numberInSurah: ar.numberInSurah,
          arabicText: ayahText,
          englishText: en.text.trim(),
          juz: ar.juz,
          page: ar.page,
          hasSajda,
          sajdaObligatory,
        });
      }

      const showBismillahBanner = surahNumber !== 1 && surahNumber !== 9;
      const payload = {
        number: arabicEdition.number,
        name: arabicEdition.name,
        englishName: arabicEdition.englishName,
        englishNameTranslation: arabicEdition.englishNameTranslation,
        revelationType: arabicEdition.revelationType,
        numberOfAyahs: arabicEdition.numberOfAyahs,
        showBismillahBanner,
        bismillahText: showBismillahBanner
          ? bismillahBannerText ?? CANONICAL_UTHMANI_BISMILLAH
          : null,
        editions: {
          arabic: arabicEdition.edition.identifier,
          english: englishEdition.edition.identifier,
        },
        offlineOnly: false,
        ayahs,
      };

      setCachedSurah(surahNumber, payload);

      // Passively save raw Arabic-only Surah text for offline reading (zero translations)
      if (canUseVault) {
        saveSingleSurahToVault({
          number: arabicEdition.number,
          name: arabicEdition.name,
          englishName: arabicEdition.englishName,
          englishNameTranslation: arabicEdition.englishNameTranslation,
          revelationType: arabicEdition.revelationType,
          numberOfAyahs: arabicEdition.numberOfAyahs,
          ayahs: arabicEdition.ayahs.map((ar) => ({
            number: ar.number,
            numberInSurah: ar.numberInSurah,
            text: ar.text,
            juz: ar.juz,
            page: ar.page,
            hizbQuarter: ar.hizbQuarter ?? null,
            sajda: ar.sajda ?? false,
          })),
        }).catch(() => {});
      }

      return payload;
    } catch (err) {
      if (canUseVault && isRecoverableOfflineError(err)) {
        const vaultRecord = await getSurahFromVault(surahNumber);
        const offlineDetail = buildSurahDetailFromVaultRecord(vaultRecord);
        if (offlineDetail) {
          return offlineDetail;
        }
      }
      throw err;
    }
  })();

  if (useSharedInFlight) {
    inFlightSurahPromises.set(surahNumber, requestPromise);
    requestPromise.catch(() => {});
    requestPromise.finally(() => {
      if (inFlightSurahPromises.get(surahNumber) === requestPromise) {
        inFlightSurahPromises.delete(surahNumber);
      }
    });
    return raceWithAbortSignal(requestPromise, signal);
  }

  return requestPromise;
}

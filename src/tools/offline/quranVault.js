export const QURAN_VAULT_DB_NAME = 'miqatak-offline-vault';
export const QURAN_VAULT_DB_VERSION = 1;
export const QURAN_VAULT_SURAH_STORE = 'surahs';
export const QURAN_VAULT_META_STORE = 'meta';
export const QURAN_VAULT_META_KEY = 'quran-arabic-pack';
export const QURAN_VAULT_INDEX_KEY = 'quran-surah-index';

export const QURAN_OFFLINE_EDITION = 'quran-uthmani';
export const QURAN_OFFLINE_SOURCE = 'api.alquran.cloud';
export const QURAN_FULL_ARABIC_ENDPOINT =
  'https://api.alquran.cloud/v1/quran/quran-uthmani';

export const EXPECTED_SURAH_COUNT = 114;
export const EXPECTED_AYAH_COUNT = 6236;
export const QURAN_PACK_TIMEOUT_MS = 35000;

export const CANONICAL_SURAH_AYAH_COUNTS = Object.freeze({
  1: 7,
  2: 286,
  9: 129,
  36: 83,
  108: 3,
  112: 4,
  114: 6,
});

export function isIndexedDbSupported() {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function toSurahSummary(surah) {
  return {
    number: surah.number,
    name: surah.name,
    englishName: surah.englishName || `Surah ${surah.number}`,
    englishNameTranslation:
      surah.englishNameTranslation || surah.englishName || `Surah ${surah.number}`,
    numberOfAyahs: surah.numberOfAyahs,
    revelationType: surah.revelationType === 'Medinan' ? 'Medinan' : 'Meccan',
  };
}

/**
 * Validates a full Arabic-only Quran payload from api.alquran.cloud.
 * Preserves verbatim Uthmani Arabic strings with zero mutation or translation fields.
 */
export function validateFullArabicQuranPayload(payload) {
  if (!payload || payload.code !== 200 || !payload.data) {
    return { ok: false, reason: 'INVALID_RESPONSE_ENVELOPE' };
  }

  const rawSurahs = payload.data.surahs;
  if (!Array.isArray(rawSurahs) || rawSurahs.length !== EXPECTED_SURAH_COUNT) {
    return {
      ok: false,
      reason: 'INVALID_SURAH_COUNT',
      surahCount: Array.isArray(rawSurahs) ? rawSurahs.length : 0,
    };
  }

  const normalizedSurahs = [];
  let totalAyahs = 0;

  for (let idx = 0; idx < rawSurahs.length; idx += 1) {
    const surah = rawSurahs[idx];
    const expectedNumber = idx + 1;

    if (!surah || surah.number !== expectedNumber) {
      return {
        ok: false,
        reason: 'NON_SEQUENTIAL_SURAH',
        expectedNumber,
      };
    }

    if (typeof surah.name !== 'string' || surah.name.trim().length === 0) {
      return {
        ok: false,
        reason: 'MISSING_SURAH_NAME',
        surahNumber: expectedNumber,
      };
    }

    if (!Array.isArray(surah.ayahs) || surah.ayahs.length === 0) {
      return {
        ok: false,
        reason: 'EMPTY_SURAH_AYAHS',
        surahNumber: expectedNumber,
      };
    }

    const expectedSpotCount = CANONICAL_SURAH_AYAH_COUNTS[expectedNumber];
    if (
      typeof expectedSpotCount === 'number' &&
      surah.ayahs.length !== expectedSpotCount
    ) {
      return {
        ok: false,
        reason: 'CANONICAL_AYAH_COUNT_MISMATCH',
        surahNumber: expectedNumber,
      };
    }

    const ayahs = [];
    for (let aIdx = 0; aIdx < surah.ayahs.length; aIdx += 1) {
      const ayah = surah.ayahs[aIdx];
      const expectedInSurah = aIdx + 1;

      if (
        !ayah ||
        ayah.numberInSurah !== expectedInSurah ||
        !Number.isInteger(ayah.number) ||
        ayah.number <= 0 ||
        typeof ayah.text !== 'string' ||
        ayah.text.trim().length === 0
      ) {
        return {
          ok: false,
          reason: 'INVALID_AYAH_ENTRY',
          surahNumber: expectedNumber,
          ayahNumber: expectedInSurah,
        };
      }

      ayahs.push({
        number: ayah.number,
        numberInSurah: ayah.numberInSurah,
        text: ayah.text,
        juz: Number.isInteger(ayah.juz) ? ayah.juz : null,
        page: Number.isInteger(ayah.page) ? ayah.page : null,
        hizbQuarter: Number.isInteger(ayah.hizbQuarter)
          ? ayah.hizbQuarter
          : null,
        sajda: ayah.sajda ?? false,
      });
    }

    totalAyahs += ayahs.length;

    normalizedSurahs.push({
      number: surah.number,
      name: surah.name,
      englishName: typeof surah.englishName === 'string' ? surah.englishName : '',
      englishNameTranslation:
        typeof surah.englishNameTranslation === 'string'
          ? surah.englishNameTranslation
          : '',
      revelationType:
        surah.revelationType === 'Medinan' ? 'Medinan' : 'Meccan',
      numberOfAyahs: ayahs.length,
      edition: QURAN_OFFLINE_EDITION,
      ayahs,
    });
  }

  if (totalAyahs !== EXPECTED_AYAH_COUNT) {
    return {
      ok: false,
      reason: 'INVALID_TOTAL_AYAH_COUNT',
      ayahCount: totalAyahs,
    };
  }

  return {
    ok: true,
    surahCount: normalizedSurahs.length,
    ayahCount: totalAyahs,
    surahs: normalizedSurahs,
  };
}

function computeFnv1aFallbackHex(input) {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= (c + i) & 0xffff;
    h2 = Math.imul(h2, 0x01000193);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    (h2 >>> 0).toString(16).padStart(8, '0')
  );
}

export async function computeQuranIntegrityDigest(surahs) {
  const canonicalPayload = surahs
    .map(
      (s) =>
        `${s.number}:${s.ayahs
          .map((a) => `${a.numberInSurah}|${a.text}`)
          .join('\u001f')}`,
    )
    .join('\n');

  const bytes = new TextEncoder().encode(canonicalPayload);

  if (
    typeof globalThis !== 'undefined' &&
    globalThis.crypto?.subtle &&
    typeof globalThis.crypto.subtle.digest === 'function'
  ) {
    const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return {
      algorithm: 'SHA-256',
      digest: hex,
      byteSize: bytes.byteLength,
    };
  }

  return {
    algorithm: 'FNV1A-64',
    digest: computeFnv1aFallbackHex(canonicalPayload),
    byteSize: bytes.byteLength,
  };
}

function openVaultDb() {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbSupported()) {
      reject(new Error('INDEXEDDB_UNSUPPORTED'));
      return;
    }

    const request = indexedDB.open(QURAN_VAULT_DB_NAME, QURAN_VAULT_DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(QURAN_VAULT_SURAH_STORE)) {
        db.createObjectStore(QURAN_VAULT_SURAH_STORE, { keyPath: 'number' });
      }
      if (!db.objectStoreNames.contains(QURAN_VAULT_META_STORE)) {
        db.createObjectStore(QURAN_VAULT_META_STORE, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('INDEXEDDB_OPEN_FAILED'));
  });
}

export async function getQuranVaultStatus() {
  if (!isIndexedDbSupported()) {
    return {
      supported: false,
      ready: false,
      cachedSurahCount: 0,
      meta: null,
    };
  }

  let db;
  try {
    db = await openVaultDb();
    const result = await new Promise((resolve, reject) => {
      const tx = db.transaction(
        [QURAN_VAULT_META_STORE, QURAN_VAULT_SURAH_STORE],
        'readonly',
      );
      const metaReq = tx
        .objectStore(QURAN_VAULT_META_STORE)
        .get(QURAN_VAULT_META_KEY);
      const countReq = tx.objectStore(QURAN_VAULT_SURAH_STORE).count();

      let meta = null;
      let count = 0;

      metaReq.onsuccess = () => {
        meta = metaReq.result || null;
      };
      countReq.onsuccess = () => {
        count = Number(countReq.result || 0);
      };

      tx.oncomplete = () => resolve({ meta, count });
      tx.onerror = () => reject(tx.error || new Error('VAULT_READ_FAILED'));
    });

    const isComplete =
      result.meta?.status === 'ready' &&
      result.meta?.edition === QURAN_OFFLINE_EDITION &&
      result.meta?.surahCount === EXPECTED_SURAH_COUNT &&
      result.meta?.ayahCount === EXPECTED_AYAH_COUNT &&
      result.count === EXPECTED_SURAH_COUNT;

    return {
      supported: true,
      ready: isComplete,
      cachedSurahCount: result.count,
      meta: isComplete ? result.meta : null,
    };
  } catch {
    return {
      supported: false,
      ready: false,
      cachedSurahCount: 0,
      meta: null,
    };
  } finally {
    db?.close();
  }
}

export async function getSurahIndexFromVault() {
  if (!isIndexedDbSupported()) return null;

  let db;
  try {
    db = await openVaultDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(
        [QURAN_VAULT_META_STORE, QURAN_VAULT_SURAH_STORE],
        'readonly',
      );
      const indexReq = tx
        .objectStore(QURAN_VAULT_META_STORE)
        .get(QURAN_VAULT_INDEX_KEY);
      const allSurahsReq = tx.objectStore(QURAN_VAULT_SURAH_STORE).getAll();

      let savedIndex = null;
      let allSurahs = [];

      indexReq.onsuccess = () => {
        savedIndex = indexReq.result || null;
      };
      allSurahsReq.onsuccess = () => {
        allSurahs = Array.isArray(allSurahsReq.result)
          ? allSurahsReq.result
          : [];
      };

      tx.oncomplete = () => {
        if (
          Array.isArray(savedIndex?.surahs) &&
          savedIndex.surahs.length === EXPECTED_SURAH_COUNT
        ) {
          resolve(savedIndex.surahs);
          return;
        }

        if (allSurahs.length === EXPECTED_SURAH_COUNT) {
          const sorted = [...allSurahs]
            .sort((a, b) => a.number - b.number)
            .map(toSurahSummary);
          resolve(sorted);
          return;
        }

        resolve(null);
      };

      tx.onerror = () => resolve(null);
    });
  } catch {
    return null;
  } finally {
    db?.close();
  }
}

export async function saveSurahIndexToVault(surahs) {
  if (
    !isIndexedDbSupported() ||
    !Array.isArray(surahs) ||
    surahs.length !== EXPECTED_SURAH_COUNT
  ) {
    return false;
  }

  let db;
  try {
    db = await openVaultDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(QURAN_VAULT_META_STORE, 'readwrite');
      tx.objectStore(QURAN_VAULT_META_STORE).put({
        key: QURAN_VAULT_INDEX_KEY,
        surahs: surahs.map(toSurahSummary),
        updatedAt: new Date().toISOString(),
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('INDEX_WRITE_FAILED'));
    });
    return true;
  } catch {
    return false;
  } finally {
    db?.close();
  }
}

export async function getSurahFromVault(surahNumber) {
  const num = Number(surahNumber);
  if (!Number.isInteger(num) || num < 1 || num > EXPECTED_SURAH_COUNT) {
    return null;
  }
  if (!isIndexedDbSupported()) return null;

  let db;
  try {
    db = await openVaultDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(QURAN_VAULT_SURAH_STORE, 'readonly');
      const req = tx.objectStore(QURAN_VAULT_SURAH_STORE).get(num);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  } finally {
    db?.close();
  }
}

export async function saveSingleSurahToVault(surahRecord) {
  if (
    !isIndexedDbSupported() ||
    !surahRecord ||
    !Number.isInteger(surahRecord.number) ||
    surahRecord.number < 1 ||
    surahRecord.number > EXPECTED_SURAH_COUNT ||
    !Array.isArray(surahRecord.ayahs) ||
    surahRecord.ayahs.length === 0
  ) {
    return false;
  }

  let db;
  try {
    db = await openVaultDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(QURAN_VAULT_SURAH_STORE, 'readwrite');
      tx.objectStore(QURAN_VAULT_SURAH_STORE).put({
        ...surahRecord,
        edition: QURAN_OFFLINE_EDITION,
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('SURAH_WRITE_FAILED'));
    });
    return true;
  } catch {
    return false;
  } finally {
    db?.close();
  }
}

async function readResponseJsonWithProgress(response, onProgress, signal) {
  if (!response.body || typeof response.body.getReader !== 'function') {
    const json = await response.json();
    onProgress?.({ phase: 'downloading', ratio: 0.65 });
    return json;
  }

  const contentLength = Number.parseInt(
    response.headers.get('content-length') || '0',
    10,
  );
  const expectedBytes =
    Number.isFinite(contentLength) && contentLength > 0
      ? contentLength
      : 1_850_000;

  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;

  try {
    while (true) {
      if (signal?.aborted) {
        await reader.cancel().catch(() => {});
        const abortErr = new Error('Aborted');
        abortErr.name = 'AbortError';
        throw abortErr;
      }

      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        received += value.byteLength;
        onProgress?.({
          phase: 'downloading',
          receivedBytes: received,
          ratio: Math.min(0.65, (received / expectedBytes) * 0.65),
        });
      }
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const decoded = new TextDecoder('utf-8').decode(combined);
  return JSON.parse(decoded);
}

/**
 * Downloads, verifies (114 Surahs / 6,236 Ayahs Arabic-only), and atomically
 * commits the full Holy Quran + 114-Surah directory into IndexedDB.
 */
export async function downloadFullArabicQuran({ onProgress, signal } = {}) {
  if (!isIndexedDbSupported()) {
    throw new Error('INDEXEDDB_UNSUPPORTED');
  }

  const internalController = new AbortController();
  const forwardAbort = () => internalController.abort();

  if (signal) {
    if (signal.aborted) {
      const abortErr = new Error('Aborted');
      abortErr.name = 'AbortError';
      throw abortErr;
    }
    signal.addEventListener('abort', forwardAbort, { once: true });
  }

  const timeoutId = setTimeout(() => {
    internalController.abort();
  }, QURAN_PACK_TIMEOUT_MS);

  let payload;
  try {
    onProgress?.({ phase: 'downloading', ratio: 0.05 });

    const response = await fetch(QURAN_FULL_ARABIC_ENDPOINT, {
      method: 'GET',
      signal: internalController.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`QURAN_HTTP_${response.status}`);
    }

    payload = await readResponseJsonWithProgress(
      response,
      onProgress,
      internalController.signal,
    );
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', forwardAbort);
  }

  onProgress?.({ phase: 'verifying', ratio: 0.72 });

  const validation = validateFullArabicQuranPayload(payload);
  if (!validation.ok) {
    throw new Error(`QURAN_INTEGRITY_FAILED:${validation.reason}`);
  }

  const integrity = await computeQuranIntegrityDigest(validation.surahs);

  onProgress?.({ phase: 'saving', ratio: 0.85 });

  const nowIso = new Date().toISOString();
  const metaRecord = {
    key: QURAN_VAULT_META_KEY,
    status: 'ready',
    edition: QURAN_OFFLINE_EDITION,
    source: QURAN_OFFLINE_SOURCE,
    arabicOnly: true,
    surahCount: validation.surahCount,
    ayahCount: validation.ayahCount,
    integrityAlgo: integrity.algorithm,
    integrityHash: integrity.digest,
    byteSize: integrity.byteSize,
    downloadedAt: nowIso,
  };

  const indexRecord = {
    key: QURAN_VAULT_INDEX_KEY,
    surahs: validation.surahs.map(toSurahSummary),
    updatedAt: nowIso,
  };

  let db;
  try {
    db = await openVaultDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(
        [QURAN_VAULT_SURAH_STORE, QURAN_VAULT_META_STORE],
        'readwrite',
      );
      const surahStore = tx.objectStore(QURAN_VAULT_SURAH_STORE);
      const metaStore = tx.objectStore(QURAN_VAULT_META_STORE);

      for (const surah of validation.surahs) {
        surahStore.put(surah);
      }
      metaStore.put(metaRecord);
      metaStore.put(indexRecord);

      tx.oncomplete = () => resolve();
      tx.onabort = () =>
        reject(tx.error || new Error('VAULT_TRANSACTION_ABORTED'));
      tx.onerror = () =>
        reject(tx.error || new Error('VAULT_TRANSACTION_FAILED'));
    });
  } finally {
    db?.close();
  }

  try {
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.storage?.persist === 'function'
    ) {
      await navigator.storage.persist();
    }
  } catch {
    // Non-fatal if browser declines persistence prompt
  }

  onProgress?.({ phase: 'done', ratio: 1 });
  return metaRecord;
}

export async function clearQuranVault() {
  if (!isIndexedDbSupported()) return false;

  let db;
  try {
    db = await openVaultDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(
        [QURAN_VAULT_SURAH_STORE, QURAN_VAULT_META_STORE],
        'readwrite',
      );
      tx.objectStore(QURAN_VAULT_SURAH_STORE).clear();
      tx.objectStore(QURAN_VAULT_META_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('VAULT_CLEAR_FAILED'));
    });
    return true;
  } catch {
    return false;
  } finally {
    db?.close();
  }
}

// Strictly allowlisted obligatory prayers — Sunrise (Shuruq) is never an Adhan trigger
export const ADHAN_PRAYER_KEYS = Object.freeze([
  'fajr',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
]);

export const LEAD_MINUTE_OPTIONS = Object.freeze([15, 20, 25, 30]);
export const DEFAULT_LEAD_MINUTES = 15;
export const DEFAULT_ADHAN_GRACE_MS = 90_000;

export function normalizeLeadMinutes(value) {
  const num = Number(value);
  return LEAD_MINUTE_OPTIONS.includes(num) ? num : DEFAULT_LEAD_MINUTES;
}

export function toEpochMs(value) {
  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : null;
  }
  return null;
}

export function buildAlertEventKey({
  cityId = 'default',
  dateKey = 'unknown',
  prayerKey,
  type,
  leadMinutes = 0,
}) {
  const suffix = type === 'pre' ? `-m${normalizeLeadMinutes(leadMinutes)}` : '';
  return `${String(cityId)}::${String(dateKey)}::${String(prayerKey)}::${String(type)}${suffix}`;
}

function isPrayerMuted(mutedPrayers, prayerKey) {
  if (!mutedPrayers) return false;
  if (mutedPrayers instanceof Set) return mutedPrayers.has(prayerKey);
  if (Array.isArray(mutedPrayers)) return mutedPrayers.includes(prayerKey);
  return Boolean(mutedPrayers[prayerKey]);
}

function hasFired(firedKeys, key) {
  if (!firedKeys) return false;
  if (firedKeys instanceof Set) return firedKeys.has(key);
  if (Array.isArray(firedKeys)) return firedKeys.includes(key);
  return Boolean(firedKeys[key]);
}

/**
 * Evaluates the current wall-clock timestamp against the active city's computed prayer schedule.
 * Pure & deterministic: relies only on passed timestamps (sleep/wake & DST safe).
 */
export function evaluateAdhanTick({
  nowMs,
  schedule,
  cityId = 'default',
  dateKey = 'unknown',
  settings = {},
  firedKeys = new Set(),
  graceWindowMs = DEFAULT_ADHAN_GRACE_MS,
}) {
  if (!Number.isFinite(nowMs) || !schedule || typeof schedule !== 'object') {
    return null;
  }

  const adhanEnabled = settings.adhanEnabled !== false;
  const prePrayerAlertEnabled = settings.prePrayerAlertEnabled !== false;
  const leadMinutes = normalizeLeadMinutes(settings.leadMinutes);
  const leadWindowMs = leadMinutes * 60_000;
  const mutedPrayers = settings.mutedPrayers;

  const entries = [];
  for (const prayerKey of ADHAN_PRAYER_KEYS) {
    if (isPrayerMuted(mutedPrayers, prayerKey)) continue;
    const prayerMs = toEpochMs(schedule[prayerKey]);
    if (prayerMs === null) continue;
    entries.push({ prayerKey, prayerMs });
  }

  // 1. Exact Adhan takes precedence over any pre-prayer toast
  if (adhanEnabled) {
    let bestAdhan = null;
    for (const { prayerKey, prayerMs } of entries) {
      const elapsedMs = nowMs - prayerMs;
      if (elapsedMs < 0 || elapsedMs > graceWindowMs) continue;

      const eventKey = buildAlertEventKey({
        cityId,
        dateKey,
        prayerKey,
        type: 'adhan',
      });
      if (hasFired(firedKeys, eventKey)) continue;

      if (!bestAdhan || elapsedMs < bestAdhan.elapsedMs) {
        bestAdhan = {
          type: 'adhan',
          prayerKey,
          prayerMs,
          elapsedMs,
          eventKey,
        };
      }
    }
    if (bestAdhan) return bestAdhan;
  }

  // 2. Pre-prayer reminder (15-30 minutes prior, fires once per prayer)
  if (prePrayerAlertEnabled) {
    let soonestPre = null;
    for (const { prayerKey, prayerMs } of entries) {
      const remainingMs = prayerMs - nowMs;
      if (remainingMs <= 0 || remainingMs > leadWindowMs) continue;

      const eventKey = buildAlertEventKey({
        cityId,
        dateKey,
        prayerKey,
        type: 'pre',
        leadMinutes,
      });
      if (hasFired(firedKeys, eventKey)) continue;

      if (!soonestPre || remainingMs < soonestPre.remainingMs) {
        soonestPre = {
          type: 'pre',
          prayerKey,
          prayerMs,
          remainingMs,
          leadMinutes,
          eventKey,
        };
      }
    }
    if (soonestPre) return soonestPre;
  }

  return null;
}

/**
 * Keeps firedKeys bounded across multi-day open sessions (prevents memory creep).
 */
export function pruneFiredKeys(firedKeys, allowedDateKeys) {
  const allowed = new Set(allowedDateKeys || []);
  const next = new Set();
  if (!firedKeys) return next;

  for (const key of firedKeys) {
    const parts = String(key).split('::');
    if (parts.length >= 4 && allowed.has(parts[1])) {
      next.add(key);
    }
  }
  return next;
}

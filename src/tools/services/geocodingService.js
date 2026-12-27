import { z } from "zod";
import { getDefaultMethodForCountry } from "../prayer/countryMethodMap.js";

const GEOCODING_ENDPOINT = "https://geocoding-api.open-meteo.com/v1/search";
const REQUEST_TIMEOUT_MS = 5000;
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 40;

const rawResultSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(1),
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
  timezone: z.string().trim().min(1),
  country: z.string().trim().min(1),
  country_code: z.string().trim().length(2).optional(),
  admin1: z.string().trim().min(1).optional(),
});

const rawResponseSchema = z.object({
  results: z.array(z.unknown()).optional(),
});

const queryCache = new Map();

export function isValidTimeZone(timeZone) {
  if (typeof timeZone !== "string" || !timeZone.trim()) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export function parseOpenMeteoPayload(payload) {
  const outer = rawResponseSchema.safeParse(payload);
  if (!outer.success || !Array.isArray(outer.data.results)) {
    return [];
  }

  const cities = [];
  const seenIds = new Set();

  for (const item of outer.data.results) {
    const parsed = rawResultSchema.safeParse(item);
    if (!parsed.success) continue;

    const raw = parsed.data;
    if (!isValidTimeZone(raw.timezone)) continue;

    const id = `geo-${raw.id}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const countryCode = raw.country_code?.toUpperCase();
    const admin1Text =
      raw.admin1 && raw.admin1.toLowerCase() !== raw.name.toLowerCase()
        ? { en: raw.admin1, ar: raw.admin1 }
        : undefined;

    cities.push({
      id,
      name: { en: raw.name, ar: raw.name },
      ...(admin1Text ? { admin1: admin1Text } : {}),
      country: { en: raw.country, ar: raw.country },
      ...(countryCode ? { countryCode } : {}),
      lat: Number(raw.latitude.toFixed(4)),
      lng: Number(raw.longitude.toFixed(4)),
      timeZone: raw.timezone,
      defaultMethod: getDefaultMethodForCountry(countryCode),
      source: "global",
    });
  }

  return cities;
}

export function deduplicateGlobalCities(remoteCities, localCities) {
  return remoteCities.filter((remote) => {
    return !localCities.some((local) => {
      if (local.id === remote.id) return true;
      const latClose = Math.abs(local.lat - remote.lat) < 0.18;
      const lngClose = Math.abs(local.lng - remote.lng) < 0.18;
      return latClose && lngClose && local.timeZone === remote.timeZone;
    });
  });
}

function getCachedResults(cacheKey) {
  const entry = queryCache.get(cacheKey);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    queryCache.delete(cacheKey);
    return null;
  }
  return entry.items;
}

function setCachedResults(cacheKey, items) {
  if (queryCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = queryCache.keys().next().value;
    if (oldestKey !== undefined) {
      queryCache.delete(oldestKey);
    }
  }
  queryCache.set(cacheKey, {
    items,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

export function clearGeocodingCache() {
  queryCache.clear();
}

export async function searchGlobalCities(
  query,
  { locale = "en", count = 8, signal } = {},
) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const lang = locale === "ar" ? "ar" : "en";
  const cacheKey = `${lang}:${trimmed.toLowerCase()}`;
  const cached = getCachedResults(cacheKey);
  if (cached) return cached;

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new Error("GEOCODING_OFFLINE");
  }

  const url = new URL(GEOCODING_ENDPOINT);
  url.searchParams.set("name", trimmed);
  url.searchParams.set("count", String(count));
  url.searchParams.set("language", lang);
  url.searchParams.set("format", "json");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException("Aborted", "AbortError");
    }
    signal.addEventListener("abort", forwardAbort, { once: true });
  }

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Geocoding HTTP ${response.status}`);
    }

    const json = await response.json();
    const parsed = parseOpenMeteoPayload(json);
    setCachedResults(cacheKey, parsed);
    return parsed;
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener("abort", forwardAbort);
    }
  }
}

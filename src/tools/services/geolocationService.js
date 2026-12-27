import * as z from "zod";
import { getDefaultMethodForCountry } from "../prayer/countryMethodMap.js";
import { isValidTimeZone } from "./geocodingService.js";

const REVERSE_GEOCODE_ENDPOINT =
  "https://api.bigdatacloud.net/data/reverse-geocode-client";
const GPS_TIMEOUT_MS = 8000;
const REVERSE_TIMEOUT_MS = 4500;

export const GPS_CITY_ID = "gps-current";

const reverseGeocodeSchema = z.object({
  city: z.string().trim().optional().default(""),
  locality: z.string().trim().optional().default(""),
  principalSubdivision: z.string().trim().optional().default(""),
  countryName: z.string().trim().optional().default(""),
  countryCode: z.string().trim().optional().default(""),
});

export function roundCoordinate(value) {
  return Number(value.toFixed(4));
}

export function mapGeolocationErrorCode(error) {
  if (!error || typeof error.code !== "number") return "unknown";
  if (error.code === 1) return "denied";
  if (error.code === 2) return "unavailable";
  if (error.code === 3) return "timeout";
  return "unknown";
}

export function resolveBrowserTimeZone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return isValidTimeZone(tz) ? tz : "UTC";
  } catch {
    return "UTC";
  }
}

export function buildFallbackGpsCity({ lat, lng, timeZone }) {
  const safeTz = isValidTimeZone(timeZone) ? timeZone : "UTC";
  return {
    id: GPS_CITY_ID,
    name: { en: "Current Location", ar: "موقعي الحالي" },
    country: { en: safeTz, ar: safeTz },
    lat: roundCoordinate(lat),
    lng: roundCoordinate(lng),
    timeZone: safeTz,
    defaultMethod: "MuslimWorldLeague",
    source: "global",
  };
}

export function parseReverseGeocodePayload(payload, { lat, lng, timeZone }) {
  const safeTz = isValidTimeZone(timeZone) ? timeZone : "UTC";
  const parsed = reverseGeocodeSchema.safeParse(payload);
  if (!parsed.success) {
    return null;
  }

  const data = parsed.data;
  const primaryName = data.city || data.locality || data.principalSubdivision;
  if (!primaryName) {
    return null;
  }

  const countryCode =
    data.countryCode.length === 2 ? data.countryCode.toUpperCase() : undefined;
  const countryLabel = data.countryName || safeTz;
  const hasDistinctAdmin1 =
    Boolean(data.principalSubdivision) &&
    data.principalSubdivision.toLowerCase() !== primaryName.toLowerCase();

  return {
    id: GPS_CITY_ID,
    name: { en: primaryName, ar: primaryName },
    ...(hasDistinctAdmin1
      ? {
          admin1: {
            en: data.principalSubdivision,
            ar: data.principalSubdivision,
          },
        }
      : {}),
    country: { en: countryLabel, ar: countryLabel },
    ...(countryCode ? { countryCode } : {}),
    lat: roundCoordinate(lat),
    lng: roundCoordinate(lng),
    timeZone: safeTz,
    defaultMethod: getDefaultMethodForCountry(countryCode),
    source: "global",
  };
}

function requestBrowserPosition() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject({ code: "unsupported" });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => resolve(position),
      (err) => reject({ code: mapGeolocationErrorCode(err) }),
      {
        enableHighAccuracy: false,
        timeout: GPS_TIMEOUT_MS,
        maximumAge: 60_000,
      },
    );
  });
}

async function reverseGeocodeCoordinates(
  lat,
  lng,
  { locale = "en", signal } = {},
) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return null;
  }

  const url = new URL(REVERSE_GEOCODE_ENDPOINT);
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lng));
  url.searchParams.set("localityLanguage", locale === "ar" ? "ar" : "en");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REVERSE_TIMEOUT_MS);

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
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener("abort", forwardAbort);
    }
  }
}

export async function locateUserCity({ locale = "en", signal } = {}) {
  const position = await requestBrowserPosition();

  if (signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  const lat = roundCoordinate(position.coords.latitude);
  const lng = roundCoordinate(position.coords.longitude);
  const timeZone = resolveBrowserTimeZone();

  const rawReverse = await reverseGeocodeCoordinates(lat, lng, {
    locale,
    signal,
  });

  if (signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  const parsedCity = rawReverse
    ? parseReverseGeocodePayload(rawReverse, { lat, lng, timeZone })
    : null;

  if (parsedCity) {
    return { city: parsedCity, usedFallback: false };
  }

  return {
    city: buildFallbackGpsCity({ lat, lng, timeZone }),
    usedFallback: true,
  };
}

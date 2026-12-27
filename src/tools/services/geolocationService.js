import * as z from "zod";
import { isNativePlatform } from "../native/platform.js";
import { getDefaultMethodForCountry } from "../prayer/countryMethodMap.js";
import { isValidTimeZone } from "./geocodingService.js";

const REVERSE_GEOCODE_ENDPOINT =
  "https://api.bigdatacloud.net/data/reverse-geocode-client";
const GPS_TIMEOUT_MS = 10_000;
const NATIVE_GPS_TIMEOUT_MS = 10_000;
const NATIVE_WATCH_TIMEOUT_MS = 12_000;
const NATIVE_GPS_MAX_AGE_MS = 600_000;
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
  if (!error) return "unknown";

  if (typeof error.code === "number") {
    if (error.code === 1) return "denied";
    if (error.code === 2) return "unavailable";
    if (error.code === 3) return "timeout";
    return "unknown";
  }

  const combined = `${error.code ?? ""} ${error.message ?? ""}`.toLowerCase();
  if (combined.includes("denied") || combined.includes("permission")) {
    return "denied";
  }
  if (combined.includes("timeout") || combined.includes("timed out")) {
    return "timeout";
  }
  if (
    combined.includes("disabled") ||
    combined.includes("unavailable") ||
    combined.includes("provider") ||
    combined.includes("location services")
  ) {
    return "unavailable";
  }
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

function hasNativeLocationGrant(perms) {
  return perms?.location === "granted" || perms?.coarseLocation === "granted";
}

function acquireViaNativeWatch(Geolocation) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let watchId = null;

    const cleanup = () => {
      clearTimeout(timer);
      if (watchId !== null) {
        const idToClear = watchId;
        watchId = null;
        Geolocation.clearWatch({ id: idToClear }).catch(() => {});
      }
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject({ code: "timeout" });
    }, NATIVE_WATCH_TIMEOUT_MS);

    Geolocation.watchPosition(
      {
        enableHighAccuracy: true,
        timeout: NATIVE_WATCH_TIMEOUT_MS,
        maximumAge: NATIVE_GPS_MAX_AGE_MS,
      },
      (position, err) => {
        if (settled) return;
        if (position?.coords) {
          settled = true;
          cleanup();
          resolve(position);
          return;
        }
        if (err) {
          const mapped = mapGeolocationErrorCode(err);
          if (mapped === "denied") {
            settled = true;
            cleanup();
            reject({ code: "denied" });
          }
        }
      },
    )
      .then((id) => {
        if (settled) {
          Geolocation.clearWatch({ id }).catch(() => {});
        } else {
          watchId = id;
        }
      })
      .catch((err) => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(err);
      });
  });
}

async function requestNativePosition() {
  try {
    const { Geolocation } = await import("@capacitor/geolocation");

    let perms = await Geolocation.checkPermissions();
    if (!hasNativeLocationGrant(perms)) {
      perms = await Geolocation.requestPermissions({
        permissions: ["location", "coarseLocation"],
      });
    }

    if (!hasNativeLocationGrant(perms)) {
      throw { code: "denied" };
    }

    // 1. Fast coarse/network/cached fix
    try {
      return await Geolocation.getCurrentPosition({
        enableHighAccuracy: false,
        timeout: NATIVE_GPS_TIMEOUT_MS,
        maximumAge: NATIVE_GPS_MAX_AGE_MS,
      });
    } catch (firstErr) {
      if (mapGeolocationErrorCode(firstErr) === "denied") {
        throw { code: "denied" };
      }
    }

    // 2. Wake MIUI/Android location provider via live watchPosition (first fix wins)
    try {
      return await acquireViaNativeWatch(Geolocation);
    } catch (watchErr) {
      if (mapGeolocationErrorCode(watchErr) === "denied") {
        throw { code: "denied" };
      }
    }

    // 3. Final fallback to Android WebView geolocation if Play Services FusedLocation is unavailable
    return await requestBrowserPosition();
  } catch (err) {
    if (
      err &&
      typeof err.code === "string" &&
      ["denied", "unavailable", "timeout", "unsupported", "unknown"].includes(
        err.code,
      )
    ) {
      throw err;
    }
    throw { code: mapGeolocationErrorCode(err) };
  }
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
        maximumAge: NATIVE_GPS_MAX_AGE_MS,
      },
    );
  });
}

async function requestCurrentPosition() {
  if (isNativePlatform()) {
    return requestNativePosition();
  }
  return requestBrowserPosition();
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
  const position = await requestCurrentPosition();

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

import { describe, expect, it } from "vitest";
import { citySchema } from "../schemas/stateSchemas.js";
import {
  computeDistanceToMakkahKm,
  getCardinalDirectionKey,
} from "../prayer/qiblaUtils.js";
import {
  GPS_CITY_ID,
  buildFallbackGpsCity,
  mapGeolocationErrorCode,
  parseReverseGeocodePayload,
  roundCoordinate,
} from "./geolocationService.js";

describe("geolocationService", () => {
  it("rounds GPS coordinates to 4 decimal places for privacy minimization", () => {
    expect(roundCoordinate(33.51384792)).toBe(33.5138);
    expect(roundCoordinate(-74.0059731)).toBe(-74.006);
  });

  it("normalizes browser GeolocationPositionError codes safely", () => {
    expect(mapGeolocationErrorCode({ code: 1 })).toBe("denied");
    expect(mapGeolocationErrorCode({ code: 2 })).toBe("unavailable");
    expect(mapGeolocationErrorCode({ code: 3 })).toBe("timeout");
    expect(mapGeolocationErrorCode(null)).toBe("unknown");
  });

  it("parses valid BigDataCloud reverse-geocode payloads into citySchema-compliant records", () => {
    const payload = {
      city: "Sharjah",
      locality: "Al Majaz",
      principalSubdivision: "Sharjah Emirate",
      countryName: "United Arab Emirates",
      countryCode: "AE",
    };

    const city = parseReverseGeocodePayload(payload, {
      lat: 25.346312,
      lng: 55.420931,
      timeZone: "Asia/Dubai",
    });

    expect(city).toMatchObject({
      id: GPS_CITY_ID,
      name: { en: "Sharjah", ar: "Sharjah" },
      admin1: { en: "Sharjah Emirate", ar: "Sharjah Emirate" },
      country: { en: "United Arab Emirates", ar: "United Arab Emirates" },
      countryCode: "AE",
      lat: 25.3463,
      lng: 55.4209,
      timeZone: "Asia/Dubai",
      defaultMethod: "Dubai",
      source: "global",
    });
    expect(citySchema.safeParse(city).success).toBe(true);
  });

  it("returns null for incomplete or corrupted reverse-geocode payloads", () => {
    expect(
      parseReverseGeocodePayload(null, {
        lat: 25,
        lng: 55,
        timeZone: "Asia/Dubai",
      }),
    ).toBeNull();
    expect(
      parseReverseGeocodePayload(
        { city: "", locality: "", principalSubdivision: "" },
        { lat: 25, lng: 55, timeZone: "Asia/Dubai" },
      ),
    ).toBeNull();
  });

  it("builds a valid offline fallback GPS city record", () => {
    const fallback = buildFallbackGpsCity({
      lat: 23.58804,
      lng: 58.38291,
      timeZone: "Asia/Muscat",
    });

    expect(fallback.id).toBe(GPS_CITY_ID);
    expect(fallback.name.en).toBe("Current Location");
    expect(fallback.name.ar).toBe("موقعي الحالي");
    expect(fallback.timeZone).toBe("Asia/Muscat");
    expect(citySchema.safeParse(fallback).success).toBe(true);
  });
});

describe("qiblaUtils", () => {
  it("maps degrees to accurate 8-point cardinal direction keys", () => {
    expect(getCardinalDirectionKey(0)).toBe("N");
    expect(getCardinalDirectionKey(45)).toBe("NE");
    expect(getCardinalDirectionKey(165)).toBe("S");
    expect(getCardinalDirectionKey(266.2)).toBe("W");
    expect(getCardinalDirectionKey(355)).toBe("N");
  });

  it("computes accurate great-circle distance to Makkah in kilometers", () => {
    expect(computeDistanceToMakkahKm(21.4225, 39.8262)).toBe(0);
    const damascusKm = computeDistanceToMakkahKm(33.5138, 36.2765);
    expect(damascusKm).toBeGreaterThan(1300);
    expect(damascusKm).toBeLessThan(1450);
  });
});

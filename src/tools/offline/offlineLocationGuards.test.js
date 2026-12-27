import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearGeocodingCache,
  searchGlobalCities,
} from "../services/geocodingService.js";
import { GPS_CITY_ID, locateUserCity } from "../services/geolocationService.js";

describe("offline location service guards", () => {
  afterEach(() => {
    clearGeocodingCache();
    vi.unstubAllGlobals();
  });

  it("fails fast in searchGlobalCities when offline without calling fetch", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    vi.stubGlobal("navigator", { onLine: false });

    await expect(searchGlobalCities("Muscat")).rejects.toThrow(
      "GEOCODING_OFFLINE",
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns instant coordinate fallback in locateUserCity when offline without calling reverse geocode", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    vi.stubGlobal("navigator", {
      onLine: false,
      geolocation: {
        getCurrentPosition: (onSuccess) => {
          onSuccess({
            coords: {
              latitude: 23.588,
              longitude: 58.3829,
            },
          });
        },
      },
    });

    const result = await locateUserCity({ locale: "en" });

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(result.usedFallback).toBe(true);
    expect(result.city.id).toBe(GPS_CITY_ID);
    expect(result.city.lat).toBe(23.588);
    expect(result.city.lng).toBe(58.3829);
  });
});

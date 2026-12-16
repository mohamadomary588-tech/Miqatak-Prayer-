import { describe, expect, it } from "vitest";
import { SEED_CITIES } from "@brain/data/seedCities.js";
import { getDefaultMethodForCountry } from "../prayer/countryMethodMap.js";
import {
  deduplicateGlobalCities,
  isValidTimeZone,
  parseOpenMeteoPayload,
} from "./geocodingService.js";

describe("countryMethodMap", () => {
  it("maps regional country codes to their recognized authorities", () => {
    expect(getDefaultMethodForCountry("SA")).toBe("UmmAlQura");
    expect(getDefaultMethodForCountry("ae")).toBe("Dubai");
    expect(getDefaultMethodForCountry("SY")).toBe("Egyptian");
    expect(getDefaultMethodForCountry("TR")).toBe("Turkey");
    expect(getDefaultMethodForCountry("US")).toBe("NorthAmerica");
    expect(getDefaultMethodForCountry("PK")).toBe("Karachi");
    expect(getDefaultMethodForCountry("SG")).toBe("Singapore");
    expect(getDefaultMethodForCountry("ZZ")).toBe("MuslimWorldLeague");
  });
});

describe("geocodingService", () => {
  it("validates IANA timezones accurately", () => {
    expect(isValidTimeZone("Asia/Damascus")).toBe(true);
    expect(isValidTimeZone("America/New_York")).toBe(true);
    expect(isValidTimeZone("Invalid/Zone_999")).toBe(false);
  });

  it("parses valid Open-Meteo payloads and drops invalid rows safely", () => {
    const payload = {
      results: [
        {
          id: 745044,
          name: "Istanbul",
          latitude: 41.01384,
          longitude: 28.94966,
          timezone: "Europe/Istanbul",
          country: "Türkiye",
          country_code: "TR",
          admin1: "Istanbul",
        },
        {
          id: 5128581,
          name: "New York",
          latitude: 40.71427,
          longitude: -74.00597,
          timezone: "America/New_York",
          country: "United States",
          country_code: "US",
          admin1: "New York State",
        },
        {
          id: 999999,
          name: "Broken TZ City",
          latitude: 10,
          longitude: 20,
          timezone: "Not/A_Timezone",
          country: "Nowhere",
          country_code: "XX",
        },
      ],
    };

    const parsed = parseOpenMeteoPayload(payload);
    expect(parsed).toHaveLength(2);
    expect(parsed[0]).toMatchObject({
      id: "geo-745044",
      defaultMethod: "Turkey",
      timeZone: "Europe/Istanbul",
      source: "global",
    });
    expect(parsed[0].admin1).toBeUndefined();
    expect(parsed[1].admin1).toEqual({
      en: "New York State",
      ar: "New York State",
    });
    expect(parsed[1].defaultMethod).toBe("NorthAmerica");
  });

  it("returns empty array for corrupted payloads", () => {
    expect(parseOpenMeteoPayload(null)).toEqual([]);
    expect(parseOpenMeteoPayload({ unexpected: true })).toEqual([]);
  });

  it("deduplicates remote cities matching existing seed coordinates", () => {
    const remote = [
      {
        id: "geo-104515",
        name: { en: "Mecca", ar: "مكة" },
        country: { en: "Saudi Arabia", ar: "السعودية" },
        lat: 21.4266,
        lng: 39.8256,
        timeZone: "Asia/Riyadh",
        defaultMethod: "UmmAlQura",
        source: "global",
      },
      {
        id: "geo-286621",
        name: { en: "Salalah", ar: "صلالة" },
        country: { en: "Oman", ar: "عُمان" },
        lat: 17.0151,
        lng: 54.0924,
        timeZone: "Asia/Muscat",
        defaultMethod: "UmmAlQura",
        source: "global",
      },
    ];

    const filtered = deduplicateGlobalCities(remote, SEED_CITIES);
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe("geo-286621");
  });
});

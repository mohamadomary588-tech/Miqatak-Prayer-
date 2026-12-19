import { useMemo } from "react";
import { useSelector } from "react-redux";
import {
  CalculationMethod,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PrayerTimes,
} from "adhan";
import { buildDiagnosticSnapshot } from "@tools/contact/contactReportBuilder.js";

function selectActiveCity(state) {
  const loc = state?.locations;
  if (!loc) return null;
  if (loc.activeCity && typeof loc.activeCity === "object") {
    return loc.activeCity;
  }
  if (loc.selectedCity && typeof loc.selectedCity === "object") {
    return loc.selectedCity;
  }
  const list = loc.cities || loc.savedCities || loc.items || [];
  const activeId = loc.activeCityId ?? loc.selectedCityId ?? loc.activeId;
  if (Array.isArray(list) && list.length > 0) {
    return list.find((item) => item?.id === activeId) ?? list[0] ?? null;
  }
  return null;
}

function resolveAdhanParams(methodKey, madhabKey, highLatKey) {
  const normalized = String(methodKey ?? "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");

  const factoryMap = {
    muslimworldleague: () => CalculationMethod.MuslimWorldLeague(),
    mwl: () => CalculationMethod.MuslimWorldLeague(),
    ummalqura: () => CalculationMethod.UmmAlQura(),
    egyptian: () => CalculationMethod.Egyptian(),
    karachi: () => CalculationMethod.Karachi(),
    northamerica: () => CalculationMethod.NorthAmerica(),
    isna: () => CalculationMethod.NorthAmerica(),
    dubai: () => CalculationMethod.Dubai(),
    kuwait: () => CalculationMethod.Kuwait(),
    qatar: () => CalculationMethod.Qatar(),
    singapore: () => CalculationMethod.Singapore(),
    muis: () => CalculationMethod.Singapore(),
    turkey: () => CalculationMethod.Turkey(),
    diyanet: () => CalculationMethod.Turkey(),
    tehran: () => CalculationMethod.Tehran(),
    moonsightingcommittee: () => CalculationMethod.MoonsightingCommittee(),
  };

  const params = (
    factoryMap[normalized] ?? CalculationMethod.MuslimWorldLeague
  )();
  params.madhab =
    String(madhabKey ?? "").toLowerCase() === "hanafi"
      ? Madhab.Hanafi
      : Madhab.Shafi;

  const highLat = String(highLatKey ?? "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  if (highLat === "seventhofthenight") {
    params.highLatitudeRule = HighLatitudeRule.SeventhOfTheNight;
  } else if (highLat === "twilightangle") {
    params.highLatitudeRule = HighLatitudeRule.TwilightAngle;
  } else {
    params.highLatitudeRule = HighLatitudeRule.MiddleOfTheNight;
  }

  return params;
}

function formatHHmmInTimezone(dateObj, timeZone) {
  if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) {
    return null;
  }
  try {
    const formatted = new Intl.DateTimeFormat("en-GB", {
      timeZone: timeZone || "UTC",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(dateObj);
    return formatted.startsWith("24:") ? `00:${formatted.slice(3)}` : formatted;
  } catch {
    return null;
  }
}

function getTodayIsoInTimezone(timeZone) {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: timeZone || "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function computeTodayScheduleHHmm(city, preferences) {
  const lat = Number(city?.lat ?? city?.latitude);
  const lng = Number(city?.lng ?? city?.longitude ?? city?.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return {};
  }

  try {
    const coords = new Coordinates(lat, lng);
    const params = resolveAdhanParams(
      preferences?.calculationMethod ?? preferences?.method,
      preferences?.madhab,
      preferences?.highLatitudeRule,
    );
    const times = new PrayerTimes(coords, new Date(), params);
    const tz = city?.timezone || city?.timeZone || "UTC";

    const result = {
      fajr: formatHHmmInTimezone(times.fajr, tz),
      sunrise: formatHHmmInTimezone(times.sunrise, tz),
      dhuhr: formatHHmmInTimezone(times.dhuhr, tz),
      asr: formatHHmmInTimezone(times.asr, tz),
      maghrib: formatHHmmInTimezone(times.maghrib, tz),
      isha: formatHHmmInTimezone(times.isha, tz),
    };

    return Object.fromEntries(
      Object.entries(result).filter(([, val]) => typeof val === "string"),
    );
  } catch {
    return {};
  }
}

export function useActiveDiagnosticSnapshot(locale) {
  const activeCity = useSelector(selectActiveCity);
  const preferences = useSelector((state) => state?.preferences ?? null);

  return useMemo(() => {
    const timeZone = activeCity?.timezone || activeCity?.timeZone || "UTC";
    const todayIso = getTodayIsoInTimezone(timeZone);
    const scheduleHHmm = computeTodayScheduleHHmm(activeCity, preferences);

    const normalizedPrefs = preferences
      ? {
          ...preferences,
          calculationMethod:
            preferences.calculationMethod ?? preferences.method ?? "auto",
        }
      : null;

    const snapshot = buildDiagnosticSnapshot({
      city: activeCity,
      preferences: normalizedPrefs,
      scheduleHHmm,
      dateIso: todayIso,
      locale,
    });

    const displayCityLabel = activeCity
      ? locale === "ar"
        ? activeCity.nameAr || activeCity.name || activeCity.nameEn || ""
        : activeCity.nameEn || activeCity.name || ""
      : "";

    return {
      activeCity,   
      displayCityLabel,
      todayIso,
      scheduleHHmm,
      snapshot,
    };
  }, [activeCity, preferences, locale]);
}

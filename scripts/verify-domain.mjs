import { SEED_CITIES } from '../src/brain/data/seedCities.js';
import { CALCULATION_METHOD_IDS } from '../src/tools/schemas/stateSchemas.js';
import { computeCityPrayerSnapshot } from '../src/tools/prayer/prayerEngine.js';
import { getDefaultMethodForCountry } from '../src/tools/prayer/countryMethodMap.js';

const validMethods = new Set(CALCULATION_METHOD_IDS);
const seenIds = new Set();
const errors = [];

for (const city of SEED_CITIES) {
  if (!city.id || seenIds.has(city.id)) {
    errors.push(`Duplicate or missing city id: ${city.id}`);
  }
  seenIds.add(city.id);

  if (typeof city.lat !== 'number' || city.lat < -90 || city.lat > 90) {
    errors.push(`Invalid latitude for ${city.id}`);
  }
  if (typeof city.lng !== 'number' || city.lng < -180 || city.lng > 180) {
    errors.push(`Invalid longitude for ${city.id}`);
  }
  if (!city.name?.en || !city.name?.ar || !city.country?.en || !city.country?.ar) {
    errors.push(`Missing bilingual metadata for ${city.id}`);
  }
  if (!validMethods.has(city.defaultMethod)) {
    errors.push(`Invalid calculation method "${city.defaultMethod}" for ${city.id}`);
  }

  try {
    new Intl.DateTimeFormat('en-US', { timeZone: city.timeZone }).format(new Date());
    const snap = computeCityPrayerSnapshot(city, { calculationMethod: 'Auto' });
    if (!snap.nextPrayerKey || Number.isNaN(snap.nextPrayerDate.getTime())) {
      errors.push(`Failed astronomical computation for ${city.id}`);
    }
    if (snap.resolvedMethod !== city.defaultMethod) {
      errors.push(`Auto method mismatch for ${city.id}: got ${snap.resolvedMethod}`);
    }
  } catch (err) {
    errors.push(`Timezone/Adhan error for ${city.id}: ${err.message}`);
  }
}

for (const code of ['SA', 'AE', 'OM', 'SY', 'EG', 'TR', 'US', 'GB', 'PK', 'SG', 'ZZ']) {
  const mapped = getDefaultMethodForCountry(code);
  if (!validMethods.has(mapped)) {
    errors.push(`Invalid mapped calculation method "${mapped}" for country "${code}"`);
  }
}

if (errors.length > 0) {
  console.error('Domain verification failed:\n - ' + errors.join('\n - '));
  process.exit(1);
}

console.log(
  `verify:domain passed (${SEED_CITIES.length} seed cities, country method map, IANA timezones & Adhan Auto engine verified).`,
);

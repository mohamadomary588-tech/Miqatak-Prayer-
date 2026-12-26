export const DEFAULT_MUADHIN_ID = 'makkah-mulla';

export const MUADHIN_CATALOG = Object.freeze([
  Object.freeze({
    id: 'makkah-mulla',
    name: Object.freeze({
      en: 'Sheikh Ali Ahmad Mulla',
      ar: 'الشيخ علي أحمد ملا',
    }),
    origin: Object.freeze({
      en: 'Al-Masjid al-Haram · Makkah',
      ar: 'المسجد الحرام · مكة المكرمة',
    }),
    standardSrc: '/audio/adhan/makkah-mulla.mp3',
    fajrSrc: '/audio/adhan/makkah-mulla-fajr.mp3',
    hasFajrVariant: true,
  }),
  Object.freeze({
    id: 'madinah-bukhari',
    name: Object.freeze({
      en: 'Sheikh Essam Bukhari',
      ar: 'الشيخ عصام بخاري',
    }),
    origin: Object.freeze({
      en: 'Al-Masjid an-Nabawi · Madinah',
      ar: 'المسجد النبوي · المدينة المنورة',
    }),
    standardSrc: '/audio/adhan/madinah-bukhari.mp3',
    fajrSrc: '/audio/adhan/madinah-bukhari-fajr.mp3',
    hasFajrVariant: true,
  }),
  Object.freeze({
    id: 'aqsa-qazzaz',
    name: Object.freeze({
      en: 'Sheikh Naji Qazzaz',
      ar: 'الشيخ ناجي قزاز',
    }),
    origin: Object.freeze({
      en: 'Al-Masjid al-Aqsa · Jerusalem',
      ar: 'المسجد الأقصى · القدس',
    }),
    standardSrc: '/audio/adhan/aqsa-qazzaz.mp3',
    fajrSrc: null,
    hasFajrVariant: false,
  }),
  Object.freeze({
    id: 'alafasy',
    name: Object.freeze({
      en: 'Sheikh Mishary Rashid Alafasy',
      ar: 'الشيخ مشاري راشد العفاسي',
    }),
    origin: Object.freeze({
      en: 'Grand Mosque · Kuwait',
      ar: 'المسجد الكبير · الكويت',
    }),
    standardSrc: '/audio/adhan/alafasy.mp3',
    fajrSrc: '/audio/adhan/alafasy-fajr.mp3',
    hasFajrVariant: true,
  }),
  Object.freeze({
    id: 'qatami',
    name: Object.freeze({
      en: 'Sheikh Nasser Al-Qatami',
      ar: 'الشيخ ناصر القطامي',
    }),
    origin: Object.freeze({
      en: 'Riyadh · Saudi Arabia',
      ar: 'الرياض · المملكة العربية السعودية',
    }),
    standardSrc: '/audio/adhan/qatami.mp3',
    fajrSrc: null,
    hasFajrVariant: false,
  }),
]);

export const MUADHIN_IDS = Object.freeze(MUADHIN_CATALOG.map((item) => item.id));

const MUADHIN_BY_ID = new Map(MUADHIN_CATALOG.map((item) => [item.id, item]));

export function getMuadhinById(muadhinId) {
  if (typeof muadhinId === 'string' && MUADHIN_BY_ID.has(muadhinId)) {
    return MUADHIN_BY_ID.get(muadhinId);
  }
  return MUADHIN_BY_ID.get(DEFAULT_MUADHIN_ID);
}

export function getAdhanTrackForPrayer(muadhinId, prayerKey) {
  const muadhin = getMuadhinById(muadhinId);
  const useFajr = prayerKey === 'fajr' && typeof muadhin.fajrSrc === 'string';
  return {
    muadhin,
    src: useFajr ? muadhin.fajrSrc : muadhin.standardSrc,
    isFajrTrack: useFajr,
  };
}

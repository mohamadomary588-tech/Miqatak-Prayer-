import { CALCULATION_SETTING_IDS, MADHAB_IDS } from '@tools/schemas/stateSchemas.js';
export const APP_VERSION = import.meta.env?.DEV ? 'v1.2.0-dev' : 'v1.2.0';

export const APP_STORAGE_KEYS = {
  preferences: 'miqatak:preferences',
  locations: 'miqatak:locations',
};

export const CALCULATION_METHODS = CALCULATION_SETTING_IDS.map((id) => ({
  id,
  labelKey: `methods.${id}`,
}));

export const MADHABS = MADHAB_IDS.map((id) => ({
  id,
  labelKey: `madhabs.${id}`,
}));

export const PRIMARY_NAV_LINKS = [
  { id: 'prayerTimes', to: '/', labelKey: 'nav.prayerTimes' },
  { id: 'islamicCalendar', to: '/calendar', labelKey: 'nav.islamicCalendar' },
  { id: 'alQuran', to: '/quran', labelKey: 'nav.alQuran' },
];

export const TOOLS_DROPDOWN_LINKS = [
  { id: 'qibla', to: '/tools/qibla', labelKey: 'nav.tools.qibla', descKey: 'nav.tools.qiblaDesc' },
  { id: 'tasbih', to: '/tools/tasbih', labelKey: 'nav.tools.tasbih', descKey: 'nav.tools.tasbihDesc' },
  { id: 'dua', to: '/tools/dua', labelKey: 'nav.tools.dua', descKey: 'nav.tools.duaDesc' },
  { id: 'sunnah', to: '/tools/sunnah', labelKey: 'nav.tools.sunnah', descKey: 'nav.tools.sunnahDesc' },
  { id: 'timetable', to: '/tools/timetable', labelKey: 'nav.tools.timetable', descKey: 'nav.tools.timetableDesc' },
];

export const TALK_DROPDOWN_LINKS = [
  { id: 'contact', to: '/contact', labelKey: 'nav.talk.contact', descKey: 'nav.talk.contactDesc' },
  { id: 'report', to: '/report-timing', labelKey: 'nav.talk.report', descKey: 'nav.talk.reportDesc' },
  { id: 'about', to: '/about', labelKey: 'nav.talk.about', descKey: 'nav.talk.aboutDesc' },
];

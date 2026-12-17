import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { selectActiveCity } from "@brain/store/slices/locationsSlice.js";
import { openSettingsModal } from "@brain/store/slices/uiSlice.js";
import { computeDailyPrayerSchedule } from "@tools/prayer/prayerEngine.js";
import {
  formatZonedGregorianDate,
  formatZonedHijriDate,
} from "@tools/time/hijriDate.js";
import { useLiveClock } from "@tools/time/useLiveClock.js";
import { PrayerHeroCard } from "@ui/widgets/prayer/PrayerHeroCard.jsx";
import { PrayerTimesGrid } from "@ui/widgets/prayer/PrayerTimesGrid.jsx";

const MAX_DAY_STEP = 30;
const MAX_TIMEOUT_MS = 2_147_483_000;

export function PrayerTimesPage() {
  const dispatch = useDispatch();
  const { t, locale } = useTranslation();

  const city = useSelector(selectActiveCity);
  const calculationMethod = useSelector(
    (state) => state.preferences.calculationMethod,
  );
  const madhab = useSelector((state) => state.preferences.madhab);
  const timeFormat = useSelector((state) => state.preferences.timeFormat);
  const hijriOffset = useSelector((state) => state.preferences.hijriOffset);

  const [dayOffset, setDayOffset] = useState(0);
  const [boundaryNowMs, setBoundaryNowMs] = useState(0);

  const minuteMs = useLiveClock("minute");
  const effectiveNowMs = Math.max(minuteMs, boundaryNowMs);

  const schedule = useMemo(
    () =>
      computeDailyPrayerSchedule(city, {
        now: new Date(effectiveNowMs),
        dayOffset,
        calculationMethod,
        madhab,
        locale,
        timeFormat,
      }),
    [
      city,
      effectiveNowMs,
      dayOffset,
      calculationMethod,
      madhab,
      locale,
      timeFormat,
    ],
  );

  const nextPrayerMs = schedule.isToday
    ? (schedule.nextPrayerDate?.getTime() ?? null)
    : null;

  useEffect(() => {
    if (nextPrayerMs === null) return undefined;
    const delay = nextPrayerMs - Date.now() + 100;
    if (delay <= 0 || delay > MAX_TIMEOUT_MS) return undefined;

    const timerId = window.setTimeout(() => {
      setBoundaryNowMs(Date.now());
    }, delay);

    return () => window.clearTimeout(timerId);
  }, [nextPrayerMs]);

  const { gregorianDate, hijriDate } = useMemo(() => {
    const anchorNow = new Date(effectiveNowMs);
    return {
      gregorianDate: formatZonedGregorianDate(anchorNow, city.timeZone, {
        locale,
        dayOffset,
      }),
      hijriDate: formatZonedHijriDate(anchorNow, city.timeZone, {
        locale,
        dayOffset,
        hijriOffset,
      }),
    };
  }, [effectiveNowMs, city.timeZone, locale, dayOffset, hijriOffset]);

  const handleStepDay = (delta) => {
    setDayOffset((prev) =>
      Math.max(-MAX_DAY_STEP, Math.min(MAX_DAY_STEP, prev + delta)),
    );
  };

  return (
    <div className="space-y-6">
      <PrayerHeroCard
        city={city}
        schedule={schedule}
        gregorianDate={gregorianDate}
        hijriDate={hijriDate}
        hijriOffset={hijriOffset}
        madhab={madhab}
        locale={locale}
        timeFormat={timeFormat}
        dayOffset={dayOffset}
        onStepDay={handleStepDay}
        onResetDay={() => setDayOffset(0)}
        onOpenSettings={() => dispatch(openSettingsModal())}
        t={t}
      />

      <PrayerTimesGrid entries={schedule.entries} locale={locale} t={t} />
    </div>
  );
}

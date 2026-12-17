import { useCallback, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { selectActiveCity } from "@brain/store/slices/locationsSlice.js";
import { openSettingsModal } from "@brain/store/slices/uiSlice.js";
import { computeDailyPrayerSchedule } from "@tools/prayer/prayerEngine.js";
import {
  MAX_CALENDAR_YEAR,
  MIN_CALENDAR_YEAR,
  buildCalendarMonthGrid,
  clampGregorianYear,
  findUpcomingObservances,
  formatDateKey,
  formatGregorianYmd,
  formatHijriFull,
  getDayDifference,
  getHijriPartsFromGregorian,
  getObservancesForHijriDate,
  getTodayYmdInZone,
} from "@tools/time/hijriCalendarEngine.js";
import { useLiveClock } from "@tools/time/useLiveClock.js";
import { CalendarHeaderBanner } from "@ui/widgets/calendar/CalendarHeaderBanner.jsx";
import { CalendarMonthGrid } from "@ui/widgets/calendar/CalendarMonthGrid.jsx";
import { DateConverterCard } from "@ui/widgets/calendar/DateConverterCard.jsx";
import { SelectedDayInspector } from "@ui/widgets/calendar/SelectedDayInspector.jsx";
import { UpcomingObservancesCard } from "@ui/widgets/calendar/UpcomingObservancesCard.jsx";

export function IslamicCalendarPage() {
  const dispatch = useDispatch();
  const { t, locale, isRtl } = useTranslation();

  const city = useSelector(selectActiveCity);
  const calculationMethod = useSelector(
    (state) => state.preferences.calculationMethod,
  );
  const madhab = useSelector((state) => state.preferences.madhab);
  const timeFormat = useSelector((state) => state.preferences.timeFormat);
  const hijriOffset = useSelector((state) => state.preferences.hijriOffset);

  const minuteMs = useLiveClock("minute");

  const todayYmd = useMemo(
    () => getTodayYmdInZone(new Date(minuteMs), city.timeZone),
    [minuteMs, city.timeZone],
  );
  const todayKey = formatDateKey(todayYmd.year, todayYmd.month, todayYmd.day);

  const [viewCursor, setViewCursor] = useState(null);
  const [selectedYmd, setSelectedYmd] = useState(null);
  const [weekStartOverride, setWeekStartOverride] = useState(null);

  const activeView = viewCursor ?? {
    year: todayYmd.year,
    month: todayYmd.month,
  };
  const activeSelected = selectedYmd ?? todayYmd;
  const selectedDateKey = formatDateKey(
    activeSelected.year,
    activeSelected.month,
    activeSelected.day,
  );
  const weekStart = weekStartOverride ?? (locale === "ar" ? 6 : 0);

  const isViewingToday =
    activeView.year === todayYmd.year &&
    activeView.month === todayYmd.month &&
    selectedDateKey === todayKey;

  const grid = useMemo(
    () =>
      buildCalendarMonthGrid({
        year: activeView.year,
        month: activeView.month,
        weekStart,
        todayYmd,
        locale,
        hijriOffset,
      }),
    [
      activeView.year,
      activeView.month,
      weekStart,
      todayYmd,
      locale,
      hijriOffset,
    ],
  );

  const selectedDayDetails = useMemo(() => {
    const hijri = getHijriPartsFromGregorian(
      activeSelected.year,
      activeSelected.month,
      activeSelected.day,
      { locale, hijriOffset },
    );
    return {
      gregorianFormatted: formatGregorianYmd(activeSelected, locale),
      hijriFormatted: formatHijriFull(hijri, locale),
      observances: getObservancesForHijriDate(hijri.month, hijri.day),
    };
  }, [activeSelected, locale, hijriOffset]);

  const selectedDayOffset = useMemo(
    () => getDayDifference(todayYmd, activeSelected),
    [todayYmd, activeSelected],
  );

  const selectedDaySchedule = useMemo(
    () =>
      computeDailyPrayerSchedule(city, {
        now: new Date(minuteMs),
        dayOffset: selectedDayOffset,
        calculationMethod,
        madhab,
        locale,
        timeFormat,
      }),
    [
      city,
      minuteMs,
      selectedDayOffset,
      calculationMethod,
      madhab,
      locale,
      timeFormat,
    ],
  );

  const upcomingObservances = useMemo(
    () =>
      findUpcomingObservances(todayYmd, {
        locale,
        hijriOffset,
      }),
    // Recompute only when local calendar date, locale, or Hijri offset changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [todayKey, locale, hijriOffset],
  );

  const handleSelectDate = useCallback((ymd, syncMonth = false) => {
    setSelectedYmd({ year: ymd.year, month: ymd.month, day: ymd.day });
    if (syncMonth) {
      setViewCursor({
        year: clampGregorianYear(ymd.year),
        month: ymd.month,
      });
    }
  }, []);

  const handleJumpToDate = useCallback((ymd) => {
    const clampedYear = clampGregorianYear(ymd.year);
    setViewCursor({ year: clampedYear, month: ymd.month });
    setSelectedYmd({ year: clampedYear, month: ymd.month, day: ymd.day });
  }, []);

  const handleJumpToday = useCallback(() => {
    setViewCursor(null);
    setSelectedYmd(null);
  }, []);

  const handleStepMonth = useCallback(
    (delta) => {
      const nextDate = new Date(
        Date.UTC(activeView.year, activeView.month - 1 + delta, 1, 12, 0, 0),
      );
      const nextYear = nextDate.getUTCFullYear();
      if (nextYear < MIN_CALENDAR_YEAR || nextYear > MAX_CALENDAR_YEAR) return;
      setViewCursor({
        year: nextYear,
        month: nextDate.getUTCMonth() + 1,
      });
    },
    [activeView.year, activeView.month],
  );

  const handleChangeMonth = useCallback(
    (nextMonth) => {
      setViewCursor({ year: activeView.year, month: nextMonth });
    },
    [activeView.year],
  );

  const handleChangeYear = useCallback(
    (nextYear) => {
      setViewCursor({
        year: clampGregorianYear(nextYear),
        month: activeView.month,
      });
    },
    [activeView.month],
  );

  const handleOpenSettings = useCallback(() => {
    dispatch(openSettingsModal());
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <CalendarHeaderBanner
        city={city}
        hijriSpanLabel={grid.hijriSpanLabel}
        gregorianMonthLabel={grid.gregorianMonthLabel}
        hijriOffset={hijriOffset}
        isViewingToday={isViewingToday}
        locale={locale}
        onJumpToday={handleJumpToday}
        onOpenSettings={handleOpenSettings}
        t={t}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <CalendarMonthGrid
            grid={grid}
            selectedDateKey={selectedDateKey}
            weekStart={weekStart}
            locale={locale}
            isRtl={isRtl}
            onSelectDate={handleSelectDate}
            onStepMonth={handleStepMonth}
            onChangeMonth={handleChangeMonth}
            onChangeYear={handleChangeYear}
            onChangeWeekStart={setWeekStartOverride}
            t={t}
          />

          <UpcomingObservancesCard
            observances={upcomingObservances}
            onJumpToDate={handleJumpToDate}
            t={t}
          />
        </div>

        <div className="space-y-6 lg:col-span-4">
          <SelectedDayInspector
            selectedGregorianFormatted={selectedDayDetails.gregorianFormatted}
            selectedHijriFormatted={selectedDayDetails.hijriFormatted}
            observances={selectedDayDetails.observances}
            schedule={selectedDaySchedule}
            locale={locale}
            timeFormat={timeFormat}
            t={t}
          />

          <DateConverterCard
            todayYmd={todayYmd}
            hijriOffset={hijriOffset}
            locale={locale}
            onJumpToDate={handleJumpToDate}
            t={t}
          />
        </div>
      </div>
    </div>
  );
}

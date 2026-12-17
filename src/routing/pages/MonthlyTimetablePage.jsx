import { useCallback, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { selectActiveCity } from "@brain/store/slices/locationsSlice.js";
import { openSettingsModal } from "@brain/store/slices/uiSlice.js";
import {
  buildMonthlyTimetable,
  buildTimetableCsvFilename,
  serializeTimetableToCsv,
} from "@tools/prayer/monthlyTimetableEngine.js";
import {
  MAX_CALENDAR_YEAR,
  MIN_CALENDAR_YEAR,
  clampGregorianYear,
  getTodayYmdInZone,
} from "@tools/time/hijriCalendarEngine.js";
import { useLiveClock } from "@tools/time/useLiveClock.js";
import { TimetableHeaderBar } from "@ui/widgets/timetable/TimetableHeaderBar.jsx";
import { TimetableHighlightsStrip } from "@ui/widgets/timetable/TimetableHighlightsStrip.jsx";
import { TimetableScheduleView } from "@ui/widgets/timetable/TimetableScheduleView.jsx";

export function MonthlyTimetablePage() {
  const dispatch = useDispatch();
  const { t, locale } = useTranslation();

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

  const [viewCursor, setViewCursor] = useState(null);
  const [includeSunnah, setIncludeSunnah] = useState(false);
  const [exportNotice, setExportNotice] = useState(null);

  const todayRowRef = useRef(null);
  const todayCardRef = useRef(null);

  const activeView = viewCursor ?? {
    year: todayYmd.year,
    month: todayYmd.month,
  };
  const isCurrentMonth =
    activeView.year === todayYmd.year && activeView.month === todayYmd.month;

  const timetable = useMemo(
    () =>
      buildMonthlyTimetable(city, {
        year: activeView.year,
        month: activeView.month,
        todayYmd,
        calculationMethod,
        madhab,
        locale,
        timeFormat,
        hijriOffset,
      }),
    [
      city,
      activeView.year,
      activeView.month,
      todayYmd,
      calculationMethod,
      madhab,
      locale,
      timeFormat,
      hijriOffset,
    ],
  );

  const handleStepMonth = useCallback(
    (delta) => {
      const next = new Date(
        Date.UTC(activeView.year, activeView.month - 1 + delta, 1, 12, 0, 0),
      );
      const nextYear = next.getUTCFullYear();
      if (nextYear < MIN_CALENDAR_YEAR || nextYear > MAX_CALENDAR_YEAR) return;
      setViewCursor({ year: nextYear, month: next.getUTCMonth() + 1 });
      setExportNotice(null);
    },
    [activeView.year, activeView.month],
  );

  const handleChangeMonth = useCallback(
    (nextMonth) => {
      setViewCursor({ year: activeView.year, month: nextMonth });
      setExportNotice(null);
    },
    [activeView.year],
  );

  const handleChangeYear = useCallback(
    (nextYear) => {
      setViewCursor({
        year: clampGregorianYear(nextYear),
        month: activeView.month,
      });
      setExportNotice(null);
    },
    [activeView.month],
  );

  const handleResetThisMonth = useCallback(() => {
    setViewCursor(null);
    setExportNotice(null);
  }, []);

  const handleJumpToToday = useCallback(() => {
    const isDesktop =
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 768px)").matches;
    const target = isDesktop ? todayRowRef.current : todayCardRef.current;
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const handlePrint = useCallback(() => {
    if (typeof window !== "undefined") {
      window.print();
    }
  }, []);

  const handleExportCsv = useCallback(() => {
    try {
      const locationLabel = [
        city.name[locale],
        city.admin1?.[locale],
        city.country[locale],
      ]
        .filter(Boolean)
        .join(", ");

      const csvContent = serializeTimetableToCsv(timetable, {
        includeSunnah,
        headers: {
          date: t("timetablePage.columns.date"),
          day: t("timetablePage.columns.day"),
          hijri: t("timetablePage.columns.hijri"),
          fajr: t("timetablePage.columns.fajr"),
          sunrise: t("timetablePage.columns.sunrise"),
          dhuhr: t("timetablePage.columns.dhuhr"),
          asr: t("timetablePage.columns.asr"),
          maghrib: t("timetablePage.columns.maghrib"),
          isha: t("timetablePage.columns.isha"),
          middleOfNight: t("timetablePage.columns.middleOfNight"),
          lastThird: t("timetablePage.columns.lastThird"),
        },
        meta: {
          brand: t("brand.name"),
          location: locationLabel,
          authority: t(`methods.${timetable.resolvedMethod}`),
          madhab: t(`madhabs.${madhab}`),
        },
      });

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = buildTimetableCsvFilename(
        city,
        timetable.year,
        timetable.month,
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);

      setExportNotice({
        tone: "success",
        message: t("timetablePage.csvExported"),
      });
    } catch {
      setExportNotice({
        tone: "error",
        message: t("timetablePage.csvFailed"),
      });
    }
  }, [city, locale, timetable, includeSunnah, madhab, t]);

  return (
    <div className="space-y-6">
      <TimetableHeaderBar
        city={city}
        timetable={timetable}
        madhab={madhab}
        locale={locale}
        isCurrentMonth={isCurrentMonth}
        includeSunnah={includeSunnah}
        exportNotice={exportNotice}
        onStepMonth={handleStepMonth}
        onChangeMonth={handleChangeMonth}
        onChangeYear={handleChangeYear}
        onResetThisMonth={handleResetThisMonth}
        onJumpToToday={handleJumpToToday}
        onToggleSunnah={() => setIncludeSunnah((prev) => !prev)}
        onOpenSettings={() => dispatch(openSettingsModal())}
        onPrint={handlePrint}
        onExportCsv={handleExportCsv}
        t={t}
      />

      <TimetableHighlightsStrip timetable={timetable} t={t} />

      <TimetableScheduleView
        city={city}
        timetable={timetable}
        madhab={madhab}
        locale={locale}
        includeSunnah={includeSunnah}
        todayRowRef={todayRowRef}
        todayCardRef={todayCardRef}
        t={t}
      />
    </div>
  );
}

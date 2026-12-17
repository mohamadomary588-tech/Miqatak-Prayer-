import { useMemo } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  Globe,
  LocateFixed,
  MapPin,
  MoonStar,
  Printer,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import {
  MAX_CALENDAR_YEAR,
  MIN_CALENDAR_YEAR,
  getGregorianMonthOptions,
} from "@tools/time/hijriCalendarEngine.js";

const YEAR_OPTIONS = Array.from(
  { length: MAX_CALENDAR_YEAR - MIN_CALENDAR_YEAR + 1 },
  (_, idx) => MIN_CALENDAR_YEAR + idx,
);

export function TimetableHeaderBar({
  city,
  timetable,
  madhab,
  locale,
  isCurrentMonth,
  includeSunnah,
  exportNotice,
  onStepMonth,
  onChangeMonth,
  onChangeYear,
  onResetThisMonth,
  onJumpToToday,
  onToggleSunnah,
  onOpenSettings,
  onPrint,
  onExportCsv,
  t,
}) {
  const monthOptions = useMemo(
    () => getGregorianMonthOptions(locale),
    [locale],
  );

  const locationLabel = [
    city.name[locale],
    city.admin1?.[locale],
    city.country[locale],
  ]
    .filter(Boolean)
    .join(", ");

  const canStepPrev = !(
    timetable.year <= MIN_CALENDAR_YEAR && timetable.month <= 1
  );
  const canStepNext = !(
    timetable.year >= MAX_CALENDAR_YEAR && timetable.month >= 12
  );

  return (
    <section
      aria-labelledby="mq-timetable-heading"
      style={{ background: "var(--mq-nav-top-bg)" }}
      className="mq-no-print relative overflow-hidden rounded-3xl border border-white/12 p-5 text-white shadow-xl sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-e-20 -top-20 h-56 w-56 rounded-full bg-[#2DD4BF]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -inset-s-20 h-56 w-56 rounded-full bg-[#E5B869]/10 blur-3xl"
      />

      <div className="relative z-10 space-y-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
                <CalendarDays
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{t("timetablePage.eyebrow")}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-3 py-1 text-xs font-medium text-white/90">
                {city.source === "global" ? (
                  <Globe
                    className="h-3.5 w-3.5 shrink-0 text-[#E5B869]"
                    aria-hidden="true"
                  />
                ) : (
                  <MapPin
                    className="h-3.5 w-3.5 shrink-0 text-[#2DD4BF]"
                    aria-hidden="true"
                  />
                )}
                <span>{locationLabel}</span>
              </span>

              <button
                type="button"
                onClick={onOpenSettings}
                className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-3 py-1 text-[11px] font-medium text-white/85 transition-colors hover:bg-white/14 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
              >
                <SlidersHorizontal
                  className="h-3 w-3 text-[#E5B869]"
                  aria-hidden="true"
                />
                <span>{t(`methods.${timetable.resolvedMethod}`)}</span>
                <span aria-hidden="true" className="text-white/35">
                  ·
                </span>
                <span>{t(`madhabs.${madhab}`)}</span>
              </button>
            </div>

            <div>
              <h1
                id="mq-timetable-heading"
                className="text-2xl font-bold tracking-tight text-white sm:text-4xl"
              >
                {timetable.gregorianMonthLabel}
              </h1>
              <p className="mt-1 text-sm font-medium text-[#E5B869] sm:text-base">
                {timetable.hijriSpanLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportCsv}
              className="touch-manipulation inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
            >
              <Download
                className="h-3.5 w-3.5 text-[#2DD4BF]"
                aria-hidden="true"
              />
              <span>{t("timetablePage.exportCsv")}</span>
            </button>

            <button
              type="button"
              onClick={onPrint}
              className="touch-manipulation inline-flex items-center gap-1.5 rounded-xl bg-[#2DD4BF] px-4 py-2 text-xs font-bold text-[#062220] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("timetablePage.printAction")}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-4">
          <div
            role="group"
            aria-label={t("timetablePage.monthNavLabel")}
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              disabled={!canStepPrev}
              aria-label={t("timetablePage.previousMonth")}
              onClick={() => onStepMonth(-1)}
              className="touch-manipulation inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/85 transition-colors hover:bg-white/16 hover:text-white focus-visible:outline-2 focus-visible:outline-[#2DD4BF] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </button>

            <select
              aria-label={t("timetablePage.selectMonth")}
              value={timetable.month}
              onChange={(event) => onChangeMonth(Number(event.target.value))}
              className="h-9 rounded-xl border border-white/15 bg-[#092725] px-3 text-xs font-semibold text-white focus:border-[#2DD4BF] focus:outline-none sm:text-sm"
            >
              {monthOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label={t("timetablePage.selectYear")}
              value={timetable.year}
              onChange={(event) => onChangeYear(Number(event.target.value))}
              className="mq-tabular h-9 rounded-xl border border-white/15 bg-[#092725] px-3 text-xs font-semibold text-white focus:border-[#2DD4BF] focus:outline-none sm:text-sm"
            >
              {YEAR_OPTIONS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={!canStepNext}
              aria-label={t("timetablePage.nextMonth")}
              onClick={() => onStepMonth(1)}
              className="touch-manipulation inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/85 transition-colors hover:bg-white/16 hover:text-white focus-visible:outline-2 focus-visible:outline-[#2DD4BF] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </button>

            {!isCurrentMonth && (
              <button
                type="button"
                onClick={onResetThisMonth}
                className="touch-manipulation inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/18 focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("timetablePage.thisMonth")}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isCurrentMonth && (
              <button
                type="button"
                onClick={onJumpToToday}
                className="touch-manipulation inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E5B869]/40 bg-[#E5B869]/12 px-3 text-xs font-semibold text-[#E5B869] transition-colors hover:bg-[#E5B869]/22 focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
              >
                <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("timetablePage.jumpToToday")}</span>
              </button>
            )}

            <button
              type="button"
              aria-pressed={includeSunnah}
              onClick={onToggleSunnah}
              className={`touch-manipulation inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#2DD4BF] ${
                includeSunnah
                  ? "border-[#2DD4BF]/50 bg-[#2DD4BF]/18 text-[#2DD4BF]"
                  : "border-white/15 bg-white/8 text-white/85 hover:bg-white/16"
              }`}
            >
              <MoonStar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("timetablePage.includeSunnah")}</span>
            </button>
          </div>
        </div>

        {exportNotice && (
          <div
            role={exportNotice.tone === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`rounded-2xl border px-3.5 py-2 text-xs font-medium ${
              exportNotice.tone === "error"
                ? "border-amber-400/35 bg-amber-500/15 text-amber-100"
                : "border-[#2DD4BF]/35 bg-[#2DD4BF]/15 text-white"
            }`}
          >
            {exportNotice.message}
          </div>
        )}
      </div>
    </section>
  );
}

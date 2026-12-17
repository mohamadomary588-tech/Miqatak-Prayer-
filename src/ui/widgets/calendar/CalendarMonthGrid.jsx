import { useMemo, useRef } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import {
  MAX_CALENDAR_YEAR,
  MIN_CALENDAR_YEAR,
  WEEK_START_OPTIONS,
  addDaysToYmd,
  formatDateKey,
  getGregorianMonthOptions,
} from "@tools/time/hijriCalendarEngine.js";

const YEAR_OPTIONS = Array.from(
  { length: MAX_CALENDAR_YEAR - MIN_CALENDAR_YEAR + 1 },
  (_, idx) => MIN_CALENDAR_YEAR + idx,
);

export function CalendarMonthGrid({
  grid,
  selectedDateKey,
  weekStart,
  locale,
  isRtl,
  onSelectDate,
  onStepMonth,
  onChangeMonth,
  onChangeYear,
  onChangeWeekStart,
  t,
}) {
  const cellRefs = useRef(new Map());

  const monthOptions = useMemo(
    () => getGregorianMonthOptions(locale),
    [locale],
  );

  const canStepPrev = !(grid.year <= MIN_CALENDAR_YEAR && grid.month <= 1);
  const canStepNext = !(grid.year >= MAX_CALENDAR_YEAR && grid.month >= 12);

  const handleCellKeyDown = (event, cell) => {
    let deltaDays;

    if (event.key === "ArrowRight") {
      deltaDays = isRtl ? -1 : 1;
    } else if (event.key === "ArrowLeft") {
      deltaDays = isRtl ? 1 : -1;
    } else if (event.key === "ArrowDown") {
      deltaDays = 7;
    } else if (event.key === "ArrowUp") {
      deltaDays = -7;
    } else {
      return;
    }

    event.preventDefault();
    const target = addDaysToYmd(cell.gregorian, deltaDays);
    if (target.year < MIN_CALENDAR_YEAR || target.year > MAX_CALENDAR_YEAR)
      return;

    const nextKey = formatDateKey(target.year, target.month, target.day);
    onSelectDate(target, true);

    window.requestAnimationFrame(() => {
      cellRefs.current.get(nextKey)?.focus({ preventScroll: true });
    });
  };

  return (
    <section
      aria-label={t("calendarPage.gridLabel")}
      className="rounded-3xl border border-border-subtle bg-surface p-4 sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label={t("calendarPage.monthNavLabel")}
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            disabled={!canStepPrev}
            aria-label={t("calendarPage.previousMonth")}
            onClick={() => onStepMonth(-1)}
            className="touch-manipulation inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-surface-elevated text-ink-secondary transition-colors hover:border-accent-emerald/50 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft
              className="h-4 w-4 rtl:rotate-180"
              aria-hidden="true"
            />
          </button>

          <select
            aria-label={t("calendarPage.selectMonth")}
            value={grid.month}
            onChange={(event) => onChangeMonth(Number(event.target.value))}
            className="h-9 rounded-xl border border-border-subtle bg-surface-elevated px-3 text-xs font-semibold text-ink-primary focus:border-accent-emerald focus:outline-none sm:text-sm"
          >
            {monthOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label={t("calendarPage.selectYear")}
            value={grid.year}
            onChange={(event) => onChangeYear(Number(event.target.value))}
            className="mq-tabular h-9 rounded-xl border border-border-subtle bg-surface-elevated px-3 text-xs font-semibold text-ink-primary focus:border-accent-emerald focus:outline-none sm:text-sm"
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
            aria-label={t("calendarPage.nextMonth")}
            onClick={() => onStepMonth(1)}
            className="touch-manipulation inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-surface-elevated text-ink-secondary transition-colors hover:border-accent-emerald/50 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight
              className="h-4 w-4 rtl:rotate-180"
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            {t("calendarPage.weekStartLabel")}
          </span>
          <div
            role="group"
            aria-label={t("calendarPage.weekStartLabel")}
            className="inline-flex rounded-xl border border-border-subtle bg-surface-elevated p-0.5"
          >
            {WEEK_START_OPTIONS.map((opt) => {
              const active = weekStart === opt.value;
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeWeekStart(opt.value)}
                  className={`touch-manipulation rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                    active
                      ? "bg-accent-emerald text-white"
                      : "text-ink-secondary hover:text-ink-primary"
                  }`}
                >
                  {t(`calendarPage.weekStarts.${opt.key}`)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 pb-2 sm:gap-2">
        {grid.weekdayHeaders.map((wd) => (
          <div
            key={wd.weekdayIndex}
            className={`py-1.5 text-center text-[11px] font-bold uppercase tracking-wider sm:text-xs ${
              wd.isFriday ? "text-accent-emerald" : "text-ink-muted"
            }`}
          >
            <span aria-hidden="true">{wd.shortLabel}</span>
            <span className="sr-only">{wd.longLabel}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {grid.cells.map((cell) => {
          const isSelected = cell.dateKey === selectedDateKey;
          const hasObservance = cell.observances.length > 0;
          const primaryObs = cell.observances[0];

          const cellAriaLabel = [
            `${cell.gregorian.day}/${cell.gregorian.month}/${cell.gregorian.year}`,
            `${cell.hijri.day} ${cell.hijri.monthName} ${cell.hijri.year}`,
            cell.isToday ? t("calendarPage.todayTag") : null,
            cell.isFriday ? t("calendarPage.jumuahTag") : null,
            primaryObs
              ? t(`calendarPage.observances.items.${primaryObs.id}`)
              : null,
          ]
            .filter(Boolean)
            .join(" — ");

          return (
            <button
              key={cell.dateKey}
              ref={(node) => {
                if (node) {
                  cellRefs.current.set(cell.dateKey, node);
                } else {
                  cellRefs.current.delete(cell.dateKey);
                }
              }}
              type="button"
              aria-label={cellAriaLabel}
              aria-pressed={isSelected}
              aria-current={cell.isToday ? "date" : undefined}
              onClick={() => onSelectDate(cell.gregorian, !cell.isCurrentMonth)}
              onKeyDown={(event) => handleCellKeyDown(event, cell)}
              className={`touch-manipulation group relative flex min-h-16 flex-col justify-between rounded-2xl border p-2 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-emerald sm:min-h-22 sm:p-2.5 ${
                isSelected
                  ? "border-accent-emerald bg-accent-emerald/14 ring-1 ring-accent-emerald/35"
                  : cell.isToday
                    ? "border-accent-gold bg-accent-gold/10"
                    : cell.isFriday && cell.isCurrentMonth
                      ? "border-border-subtle bg-accent-emerald/5 hover:border-accent-emerald/45"
                      : cell.isCurrentMonth
                        ? "border-border-subtle bg-surface-elevated/60 hover:border-accent-emerald/40 hover:bg-surface-elevated"
                        : "border-transparent bg-surface-elevated/25 opacity-45 hover:opacity-80"
              }`}
            >
              <div className="flex w-full items-start justify-between gap-1">
                <span
                  className={`mq-tabular text-sm font-bold leading-none sm:text-base ${
                    isSelected
                      ? "text-accent-emerald"
                      : cell.isToday
                        ? "text-accent-gold"
                        : "text-ink-primary"
                  }`}
                >
                  {cell.gregorian.day}
                </span>

                <div className="flex items-center gap-1">
                  {hasObservance && (
                    <Sparkles
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 text-accent-gold"
                    />
                  )}
                  {cell.isToday && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-gold"
                    />
                  )}
                </div>
              </div>

              <div className="mt-1 space-y-0.5">
                <span
                  className={`mq-tabular block truncate text-[11px] font-semibold leading-tight sm:text-xs ${
                    cell.hijri.isMonthStart
                      ? "text-accent-gold"
                      : "text-ink-muted group-hover:text-ink-secondary"
                  }`}
                >
                  {cell.hijri.isMonthStart
                    ? `${cell.hijri.day} ${cell.hijri.monthName}`
                    : cell.hijri.day}
                </span>

                {hasObservance && (
                  <span className="hidden truncate text-[10px] font-semibold text-accent-emerald sm:block">
                    {t(`calendarPage.observances.items.${primaryObs.id}`)}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border-subtle pt-3 text-[11px] text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full border border-accent-gold bg-accent-gold/30"
          />
          <span>{t("calendarPage.todayTag")}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-sm border border-accent-emerald/40 bg-accent-emerald/15"
          />
          <span>{t("calendarPage.jumuahTag")}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3 w-3 text-accent-gold" aria-hidden="true" />
          <span>{t("calendarPage.observances.title")}</span>
        </span>
      </div>
    </section>
  );
}

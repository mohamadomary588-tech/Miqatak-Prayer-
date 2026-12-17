import { useMemo, useState } from "react";
import { ArrowLeftRight, CalendarSearch } from "lucide-react";
import {
  HIJRI_MONTH_NAMES,
  MAX_CALENDAR_YEAR,
  MAX_HIJRI_YEAR,
  MIN_CALENDAR_YEAR,
  MIN_HIJRI_YEAR,
  convertGregorianToHijri,
  convertHijriToGregorian,
  formatDateKey,
  getHijriPartsFromGregorian,
} from "@tools/time/hijriCalendarEngine.js";

export function DateConverterCard({
  todayYmd,
  hijriOffset,
  locale,
  onJumpToDate,
  t,
}) {
  const initialHijri = useMemo(
    () =>
      getHijriPartsFromGregorian(todayYmd.year, todayYmd.month, todayYmd.day, {
        locale,
        hijriOffset,
      }),
    [todayYmd.year, todayYmd.month, todayYmd.day, locale, hijriOffset],
  );

  const [mode, setMode] = useState("gToH");
  const [gregInput, setGregInput] = useState(() =>
    formatDateKey(todayYmd.year, todayYmd.month, todayYmd.day),
  );
  const [hijriYear, setHijriYear] = useState(() => String(initialHijri.year));
  const [hijriMonth, setHijriMonth] = useState(() => initialHijri.month);
  const [hijriDay, setHijriDay] = useState(() => initialHijri.day);

  const hijriMonthNames = HIJRI_MONTH_NAMES[locale === "ar" ? "ar" : "en"];

  const conversion = useMemo(() => {
    if (mode === "gToH") {
      return convertGregorianToHijri(gregInput, { locale, hijriOffset });
    }
    return convertHijriToGregorian(
      { year: Number(hijriYear), month: hijriMonth, day: hijriDay },
      { locale, hijriOffset },
    );
  }, [mode, gregInput, hijriYear, hijriMonth, hijriDay, locale, hijriOffset]);

  return (
    <section
      aria-labelledby="mq-converter-heading"
      className="rounded-3xl border border-border-subtle bg-surface p-5"
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-emerald/15 text-accent-emerald"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </span>
        <div>
          <h2
            id="mq-converter-heading"
            className="text-base font-bold text-ink-primary"
          >
            {t("calendarPage.converter.title")}
          </h2>
          <p className="text-[11px] text-ink-muted">
            {t("calendarPage.converter.rangeHint")}
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label={t("calendarPage.converter.title")}
        className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated p-1"
      >
        {[
          { id: "gToH", label: t("calendarPage.converter.gToH") },
          { id: "hToG", label: t("calendarPage.converter.hToG") },
        ].map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(tab.id)}
              className={`touch-manipulation rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                active
                  ? "bg-accent-emerald text-white"
                  : "text-ink-secondary hover:text-ink-primary"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-3">
        {mode === "gToH" ? (
          <div>
            <label
              htmlFor="mq-conv-greg"
              className="mb-1.5 block text-xs font-semibold text-ink-muted"
            >
              {t("calendarPage.converter.gregorianDate")}
            </label>
            <input
              id="mq-conv-greg"
              type="date"
              min={`${MIN_CALENDAR_YEAR}-01-01`}
              max={`${MAX_CALENDAR_YEAR}-12-31`}
              value={gregInput}
              onChange={(event) => setGregInput(event.target.value)}
              className="mq-tabular h-10 w-full rounded-xl border border-border-subtle bg-surface-elevated px-3 text-sm font-medium text-ink-primary focus:border-accent-emerald focus:outline-none"
            />
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-3">
              <label
                htmlFor="mq-conv-hday"
                className="mb-1 block text-[11px] font-semibold text-ink-muted"
              >
                {t("calendarPage.converter.hijriDay")}
              </label>
              <select
                id="mq-conv-hday"
                value={hijriDay}
                onChange={(event) => setHijriDay(Number(event.target.value))}
                className="mq-tabular h-10 w-full rounded-xl border border-border-subtle bg-surface-elevated px-2 text-xs font-semibold text-ink-primary focus:border-accent-emerald focus:outline-none"
              >
                {Array.from({ length: 30 }, (_, idx) => idx + 1).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-5">
              <label
                htmlFor="mq-conv-hmonth"
                className="mb-1 block text-[11px] font-semibold text-ink-muted"
              >
                {t("calendarPage.converter.hijriMonth")}
              </label>
              <select
                id="mq-conv-hmonth"
                value={hijriMonth}
                onChange={(event) => setHijriMonth(Number(event.target.value))}
                className="h-10 w-full rounded-xl border border-border-subtle bg-surface-elevated px-2 text-xs font-semibold text-ink-primary focus:border-accent-emerald focus:outline-none"
              >
                {hijriMonthNames.map((name, idx) => (
                  <option key={idx + 1} value={idx + 1}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-4">
              <label
                htmlFor="mq-conv-hyear"
                className="mb-1 block text-[11px] font-semibold text-ink-muted"
              >
                {t("calendarPage.converter.hijriYear")}
              </label>
              <input
                id="mq-conv-hyear"
                type="number"
                inputMode="numeric"
                min={MIN_HIJRI_YEAR}
                max={MAX_HIJRI_YEAR}
                value={hijriYear}
                onChange={(event) => setHijriYear(event.target.value)}
                className="mq-tabular h-10 w-full rounded-xl border border-border-subtle bg-surface-elevated px-2.5 text-xs font-semibold text-ink-primary focus:border-accent-emerald focus:outline-none"
              />
            </div>
          </div>
        )}

        {conversion.valid ? (
          <div className="rounded-2xl border border-accent-emerald/30 bg-accent-emerald/10 p-3.5">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-accent-emerald">
              {t("calendarPage.converter.resultLabel")}
            </span>
            <p className="mt-1 text-sm font-bold text-ink-primary">
              {mode === "gToH"
                ? conversion.hijriFormatted
                : conversion.gregorianFormatted}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {mode === "gToH"
                ? conversion.gregorianFormatted
                : conversion.hijriFormatted}
            </p>

            <button
              type="button"
              onClick={() => onJumpToDate(conversion.gregorian)}
              className="touch-manipulation mt-3 inline-flex items-center gap-1.5 rounded-xl bg-accent-emerald px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
            >
              <CalendarSearch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("calendarPage.converter.viewOnCalendar")}</span>
            </button>
          </div>
        ) : (
          <p
            role="alert"
            className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs font-medium text-amber-700 dark:text-amber-300"
          >
            {conversion.reason === "invalidGregorian"
              ? t("calendarPage.converter.invalidGregorian")
              : t("calendarPage.converter.invalidHijri")}
          </p>
        )}
      </div>
    </section>
  );
}

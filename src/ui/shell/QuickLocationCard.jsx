import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { setActiveCity } from "@brain/store/slices/locationsSlice.js";
import { computeCityPrayerSnapshot } from "@tools/prayer/prayerEngine.js";
import { useLiveClock } from "@tools/time/useLiveClock.js";

export function QuickLocationCard({ city, isActive }) {
  const dispatch = useDispatch();
  const { t, locale } = useTranslation();
  const calculationMethod = useSelector(
    (state) => state.preferences.calculationMethod,
  );
  const madhab = useSelector((state) => state.preferences.madhab);
  const timeFormat = useSelector((state) => state.preferences.timeFormat);

  const nowMs = useLiveClock("minute");

  const snapshot = useMemo(
    () =>
      computeCityPrayerSnapshot(city, {
        now: new Date(nowMs),
        calculationMethod,
        madhab,
        locale,
        timeFormat,
      }),
    [city, nowMs, calculationMethod, madhab, locale, timeFormat],
  );

  return (
    <button
      type="button"
      aria-pressed={isActive}
      data-active={isActive ? "true" : "false"}
      onClick={() => dispatch(setActiveCity(city.id))}
      className="mq-glass-card group flex w-full flex-col justify-between gap-1.5 rounded-2xl px-3.5 py-2.5 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
              isActive
                ? "bg-accent-emerald"
                : "bg-ink-muted/40 group-hover:bg-accent-emerald/60"
            }`}
          />
          <span className="truncate text-sm font-semibold text-ink-primary">
            {city.name[locale]}
          </span>
        </span>
        <span className="mq-tabular shrink-0 text-sm font-bold text-accent-gold">
          {snapshot.nextPrayerFormatted}
        </span>
      </div>

      <div className="flex w-full items-center justify-between gap-2 text-xs">
        <span className="mq-tabular truncate text-ink-muted">
          {snapshot.localTimeFormatted}
        </span>
        <span className="shrink-0 font-medium text-ink-secondary">
          {t(`prayers.${snapshot.nextPrayerKey}`)}
        </span>
      </div>
    </button>
  );
}

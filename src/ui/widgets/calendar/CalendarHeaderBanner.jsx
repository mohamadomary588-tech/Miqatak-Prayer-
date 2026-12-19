import {
  CalendarDays,
  Globe,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";

export function CalendarHeaderBanner({
  city,
  hijriSpanLabel,
  gregorianMonthLabel,
  hijriOffset,
  isViewingToday,
  locale,
  onJumpToday,
  onOpenSettings,
  t,
}) {
  const locationLabel = [
    city.name[locale],
    city.admin1?.[locale],
    city.country[locale],
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <section
      aria-labelledby="mq-calendar-heading"
      style={{ background: "var(--mq-nav-top-bg)" }}
      className="relative overflow-hidden rounded-3xl border border-white/12 p-5 text-white shadow-xl sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-e-20 -top-20 h-56 w-56 rounded-full bg-[#2DD4BF]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -inset-s-20 h-56 w-56 rounded-full bg-[#E5B869]/10 blur-3xl"
      />

      <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
              <CalendarDays
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{t("calendarPage.eyebrow")}</span>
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

            <span className="mq-tabular inline-flex items-center rounded-full border border-white/12 bg-white/6 px-3 py-1 text-[11px] font-medium text-white/75">
              {city.timeZone}
            </span>
          </div>

          <div>
            <h1
              id="mq-calendar-heading"
              className="text-2xl font-bold tracking-tight text-white sm:text-4xl"
            >
              {hijriSpanLabel}
            </h1>
            <p className="mt-1 text-sm font-medium text-[#E5B869] sm:text-base">
              {gregorianMonthLabel}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSettings}
            className="touch-manipulation inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/16 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
          >
            <SlidersHorizontal
              className="h-3.5 w-3.5 text-[#E5B869]"
              aria-hidden="true"
            />
            <span>
              {t("settings.hijriOffset")}:{" "}
              <span className="mq-tabular text-[#E5B869]">
                {hijriOffset > 0 ? `+${hijriOffset}` : hijriOffset}
              </span>
            </span>
          </button>

          <button
            type="button"
            disabled={isViewingToday}
            onClick={onJumpToday}
            className="touch-manipulation inline-flex items-center gap-1.5 rounded-xl bg-[#2DD4BF] px-4 py-2 text-xs font-bold text-[#062220] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("calendarPage.todayButton")}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

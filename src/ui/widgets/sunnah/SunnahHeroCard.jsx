import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Globe,
  MapPin,
  MoonStar,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { SunnahLivePhaseLeaf } from "./SunnahLivePhaseLeaf.jsx";

function getDayBadgeLabel(dayOffset, t) {
  if (dayOffset === 0) return t("prayerPage.today");
  if (dayOffset === -1) return t("prayerPage.yesterday");
  if (dayOffset === 1) return t("prayerPage.tomorrow");
  return dayOffset > 0 ? `+${dayOffset}` : String(dayOffset);
}

const KIND_BADGE_CLASS = {
  voluntary: "border-[#2DD4BF]/40 bg-[#2DD4BF]/15 text-[#2DD4BF]",
  prohibited: "border-amber-400/45 bg-amber-500/18 text-amber-200",
  night: "border-[#E5B869]/40 bg-[#E5B869]/15 text-[#E5B869]",
  standard: "border-white/20 bg-white/10 text-white/90",
};

export function SunnahHeroCard({
  city,
  schedule,
  gregorianDate,
  hijriDate,
  hijriOffset,
  madhab,
  locale,
  timeFormat,
  dayOffset,
  onStepDay,
  onResetDay,
  onOpenSettings,
  t,
}) {
  const locationTitle = [
    city.name[locale],
    city.admin1?.[locale],
    city.country[locale],
  ]
    .filter(Boolean)
    .join(", ");

  const dayLabel = getDayBadgeLabel(dayOffset, t);
  const phase = schedule.activePhase;

  return (
    <section
      aria-labelledby="mq-sunnah-hero-heading"
      style={{ background: "var(--mq-nav-top-bg)" }}
      className="relative overflow-hidden rounded-3xl border border-white/12 p-5 text-white shadow-xl sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-e-24 -top-24 h-64 w-64 rounded-full bg-[#2DD4BF]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -inset-s-24 h-64 w-64 rounded-full bg-[#E5B869]/10 blur-3xl"
      />

      <div className="relative z-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#2DD4BF]">
              <MoonStar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t("sunnahPage.eyebrow")}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-3 py-1.5 text-xs font-medium text-white/90">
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
              <span>{locationTitle}</span>
            </span>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t("prayerPage.adjustSettings")}
              className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-3 py-1.5 text-[11px] font-medium text-white/85 transition-colors hover:bg-white/14 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
            >
              <SlidersHorizontal
                className="h-3 w-3 shrink-0 text-[#E5B869]"
                aria-hidden="true"
              />
              <span>{t(`methods.${schedule.resolvedMethod}`)}</span>
              <span aria-hidden="true" className="text-white/35">
                ·
              </span>
              <span>{t(`madhabs.${madhab}`)}</span>
            </button>
          </div>

          <div
            role="group"
            aria-label={t("prayerPage.dateStepper")}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/8 p-1"
          >
            <button
              type="button"
              aria-label={t("prayerPage.previousDay")}
              onClick={() => onStepDay(-1)}
              className="touch-manipulation inline-flex h-8 w-8 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
            >
              <ChevronLeft
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              disabled={dayOffset === 0}
              onClick={onResetDay}
              className="mq-tabular touch-manipulation min-w-20 rounded-full px-3 py-1 text-center text-xs font-semibold text-white transition-colors hover:bg-white/12 disabled:cursor-default disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
            >
              {dayLabel}
            </button>

            <button
              type="button"
              aria-label={t("prayerPage.nextDay")}
              onClick={() => onStepDay(1)}
              className="touch-manipulation inline-flex h-8 w-8 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
            >
              <ChevronRight
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-6">
            {schedule.isToday && phase ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-white/75">
                    {t("sunnahPage.activePhaseLabel")}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      KIND_BADGE_CLASS[phase.kind] ?? KIND_BADGE_CLASS.standard
                    }`}
                  >
                    {t(`sunnahPage.phaseKinds.${phase.kind}`)}
                  </span>
                </div>

                <h1
                  id="mq-sunnah-hero-heading"
                  className="text-2xl font-bold tracking-tight text-white sm:text-4xl"
                >
                  {t(`sunnahPage.phases.${phase.key}`)}
                </h1>

                <p className="mq-tabular text-xs font-medium text-white/80 sm:text-sm">
                  <span>
                    {phase.formattedStart} – {phase.formattedEnd}
                  </span>
                  <span aria-hidden="true" className="mx-2 text-white/35">
                    ·
                  </span>
                  <span className="text-white/70">
                    {t("sunnahPage.nextTransitionLabel")}:{" "}
                    <strong className="font-semibold text-[#2DD4BF]">
                      {t(`sunnahPage.phases.${phase.nextPhaseKey}`)}
                    </strong>
                  </span>
                </p>
              </>
            ) : (
              <>
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#E5B869]">
                  {t("sunnahPage.viewingOtherDayTitle")}
                </span>
                <h1
                  id="mq-sunnah-hero-heading"
                  className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
                >
                  {t("sunnahPage.title")}
                </h1>
                <p className="text-sm text-white/75">
                  {t("sunnahPage.viewingOtherDayNote")}
                </p>
                <button
                  type="button"
                  onClick={onResetDay}
                  className="touch-manipulation inline-flex items-center gap-2 rounded-xl bg-[#2DD4BF] px-4 py-2 text-xs font-bold text-[#062220] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("prayerPage.returnToToday")}</span>
                </button>
              </>
            )}

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-xs text-white/80">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#E5B869]">
                <CalendarDays
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{hijriDate}</span>
              </span>
              {hijriOffset !== 0 && (
                <span className="mq-tabular rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/85">
                  {t("prayerPage.hijriAdjusted")}:{" "}
                  {hijriOffset > 0 ? `+${hijriOffset}` : hijriOffset}
                </span>
              )}
              <span aria-hidden="true" className="text-white/30">
                |
              </span>
              <span>{gregorianDate}</span>
            </div>

            {schedule.isPreFajrNight && (
              <p className="rounded-xl border border-[#E5B869]/30 bg-[#E5B869]/12 px-3 py-2 text-xs font-medium text-[#E5B869]">
                {t("sunnahPage.preFajrNightNotice")}
              </p>
            )}
          </div>

          <div className="lg:col-span-6">
            {schedule.isToday && phase ? (
              <SunnahLivePhaseLeaf
                timeZone={city.timeZone}
                phaseStartMs={phase.start.getTime()}
                phaseEndMs={phase.end.getTime()}
                phaseKind={phase.kind}
                locale={locale}
                timeFormat={timeFormat}
                t={t}
              />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/14 bg-white/8 px-4 py-3.5">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-white/70">
                    {t("sunnahPage.nightLengthLabel")}
                  </span>
                  <p className="mq-tabular mt-1 text-xl font-bold text-[#E5B869]">
                    {schedule.nightDurationFormatted}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/14 bg-white/8 px-4 py-3.5">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-white/70">
                    {t("sunnahPage.daylightLengthLabel")}
                  </span>
                  <p className="mq-tabular mt-1 text-xl font-bold text-[#2DD4BF]">
                    {schedule.daylightDurationFormatted}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

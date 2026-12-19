import { useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Globe,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { LocateMeButton } from './LocateMeButton.jsx';
import { PrayerCountdownLeaf } from './PrayerCountdownLeaf.jsx';

function getDayBadgeLabel(dayOffset, t) {
  if (dayOffset === 0) return t('prayerPage.today');
  if (dayOffset === -1) return t('prayerPage.yesterday');
  if (dayOffset === 1) return t('prayerPage.tomorrow');
  return dayOffset > 0 ? `+${dayOffset}` : String(dayOffset);
}

export function PrayerHeroCard({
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
  onGpsLocated,
  t,
}) {
  const [gpsNotice, setGpsNotice] = useState(null);

  const locationTitle = [city.name[locale], city.admin1?.[locale], city.country[locale]]
    .filter(Boolean)
    .join(', ');

  const dayLabel = getDayBadgeLabel(dayOffset, t);

  return (
    <section
      aria-labelledby="mq-prayer-hero-heading"
      style={{ background: 'var(--mq-nav-top-bg)' }}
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

      <div className="relative z-10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white">
              {city.source === 'global' ? (
                <Globe className="h-3.5 w-3.5 shrink-0 text-[#E5B869]" aria-hidden="true" />
              ) : (
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#2DD4BF]" aria-hidden="true" />
              )}
              <span>{locationTitle}</span>
            </span>

            <LocateMeButton
              locale={locale}
              onLocated={onGpsLocated}
              onStatusChange={setGpsNotice}
              t={t}
            />

            <span className="mq-tabular inline-flex items-center rounded-full border border-white/12 bg-white/6 px-3 py-1.5 text-[11px] font-medium text-white/80">
              {city.timeZone}
            </span>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t('prayerPage.adjustSettings')}
              className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-3 py-1.5 text-[11px] font-medium text-white/85 transition-colors hover:bg-white/14 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
            >
              <SlidersHorizontal className="h-3 w-3 shrink-0 text-[#E5B869]" aria-hidden="true" />
              <span>{t(`methods.${schedule.resolvedMethod}`)}</span>
              <span aria-hidden="true" className="text-white/35">
                ·
              </span>
              <span>{t(`madhabs.${madhab}`)}</span>
            </button>
          </div>

          <div
            role="group"
            aria-label={t('prayerPage.dateStepper')}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/8 p-1"
          >
            <button
              type="button"
              aria-label={t('prayerPage.previousDay')}
              onClick={() => onStepDay(-1)}
              className="touch-manipulation inline-flex h-8 w-8 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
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
              aria-label={t('prayerPage.nextDay')}
              onClick={() => onStepDay(1)}
              className="touch-manipulation inline-flex h-8 w-8 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>

        {gpsNotice && (
          <div
            role={gpsNotice.tone === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2 text-xs font-medium ${
              gpsNotice.tone === 'error'
                ? 'border-amber-400/35 bg-amber-500/12 text-amber-100'
                : 'border-[#2DD4BF]/35 bg-[#2DD4BF]/12 text-white'
            }`}
          >
            <span className="flex items-center gap-2">
              {gpsNotice.tone === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2DD4BF]" aria-hidden="true" />
              )}
              <span>{gpsNotice.message}</span>
            </span>

            <button
              type="button"
              aria-label={t('prayerPage.gps.dismissNotice')}
              onClick={() => setGpsNotice(null)}
              className="touch-manipulation inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/75 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {schedule.isToday ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#2DD4BF]">
                    {t('prayerPage.nextPrayer')}
                  </span>
                  {schedule.isTomorrowFajr && (
                    <span className="rounded-full border border-[#E5B869]/40 bg-[#E5B869]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#E5B869]">
                      {t('prayerPage.tomorrowBadge')}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h1
                    id="mq-prayer-hero-heading"
                    className="text-3xl font-bold tracking-tight text-white sm:text-5xl"
                  >
                    {t(`prayers.${schedule.nextPrayerKey}`)}
                  </h1>
                  <span className="mq-tabular text-2xl font-bold text-[#E5B869] sm:text-3xl">
                    {schedule.nextPrayerFormatted}
                  </span>
                </div>
              </>
            ) : (
              <>
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#E5B869]">
                  {t('prayerPage.viewingOtherDayTitle')}
                </span>
                <h1
                  id="mq-prayer-hero-heading"
                  className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
                >
                  {gregorianDate}
                </h1>
                <p className="text-sm text-white/75">{t('prayerPage.viewingOtherDayNote')}</p>
                <button
                  type="button"
                  onClick={onResetDay}
                  className="touch-manipulation inline-flex items-center gap-2 rounded-xl bg-[#2DD4BF] px-4 py-2 text-xs font-bold text-[#062220] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('prayerPage.returnToToday')}</span>
                </button>
              </>
            )}

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-xs text-white/80">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#E5B869]">
                <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{hijriDate}</span>
              </span>
              {hijriOffset !== 0 && (
                <span className="mq-tabular rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/85">
                  {t('prayerPage.hijriAdjusted')}: {hijriOffset > 0 ? `+${hijriOffset}` : hijriOffset}
                </span>
              )}
              <span aria-hidden="true" className="text-white/30">
                |
              </span>
              <span>{gregorianDate}</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            {schedule.isToday && schedule.currentPrayerStart && schedule.nextPrayerDate ? (
              <PrayerCountdownLeaf
                timeZone={city.timeZone}
                currentPrayerStartMs={schedule.currentPrayerStart.getTime()}
                nextPrayerMs={schedule.nextPrayerDate.getTime()}
                locale={locale}
                timeFormat={timeFormat}
                t={t}
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {schedule.entries
                  .filter((item) => item.isObligatory)
                  .slice(0, 3)
                  .map((item) => (
                    <div
                      key={item.key}
                      className="rounded-2xl border border-white/12 bg-white/8 px-4 py-3"
                    >
                      <span className="block text-xs font-medium text-white/70">
                        {t(`prayers.${item.key}`)}
                      </span>
                      <span className="mq-tabular mt-1 block text-lg font-bold text-white">
                        {item.formattedTime}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

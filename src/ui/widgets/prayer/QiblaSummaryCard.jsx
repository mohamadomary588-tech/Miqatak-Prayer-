import { Link } from 'react-router';
import { Compass, Settings } from 'lucide-react';
import {
  computeDistanceToMakkahKm,
  getCardinalDirectionKey,
} from '@tools/prayer/qiblaUtils.js';

export function QiblaSummaryCard({
  city,
  schedule,
  calculationMethod,
  madhab,
  locale,
  onOpenSettings,
  t,
}) {
  const cardinalKey = getCardinalDirectionKey(schedule.qiblaDegrees);
  const cardinalLabel = t(`prayerPage.qiblaCard.cardinals.${cardinalKey}`);
  const distanceKm = computeDistanceToMakkahKm(city.lat, city.lng);
  const formattedDistance = new Intl.NumberFormat(
    locale === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US',
  ).format(distanceKm);

  return (
    <section
      aria-labelledby="mq-qibla-summary-heading"
      className="flex flex-col justify-between gap-5 rounded-3xl border border-border-subtle bg-surface p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <h2
            id="mq-qibla-summary-heading"
            className="text-base font-bold text-ink-primary sm:text-lg"
          >
            {t('prayerPage.qiblaCard.title')}
          </h2>

          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              {t('prayerPage.qiblaCard.bearingLabel')}
            </span>
            <p className="mq-tabular mt-0.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-accent-gold sm:text-3xl">
                {schedule.qiblaDegrees}°
              </span>
              <span className="text-xs font-semibold text-ink-secondary">
                {cardinalLabel}
              </span>
            </p>
          </div>

          <p className="mq-tabular text-xs text-ink-muted">
            {t('prayerPage.qiblaCard.distanceLabel')}:{' '}
            <span className="font-semibold text-ink-primary">
              {formattedDistance} {t('prayerPage.qiblaCard.kmUnit')}
            </span>
          </p>
        </div>

        <div
          dir="ltr"
          role="img"
          aria-label={`${t('prayerPage.qiblaCard.dialAriaLabel')}: ${schedule.qiblaDegrees}° ${cardinalLabel}`}
          className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-surface-elevated"
        >
          <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              className="stroke-border-subtle"
              strokeWidth="1.5"
            />
            <text
              x="50"
              y="14"
              textAnchor="middle"
              className="fill-ink-muted text-[9px] font-bold"
            >
              N
            </text>
            <text
              x="88"
              y="53"
              textAnchor="middle"
              className="fill-ink-muted text-[8px] font-semibold"
            >
              E
            </text>
            <text
              x="50"
              y="92"
              textAnchor="middle"
              className="fill-ink-muted text-[8px] font-semibold"
            >
              S
            </text>
            <text
              x="12"
              y="53"
              textAnchor="middle"
              className="fill-ink-muted text-[8px] font-semibold"
            >
              W
            </text>

            <g transform={`rotate(${schedule.qiblaDegrees} 50 50)`}>
              <polygon points="50,18 45,50 55,50" className="fill-accent-emerald" />
              <polygon points="50,82 46,50 54,50" className="fill-ink-muted/35" />
              <circle cx="50" cy="50" r="4" className="fill-accent-gold" />
            </g>
          </svg>
        </div>
      </div>

      <div className="space-y-3">
        <dl className="space-y-1.5 rounded-2xl border border-border-subtle bg-surface-elevated/80 p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="shrink-0 text-ink-muted">
              {t('prayerPage.qiblaCard.authorityLabel')}
            </dt>
            <dd className="flex min-w-0 items-center gap-1.5 text-end font-semibold text-ink-primary">
              <span className="truncate">{t(`methods.${schedule.resolvedMethod}`)}</span>
              {calculationMethod === 'Auto' && (
                <span className="shrink-0 rounded-full bg-accent-emerald/15 px-1.5 py-0.5 text-[10px] font-bold text-accent-emerald">
                  {t('prayerPage.qiblaCard.autoModeTag')}
                </span>
              )}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="shrink-0 text-ink-muted">
              {t('prayerPage.qiblaCard.madhabLabel')}
            </dt>
            <dd className="truncate text-end font-semibold text-ink-primary">
              {t(`madhabs.${madhab}`)}
            </dd>
          </div>
        </dl>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Link
            to="/tools/qibla"
            className="touch-manipulation inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent-emerald px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
          >
            <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t('prayerPage.qiblaCard.openCompass')}</span>
          </Link>

          <button
            type="button"
            onClick={onOpenSettings}
            className="touch-manipulation inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated px-3.5 py-2 text-xs font-semibold text-ink-primary transition-colors hover:border-accent-emerald/50 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald"
          >
            <Settings className="h-3.5 w-3.5 shrink-0 text-accent-gold" aria-hidden="true" />
            <span>{t('prayerPage.qiblaCard.adjustCalculation')}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Clock, Compass, Globe, MapPin, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from '@brain/i18n/useTranslation.js';
import { selectActiveCity } from '@brain/store/slices/locationsSlice.js';
import { computeCityPrayerSnapshot } from '@tools/prayer/prayerEngine.js';
import { formatTimeInZone } from '@tools/time/timezoneFormat.js';
import { useLiveClock } from '@tools/time/useLiveClock.js';

const PRAYER_ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export function ShellPreviewPage({ titleKey }) {
  const { t, locale } = useTranslation();
  const city = useSelector(selectActiveCity);
  const calculationMethod = useSelector((state) => state.preferences.calculationMethod);
  const madhab = useSelector((state) => state.preferences.madhab);
  const timeFormat = useSelector((state) => state.preferences.timeFormat);

  const nowMs = useLiveClock('second');

  const { snapshot, liveClockWithSeconds } = useMemo(() => {
    const nowDate = new Date(nowMs);
    return {
      snapshot: computeCityPrayerSnapshot(city, {
        now: nowDate,
        calculationMethod,
        madhab,
        locale,
        timeFormat,
      }),
      liveClockWithSeconds: formatTimeInZone(nowDate, city.timeZone, {
        locale,
        timeFormat,
        includeSeconds: true,
      }),
    };
  }, [city, nowMs, calculationMethod, madhab, locale, timeFormat]);

  const locationLabel = [
    city.name[locale],
    city.admin1?.[locale],
    city.country[locale],
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border-subtle bg-surface p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-accent-emerald/12 px-3 py-1 text-xs font-semibold text-accent-emerald">
              {t('pages.shellReady')}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-elevated px-3 py-1 text-xs font-medium text-ink-secondary">
              <SlidersHorizontal
                className="h-3 w-3 text-accent-gold"
                aria-hidden="true"
              />
              <span>{t(`methods.${snapshot.resolvedMethod}`)}</span>
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            {t(titleKey)}
          </h1>
          <p className="text-sm text-ink-muted">{t('pages.nextSliceNote')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <div className="flex items-center gap-2 rounded-2xl border border-border-subtle bg-surface-elevated px-4 py-2.5">
            {city.source === 'global' ? (
              <Globe
                className="h-4 w-4 shrink-0 text-accent-gold"
                aria-hidden="true"
              />
            ) : (
              <MapPin
                className="h-4 w-4 shrink-0 text-accent-emerald"
                aria-hidden="true"
              />
            )}
            <span className="font-semibold text-ink-primary">
              {locationLabel}
            </span>
          </div>

          <div className="mq-tabular flex items-center gap-2 rounded-2xl border border-border-subtle bg-surface-elevated px-4 py-2.5">
            <Clock
              className="h-4 w-4 shrink-0 text-accent-gold"
              aria-hidden="true"
            />
            <span className="font-bold text-ink-primary">
              {liveClockWithSeconds}
            </span>
            <span className="text-xs text-ink-muted">{city.timeZone}</span>
          </div>

          <div className="mq-tabular flex items-center gap-2 rounded-2xl border border-border-subtle bg-surface-elevated px-4 py-2.5">
            <Compass
              className="h-4 w-4 shrink-0 text-accent-emerald"
              aria-hidden="true"
            />
            <span className="font-semibold text-ink-primary">
              {snapshot.qiblaDegrees}°
            </span>
          </div>
        </div>
      </section>

      <section
        aria-label={t('nav.prayerTimes')}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      >
        {PRAYER_ORDER.map((key) => {
          const isNext = snapshot.nextPrayerKey === key;
          const formatted = formatTimeInZone(
            snapshot.times[key],
            city.timeZone,
            { locale, timeFormat },
          );

          return (
            <div
              key={key}
              className={`rounded-2xl border p-4 transition-colors ${
                isNext
                  ? 'border-accent-emerald bg-accent-emerald/10'
                  : 'border-border-subtle bg-surface'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink-muted">
                  {t(`prayers.${key}`)}
                </span>
                {isNext && (
                  <span className="rounded-full bg-accent-emerald px-2 py-0.5 text-[10px] font-bold text-white">
                    {t('prayers.next')}
                  </span>
                )}
              </div>
              <p className="mq-tabular mt-2 text-lg font-bold text-ink-primary">
                {formatted}
              </p>
            </div>
          );
        })}
      </section>
    </div>
  );
}

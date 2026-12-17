import { Link } from 'react-router';
import {
  ArrowUpRight,
  Clock,
  Moon,
  MoonStar,
  Sun,
} from 'lucide-react';
import {
  formatDurationHM,
  formatTimeInZone,
} from '@tools/time/timezoneFormat.js';

export function SunnahNightCard({ schedule, locale, timeFormat, t }) {
  const { sunnah, timeZone } = schedule;

  const items = [
    {
      id: 'duha',
      icon: Sun,
      accentClass: 'bg-accent-gold/15 text-accent-gold',
      label: t('prayerPage.sunnah.duhaStart'),
      desc: t('prayerPage.sunnah.duhaDesc'),
      value: formatTimeInZone(sunnah.duhaStart, timeZone, { locale, timeFormat }),
    },
    {
      id: 'middle',
      icon: Moon,
      accentClass: 'bg-accent-emerald/15 text-accent-emerald',
      label: t('prayerPage.sunnah.middleOfNight'),
      desc: t('prayerPage.sunnah.middleOfNightDesc'),
      value: formatTimeInZone(sunnah.middleOfTheNight, timeZone, {
        locale,
        timeFormat,
      }),
    },
    {
      id: 'lastThird',
      icon: MoonStar,
      accentClass: 'bg-accent-emerald/15 text-accent-emerald',
      label: t('prayerPage.sunnah.lastThird'),
      desc: t('prayerPage.sunnah.lastThirdDesc'),
      value: formatTimeInZone(sunnah.lastThirdOfTheNight, timeZone, {
        locale,
        timeFormat,
      }),
    },
    {
      id: 'daylight',
      icon: Clock,
      accentClass: 'bg-accent-gold/15 text-accent-gold',
      label: t('prayerPage.sunnah.daylightSpan'),
      desc: t('prayerPage.sunnah.daylightDesc'),
      value: formatDurationHM(sunnah.daylightDurationMs, { locale }),
    },
  ];

  return (
    <section
      aria-labelledby="mq-sunnah-heading"
      className="flex flex-col justify-between rounded-3xl border border-border-subtle bg-surface p-5 sm:p-6"
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              id="mq-sunnah-heading"
              className="text-base font-bold text-ink-primary sm:text-lg"
            >
              {t('prayerPage.sunnah.title')}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {t('prayerPage.sunnah.subtitle')}
            </p>
          </div>

          <Link
            to="/tools/sunnah"
            className="touch-manipulation inline-flex items-center gap-1 rounded-xl border border-border-subtle bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-accent-emerald transition-colors hover:border-accent-emerald/50 focus-visible:outline-2 focus-visible:outline-accent-emerald"
          >
            <span>{t('prayerPage.sunnah.openSunnahTool')}</span>
            <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden="true" />
          </Link>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-border-subtle bg-surface-elevated/80 p-3.5"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${item.accentClass}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <dt className="truncate text-xs font-bold text-ink-primary">
                      {item.label}
                    </dt>
                    <dd className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                      {item.desc}
                    </dd>
                  </div>
                </div>

                <dd className="mq-tabular shrink-0 text-sm font-bold text-ink-primary sm:text-base">
                  {item.value}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}

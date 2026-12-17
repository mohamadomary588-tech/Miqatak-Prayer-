import {
  CheckCircle2,
  CloudSun,
  MoonStar,
  Sun,
  SunMedium,
  Sunrise,
  Sunset,
} from "lucide-react";
import { formatRelativeRemaining } from "@tools/time/timezoneFormat.js";

const PRAYER_ICONS = {
  fajr: Sunrise,
  sunrise: Sun,
  dhuhr: SunMedium,
  asr: CloudSun,
  maghrib: Sunset,
  isha: MoonStar,
};

const CARD_STYLES = {
  next: "border-accent-emerald bg-accent-emerald/10 shadow-md ring-1 ring-accent-emerald/30",
  current: "border-accent-gold/60 bg-accent-gold/8",
  passed: "border-border-subtle bg-surface/65 opacity-80",
  upcoming: "border-border-subtle bg-surface",
};

const BADGE_STYLES = {
  next: "bg-accent-emerald text-white",
  current: "bg-accent-gold/20 text-accent-gold ring-1 ring-accent-gold/40",
  passed: "bg-surface-elevated text-ink-muted",
  upcoming: "bg-surface-elevated text-ink-secondary",
};

export function PrayerTimesGrid({ entries, locale, t }) {
  return (
    <section aria-labelledby="mq-daily-schedule-heading" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2
          id="mq-daily-schedule-heading"
          className="text-sm font-bold uppercase tracking-wider text-ink-muted"
        >
          {t("prayerPage.dailySchedule")}
        </h2>
      </div>

      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {entries.map((entry) => {
          const Icon = PRAYER_ICONS[entry.key] ?? Sun;
          const isNext = entry.status === "next";
          const isCurrent = entry.status === "current";
          const isPassed = entry.status === "passed";

          return (
            <li
              key={entry.key}
              aria-current={isCurrent ? "time" : undefined}
              className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition-colors sm:flex-col sm:items-stretch sm:justify-between ${CARD_STYLES[entry.status]}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      isNext
                        ? "bg-accent-emerald/20 text-accent-emerald"
                        : isCurrent
                          ? "bg-accent-gold/20 text-accent-gold"
                          : "bg-surface-elevated text-ink-muted"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate text-sm font-bold text-ink-primary">
                      {t(`prayers.${entry.key}`)}
                    </span>
                    {!entry.isObligatory && (
                      <span className="block text-[11px] font-medium text-ink-muted">
                        {t("prayerPage.solarBoundary")}
                      </span>
                    )}
                  </div>
                </div>

                <span
                  className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold sm:inline-flex ${BADGE_STYLES[entry.status]}`}
                >
                  {isPassed && (
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span>{t(`prayerPage.status.${entry.status}`)}</span>
                </span>
              </div>

              <div className="text-end sm:mt-4 sm:text-start">
                <p
                  className={`mq-tabular text-xl font-bold tracking-tight ${
                    isNext
                      ? "text-accent-emerald"
                      : isCurrent
                        ? "text-accent-gold"
                        : "text-ink-primary"
                  }`}
                >
                  {entry.formattedTime}
                </p>

                <div className="mt-1 flex items-center justify-end gap-1.5 sm:justify-start">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold sm:hidden ${BADGE_STYLES[entry.status]}`}
                  >
                    {isPassed && (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{t(`prayerPage.status.${entry.status}`)}</span>
                  </span>

                  {isNext && entry.msRemaining !== null && (
                    <span className="mq-tabular text-xs font-semibold text-ink-secondary">
                      {t("prayerPage.startsIn")}{" "}
                      {formatRelativeRemaining(entry.msRemaining, { locale })}
                    </span>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

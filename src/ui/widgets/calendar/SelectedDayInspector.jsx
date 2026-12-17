import { Link } from "react-router";
import { ArrowUpRight, CalendarCheck2, MoonStar, Sparkles } from "lucide-react";
import { formatTimeInZone } from "@tools/time/timezoneFormat.js";

export function SelectedDayInspector({
  selectedGregorianFormatted,
  selectedHijriFormatted,
  observances,
  schedule,
  locale,
  timeFormat,
  t,
}) {
  return (
    <section
      aria-labelledby="mq-day-inspector-heading"
      className="rounded-3xl border border-border-subtle bg-surface p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-accent-emerald">
            <CalendarCheck2
              className="h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
            />
            <span>{t("calendarPage.inspector.title")}</span>
          </span>
          <h2
            id="mq-day-inspector-heading"
            className="mt-1 text-base font-bold text-ink-primary sm:text-lg"
          >
            {selectedHijriFormatted}
          </h2>
          <p className="text-xs text-ink-muted">{selectedGregorianFormatted}</p>
        </div>
      </div>

      {observances.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {observances.map((obs) => (
            <li
              key={obs.id}
              className="flex items-center gap-2 rounded-xl border border-accent-gold/35 bg-accent-gold/10 px-3 py-2 text-xs font-semibold text-accent-gold"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t(`calendarPage.observances.items.${obs.id}`)}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          {t("calendarPage.inspector.prayerTimesHeading")}
        </p>

        <dl className="divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-surface-elevated/70">
          {schedule.entries.map((entry) => {
            const isNext = entry.status === "next";
            const isCurrent = entry.status === "current";
            return (
              <div
                key={entry.key}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm ${
                  isNext ? "bg-accent-emerald/10" : ""
                }`}
              >
                <dt className="flex items-center gap-2 font-medium text-ink-primary">
                  <span>{t(`prayers.${entry.key}`)}</span>
                  {isNext && (
                    <span className="rounded-full bg-accent-emerald px-2 py-0.5 text-[10px] font-bold text-white">
                      {t("prayerPage.status.next")}
                    </span>
                  )}
                  {isCurrent && (
                    <span className="rounded-full bg-accent-gold/20 px-2 py-0.5 text-[10px] font-bold text-accent-gold">
                      {t("prayerPage.status.current")}
                    </span>
                  )}
                </dt>
                <dd
                  className={`mq-tabular font-bold ${
                    isNext
                      ? "text-accent-emerald"
                      : isCurrent
                        ? "text-accent-gold"
                        : "text-ink-primary"
                  }`}
                >
                  {entry.formattedTime}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>

      <div className="mt-4 rounded-2xl border border-border-subtle bg-surface-elevated/50 p-3">
        <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          <MoonStar
            className="h-3.5 w-3.5 text-accent-gold"
            aria-hidden="true"
          />
          <span>{t("calendarPage.inspector.sunnahHeading")}</span>
        </p>
        <dl className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <dt className="text-ink-muted">
              {t("prayerPage.sunnah.middleOfNight")}
            </dt>
            <dd className="mq-tabular mt-0.5 font-bold text-ink-primary">
              {formatTimeInZone(
                schedule.sunnah.middleOfTheNight,
                schedule.timeZone,
                {
                  locale,
                  timeFormat,
                },
              )}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">
              {t("prayerPage.sunnah.lastThird")}
            </dt>
            <dd className="mq-tabular mt-0.5 font-bold text-ink-primary">
              {formatTimeInZone(
                schedule.sunnah.lastThirdOfTheNight,
                schedule.timeZone,
                {
                  locale,
                  timeFormat,
                },
              )}
            </dd>
          </div>
        </dl>
      </div>

      <Link
        to="/tools/timetable"
        className="touch-manipulation mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated px-4 py-2.5 text-xs font-semibold text-accent-emerald transition-colors hover:border-accent-emerald/50 focus-visible:outline-2 focus-visible:outline-accent-emerald"
      >
        <span>{t("calendarPage.inspector.openTimetable")}</span>
        <ArrowUpRight
          className="h-3.5 w-3.5 rtl:-scale-x-100"
          aria-hidden="true"
        />
      </Link>
    </section>
  );
}

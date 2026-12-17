import { MoonStar } from "lucide-react";

export function NightTimelineBar({ schedule, t }) {
  const { nightMilestones, isDuringNight, nightProgressRatio } = schedule;
  const progressPct = Math.round(nightProgressRatio * 100);

  const stops = [
    {
      id: "maghrib",
      label: t("sunnahPage.nightTimeline.maghrib"),
      time: nightMilestones.maghrib.formatted,
      accent: "text-ink-primary",
    },
    {
      id: "firstThird",
      label: t("sunnahPage.nightTimeline.firstThird"),
      time: nightMilestones.firstThirdEnd.formatted,
      accent: "text-ink-primary",
    },
    {
      id: "midnight",
      label: t("sunnahPage.nightTimeline.midnight"),
      time: nightMilestones.middleOfTheNight.formatted,
      accent: "text-accent-gold",
    },
    {
      id: "lastThird",
      label: t("sunnahPage.nightTimeline.lastThird"),
      time: nightMilestones.lastThirdOfTheNight.formatted,
      accent: "text-accent-emerald",
    },
    {
      id: "fajr",
      label: t("sunnahPage.nightTimeline.fajr"),
      time: nightMilestones.fajr.formatted,
      accent: "text-ink-primary",
    },
  ];

  return (
    <section
      aria-labelledby="mq-night-timeline-heading"
      className="rounded-3xl border border-border-subtle bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-emerald/15 text-accent-emerald"
          >
            <MoonStar className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2
              id="mq-night-timeline-heading"
              className="text-base font-bold text-ink-primary sm:text-lg"
            >
              {t("sunnahPage.nightTimeline.title")}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {t("sunnahPage.nightTimeline.subtitle")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="mq-tabular rounded-full border border-border-subtle bg-surface-elevated px-3 py-1 font-semibold text-ink-primary">
            {t("sunnahPage.nightLengthLabel")}:{" "}
            <span className="text-accent-gold">
              {schedule.nightDurationFormatted}
            </span>
          </span>
          <span className="mq-tabular rounded-full border border-border-subtle bg-surface-elevated px-3 py-1 font-semibold text-ink-primary">
            {t("sunnahPage.daylightLengthLabel")}:{" "}
            <span className="text-accent-emerald">
              {schedule.daylightDurationFormatted}
            </span>
          </span>
        </div>
      </div>

      {/* Proportional 3-Segment Night Bar */}
      <div className="relative mt-6">
        <div
          aria-hidden="true"
          className="flex h-3.5 w-full overflow-hidden rounded-full border border-border-subtle bg-surface-elevated"
        >
          <div className="h-full w-1/3 border-e border-surface bg-accent-emerald/25" />
          <div className="h-full w-1/3 border-e border-surface bg-accent-gold/30" />
          <div className="h-full w-1/3 bg-accent-emerald/60" />
        </div>

        {/* Exact 50% Islamic Midnight Tick */}
        <span
          aria-hidden="true"
          style={{ insetInlineStart: "50%" }}
          className="pointer-events-none absolute -top-1 h-5.5 w-0.5 -translate-x-1/2 rounded-full bg-accent-gold rtl:translate-x-1/2"
        />

        {/* Live Night Position Marker */}
        {isDuringNight && (
          <div
            role="progressbar"
            aria-label={t("sunnahPage.nightTimeline.activeNow")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPct}
            style={{ insetInlineStart: `${progressPct}%` }}
            className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-accent-emerald shadow-md ring-4 ring-accent-emerald/25 rtl:translate-x-1/2"
          />
        )}
      </div>

      {/* 5 Milestone Readouts */}
      <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {stops.map((stop) => (
          <div
            key={stop.id}
            className="rounded-2xl border border-border-subtle bg-surface-elevated/70 p-3"
          >
            <dt className="truncate text-[11px] font-semibold text-ink-muted">
              {stop.label}
            </dt>
            <dd
              className={`mq-tabular mt-1 text-sm font-bold sm:text-base ${stop.accent}`}
            >
              {stop.time}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

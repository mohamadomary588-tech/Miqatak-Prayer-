import { CalendarRange, Sunrise, Sunset } from "lucide-react";

export function TimetableHighlightsStrip({ timetable, t }) {
  const stats = [
    {
      id: "span",
      icon: CalendarRange,
      accentClass: "bg-accent-emerald/15 text-accent-emerald",
      label: t("timetablePage.daysCountLabel"),
      value: `${timetable.daysInMonth} ${t("timetablePage.daysUnit")}`,
      sub: timetable.hijriSpanLabel,
    },
    {
      id: "earliestFajr",
      icon: Sunrise,
      accentClass: "bg-accent-gold/15 text-accent-gold",
      label: t("timetablePage.earliestFajr"),
      value: timetable.earliestFajr?.formattedTime ?? "—",
      sub: timetable.earliestFajr?.gregorianShort ?? "",
    },
    {
      id: "latestMaghrib",
      icon: Sunset,
      accentClass: "bg-accent-emerald/15 text-accent-emerald",
      label: t("timetablePage.latestMaghrib"),
      value: timetable.latestMaghrib?.formattedTime ?? "—",
      sub: timetable.latestMaghrib?.gregorianShort ?? "",
    },
  ];

  return (
    <section
      aria-label={t("timetablePage.eyebrow")}
      className="mq-no-print grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.id}
            className="flex items-center gap-3.5 rounded-2xl border border-border-subtle bg-surface p-4"
          >
            <span
              aria-hidden="true"
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.accentClass}`}
            >
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                {stat.label}
              </span>
              <p className="mq-tabular mt-0.5 text-lg font-bold text-ink-primary">
                {stat.value}
              </p>
              <span className="block truncate text-xs text-ink-muted">
                {stat.sub}
              </span>
            </div>
          </div>
        );
      })}
    </section>
  );
}

import { Info, Sparkles } from "lucide-react";

export function UpcomingObservancesCard({ observances, onJumpToDate, t }) {
  return (
    <section
      aria-labelledby="mq-observances-heading"
      className="rounded-3xl border border-border-subtle bg-surface p-5"
    >
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-gold/15 text-accent-gold"
        >
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <h2
            id="mq-observances-heading"
            className="text-base font-bold text-ink-primary"
          >
            {t("calendarPage.observances.title")}
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            {t("calendarPage.observances.subtitle")}
          </p>
        </div>
      </div>

      <ul className="mt-4 space-y-2">
        {observances.map((item) => {
          const isToday = item.daysRemaining === 0;
          const badgeLabel = isToday
            ? t("calendarPage.observances.todayBadge")
            : `${item.daysRemaining} ${
                item.daysRemaining === 1
                  ? t("calendarPage.observances.dayLeft")
                  : t("calendarPage.observances.daysLeft")
              }`;

          return (
            <li key={item.id}>
              <button
                type="button"
                aria-label={`${t("calendarPage.observances.jumpToDate")} ${t(`calendarPage.observances.items.${item.id}`)}`}
                onClick={() => onJumpToDate(item.gregorian)}
                className="touch-manipulation flex w-full items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface-elevated/65 px-3.5 py-2.5 text-start transition-colors hover:border-accent-emerald/50 hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-accent-emerald"
              >
                <div className="min-w-0">
                  <span className="block truncate text-xs font-bold text-ink-primary sm:text-sm">
                    {t(`calendarPage.observances.items.${item.id}`)}
                  </span>
                  <span className="block truncate text-[11px] text-ink-muted">
                    {item.gregorianFormatted}
                  </span>
                </div>

                <span
                  className={`mq-tabular shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    isToday
                      ? "bg-accent-emerald text-white"
                      : "bg-accent-gold/15 text-accent-gold"
                  }`}
                >
                  {badgeLabel}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 flex items-start gap-2 rounded-2xl border border-border-subtle bg-surface-elevated/50 p-3 text-[11px] leading-relaxed text-ink-muted">
        <Info
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-emerald"
          aria-hidden="true"
        />
        <span>{t("calendarPage.observances.disclaimer")}</span>
      </p>
    </section>
  );
}

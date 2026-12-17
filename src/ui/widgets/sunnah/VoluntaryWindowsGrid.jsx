import { CheckCircle2, Moon, MoonStar, Sparkles, Sun } from "lucide-react";

const WINDOW_META = {
  duha: {
    icon: Sun,
    accentClass: "bg-accent-gold/15 text-accent-gold",
    titleKey: "sunnahPage.voluntary.duhaTitle",
    descKey: "sunnahPage.voluntary.duhaDesc",
  },
  firstThird: {
    icon: Moon,
    accentClass: "bg-accent-emerald/15 text-accent-emerald",
    titleKey: "sunnahPage.voluntary.firstThirdTitle",
    descKey: "sunnahPage.voluntary.firstThirdDesc",
  },
  midnight: {
    icon: MoonStar,
    accentClass: "bg-accent-gold/15 text-accent-gold",
    titleKey: "sunnahPage.voluntary.midnightTitle",
    descKey: "sunnahPage.voluntary.midnightDesc",
  },
  lastThird: {
    icon: Sparkles,
    accentClass: "bg-accent-emerald/20 text-accent-emerald",
    titleKey: "sunnahPage.voluntary.lastThirdTitle",
    descKey: "sunnahPage.voluntary.lastThirdDesc",
  },
};

const STATUS_BADGE_CLASS = {
  active: "bg-accent-emerald text-white",
  upcoming: "bg-surface-elevated text-ink-secondary",
  passed: "bg-surface-elevated text-ink-muted",
};

export function VoluntaryWindowsGrid({ windows, t }) {
  return (
    <section
      aria-labelledby="mq-voluntary-windows-heading"
      className="rounded-3xl border border-border-subtle bg-surface p-5 sm:p-6"
    >
      <div>
        <h2
          id="mq-voluntary-windows-heading"
          className="text-base font-bold text-ink-primary sm:text-lg"
        >
          {t("sunnahPage.voluntary.title")}
        </h2>
        <p className="mt-0.5 text-xs text-ink-muted">
          {t("sunnahPage.voluntary.subtitle")}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {windows.map((win) => {
          const meta = WINDOW_META[win.id];
          const Icon = meta.icon;
          const isActive = win.status === "active";
          const isPassed = win.status === "passed";

          return (
            <article
              key={win.id}
              aria-current={isActive ? "time" : undefined}
              className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-colors ${
                isActive
                  ? "border-accent-emerald bg-accent-emerald/10 ring-1 ring-accent-emerald/30"
                  : win.featured
                    ? "border-accent-gold/45 bg-accent-gold/6"
                    : isPassed
                      ? "border-border-subtle bg-surface-elevated/40 opacity-80"
                      : "border-border-subtle bg-surface-elevated/70"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.accentClass}`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-ink-primary">
                      {t(meta.titleKey)}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {t(meta.descKey)}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE_CLASS[win.status]}`}
                >
                  {isPassed && (
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span>{t(`sunnahPage.status.${win.status}`)}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-border-subtle pt-3">
                <p
                  className={`mq-tabular text-base font-bold sm:text-lg ${
                    isActive
                      ? "text-accent-emerald"
                      : win.featured
                        ? "text-accent-gold"
                        : "text-ink-primary"
                  }`}
                >
                  {win.formattedEnd
                    ? `${win.formattedStart} – ${win.formattedEnd}`
                    : win.formattedStart}
                </p>

                <span className="mq-tabular text-xs font-semibold text-ink-muted">
                  {t("sunnahPage.voluntary.durationLabel")}:{" "}
                  {win.durationFormatted}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

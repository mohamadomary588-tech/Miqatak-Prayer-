import { Link } from "react-router";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Info,
  SunMedium,
  Sunrise,
  Sunset,
} from "lucide-react";

const PROHIBITED_META = {
  sunrise: {
    icon: Sunrise,
    titleKey: "sunnahPage.prohibited.sunriseTitle",
    descKey: "sunnahPage.prohibited.sunriseDesc",
  },
  zenith: {
    icon: SunMedium,
    titleKey: "sunnahPage.prohibited.zenithTitle",
    descKey: "sunnahPage.prohibited.zenithDesc",
  },
  sunset: {
    icon: Sunset,
    titleKey: "sunnahPage.prohibited.sunsetTitle",
    descKey: "sunnahPage.prohibited.sunsetDesc",
  },
};

export function ProhibitedWindowsCard({ windows, t }) {
  return (
    <section
      aria-labelledby="mq-prohibited-windows-heading"
      className="flex flex-col justify-between gap-5 rounded-3xl border border-border-subtle bg-surface p-5 sm:p-6"
    >
      <div>
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500"
          >
            <AlertTriangle className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2
              id="mq-prohibited-windows-heading"
              className="text-base font-bold text-ink-primary sm:text-lg"
            >
              {t("sunnahPage.prohibited.title")}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {t("sunnahPage.prohibited.subtitle")}
            </p>
          </div>
        </div>

        <ol className="mt-4 space-y-3">
          {windows.map((win) => {
            const meta = PROHIBITED_META[win.id];
            const Icon = meta.icon;
            const isActive = win.status === "active";
            const isPassed = win.status === "passed";

            return (
              <li
                key={win.id}
                aria-current={isActive ? "time" : undefined}
                className={`rounded-2xl border p-3.5 transition-colors ${
                  isActive
                    ? "border-amber-500/60 bg-amber-500/12 ring-1 ring-amber-500/30"
                    : isPassed
                      ? "border-border-subtle bg-surface-elevated/45 opacity-80"
                      : "border-border-subtle bg-surface-elevated/75"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? "text-amber-500" : "text-accent-gold"
                      }`}
                    />
                    <h3 className="text-xs font-bold text-ink-primary sm:text-sm">
                      {t(meta.titleKey)}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? "bg-amber-500 text-slate-950"
                        : "bg-surface text-ink-muted"
                    }`}
                  >
                    {isPassed && (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{t(`sunnahPage.status.${win.status}`)}</span>
                  </span>
                </div>

                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {t(meta.descKey)}
                </p>

                <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="mq-tabular font-bold text-ink-primary">
                    {win.formattedStart} – {win.formattedEnd}
                  </span>
                  <span className="mq-tabular text-[11px] font-semibold text-ink-muted">
                    ~{win.durationMinutes}{" "}
                    {t("sunnahPage.prohibited.minutesUnit")}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="space-y-3">
        <p className="flex items-start gap-2 rounded-2xl border border-border-subtle bg-surface-elevated/55 p-3 text-[11px] leading-relaxed text-ink-muted">
          <Info
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-emerald"
            aria-hidden="true"
          />
          <span>{t("sunnahPage.prohibited.note")}</span>
        </p>

        <div className="grid grid-cols-2 gap-2.5">
          <Link
            to="/"
            className="touch-manipulation inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink-primary transition-colors hover:border-accent-emerald/50 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald"
          >
            <span>{t("sunnahPage.links.backToPrayers")}</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 rtl:-scale-x-100"
              aria-hidden="true"
            />
          </Link>

          <Link
            to="/tools/timetable"
            className="touch-manipulation inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink-primary transition-colors hover:border-accent-emerald/50 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald"
          >
            <span>{t("sunnahPage.links.openTimetable")}</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 rtl:-scale-x-100"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

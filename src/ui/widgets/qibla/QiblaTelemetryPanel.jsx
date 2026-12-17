import { Link } from "react-router";
import {
  ArrowUpRight,
  Compass,
  MapPin,
  Navigation,
  RefreshCw,
  ShieldAlert,
  Smartphone,
} from "lucide-react";

export function QiblaTelemetryPanel({
  city,
  telemetry,
  cardinalLabel,
  locale,
  t,
}) {
  const numFmt = new Intl.NumberFormat(
    locale === "ar" ? "ar-SA-u-nu-latn" : "en-US",
  );

  const formattedKm = numFmt.format(telemetry.distanceKm);
  const formattedMiles = numFmt.format(telemetry.distanceMiles);

  const calibrationSteps = [
    {
      id: "flat",
      icon: Smartphone,
      title: t("qiblaPage.calibration.stepFlatTitle"),
      desc: t("qiblaPage.calibration.stepFlatDesc"),
    },
    {
      id: "figure8",
      icon: RefreshCw,
      title: t("qiblaPage.calibration.stepFigure8Title"),
      desc: t("qiblaPage.calibration.stepFigure8Desc"),
    },
    {
      id: "magnet",
      icon: ShieldAlert,
      title: t("qiblaPage.calibration.stepMagnetTitle"),
      desc: t("qiblaPage.calibration.stepMagnetDesc"),
    },
  ];

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="mq-qibla-telemetry-heading"
        className="rounded-3xl border border-border-subtle bg-surface p-5 sm:p-6"
      >
        <h2
          id="mq-qibla-telemetry-heading"
          className="text-base font-bold text-ink-primary sm:text-lg"
        >
          {t("qiblaPage.telemetry.title")}
        </h2>

        <dl className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface-elevated/80 p-3.5">
            <dt className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
              <Compass
                className="h-4 w-4 text-accent-emerald"
                aria-hidden="true"
              />
              <span>{t("qiblaPage.telemetry.bearing")}</span>
            </dt>
            <dd className="mq-tabular text-end text-sm font-bold text-ink-primary">
              <span className="text-accent-emerald">{telemetry.bearing}°</span>{" "}
              <span className="text-xs font-semibold text-ink-secondary">
                ({cardinalLabel})
              </span>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface-elevated/80 p-3.5">
            <dt className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
              <Navigation
                className="h-4 w-4 text-accent-gold"
                aria-hidden="true"
              />
              <span>{t("qiblaPage.telemetry.distance")}</span>
            </dt>
            <dd className="mq-tabular text-end text-sm font-bold text-ink-primary">
              <span>
                {formattedKm} {t("qiblaPage.telemetry.kmUnit")}
              </span>
              <span className="block text-[11px] font-medium text-ink-muted">
                {formattedMiles} {t("qiblaPage.telemetry.miUnit")}
              </span>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface-elevated/80 p-3.5">
            <dt className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
              <MapPin
                className="h-4 w-4 text-accent-emerald"
                aria-hidden="true"
              />
              <span>{t("qiblaPage.telemetry.coordinates")}</span>
            </dt>
            <dd
              dir="ltr"
              className="mq-tabular text-end text-xs font-bold text-ink-primary"
            >
              {city.lat.toFixed(4)}°, {city.lng.toFixed(4)}°
            </dd>
          </div>
        </dl>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link
            to="/"
            className="touch-manipulation inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink-primary transition-colors hover:border-accent-emerald/50 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald"
          >
            <span>{t("qiblaPage.telemetry.viewPrayers")}</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 rtl:-scale-x-100"
              aria-hidden="true"
            />
          </Link>

          <Link
            to="/tools/timetable"
            className="touch-manipulation inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink-primary transition-colors hover:border-accent-emerald/50 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald"
          >
            <span>{t("qiblaPage.telemetry.viewTimetable")}</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 rtl:-scale-x-100"
              aria-hidden="true"
            />
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="mq-qibla-calibration-heading"
        className="rounded-3xl border border-border-subtle bg-surface p-5 sm:p-6"
      >
        <h2
          id="mq-qibla-calibration-heading"
          className="text-base font-bold text-ink-primary sm:text-lg"
        >
          {t("qiblaPage.calibration.title")}
        </h2>
        <p className="mt-0.5 text-xs text-ink-muted">
          {t("qiblaPage.calibration.subtitle")}
        </p>

        <ol className="mt-4 space-y-3">
          {calibrationSteps.map((step) => {
            const Icon = step.icon;
            return (
              <li
                key={step.id}
                className="flex items-start gap-3 rounded-2xl border border-border-subtle bg-surface-elevated/65 p-3.5"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-gold/15 text-accent-gold"
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-ink-primary sm:text-sm">
                    {step.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                    {step.desc}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

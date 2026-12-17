import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Globe,
  Loader2,
  MapPin,
  Radio,
  Sliders,
  X,
} from "lucide-react";
import { LocateMeButton } from "@ui/widgets/prayer/LocateMeButton.jsx";

const MODE_BADGE_MAP = {
  static: "qiblaPage.modeBadges.static",
  requesting: "qiblaPage.enablingCompass",
  "live-absolute": "qiblaPage.modeBadges.liveAbsolute",
  "live-relative": "qiblaPage.modeBadges.liveRelative",
  denied: "qiblaPage.modeBadges.denied",
  unsupported: "qiblaPage.modeBadges.unsupported",
};

export function QiblaHeaderBanner({
  city,
  mode,
  isLive,
  locale,
  onGpsLocated,
  onEnableLive,
  onDisableLive,
  t,
}) {
  const [gpsNotice, setGpsNotice] = useState(null);

  const locationLabel = [
    city.name[locale],
    city.admin1?.[locale],
    city.country[locale],
  ]
    .filter(Boolean)
    .join(", ");

  const isRequesting = mode === "requesting";

  return (
    <section
      aria-labelledby="mq-qibla-heading"
      style={{ background: "var(--mq-nav-top-bg)" }}
      className="relative overflow-hidden rounded-3xl border border-white/12 p-5 text-white shadow-xl sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-e-20 -top-20 h-56 w-56 rounded-full bg-[#2DD4BF]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -inset-s-20 h-56 w-56 rounded-full bg-[#E5B869]/10 blur-3xl"
      />

      <div className="relative z-10 space-y-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
                <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t("qiblaPage.eyebrow")}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-3 py-1 text-xs font-medium text-white/90">
                {city.source === "global" ? (
                  <Globe
                    className="h-3.5 w-3.5 shrink-0 text-[#E5B869]"
                    aria-hidden="true"
                  />
                ) : (
                  <MapPin
                    className="h-3.5 w-3.5 shrink-0 text-[#2DD4BF]"
                    aria-hidden="true"
                  />
                )}
                <span>{locationLabel}</span>
              </span>

              <LocateMeButton
                locale={locale}
                onLocated={onGpsLocated}
                onStatusChange={setGpsNotice}
                t={t}
              />
            </div>

            <div>
              <h1
                id="mq-qibla-heading"
                className="text-2xl font-bold tracking-tight text-white sm:text-4xl"
              >
                {t("qiblaPage.title")}
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-white/75">
                {t("qiblaPage.subtitle")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-semibold text-[#E5B869]">
              <Radio
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${isLive ? "text-[#2DD4BF]" : "text-[#E5B869]"}`}
              />
              <span>{t(MODE_BADGE_MAP[mode] ?? MODE_BADGE_MAP.static)}</span>
            </span>

            {isLive ? (
              <button
                type="button"
                onClick={onDisableLive}
                className="touch-manipulation inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
              >
                <Sliders
                  className="h-3.5 w-3.5 text-[#E5B869]"
                  aria-hidden="true"
                />
                <span>{t("qiblaPage.useManualMode")}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isRequesting}
                aria-busy={isRequesting}
                onClick={onEnableLive}
                className="touch-manipulation inline-flex items-center gap-1.5 rounded-xl bg-[#2DD4BF] px-4 py-2 text-xs font-bold text-[#062220] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-75"
              >
                {isRequesting ? (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {isRequesting
                    ? t("qiblaPage.enablingCompass")
                    : t("qiblaPage.enableLiveCompass")}
                </span>
              </button>
            )}
          </div>
        </div>

        {gpsNotice && (
          <div
            role={gpsNotice.tone === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2 text-xs font-medium ${
              gpsNotice.tone === "error"
                ? "border-amber-400/35 bg-amber-500/12 text-amber-100"
                : "border-[#2DD4BF]/35 bg-[#2DD4BF]/12 text-white"
            }`}
          >
            <span className="flex items-center gap-2">
              {gpsNotice.tone === "error" ? (
                <AlertCircle
                  className="h-4 w-4 shrink-0 text-amber-300"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#2DD4BF]"
                  aria-hidden="true"
                />
              )}
              <span>{gpsNotice.message}</span>
            </span>

            <button
              type="button"
              aria-label={t("prayerPage.gps.dismissNotice")}
              onClick={() => setGpsNotice(null)}
              className="touch-manipulation inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/75 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

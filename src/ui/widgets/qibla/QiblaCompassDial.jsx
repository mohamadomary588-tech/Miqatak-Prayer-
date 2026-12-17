import { AlertTriangle, CheckCircle2, RotateCcw } from "lucide-react";
import {
  getShortestAngularDelta,
  normalizeAngle,
} from "@tools/prayer/qiblaCompassEngine.js";

const COMPASS_TICKS = Array.from({ length: 72 }, (_, idx) => {
  const angle = idx * 5;
  const isCardinal = angle % 90 === 0;
  const isMajor = angle % 30 === 0;
  const isMedium = angle % 15 === 0;
  return { angle, isCardinal, isMajor, isMedium };
});

export function QiblaCompassDial({
  bearing,
  cardinalLabel,
  isAtKaaba,
  mode,
  isLive,
  activeHeading,
  dialRotation,
  isAligned,
  manualHeading,
  onManualHeadingChange,
  onResetManualHeading,
  t,
}) {
  const delta = getShortestAngularDelta(activeHeading, bearing);
  const absDeltaRounded = Math.round(Math.abs(delta));
  const headingRounded = Math.round(normalizeAngle(activeHeading));
  const showTurnGuidance = isLive || manualHeading !== 0;

  let guidanceText = t("qiblaPage.dial.northUpNote");
  if (isAtKaaba) {
    guidanceText = t("qiblaPage.notices.atKaaba");
  } else if (showTurnGuidance) {
    if (isAligned) {
      guidanceText = t("qiblaPage.dial.aligned");
    } else if (delta > 0) {
      guidanceText = `${t("qiblaPage.dial.turnRight")} ${absDeltaRounded}°`;
    } else {
      guidanceText = `${t("qiblaPage.dial.turnLeft")} ${absDeltaRounded}°`;
    }
  }

  let sensorNoticeKey = null;
  if (mode === "live-relative")
    sensorNoticeKey = "qiblaPage.notices.relativeSensor";
  else if (mode === "denied") sensorNoticeKey = "qiblaPage.notices.denied";
  else if (mode === "unsupported")
    sensorNoticeKey = "qiblaPage.notices.unsupported";

  return (
    <section
      aria-label={t("qiblaPage.dial.ariaLabel")}
      className="flex flex-col items-center rounded-3xl border border-border-subtle bg-surface p-5 sm:p-7"
    >
      {sensorNoticeKey && (
        <div
          role="status"
          className="mb-5 flex w-full items-start gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
            aria-hidden="true"
          />
          <span>{t(sensorNoticeKey)}</span>
        </div>
      )}

      {isAtKaaba && (
        <div
          role="status"
          className="mb-5 flex w-full items-center gap-2.5 rounded-2xl border border-accent-emerald/35 bg-accent-emerald/12 p-3.5 text-xs font-semibold text-accent-emerald"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t("qiblaPage.notices.atKaaba")}</span>
        </div>
      )}

      {/* Top Reference Hairline + Alignment Pill */}
      <div className="mb-3 flex flex-col items-center gap-2">
        <div
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold transition-colors ${
            isAligned && showTurnGuidance
              ? "border-accent-emerald bg-accent-emerald text-white shadow-sm"
              : "border-border-subtle bg-surface-elevated text-ink-primary"
          }`}
        >
          {isAligned && showTurnGuidance && (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span className="mq-tabular">{guidanceText}</span>
        </div>

        <span
          aria-hidden="true"
          className={`h-3 w-0.5 rounded-full transition-colors ${
            isAligned && showTurnGuidance
              ? "bg-accent-emerald"
              : "bg-accent-gold"
          }`}
        />
      </div>

      {/* Pure SVG Precision Dial (Locked LTR for Geographic Cardinal Accuracy) */}
      <div
        dir="ltr"
        role="img"
        aria-label={`${t("qiblaPage.dial.ariaLabel")}: ${bearing}° ${cardinalLabel}`}
        className={`relative flex aspect-square w-full max-w-[20rem] items-center justify-center rounded-full border-2 p-2 transition-colors sm:max-w-88 ${
          isAligned && showTurnGuidance
            ? "border-accent-emerald bg-accent-emerald/8 shadow-[0_0_32px_-6px_rgba(45,212,191,0.45)]"
            : "border-border-subtle bg-surface-elevated/70"
        }`}
      >
        <svg
          viewBox="0 0 320 320"
          className="h-full w-full select-none"
          aria-hidden="true"
        >
          {/* Outer fixed rim */}
          <circle
            cx="160"
            cy="160"
            r="152"
            fill="none"
            className="stroke-border-subtle"
            strokeWidth="1.5"
          />

          {/* Top fixed 12-o'clock device pointer */}
          <polygon
            points="160,6 154,18 166,18"
            className={
              isAligned && showTurnGuidance
                ? "fill-accent-emerald"
                : "fill-accent-gold"
            }
          />

          {/* Rotating Compass Rose + Qibla Vector */}
          <g
            style={{
              transform: `rotate(${dialRotation}deg)`,
              transformOrigin: "160px 160px",
            }}
            className={
              isLive
                ? "motion-safe:transition-transform motion-safe:duration-75 motion-safe:ease-linear"
                : "motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out"
            }
          >
            <circle
              cx="160"
              cy="160"
              r="134"
              fill="none"
              className="stroke-border-subtle"
              strokeWidth="1.25"
            />
            <circle
              cx="160"
              cy="160"
              r="98"
              fill="none"
              className="stroke-border-subtle/60"
              strokeWidth="1"
              strokeDasharray="3 4"
            />

            {COMPASS_TICKS.map((tick) => {
              const innerRadius = tick.isCardinal
                ? 118
                : tick.isMajor
                  ? 122
                  : tick.isMedium
                    ? 125
                    : 128;
              return (
                <line
                  key={tick.angle}
                  x1="160"
                  y1={160 - innerRadius}
                  x2="160"
                  y2="26"
                  transform={`rotate(${tick.angle} 160 160)`}
                  className={
                    tick.angle === 0
                      ? "stroke-accent-gold"
                      : tick.isMajor
                        ? "stroke-ink-secondary"
                        : "stroke-ink-muted/45"
                  }
                  strokeWidth={
                    tick.isCardinal ? "2.4" : tick.isMajor ? "1.6" : "1"
                  }
                  strokeLinecap="round"
                />
              );
            })}

            {/* Geographic Cardinals */}
            <text
              x="160"
              y="60"
              textAnchor="middle"
              className="fill-accent-gold text-[15px] font-bold"
            >
              N
            </text>
            <text
              x="264"
              y="165"
              textAnchor="middle"
              className="fill-ink-secondary text-[13px] font-bold"
            >
              E
            </text>
            <text
              x="160"
              y="272"
              textAnchor="middle"
              className="fill-ink-secondary text-[13px] font-bold"
            >
              S
            </text>
            <text
              x="56"
              y="165"
              textAnchor="middle"
              className="fill-ink-secondary text-[13px] font-bold"
            >
              W
            </text>

            {/* Qibla Vector Needle & Kaaba Marker */}
            {!isAtKaaba && (
              <g transform={`rotate(${bearing} 160 160)`}>
                <line
                  x1="160"
                  y1="160"
                  x2="160"
                  y2="46"
                  className="stroke-accent-emerald"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <polygon
                  points="160,34 150,58 160,52 170,58"
                  className="fill-accent-emerald"
                />
                <line
                  x1="160"
                  y1="160"
                  x2="160"
                  y2="226"
                  className="stroke-ink-muted/35"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Minimalist Kaaba Badge on Rim */}
                <g transform="translate(148, 66)">
                  <rect
                    x="0"
                    y="0"
                    width="24"
                    height="24"
                    rx="5"
                    className="fill-[#0B131E] stroke-[#E5B869]"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="2"
                    y1="7"
                    x2="22"
                    y2="7"
                    className="stroke-[#E5B869]"
                    strokeWidth="2"
                  />
                </g>
              </g>
            )}

            {/* Center Pivot */}
            <circle
              cx="160"
              cy="160"
              r="10"
              className="fill-surface stroke-accent-gold"
              strokeWidth="2.5"
            />
            <circle cx="160" cy="160" r="4" className="fill-accent-emerald" />
          </g>
        </svg>
      </div>

      {/* Numeric Readout Strip */}
      <div className="mt-5 grid w-full max-w-md grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border-subtle bg-surface-elevated/80 px-4 py-3 text-center">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            {t("qiblaPage.dial.qiblaLabel")}
          </span>
          <p className="mq-tabular mt-0.5 text-xl font-bold text-accent-emerald">
            {bearing}°
          </p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface-elevated/80 px-4 py-3 text-center">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            {t("qiblaPage.dial.headingLabel")}
          </span>
          <p className="mq-tabular mt-0.5 text-xl font-bold text-accent-gold">
            {headingRounded}°
          </p>
        </div>
      </div>

      {/* Accessible Manual Alignment Slider (Desktop / Static / Denied / Unsupported) */}
      {!isLive && (
        <div className="mt-5 w-full max-w-md rounded-2xl border border-border-subtle bg-surface-elevated/60 p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label
              htmlFor="mq-manual-north-slider"
              className="text-xs font-semibold text-ink-primary"
            >
              {t("qiblaPage.dial.manualSliderLabel")}
            </label>
            <button
              type="button"
              disabled={manualHeading === 0}
              onClick={onResetManualHeading}
              className="touch-manipulation inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-accent-emerald transition-colors hover:bg-accent-emerald/12 focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{t("qiblaPage.dial.resetNorth")}</span>
            </button>
          </div>

          <input
            id="mq-manual-north-slider"
            type="range"
            min={0}
            max={359}
            step={1}
            value={manualHeading}
            onChange={(event) =>
              onManualHeadingChange(Number(event.target.value))
            }
            className="h-2 w-full cursor-pointer accent-[#2DD4BF]"
          />

          <div
            dir="ltr"
            className="mq-tabular mt-1.5 flex items-center justify-between text-[10px] font-semibold text-ink-muted"
          >
            <span>0° N</span>
            <span>90° E</span>
            <span>180° S</span>
            <span>270° W</span>
            <span>359°</span>
          </div>
        </div>
      )}
    </section>
  );
}

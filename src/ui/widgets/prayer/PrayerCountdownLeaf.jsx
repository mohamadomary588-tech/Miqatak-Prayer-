import { Clock } from "lucide-react";
import {
  formatCountdownHMS,
  formatTimeInZone,
} from "@tools/time/timezoneFormat.js";
import { useLiveClock } from "@tools/time/useLiveClock.js";

export function PrayerCountdownLeaf({
  timeZone,
  currentPrayerStartMs,
  nextPrayerMs,
  locale,
  timeFormat,
  t,
}) {
  const nowMs = useLiveClock("second");
  const remainingMs = Math.max(0, nextPrayerMs - nowMs);
  const countdown = formatCountdownHMS(remainingMs);

  const spanMs = Math.max(1, nextPrayerMs - currentPrayerStartMs);
  const progress = Math.min(
    1,
    Math.max(0, (nowMs - currentPrayerStartMs) / spanMs),
  );
  const progressPercent = Math.round(progress * 100);

  const liveClock = formatTimeInZone(new Date(nowMs), timeZone, {
    locale,
    timeFormat,
    includeSeconds: true,
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div
          aria-label={`${t("prayerPage.timeRemaining")}: ${countdown.formatted}`}
          className="rounded-2xl border border-white/14 bg-white/8 px-4 py-3.5"
        >
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-white/70">
            {t("prayerPage.timeRemaining")}
          </span>
          <p
            dir="ltr"
            className="mq-tabular mt-1 text-2xl font-bold tracking-tight text-[#E5B869] sm:text-3xl"
          >
            {countdown.formatted}
          </p>
        </div>

        <div
          aria-label={`${t("prayerPage.localTime")}: ${liveClock}`}
          className="rounded-2xl border border-white/14 bg-white/8 px-4 py-3.5"
        >
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/70">
            <Clock className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
            <span>{t("prayerPage.localTime")}</span>
          </span>
          <p className="mq-tabular mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {liveClock}
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs text-white/75">
          <span>{t("prayerPage.elapsedLabel")}</span>
          <span className="mq-tabular font-semibold text-[#2DD4BF]">
            {progressPercent}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={t("prayerPage.windowProgress")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
          className="h-2 w-full overflow-hidden rounded-full bg-white/12"
        >
          <div
            style={{ transform: `scaleX(${progress})` }}
            className="h-full w-full origin-left rounded-full bg-linear-to-r from-[#2DD4BF] to-[#E5B869] rtl:origin-right"
          />
        </div>
      </div>
    </div>
  );
}

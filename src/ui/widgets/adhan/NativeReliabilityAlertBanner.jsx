import { useSyncExternalStore } from "react";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import {
  getNativeReliabilitySnapshot,
  openNativeSetupModal,
  subscribeNativeReliability,
} from "@tools/native/nativeReliabilityTracker.js";

const RISK_KEY_BY_PILLAR = {
  notifications: "nativeSetup.pillarNotifRisk",
  batteryOptimization: "nativeSetup.pillarBatteryRisk",
  autoStart: "nativeSetup.pillarAutoStartRisk",
};

const LABEL_KEY_BY_PILLAR = {
  notifications: "nativeSetup.pillarNotifShort",
  batteryOptimization: "nativeSetup.pillarBatteryShort",
  autoStart: "nativeSetup.pillarAutoStartShort",
};

export function NativeReliabilityAlertBanner() {
  const { t } = useTranslation();
  const state = useSyncExternalStore(
    subscribeNativeReliability,
    getNativeReliabilitySnapshot,
    getNativeReliabilitySnapshot,
  );

  if (
    !state.supported ||
    !state.initialized ||
    state.allReady ||
    state.modalOpen ||
    state.missingPillars.length === 0
  ) {
    return null;
  }

  return (
    <div role="alert" className="mx-auto mt-3 w-full max-w-7xl px-4 sm:px-6">
      <div className="rounded-2xl border-2 border-red-500/75 bg-red-600/12 p-3.5 text-red-800 shadow-sm dark:bg-red-950/60 dark:text-red-100">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-red-700 dark:text-red-300">
                {t("nativeSetup.bannerTitle")} ({state.completedCount}/
                {state.totalCount})
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {state.missingPillars.map((id) => (
                  <span
                    key={id}
                    className="inline-flex items-center rounded-md bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white"
                  >
                    {t(LABEL_KEY_BY_PILLAR[id])}
                  </span>
                ))}
              </div>
              <ul className="mt-2 list-disc space-y-1 ps-4 text-[11px] leading-relaxed">
                {state.missingPillars.map((id) => (
                  <li key={id}>{t(RISK_KEY_BY_PILLAR[id])}</li>
                ))}
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={openNativeSetupModal}
            className="touch-manipulation inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 text-xs font-extrabold text-white shadow-xs transition-opacity hover:opacity-90"
          >
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            <span>{t("nativeSetup.bannerFixBtn")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

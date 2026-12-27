import { useEffect, useSyncExternalStore } from "react";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import {
  getNativeReliabilitySnapshot,
  openNativeSetupModal,
  refreshNativeReliability,
  subscribeNativeReliability,
} from "@tools/native/nativeReliabilityTracker.js";

const RISK_BY_PILLAR = Object.freeze({
  notifications:
    "بدون إذن الإشعارات لن تظهر تنبيهات الصلاة ولن تسمع صوت الأذان.",
  batteryOptimization:
    "تقييد البطارية يؤخّر الأذان أو يمنعه من العمل عند قفل الشاشة.",
  autoStart:
    "بدون التشغيل التلقائي قد يوقف النظام الأذان بعد إغلاق التطبيق أو إعادة تشغيل الهاتف.",
});

const LABEL_BY_PILLAR = Object.freeze({
  notifications: "الإشعارات",
  batteryOptimization: "قيود البطارية",
  autoStart: "التشغيل التلقائي",
});

export function NativeReliabilityAlertBanner() {
  const state = useSyncExternalStore(
    subscribeNativeReliability,
    getNativeReliabilitySnapshot,
    getNativeReliabilitySnapshot,
  );

  useEffect(() => {
    if (!state.supported || state.allReady || state.modalOpen) return undefined;
    let active = true;
    let appListenerHandle = null;

    const recheck = () => {
      if (active) refreshNativeReliability();
    };

    import("@capacitor/app")
      .then(({ App }) =>
        App.addListener("appStateChange", ({ isActive }) => {
          if (isActive) recheck();
        }),
      )
      .then((handle) => {
        if (active) appListenerHandle = handle;
        else handle?.remove?.();
      })
      .catch(() => {});

    return () => {
      active = false;
      appListenerHandle?.remove?.();
    };
  }, [state.supported, state.allReady, state.modalOpen]);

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
    <div
      dir="rtl"
      lang="ar"
      role="alert"
      className="mx-auto mt-3 w-full max-w-7xl px-4 text-right sm:px-6"
    >
      <div className="rounded-2xl border-2 border-red-500/75 bg-red-600/12 p-3.5 text-red-800 shadow-sm dark:bg-red-950/60 dark:text-red-100">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-red-700 dark:text-red-300">
                إعدادات الأذان في الخلفية غير مكتملة ({state.completedCount}/
                {state.totalCount})
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {state.missingPillars.map((id) => (
                  <span
                    key={id}
                    className="inline-flex items-center rounded-md bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white"
                  >
                    {LABEL_BY_PILLAR[id]}
                  </span>
                ))}
              </div>
              <ul className="mt-2 list-disc space-y-1 ps-4 text-[11px] leading-relaxed">
                {state.missingPillars.map((id) => (
                  <li key={id}>{RISK_BY_PILLAR[id]}</li>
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
            <span>إكمال الإعداد الآن</span>
          </button>
        </div>
      </div>
    </div>
  );
}

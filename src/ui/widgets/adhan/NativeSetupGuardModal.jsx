import { useEffect, useState, useSyncExternalStore } from "react";
import {
  AlertTriangle,
  BatteryCharging,
  BellRing,
  CheckCircle2,
  Cpu,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
  X,
} from "lucide-react";
import {
  confirmAutoStartEnabled,
  dismissNativeSetupModal,
  getNativeReliabilitySnapshot,
  markReliabilityPillarSkipped,
  refreshNativeReliability,
  runDisableBatteryOptimizationAction,
  runEnableNotificationsAction,
  runOpenAutoStartAction,
  subscribeNativeReliability,
} from "@tools/native/nativeReliabilityTracker.js";
import { NATIVE_SYNC_REQUEST_EVENT } from "./NativeAdhanSyncController.jsx";

const AR_COPY = Object.freeze({
  modalTitle: "إعدادات مطلوبة لعمل الأذان والتطبيق مغلق",
  modalSubtitle:
    "يقوم نظام أندرويد بتقييد التطبيقات في الخلفية افتراضياً. فعّل هذه الأذونات الثلاثة ليصدح الأذان في وقته بدقة حتى عند إغلاق التطبيق ودون إنترنت.",
  closeLabel: "إغلاق نافذة الإعداد",
  statusReady: "مُفعّل",
  statusSkipped: "تم التخطي",
  statusRequired: "مطلوب",
  skipBtn: "تخطي",
  recheckBtn: "إعادة فحص الحالة",
  allReadyDoneBtn: "اكتمل الإعداد — متابعة",
  skipForNowBtn: "تخطي المتبقي",
  skipRiskPrefix: "تنبيه مهم عند التخطي:",
  turnOnInsteadBtn: "تفعيل الآن",
  confirmSkipPillarBtn: "تأكيد التخطي",
  skipAllWarningTitle: "قد لا يعمل الأذان في وقته إذا تخطيت هذه الإعدادات:",
  stayAndFixBtn: "الرجوع وإكمال التفعيل",
  confirmSkipAnywayBtn: "متابعة مع التخطي",
  confirmAutoStartDoneBtn: "نعم، فعّلت التشغيل التلقائي",
  autoStartHint:
    "فعّل خيار «التشغيل التلقائي» لتطبيق ميقاتك ثم اضغط زر الرجوع واضغط «نعم، فعّلت التشغيل التلقائي».",
  openFailedNotice:
    "تعذّر فتح شاشة الإعدادات تلقائياً. افتح إعدادات الهاتف ← التطبيقات ← ميقاتك ثم ارجع هنا وسيتم التحقق تلقائياً.",
});

const PILLAR_CONFIG = [
  {
    id: "notifications",
    icon: BellRing,
    title: "تفعيل الإشعارات",
    desc: "يسمح لتطبيق ميقاتك بعرض تنبيهات الصلاة على شاشة القفل وتشغيل صوت المؤذن المختار.",
    action: "تفعيل الإشعارات",
    risk: "بدون إذن الإشعارات لن تظهر تنبيهات الصلاة ولن تسمع صوت الأذان.",
  },
  {
    id: "batteryOptimization",
    icon: BatteryCharging,
    title: "إلغاء قيود البطارية",
    desc: "يستثني تطبيق ميقاتك من توفير البطارية (اختر «بلا قيود») ليعمل الأذان في الدقيقة الصحيحة.",
    action: "إلغاء قيود البطارية",
    risk: "تقييد البطارية يؤخّر الأذان أو يمنعه من العمل عند قفل الشاشة.",
  },
  {
    id: "autoStart",
    icon: Cpu,
    title: "السماح بالتشغيل التلقائي في الخلفية",
    desc: "يسمح لتطبيق ميقاتك بإعادة تشغيل تنبيهات الأذان بعد إغلاق التطبيق تماماً أو إعادة تشغيل الهاتف.",
    action: "فتح إعدادات التشغيل التلقائي",
    risk: "بدون التشغيل التلقائي قد يوقف النظام الأذان بعد إغلاق التطبيق أو إعادة تشغيل الهاتف.",
  },
];

export function NativeSetupGuardModal() {
  const state = useSyncExternalStore(
    subscribeNativeReliability,
    getNativeReliabilitySnapshot,
    getNativeReliabilitySnapshot,
  );

  const [pendingSkipTarget, setPendingSkipTarget] = useState(null);
  const [busyPillar, setBusyPillar] = useState(null);
  const [actionError, setActionError] = useState("");

  const triggerResync = () => {
    window.dispatchEvent(
      new CustomEvent(NATIVE_SYNC_REQUEST_EVENT, {
        detail: { allowPrompt: false },
      }),
    );
  };

  // Multi-pass resume re-check so MIUI/Android permission updates flip green automatically
  useEffect(() => {
    if (!state.supported || !state.modalOpen) return undefined;

    let timerA = null;
    let timerB = null;
    let appListenerHandle = null;
    let active = true;

    const runCheck = () => {
      if (!active) return;
      refreshNativeReliability().then(() => {
        if (active) triggerResync();
      });
    };

    const handleResumeCheck = () => {
      runCheck();
      clearTimeout(timerA);
      clearTimeout(timerB);
      timerA = setTimeout(runCheck, 450);
      timerB = setTimeout(runCheck, 1100);
    };

    const handleVisibility = () => {
      if (!document.hidden) handleResumeCheck();
    };

    window.addEventListener("focus", handleResumeCheck);
    document.addEventListener("visibilitychange", handleVisibility);

    import("@capacitor/app")
      .then(({ App }) =>
        App.addListener("appStateChange", ({ isActive }) => {
          if (isActive) handleResumeCheck();
        }),
      )
      .then((handle) => {
        if (active) {
          appListenerHandle = handle;
        } else {
          handle?.remove?.();
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      clearTimeout(timerA);
      clearTimeout(timerB);
      window.removeEventListener("focus", handleResumeCheck);
      document.removeEventListener("visibilitychange", handleVisibility);
      appListenerHandle?.remove?.();
    };
  }, [state.supported, state.modalOpen]);

  if (!state.supported || !state.modalOpen) {
    return null;
  }

  const handlePrimaryAction = async (pillarId) => {
    setPendingSkipTarget(null);
    setActionError("");
    setBusyPillar(pillarId);

    const safetyUnlock = setTimeout(() => {
      setBusyPillar((prev) => (prev === pillarId ? null : prev));
    }, 4500);

    try {
      let res = null;
      if (pillarId === "notifications") {
        res = await runEnableNotificationsAction();
        triggerResync();
      } else if (pillarId === "batteryOptimization") {
        res = await runDisableBatteryOptimizationAction();
        triggerResync();
      } else if (pillarId === "autoStart") {
        res = await runOpenAutoStartAction();
      }

      if (!res?.opened) {
        const suffix = res?.error ? ` (${res.error})` : "";
        setActionError(`${AR_COPY.openFailedNotice}${suffix}`);
      }
    } finally {
      clearTimeout(safetyUnlock);
      setBusyPillar(null);
    }
  };

  const handleConfirmSkipPillar = (pillarId) => {
    markReliabilityPillarSkipped(pillarId);
    setPendingSkipTarget(null);
  };

  const handleConfirmSkipAll = () => {
    for (const missingId of state.missingPillars) {
      markReliabilityPillarSkipped(missingId);
    }
    setPendingSkipTarget(null);
    dismissNativeSetupModal();
  };

  const handleCloseAttempt = () => {
    if (state.allReady) {
      dismissNativeSetupModal();
      return;
    }
    setPendingSkipTarget("all");
  };

  return (
    <div
      dir="rtl"
      lang="ar"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mq-native-setup-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 text-right backdrop-blur-xs sm:items-center sm:p-6"
    >
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle bg-accent-emerald/12 px-5 py-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-emerald/35 bg-accent-emerald/15 px-2.5 py-0.5 text-[11px] font-bold text-accent-emerald">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                اكتمل {state.completedCount} من {state.totalCount}
              </span>
            </span>
            <h2
              id="mq-native-setup-title"
              className="mt-2 text-base font-extrabold text-ink-primary"
            >
              {AR_COPY.modalTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              {AR_COPY.modalSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCloseAttempt}
            aria-label={AR_COPY.closeLabel}
            className="touch-manipulation inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink-secondary hover:text-ink-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {!state.os.bridgeAvailable && state.os.bridgeError && (
            <div
              role="alert"
              className="rounded-2xl border border-red-500/60 bg-red-500/12 px-3.5 py-2.5 text-[11px] font-semibold leading-relaxed text-red-700 dark:text-red-200"
            >
              تعذّر قراءة حالة أذونات النظام ({state.os.bridgeError})
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              className="rounded-2xl border border-amber-500/60 bg-amber-500/12 px-3.5 py-2.5 text-[11px] font-semibold leading-relaxed text-amber-700 dark:text-amber-200"
            >
              {actionError}
            </div>
          )}

          {pendingSkipTarget === "all" && state.missingPillars.length > 0 && (
            <div
              role="alert"
              className="space-y-2.5 rounded-2xl border-2 border-red-500/70 bg-red-500/12 p-3.5 text-red-700 dark:text-red-200"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-red-700 dark:text-red-300">
                    {AR_COPY.skipAllWarningTitle}
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 ps-4 text-[11px] leading-relaxed">
                    {state.missingPillars.map((id) => {
                      const cfg = PILLAR_CONFIG.find((p) => p.id === id);
                      return <li key={id}>{cfg.risk}</li>;
                    })}
                  </ul>
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setPendingSkipTarget(null)}
                  className="touch-manipulation inline-flex min-h-9 flex-1 items-center justify-center rounded-xl bg-accent-emerald px-3 text-xs font-bold text-white"
                >
                  {AR_COPY.stayAndFixBtn}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSkipAll}
                  className="touch-manipulation inline-flex min-h-9 flex-1 items-center justify-center rounded-xl border border-red-500/60 bg-red-600 px-3 text-xs font-bold text-white"
                >
                  {AR_COPY.confirmSkipAnywayBtn}
                </button>
              </div>
            </div>
          )}

          {PILLAR_CONFIG.map((pillar, idx) => {
            const Icon = pillar.icon;
            const status = state.pillars[pillar.id];
            const isDone = status === "granted" || status === "not_required";
            const isSkipped = status === "skipped";
            const isAwaitingConfirm = status === "awaiting_confirm";
            const showingSkipAlert = pendingSkipTarget === pillar.id;
            const isBusy = busyPillar === pillar.id;

            return (
              <div
                key={pillar.id}
                className={`rounded-2xl border p-3.5 transition-colors ${
                  isDone
                    ? "border-accent-emerald/55 bg-accent-emerald/10"
                    : isSkipped || showingSkipAlert
                      ? "border-red-500/65 bg-red-500/8"
                      : "border-border-subtle bg-surface-elevated"
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        isDone
                          ? "bg-accent-emerald text-white"
                          : isSkipped
                            ? "bg-red-600 text-white"
                            : "border border-border-subtle bg-surface text-accent-emerald"
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-ink-primary">
                        {idx + 1}. {pillar.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      isDone
                        ? "bg-accent-emerald/20 text-accent-emerald"
                        : isSkipped
                          ? "bg-red-600 text-white"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {isDone
                      ? AR_COPY.statusReady
                      : isSkipped
                        ? AR_COPY.statusSkipped
                        : AR_COPY.statusRequired}
                  </span>
                </div>

                {pillar.id === "autoStart" && isAwaitingConfirm && !isDone && (
                  <p className="mt-2 rounded-xl border border-accent-emerald/35 bg-accent-emerald/10 px-3 py-2 text-[11px] font-medium leading-relaxed text-accent-emerald">
                    {AR_COPY.autoStartHint}
                  </p>
                )}

                {(showingSkipAlert || isSkipped) && !isDone && (
                  <div
                    role="alert"
                    className="mt-2.5 rounded-xl border border-red-500/60 bg-red-500/12 px-3 py-2 text-[11px] font-medium leading-relaxed text-red-700 dark:text-red-200"
                  >
                    <p className="font-bold text-red-700 dark:text-red-300">
                      {AR_COPY.skipRiskPrefix}
                    </p>
                    <p className="mt-0.5">{pillar.risk}</p>
                    {showingSkipAlert && (
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => handlePrimaryAction(pillar.id)}
                          className="touch-manipulation inline-flex min-h-8 flex-1 items-center justify-center rounded-lg bg-accent-emerald px-2.5 text-[11px] font-bold text-white"
                        >
                          {AR_COPY.turnOnInsteadBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConfirmSkipPillar(pillar.id)}
                          className="touch-manipulation inline-flex min-h-8 flex-1 items-center justify-center rounded-lg bg-red-600 px-2.5 text-[11px] font-bold text-white"
                        >
                          {AR_COPY.confirmSkipPillarBtn}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {!isDone && !showingSkipAlert && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handlePrimaryAction(pillar.id)}
                      className="touch-manipulation inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent-emerald px-3 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                    >
                      <ExternalLink
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      <span>{pillar.action}</span>
                    </button>

                    {pillar.id === "autoStart" && isAwaitingConfirm && (
                      <button
                        type="button"
                        onClick={() => {
                          confirmAutoStartEnabled();
                          triggerResync();
                        }}
                        className="touch-manipulation inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-accent-emerald bg-accent-emerald/15 px-3 text-xs font-bold text-accent-emerald"
                      >
                        <CheckCircle2
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        <span>{AR_COPY.confirmAutoStartDoneBtn}</span>
                      </button>
                    )}

                    {!isSkipped && (
                      <button
                        type="button"
                        onClick={() => setPendingSkipTarget(pillar.id)}
                        className="touch-manipulation inline-flex min-h-9 items-center justify-center rounded-xl border border-border-subtle bg-surface px-3 text-[11px] font-semibold text-ink-muted hover:border-red-500/50 hover:text-red-500"
                      >
                        {AR_COPY.skipBtn}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle bg-surface-elevated px-5 py-3.5">
          <button
            type="button"
            onClick={() => {
              refreshNativeReliability();
              triggerResync();
            }}
            className="touch-manipulation inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3 text-xs font-bold text-ink-primary"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${state.refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>{AR_COPY.recheckBtn}</span>
          </button>

          {state.allReady ? (
            <button
              type="button"
              onClick={() => {
                triggerResync();
                dismissNativeSetupModal();
              }}
              className="touch-manipulation inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-accent-emerald px-4 text-xs font-bold text-white"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{AR_COPY.allReadyDoneBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPendingSkipTarget("all")}
              className="touch-manipulation inline-flex min-h-9 items-center rounded-xl border border-red-500/45 bg-red-500/10 px-3.5 text-xs font-bold text-red-600 dark:text-red-300"
            >
              {AR_COPY.skipForNowBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

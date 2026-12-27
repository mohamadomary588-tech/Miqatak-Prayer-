import { useState, useSyncExternalStore } from "react";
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
import { useTranslation } from "@brain/i18n/useTranslation.js";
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

function formatTemplate(template, vars) {
  let out = String(template || "");
  for (const [key, val] of Object.entries(vars)) {
    out = out.replaceAll(`{${key}}`, String(val));
  }
  return out;
}

const PILLAR_CONFIG = [
  {
    id: "notifications",
    icon: BellRing,
    titleKey: "nativeSetup.pillarNotifTitle",
    descKey: "nativeSetup.pillarNotifDesc",
    actionKey: "nativeSetup.pillarNotifAction",
    riskKey: "nativeSetup.pillarNotifRisk",
  },
  {
    id: "batteryOptimization",
    icon: BatteryCharging,
    titleKey: "nativeSetup.pillarBatteryTitle",
    descKey: "nativeSetup.pillarBatteryDesc",
    actionKey: "nativeSetup.pillarBatteryAction",
    riskKey: "nativeSetup.pillarBatteryRisk",
  },
  {
    id: "autoStart",
    icon: Cpu,
    titleKey: "nativeSetup.pillarAutoStartTitle",
    descKey: "nativeSetup.pillarAutoStartDesc",
    actionKey: "nativeSetup.pillarAutoStartAction",
    riskKey: "nativeSetup.pillarAutoStartRisk",
  },
];

export function NativeSetupGuardModal() {
  const { t } = useTranslation();
  const state = useSyncExternalStore(
    subscribeNativeReliability,
    getNativeReliabilitySnapshot,
    getNativeReliabilitySnapshot,
  );

  // Holds either a single pillar id or "all" when the user taps Skip to show the red warning first
  const [pendingSkipTarget, setPendingSkipTarget] = useState(null);

  if (!state.supported || !state.modalOpen) {
    return null;
  }

  const triggerResync = () => {
    window.dispatchEvent(
      new CustomEvent(NATIVE_SYNC_REQUEST_EVENT, {
        detail: { allowPrompt: false },
      }),
    );
  };

  const handlePrimaryAction = async (pillarId) => {
    setPendingSkipTarget(null);
    if (pillarId === "notifications") {
      await runEnableNotificationsAction();
      triggerResync();
      return;
    }
    if (pillarId === "batteryOptimization") {
      await runDisableBatteryOptimizationAction();
      triggerResync();
      return;
    }
    if (pillarId === "autoStart") {
      await runOpenAutoStartAction();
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
      role="dialog"
      aria-modal="true"
      aria-labelledby="mq-native-setup-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-xs sm:items-center sm:p-6"
    >
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle bg-accent-emerald/12 px-5 py-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-emerald/35 bg-accent-emerald/15 px-2.5 py-0.5 text-[11px] font-bold text-accent-emerald">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {formatTemplate(t("nativeSetup.progressBadge"), {
                  done: state.completedCount,
                  total: state.totalCount,
                })}
              </span>
            </span>
            <h2
              id="mq-native-setup-title"
              className="mt-2 text-base font-extrabold text-ink-primary"
            >
              {t("nativeSetup.modalTitle")}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              {t("nativeSetup.modalSubtitle")}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCloseAttempt}
            aria-label={t("nativeSetup.closeLabel")}
            className="touch-manipulation inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-ink-secondary hover:text-ink-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {/* Consolidated red consequence popup when trying to skip/close incomplete */}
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
                    {t("nativeSetup.skipAllWarningTitle")}
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 ps-4 text-[11px] leading-relaxed">
                    {state.missingPillars.map((id) => {
                      const cfg = PILLAR_CONFIG.find((p) => p.id === id);
                      return <li key={id}>{t(cfg.riskKey)}</li>;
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
                  {t("nativeSetup.stayAndFixBtn")}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSkipAll}
                  className="touch-manipulation inline-flex min-h-9 flex-1 items-center justify-center rounded-xl border border-red-500/60 bg-red-600 px-3 text-xs font-bold text-white"
                >
                  {t("nativeSetup.confirmSkipAnywayBtn")}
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

            return (
              <div
                key={pillar.id}
                className={`rounded-2xl border p-3.5 transition-colors ${
                  isDone
                    ? "border-accent-emerald/45 bg-accent-emerald/8"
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
                            : "bg-surface text-accent-emerald border border-border-subtle"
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
                        {idx + 1}. {t(pillar.titleKey)}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                        {t(pillar.descKey)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isDone
                        ? "bg-accent-emerald/15 text-accent-emerald"
                        : isSkipped
                          ? "bg-red-600 text-white"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {isDone
                      ? t("nativeSetup.statusReady")
                      : isSkipped
                        ? t("nativeSetup.statusSkipped")
                        : t("nativeSetup.statusRequired")}
                  </span>
                </div>

                {/* Inline red consequence warning if user tapped Skip or already skipped this pillar */}
                {(showingSkipAlert || isSkipped) && !isDone && (
                  <div
                    role="alert"
                    className="mt-2.5 rounded-xl border border-red-500/60 bg-red-500/12 px-3 py-2 text-[11px] font-medium leading-relaxed text-red-700 dark:text-red-200"
                  >
                    <p className="font-bold text-red-700 dark:text-red-300">
                      {t("nativeSetup.skipRiskPrefix")}
                    </p>
                    <p className="mt-0.5">{t(pillar.riskKey)}</p>
                    {showingSkipAlert && (
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => handlePrimaryAction(pillar.id)}
                          className="touch-manipulation inline-flex min-h-8 flex-1 items-center justify-center rounded-lg bg-accent-emerald px-2.5 text-[11px] font-bold text-white"
                        >
                          {t("nativeSetup.turnOnInsteadBtn")}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConfirmSkipPillar(pillar.id)}
                          className="touch-manipulation inline-flex min-h-8 flex-1 items-center justify-center rounded-lg bg-red-600 px-2.5 text-[11px] font-bold text-white"
                        >
                          {t("nativeSetup.confirmSkipPillarBtn")}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {!isDone && !showingSkipAlert && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handlePrimaryAction(pillar.id)}
                      className="touch-manipulation inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent-emerald px-3 text-xs font-bold text-white transition-opacity hover:opacity-90"
                    >
                      <ExternalLink
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      <span>{t(pillar.actionKey)}</span>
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
                        <span>{t("nativeSetup.confirmAutoStartDoneBtn")}</span>
                      </button>
                    )}

                    {!isSkipped && (
                      <button
                        type="button"
                        onClick={() => setPendingSkipTarget(pillar.id)}
                        className="touch-manipulation inline-flex min-h-9 items-center justify-center rounded-xl border border-border-subtle bg-surface px-3 text-[11px] font-semibold text-ink-muted hover:border-red-500/50 hover:text-red-500"
                      >
                        {t("nativeSetup.skipBtn")}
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
            <span>{t("nativeSetup.recheckBtn")}</span>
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
              <span>{t("nativeSetup.allReadyDoneBtn")}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPendingSkipTarget("all")}
              className="touch-manipulation inline-flex min-h-9 items-center rounded-xl border border-red-500/45 bg-red-500/10 px-3.5 text-xs font-bold text-red-600 dark:text-red-300"
            >
              {t("nativeSetup.skipForNowBtn")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

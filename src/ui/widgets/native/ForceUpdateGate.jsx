import { useEffect, useSyncExternalStore } from "react";
import { useSelector } from "react-redux";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import {
  checkNativeAppUpdate,
  getAppUpdateSnapshot,
  openUpdateInBrowserFallback,
  startNativeUpdateDownload,
  subscribeAppUpdate,
} from "@tools/native/appUpdateService.js";
import { isAndroidNative } from "@tools/native/platform.js";

function formatMegabytes(bytes) {
  if (!bytes || bytes <= 0) return null;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ForceUpdateGate({ children }) {
  const { t } = useTranslation();
  const locale = useSelector((state) => state.preferences.locale);
  const isAr = locale === "ar";

  const state = useSyncExternalStore(
    subscribeAppUpdate,
    getAppUpdateSnapshot,
    getAppUpdateSnapshot,
  );

  // Check on boot + whenever the user returns from "Install unknown apps" or background
  useEffect(() => {
    if (!isAndroidNative()) return undefined;

    let cancelled = false;
    let detachResume = () => {};

    checkNativeAppUpdate();

    import("@capacitor/app")
      .then(({ App }) =>
        App.addListener("appStateChange", ({ isActive }) => {
          if (isActive) {
            checkNativeAppUpdate();
          }
        }),
      )
      .then((handle) => {
        if (cancelled) handle?.remove?.();
        else detachResume = () => handle?.remove?.();
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      detachResume();
    };
  }, []);

  // Intercept Android hardware Back button while locked so the gate cannot be bypassed
  useEffect(() => {
    if (!isAndroidNative() || !state.mustBlockApp) return undefined;

    let cancelled = false;
    let detachBack = () => {};

    import("@capacitor/app")
      .then(({ App }) =>
        App.addListener("backButton", () => {
          // Intentionally consume back press while mandatory update is required
        }),
      )
      .then((handle) => {
        if (cancelled) handle?.remove?.();
        else detachBack = () => handle?.remove?.();
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      detachBack();
    };
  }, [state.mustBlockApp]);

  if (!state.supported || !state.mustBlockApp || !state.manifest) {
    return children;
  }

  const manifest = state.manifest;
  const title = isAr ? manifest.title.ar : manifest.title.en;
  const changelog = isAr ? manifest.changelog.ar : manifest.changelog.en;
  const apkSizeLabel = formatMegabytes(manifest.apkSizeBytes);
  const isDownloading = state.downloadPhase === "downloading";
  const isVerifying = state.downloadPhase === "verifying";
  const needsInstallPerm = state.downloadPhase === "needs_install_permission";
  const hasError = state.downloadPhase === "error";

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="mq-force-update-title"
      className="fixed inset-0 z-50 flex min-h-dvh flex-col items-center justify-center overflow-y-auto bg-[#041312] px-5 py-8 text-white"
    >
      {/* Ambient emerald/gold radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-45"
        style={{
          background:
            "radial-gradient(circle at 50% 18%, rgba(45, 212, 191, 0.24), transparent 52%), radial-gradient(circle at 50% 85%, rgba(229, 184, 105, 0.14), transparent 50%)",
        }}
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-[#2DD4BF]/30 bg-[#071D1B]/95 shadow-2xl">
        {/* Top brand header */}
        <div className="border-b border-white/10 bg-linear-to-b from-[#0B3B38]/85 to-transparent px-6 pb-5 pt-7 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E5B869]/40 bg-[#041312] shadow-lg">
            <img src="/favicon.svg" alt="Miqatak" className="h-11 w-11" />
          </div>

          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/40 bg-[#E5B869]/15 px-3 py-1 text-[11px] font-bold text-[#E5B869]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("appUpdate.mandatoryBadge")}</span>
          </span>

          <h1
            id="mq-force-update-title"
            className="mt-3 text-xl font-extrabold tracking-tight text-white"
          >
            {title}
          </h1>

          <p className="mt-1.5 text-xs leading-relaxed text-white/75">
            {t("appUpdate.lockedDescription")}
          </p>

          {/* Version transition pill */}
          <div className="mq-tabular mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/30 px-3.5 py-1.5 text-xs font-bold">
            <span className="text-white/60">
              v{state.installedVersionName || "2.0.0"}
            </span>
            <ArrowRight
              className="h-3.5 w-3.5 text-[#2DD4BF] rtl:rotate-180"
              aria-hidden="true"
            />
            <span className="text-[#2DD4BF]">
              v{manifest.latestVersionName}
            </span>
            {apkSizeLabel && (
              <span className="border-s border-white/15 ps-2 text-[11px] font-medium text-white/65">
                {apkSizeLabel}
              </span>
            )}
          </div>
        </div>

        {/* Changelog & action body */}
        <div className="space-y-4 px-6 py-5">
          {changelog.length > 0 && (
            <div className="rounded-2xl border border-white/10 bg-black/25 p-4 text-start">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#E5B869] rtl:tracking-normal">
                {t("appUpdate.whatsNewTitle")}
              </p>
              <ul className="mt-2.5 space-y-2">
                {changelog.map((line, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs leading-relaxed text-white/85"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2DD4BF]"
                      aria-hidden="true"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {manifest.apkSha256 && (
            <div className="flex items-center gap-2 rounded-xl border border-[#2DD4BF]/25 bg-[#2DD4BF]/10 px-3 py-2 text-[11px] text-[#2DD4BF]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t("appUpdate.shaVerifiedNote")}</span>
            </div>
          )}

          {needsInstallPerm && (
            <div
              role="alert"
              className="rounded-xl border border-[#E5B869]/50 bg-[#E5B869]/15 p-3 text-xs leading-relaxed text-[#FDE68A]"
            >
              {t("appUpdate.installPermissionHint")}
            </div>
          )}

          {hasError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-500/60 bg-red-500/15 p-3 text-xs text-red-200"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold">
                  {t("appUpdate.downloadFailedTitle")}
                </p>
                <p className="mt-0.5 text-[11px] opacity-90">{state.error}</p>
              </div>
            </div>
          )}

          {(isDownloading || isVerifying) && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#2DD4BF]">
                  {isVerifying
                    ? t("appUpdate.verifyingLabel")
                    : t("appUpdate.downloadingLabel")}
                </span>
                <span className="mq-tabular text-white">
                  {state.downloadPercent}%
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-linear-to-r from-[#0D9488] to-[#2DD4BF] transition-all duration-200"
                  style={{ width: `${state.downloadPercent}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={isDownloading || isVerifying}
            onClick={startNativeUpdateDownload}
            className="touch-manipulation inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-[#0D9488] to-[#14B8A6] px-5 text-sm font-extrabold text-[#041312] shadow-lg transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>
              {isDownloading
                ? `${t("appUpdate.downloadingBtn")} (${state.downloadPercent}%)`
                : isVerifying
                  ? t("appUpdate.verifyingLabel")
                  : t("appUpdate.updateNowBtn")}
            </span>
          </button>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={checkNativeAppUpdate}
              disabled={state.checking}
              className="touch-manipulation inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-[11px] font-bold text-white/80 hover:bg-white/10"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${state.checking ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{t("appUpdate.recheckBtn")}</span>
            </button>

            <button
              type="button"
              onClick={openUpdateInBrowserFallback}
              className="touch-manipulation inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-[11px] font-bold text-white/80 hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("appUpdate.browserFallbackBtn")}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

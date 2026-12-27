import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  BookOpen,
  CheckCircle2,
  CloudOff,
  Compass,
  Download,
  HardDrive,
  Plane,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Volume2,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import {
  MUADHIN_CATALOG,
  getMuadhinById,
} from "@brain/data/adhan/muadhinCatalog.js";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import {
  cacheAudioTracks,
  clearAudioCache,
  getCachedAudioStatus,
} from "@tools/offline/audioCache.js";
import {
  EXPECTED_SURAH_COUNT,
  clearQuranVault,
  downloadFullArabicQuran,
  getQuranVaultStatus,
} from "@tools/offline/quranVault.js";
import { useOfflineStatus } from "@tools/offline/useOfflineStatus.js";
import { ensureQuranFontLoaded } from "@tools/quran/quranFontLoader.js";

function formatMegabytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0.0 MB";
  const mb = bytes / (1024 * 1024);
  return mb < 0.1 ? "< 0.1 MB" : `${mb.toFixed(1)} MB`;
}

function getTracksForScope(scope, selectedMuadhinId) {
  if (scope === "all") {
    const urls = [];
    for (const item of MUADHIN_CATALOG) {
      if (item.standardSrc) urls.push(item.standardSrc);
      if (item.fajrSrc) urls.push(item.fajrSrc);
    }
    return urls;
  }

  const active = getMuadhinById(selectedMuadhinId);
  const urls = [];
  if (active?.standardSrc) urls.push(active.standardSrc);
  if (active?.fajrSrc) urls.push(active.fajrSrc);
  return urls;
}

export function OfflineTravelPanel() {
  const { t, lang } = useTranslation();
  const selectedMuadhinId = useSelector(
    (state) => state.preferences.adhan?.muadhinId,
  );
  const activeMuadhin = useMemo(
    () => getMuadhinById(selectedMuadhinId),
    [selectedMuadhinId],
  );

  const {
    isOnline,
    swUpdateReady,
    applySwUpdate,
    storageEstimate,
    refreshStorage,
  } = useOfflineStatus();

  const [audioScope, setAudioScope] = useState("active");
  const [quranStatus, setQuranStatus] = useState({
    supported: true,
    ready: false,
    cachedSurahCount: 0,
    meta: null,
  });
  const [audioStatus, setAudioStatus] = useState({
    supported: true,
    cachedCount: 0,
    totalCount: 0,
    allCachedCount: 0,
    allTotalCount: 8,
  });

  const [busyMode, setBusyMode] = useState(null);
  const [progress, setProgress] = useState({ percent: 0, labelKey: "" });
  const [feedback, setFeedback] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const abortRef = useRef(null);

  const activeTrackUrls = useMemo(
    () => getTracksForScope("active", selectedMuadhinId),
    [selectedMuadhinId],
  );
  const allTrackUrls = useMemo(
    () => getTracksForScope("all", selectedMuadhinId),
    [selectedMuadhinId],
  );
  const scopedTrackUrls = audioScope === "all" ? allTrackUrls : activeTrackUrls;

  const refreshAllStatus = useCallback(async () => {
    const [qStatus, activeAudio, allAudio] = await Promise.all([
      getQuranVaultStatus(),
      getCachedAudioStatus(activeTrackUrls),
      getCachedAudioStatus(allTrackUrls),
    ]);

    setQuranStatus(qStatus);
    setAudioStatus({
      supported: activeAudio.supported,
      cachedCount: activeAudio.cachedUrls.length,
      totalCount: activeTrackUrls.length,
      allCachedCount: allAudio.cachedUrls.length,
      allTotalCount: allTrackUrls.length,
    });
    await refreshStorage();
  }, [activeTrackUrls, allTrackUrls, refreshStorage]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const [qStatus, activeAudio, allAudio] = await Promise.all([
        getQuranVaultStatus(),
        getCachedAudioStatus(activeTrackUrls),
        getCachedAudioStatus(allTrackUrls),
      ]);
      if (!mounted) return;
      setQuranStatus(qStatus);
      setAudioStatus({
        supported: activeAudio.supported,
        cachedCount: activeAudio.cachedUrls.length,
        totalCount: activeTrackUrls.length,
        allCachedCount: allAudio.cachedUrls.length,
        allTotalCount: allTrackUrls.length,
      });
      await refreshStorage();
    };

    load();
    return () => {
      mounted = false;
      abortRef.current?.abort();
    };
  }, [activeTrackUrls, allTrackUrls, refreshStorage]);

  const activeAudioReady =
    audioStatus.totalCount > 0 &&
    audioStatus.cachedCount >= audioStatus.totalCount;
  const scopedAudioReady =
    audioScope === "all"
      ? audioStatus.allTotalCount > 0 &&
        audioStatus.allCachedCount >= audioStatus.allTotalCount
      : activeAudioReady;

  const isTravelReady = quranStatus.ready && activeAudioReady;
  const hasAnyCachedData =
    quranStatus.cachedSurahCount > 0 || audioStatus.allCachedCount > 0;

  const handlePrepareForTravel = useCallback(async () => {
    if (busyMode) return;
    if (!isOnline) {
      setFeedback({ tone: "error", text: t("offline.needConnectionToSync") });
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setConfirmClear(false);
    setFeedback(null);
    setBusyMode("prepare");

    try {
      ensureQuranFontLoaded();

      if (!quranStatus.ready) {
        setProgress({ percent: 8, labelKey: "offline.stepQuranDownload" });
        await downloadFullArabicQuran({
          signal: controller.signal,
          onProgress: ({ phase, ratio }) => {
            const labelKey =
              phase === "verifying"
                ? "offline.stepQuranVerify"
                : phase === "saving"
                  ? "offline.stepQuranSave"
                  : "offline.stepQuranDownload";
            setProgress({
              percent: Math.max(8, Math.round(ratio * 70)),
              labelKey,
            });
          },
        });
      } else {
        setProgress({ percent: 70, labelKey: "offline.stepAudioCache" });
      }

      setProgress({ percent: 74, labelKey: "offline.stepAudioCache" });
      const audioRes = await cacheAudioTracks(scopedTrackUrls, {
        signal: controller.signal,
        onProgress: ({ completed, total }) => {
          const pct =
            total > 0 ? 74 + Math.round((completed / total) * 26) : 100;
          setProgress({ percent: pct, labelKey: "offline.stepAudioCache" });
        },
      });

      if (audioRes.aborted) {
        setFeedback({ tone: "info", text: t("offline.downloadCancelled") });
      } else if (audioRes.failed.length > 0) {
        setFeedback({ tone: "error", text: t("offline.partialAudioWarning") });
      } else {
        setProgress({ percent: 100, labelKey: "offline.stepComplete" });
        setFeedback({ tone: "success", text: t("offline.prepareSuccess") });
      }
    } catch (err) {
      if (err?.name === "AbortError") {
        setFeedback({ tone: "info", text: t("offline.downloadCancelled") });
      } else if (err?.message === "CACHE_STORAGE_UNSUPPORTED") {
        setFeedback({ tone: "info", text: t("offline.secureContextRequired") });
      } else {
        setFeedback({ tone: "error", text: t("offline.prepareError") });
      }
    } finally {
      abortRef.current = null;
      setBusyMode(null);
      await refreshAllStatus();
    }
  }, [
    busyMode,
    isOnline,
    quranStatus.ready,
    refreshAllStatus,
    scopedTrackUrls,
    t,
  ]);

  const handleCancelDownload = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleConfirmClear = useCallback(async () => {
    if (busyMode) return;
    setBusyMode("clearing");
    setFeedback(null);
    try {
      await Promise.all([clearQuranVault(), clearAudioCache()]);
      setConfirmClear(false);
      setFeedback({ tone: "info", text: t("offline.clearSuccess") });
    } catch {
      setFeedback({ tone: "error", text: t("offline.clearError") });
    } finally {
      setBusyMode(null);
      await refreshAllStatus();
    }
  }, [busyMode, refreshAllStatus, t]);

  const activeMuadhinName =
    activeMuadhin?.name?.[lang] || activeMuadhin?.name?.en || "";

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border-subtle bg-surface-elevated p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                isTravelReady
                  ? "border-accent-emerald/35 bg-accent-emerald/15 text-accent-emerald"
                  : "border-accent-gold/35 bg-accent-gold/12 text-accent-gold"
              }`}
            >
              <Plane className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-ink-primary">
                  {t("offline.title")}
                </h3>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                    isTravelReady
                      ? "border-accent-emerald/35 bg-accent-emerald/15 text-accent-emerald"
                      : "border-accent-gold/35 bg-accent-gold/12 text-accent-gold"
                  }`}
                >
                  {isTravelReady
                    ? t("offline.badgeReady")
                    : t("offline.badgeNotReady")}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {t("offline.subtitle")}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
              isOnline
                ? "border-accent-emerald/30 bg-accent-emerald/10 text-accent-emerald"
                : "border-accent-gold/35 bg-accent-gold/15 text-accent-gold"
            }`}
          >
            {isOnline ? (
              <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isOnline ? t("offline.online") : t("offline.offline")}</span>
          </span>
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <Compass
                className="h-4 w-4 shrink-0 text-accent-emerald"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink-primary">
                  {t("offline.pillarEngineTitle")}
                </p>
                <p className="text-[11px] text-ink-muted">
                  {t("offline.pillarEngineDesc")}
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-accent-emerald">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("offline.statusReady")}</span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <BookOpen
                className={`h-4 w-4 shrink-0 ${
                  quranStatus.ready ? "text-accent-emerald" : "text-accent-gold"
                }`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink-primary">
                  {t("offline.pillarQuranTitle")}
                </p>
                <p className="text-[11px] text-ink-muted">
                  {quranStatus.ready
                    ? t("offline.pillarQuranVerified")
                    : t("offline.pillarQuranDesc")}
                </p>
              </div>
            </div>
            <span
              className={`mq-tabular inline-flex shrink-0 items-center gap-1 text-[11px] font-bold ${
                quranStatus.ready ? "text-accent-emerald" : "text-ink-secondary"
              }`}
            >
              {quranStatus.ready && (
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {quranStatus.cachedSurahCount}/{EXPECTED_SURAH_COUNT}
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <Volume2
                className={`h-4 w-4 shrink-0 ${
                  scopedAudioReady ? "text-accent-emerald" : "text-accent-gold"
                }`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink-primary">
                  {t("offline.pillarAudioTitle")}
                </p>
                <p className="truncate text-[11px] text-ink-muted">
                  {audioScope === "all"
                    ? t("offline.scopeAllDesc")
                    : activeMuadhinName}
                </p>
              </div>
            </div>
            <span
              className={`mq-tabular inline-flex shrink-0 items-center gap-1 text-[11px] font-bold ${
                scopedAudioReady ? "text-accent-emerald" : "text-ink-secondary"
              }`}
            >
              {scopedAudioReady && (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {!audioStatus.supported
                  ? t("offline.requiresHttps")
                  : audioScope === "all"
                    ? `${audioStatus.allCachedCount}/${audioStatus.allTotalCount}`
                    : `${audioStatus.cachedCount}/${audioStatus.totalCount}`}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div>
        <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted rtl:tracking-normal">
          {t("offline.audioScopeLabel")}
        </span>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: "active", label: t("offline.scopeActive") },
            { id: "all", label: t("offline.scopeAll") },
          ].map((opt) => {
            const selected = audioScope === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(busyMode)}
                aria-pressed={selected}
                onClick={() => setAudioScope(opt.id)}
                className={`touch-manipulation rounded-xl border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:opacity-60 ${
                  selected
                    ? "border-accent-emerald bg-accent-emerald/14 text-accent-emerald"
                    : "border-border-subtle bg-surface-elevated text-ink-secondary hover:border-accent-emerald/40 hover:text-ink-primary"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5">
        {busyMode === "prepare" ? (
          <div className="rounded-2xl border border-accent-emerald/35 bg-accent-emerald/10 p-3.5">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-ink-primary">
              <span>{t(progress.labelKey || "offline.stepQuranDownload")}</span>
              <span className="mq-tabular text-accent-emerald">
                {progress.percent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={t(progress.labelKey || "offline.stepQuranDownload")}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress.percent}
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface"
            >
              <div
                className="h-full rounded-full bg-accent-emerald transition-[width] duration-200"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            <div className="mt-2.5 flex justify-end">
              <button
                type="button"
                onClick={handleCancelDownload}
                className="touch-manipulation inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-secondary hover:text-ink-primary"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                <span>{t("offline.cancel")}</span>
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={Boolean(busyMode) || !isOnline || !quranStatus.supported}
            onClick={handlePrepareForTravel}
            className="touch-manipulation flex w-full items-center justify-center gap-2 rounded-xl bg-accent-emerald px-4 py-3 text-xs font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {isTravelReady && scopedAudioReady
                ? t("offline.reverifyPack")
                : t("offline.prepareCta")}
            </span>
          </button>
        )}

        {feedback && (
          <p
            role="status"
            className={`rounded-xl border px-3 py-2 text-xs font-medium ${
              feedback.tone === "success"
                ? "border-accent-emerald/35 bg-accent-emerald/12 text-accent-emerald"
                : feedback.tone === "error"
                  ? "border-accent-gold/40 bg-accent-gold/12 text-accent-gold"
                  : "border-border-subtle bg-surface-elevated text-ink-secondary"
            }`}
          >
            {feedback.text}
          </p>
        )}

        {swUpdateReady && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-accent-emerald/35 bg-accent-emerald/12 px-3 py-2.5">
            <span className="text-xs font-semibold text-ink-primary">
              {t("offline.updateAvailable")}
            </span>
            <button
              type="button"
              onClick={applySwUpdate}
              className="touch-manipulation inline-flex items-center gap-1.5 rounded-lg bg-accent-emerald px-3 py-1.5 text-[11px] font-bold text-white"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              <span>{t("offline.refreshNow")}</span>
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface-elevated px-3.5 py-3">
        <div className="flex items-center gap-2 text-xs text-ink-secondary">
          <HardDrive
            className="h-4 w-4 shrink-0 text-ink-muted"
            aria-hidden="true"
          />
          <span>{t("offline.storageLabel")}:</span>
          <span className="mq-tabular font-bold text-ink-primary">
            {storageEstimate.supported
              ? formatMegabytes(storageEstimate.usageBytes)
              : t("offline.storageLocal")}
          </span>
        </div>

        {hasAnyCachedData &&
          (confirmClear ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={Boolean(busyMode)}
                onClick={handleConfirmClear}
                className="touch-manipulation rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-red-500 disabled:opacity-50"
              >
                {t("offline.confirmClear")}
              </button>
              <button
                type="button"
                disabled={Boolean(busyMode)}
                onClick={() => setConfirmClear(false)}
                className="touch-manipulation rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-secondary"
              >
                {t("offline.cancel")}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={Boolean(busyMode)}
              onClick={() => setConfirmClear(true)}
              className="touch-manipulation inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-ink-secondary transition-colors hover:border-red-500/40 hover:text-red-400 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("offline.clearCache")}</span>
            </button>
          ))}
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-border-subtle/70 bg-surface px-3 py-2.5 text-[11px] leading-relaxed text-ink-muted">
        <CloudOff
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-gold"
          aria-hidden="true"
        />
        <p>{t("offline.platformNote")}</p>
      </div>
    </div>
  );
}

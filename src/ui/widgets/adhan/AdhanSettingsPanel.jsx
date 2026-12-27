import { useCallback, useState, useSyncExternalStore } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Bell,
  BellOff,
  BellRing,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Play,
  ShieldAlert,
  Smartphone,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { MUADHIN_CATALOG } from "@brain/data/adhan/muadhinCatalog.js";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { selectActiveCity } from "@brain/store/slices/locationsSlice.js";
import {
  setAdhanEnabled,
  setAdhanLeadMinutes,
  setAdhanVolume,
  setMuadhinId,
  setPrePrayerAlertEnabled,
  toggleMutedAdhanPrayer,
} from "@brain/store/slices/preferencesSlice.js";
import { adhanAudioEngine } from "@tools/adhan/audioEngine.js";
import { buildPrayerScheduleIcs } from "@tools/adhan/icsReminderBuilder.js";
import {
  getNotificationCapabilities,
  requestNotificationPermission,
} from "@tools/adhan/notificationBridge.js";
import {
  getNativeAdhanSnapshot,
  openNativeExactAlarmSettings,
  requestNativeAdhanPermission,
  scheduleNativeTestAdhan,
  subscribeNativeAdhanState,
} from "@tools/native/nativeAdhanScheduler.js";
import { isAndroidNative, isNativePlatform } from "@tools/native/platform.js";
import { computeDailyPrayerSchedule } from "@tools/prayer/prayerEngine.js";
import {
  ADHAN_LEAD_MINUTES,
  ADHAN_PRAYER_IDS,
} from "@tools/schemas/stateSchemas.js";
import {
  formatTimeInZone,
  getZonedCalendarDate,
} from "@tools/time/timezoneFormat.js";
import { NATIVE_SYNC_REQUEST_EVENT } from "./NativeAdhanSyncController.jsx";

function formatTemplate(template, vars) {
  let out = String(template || "");
  for (const [key, val] of Object.entries(vars)) {
    out = out.replaceAll(`{${key}}`, String(val));
  }
  return out;
}

function ToggleRow({ id, title, description, checked, onToggle }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border border-border-subtle bg-surface-elevated p-3.5">
      <div className="min-w-0">
        <label
          htmlFor={id}
          className="block text-xs font-bold text-ink-primary"
        >
          {title}
        </label>
        <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
          {description}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onToggle(!checked)}
        className={`touch-manipulation relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald ${
          checked
            ? "border-accent-emerald bg-accent-emerald"
            : "border-border-subtle bg-canvas"
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked
              ? "translate-x-5 rtl:-translate-x-5"
              : "translate-x-1 rtl:-translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

export function AdhanSettingsPanel() {
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const activeCity = useSelector(selectActiveCity);
  const locale = useSelector((state) => state.preferences.locale);
  const calculationMethod = useSelector(
    (state) => state.preferences.calculationMethod,
  );
  const madhab = useSelector((state) => state.preferences.madhab);
  const timeFormat = useSelector((state) => state.preferences.timeFormat);
  const adhanEnabled = useSelector((state) => state.preferences.adhanEnabled);
  const prePrayerAlertEnabled = useSelector(
    (state) => state.preferences.prePrayerAlertEnabled,
  );
  const adhanLeadMinutes = useSelector(
    (state) => state.preferences.adhanLeadMinutes,
  );
  const muadhinId = useSelector((state) => state.preferences.muadhinId);
  const adhanVolume = useSelector((state) => state.preferences.adhanVolume);
  const mutedAdhanPrayers = useSelector(
    (state) => state.preferences.mutedAdhanPrayers,
  );

  const audioState = useSyncExternalStore(
    adhanAudioEngine.subscribe,
    adhanAudioEngine.getSnapshot,
    adhanAudioEngine.getSnapshot,
  );

  const nativeState = useSyncExternalStore(
    subscribeNativeAdhanState,
    getNativeAdhanSnapshot,
    getNativeAdhanSnapshot,
  );

  const [notifCaps, setNotifCaps] = useState(() =>
    getNotificationCapabilities(),
  );
  const [icsExported, setIcsExported] = useState(false);
  const [testAlarmStatus, setTestAlarmStatus] = useState(null);

  const nativeApp = isNativePlatform();
  const androidApp = isAndroidNative();
  const isAr = locale === "ar";
  const volumePercent = Math.round((Number(adhanVolume) || 0) * 100);
  const mutedSet = new Set(mutedAdhanPrayers || []);

  const handleTogglePreview = useCallback(
    (voiceId) => {
      const isThisPreviewing =
        audioState.mode === "preview" &&
        audioState.muadhinId === voiceId &&
        (audioState.status === "playing" || audioState.status === "loading");

      if (isThisPreviewing) {
        adhanAudioEngine.stop();
        return;
      }

      dispatch(setMuadhinId(voiceId));
      adhanAudioEngine.playPreview({
        muadhinId: voiceId,
        prayerKey: "dhuhr",
        volume: adhanVolume,
        maxDurationMs: 12_000,
      });
    },
    [
      audioState.mode,
      audioState.muadhinId,
      audioState.status,
      adhanVolume,
      dispatch,
    ],
  );

  const handleRequestNotifications = useCallback(async () => {
    await requestNotificationPermission();
    setNotifCaps(getNotificationCapabilities());
  }, []);

  const handleEnableNativeAlarms = useCallback(async () => {
    const result = await requestNativeAdhanPermission();
    if (result === "granted") {
      window.dispatchEvent(
        new CustomEvent(NATIVE_SYNC_REQUEST_EVENT, {
          detail: { allowPrompt: false },
        }),
      );
    }
  }, []);

  const handleOpenExactAlarmSettings = useCallback(async () => {
    await openNativeExactAlarmSettings();
    window.dispatchEvent(
      new CustomEvent(NATIVE_SYNC_REQUEST_EVENT, {
        detail: { allowPrompt: false },
      }),
    );
  }, []);

  const handleTestClosedAppAdhan = useCallback(async () => {
    setTestAlarmStatus("scheduling");
    const res = await scheduleNativeTestAdhan({
      muadhinId,
      prayerKey: "dhuhr",
      locale,
      title: t("adhan.nativeTestTitle"),
      body: t("adhan.nativeTestBody"),
      delayMs: 5_000,
    });
    setTestAlarmStatus(res.ok ? "scheduled" : "error");
  }, [locale, muadhinId, t]);

  const handleExportIcs = useCallback(() => {
    const now = new Date();
    const days = [];
    for (let offset = 0; offset < 7; offset += 1) {
      const target = computeDailyPrayerSchedule(activeCity, {
        now,
        dayOffset: offset,
        calculationMethod,
        madhab,
        locale,
        timeFormat,
      });
      const zoned = getZonedCalendarDate(
        new Date(now.getTime() + offset * 86_400_000),
        activeCity.timeZone,
      );
      const dateKey = `${zoned.year}-${String(zoned.month).padStart(2, "0")}-${String(zoned.day).padStart(2, "0")}`;
      days.push({ dateKey, schedule: target.times });
    }

    const icsPayload = buildPrayerScheduleIcs({
      cityId: activeCity.id,
      cityName: isAr ? activeCity.name.ar : activeCity.name.en,
      days,
      settings: {
        adhanEnabled,
        prePrayerAlertEnabled,
        leadMinutes: adhanLeadMinutes,
        mutedPrayers: mutedAdhanPrayers,
      },
      prayerLabels: {
        fajr: t("prayers.fajr"),
        dhuhr: t("prayers.dhuhr"),
        asr: t("prayers.asr"),
        maghrib: t("prayers.maghrib"),
        isha: t("prayers.isha"),
      },
    });

    const blob = new Blob([icsPayload], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `miqatak-${activeCity.id}-7d-alerts.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setIcsExported(true);
  }, [
    activeCity,
    adhanEnabled,
    adhanLeadMinutes,
    calculationMethod,
    isAr,
    locale,
    madhab,
    mutedAdhanPrayers,
    prePrayerAlertEnabled,
    t,
    timeFormat,
  ]);

  const nextNativeFireFormatted = nativeState.nextFireAtMs
    ? formatTimeInZone(
        new Date(nativeState.nextFireAtMs),
        activeCity.timeZone,
        {
          locale,
          timeFormat,
        },
      )
    : null;

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        <ToggleRow
          id="mq-adhan-enabled"
          title={t("adhan.autoAdhanTitle")}
          description={t("adhan.autoAdhanDesc")}
          checked={adhanEnabled}
          onToggle={(next) => dispatch(setAdhanEnabled(next))}
        />
        <ToggleRow
          id="mq-pre-alert-enabled"
          title={t("adhan.preAlertTitle")}
          description={t("adhan.preAlertDesc")}
          checked={prePrayerAlertEnabled}
          onToggle={(next) => dispatch(setPrePrayerAlertEnabled(next))}
        />
      </div>

      <div>
        <span className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          <Clock className="h-3.5 w-3.5 text-accent-gold" aria-hidden="true" />
          <span>{t("adhan.leadTimeLabel")}</span>
        </span>
        <div className="grid grid-cols-4 gap-2">
          {ADHAN_LEAD_MINUTES.map((mins) => {
            const selected = adhanLeadMinutes === mins;
            return (
              <button
                key={mins}
                type="button"
                aria-pressed={selected}
                onClick={() => dispatch(setAdhanLeadMinutes(mins))}
                className={`mq-tabular touch-manipulation flex h-10 items-center justify-center rounded-xl border text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                  selected
                    ? "border-accent-emerald bg-accent-emerald/14 text-accent-emerald"
                    : "border-border-subtle bg-surface-elevated text-ink-secondary hover:border-accent-emerald/40 hover:text-ink-primary"
                }`}
              >
                {formatTemplate(t("adhan.minutesShort"), { count: mins })}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            <Volume2
              className="h-3.5 w-3.5 text-accent-emerald"
              aria-hidden="true"
            />
            <span>{t("adhan.muadhinLabel")}</span>
          </span>
          <span className="text-[11px] text-ink-muted">
            {t("adhan.muadhinHint")}
          </span>
        </div>

        <div className="space-y-2">
          {MUADHIN_CATALOG.map((voice) => {
            const selected = muadhinId === voice.id;
            const isPreviewing =
              audioState.mode === "preview" &&
              audioState.muadhinId === voice.id &&
              (audioState.status === "playing" ||
                audioState.status === "loading");
            const isPreviewError =
              audioState.mode === "preview" &&
              audioState.muadhinId === voice.id &&
              audioState.status === "error";

            return (
              <div
                key={voice.id}
                className={`rounded-2xl border p-3 transition-colors ${
                  selected
                    ? "border-accent-emerald bg-accent-emerald/10"
                    : "border-border-subtle bg-surface-elevated"
                }`}
              >
                <div className="flex items-center justify-between gap-2.5">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => dispatch(setMuadhinId(voice.id))}
                    className="touch-manipulation flex min-w-0 flex-1 items-center gap-2.5 text-start focus-visible:outline-2 focus-visible:outline-accent-emerald"
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? "border-accent-emerald bg-accent-emerald text-white"
                          : "border-border-subtle"
                      }`}
                    >
                      {selected && <Check className="h-2.5 w-2.5" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold text-ink-primary">
                        {isAr ? voice.name.ar : voice.name.en}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-muted">
                        <span className="truncate">
                          {isAr ? voice.origin.ar : voice.origin.en}
                        </span>
                        {voice.hasFajrVariant && (
                          <span className="rounded-md border border-accent-gold/30 bg-accent-gold/10 px-1.5 py-px text-[10px] font-semibold text-accent-gold">
                            {t("adhan.fajrVariantBadge")}
                          </span>
                        )}
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTogglePreview(voice.id)}
                    className={`touch-manipulation inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                      isPreviewing
                        ? "border-accent-emerald bg-accent-emerald text-white"
                        : "border-border-subtle bg-surface text-ink-primary hover:border-accent-emerald/50"
                    }`}
                  >
                    {isPreviewing ? (
                      <>
                        <Square
                          className="h-3 w-3 fill-current"
                          aria-hidden="true"
                        />
                        <span>{t("adhan.stopPreview")}</span>
                      </>
                    ) : (
                      <>
                        <Play
                          className="h-3 w-3 fill-current"
                          aria-hidden="true"
                        />
                        <span>{t("adhan.preview")}</span>
                      </>
                    )}
                  </button>
                </div>

                {isPreviewError && (
                  <p className="mt-2 text-[11px] leading-relaxed text-amber-400">
                    {t("adhan.previewUnavailable")}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <label
            htmlFor="mq-adhan-volume"
            className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
          >
            {volumePercent === 0 ? (
              <VolumeX
                className="h-3.5 w-3.5 text-ink-muted"
                aria-hidden="true"
              />
            ) : (
              <Volume2
                className="h-3.5 w-3.5 text-accent-emerald"
                aria-hidden="true"
              />
            )}
            <span>{t("adhan.volumeLabel")}</span>
          </label>
          <span className="mq-tabular text-xs font-bold text-ink-primary">
            {volumePercent}%
          </span>
        </div>
        <input
          id="mq-adhan-volume"
          type="range"
          min="0"
          max="100"
          step="5"
          value={volumePercent}
          onChange={(event) => {
            const next = Number(event.target.value) / 100;
            dispatch(setAdhanVolume(next));
            adhanAudioEngine.setVolume(next);
          }}
          className="h-2 w-full cursor-pointer accent-accent-emerald"
        />
      </div>

      <div>
        <span className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          <Bell
            className="h-3.5 w-3.5 text-accent-emerald"
            aria-hidden="true"
          />
          <span>{t("adhan.perPrayerLabel")}</span>
        </span>
        <p className="mb-2.5 text-[11px] text-ink-muted">
          {t("adhan.perPrayerHint")}
        </p>
        <div className="grid grid-cols-5 gap-1.5">
          {ADHAN_PRAYER_IDS.map((prayerKey) => {
            const isMuted = mutedSet.has(prayerKey);
            return (
              <button
                key={prayerKey}
                type="button"
                aria-pressed={!isMuted}
                onClick={() => dispatch(toggleMutedAdhanPrayer(prayerKey))}
                className={`touch-manipulation flex flex-col items-center justify-center gap-1 rounded-xl border px-1.5 py-2 text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                  isMuted
                    ? "border-border-subtle bg-canvas text-ink-muted line-through"
                    : "border-accent-emerald/50 bg-accent-emerald/12 text-accent-emerald"
                }`}
              >
                {isMuted ? (
                  <BellOff
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <BellRing
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">{t(`prayers.${prayerKey}`)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {nativeApp ? (
        <div className="space-y-3 rounded-2xl border border-accent-emerald/35 bg-surface-elevated p-3.5">
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-2.5">
              <Smartphone
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink-primary">
                  {t("adhan.nativeAlarmsTitle")}
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                  {t("adhan.nativeAlarmsDesc")}
                </p>
              </div>
            </div>
            {nativeState.permission === "granted" && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-accent-emerald/35 bg-accent-emerald/15 px-2 py-0.5 text-[10px] font-bold text-accent-emerald">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                <span>{t("adhan.nativeActiveBadge")}</span>
              </span>
            )}
          </div>

          {nativeState.permission === "granted" && (
            <div className="rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[11px] text-ink-secondary">
              <p className="mq-tabular font-semibold text-ink-primary">
                {formatTemplate(t("adhan.nativeScheduledSummary"), {
                  count: nativeState.scheduledCount,
                })}
              </p>
              {nextNativeFireFormatted && (
                <p className="mq-tabular mt-0.5 text-ink-muted">
                  {formatTemplate(t("adhan.nativeNextAlert"), {
                    time: nextNativeFireFormatted,
                  })}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            {nativeState.permission !== "granted" && (
              <button
                type="button"
                onClick={handleEnableNativeAlarms}
                className="touch-manipulation inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-accent-emerald px-3.5 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
              >
                <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t("adhan.nativeEnableBtn")}</span>
              </button>
            )}

            {androidApp && nativeState.exactAlarm !== "granted" && (
              <button
                type="button"
                onClick={handleOpenExactAlarmSettings}
                className="touch-manipulation inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-accent-gold/50 bg-accent-gold/12 px-3.5 py-2 text-xs font-bold text-accent-gold"
              >
                <ShieldAlert
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{t("adhan.nativeExactAlarmBtn")}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleTestClosedAppAdhan}
              className="touch-manipulation inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-xs font-bold text-ink-primary transition-colors hover:border-accent-emerald/50"
            >
              <Play
                className="h-3.5 w-3.5 shrink-0 text-accent-emerald"
                aria-hidden="true"
              />
              <span>{t("adhan.nativeTestBtn")}</span>
            </button>
          </div>

          {testAlarmStatus === "scheduled" && (
            <p
              role="status"
              className="rounded-xl border border-accent-emerald/35 bg-accent-emerald/10 px-3 py-2 text-[11px] font-medium text-accent-emerald"
            >
              {t("adhan.nativeTestScheduled")}
            </p>
          )}
          {testAlarmStatus === "error" && (
            <p
              role="alert"
              className="rounded-xl border border-accent-gold/40 bg-accent-gold/10 px-3 py-2 text-[11px] font-medium text-accent-gold"
            >
              {t("adhan.nativeTestFailed")}
            </p>
          )}

          {androidApp && (
            <p className="text-[11px] leading-relaxed text-ink-muted">
              {t("adhan.nativeBatteryHint")}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface-elevated p-3.5">
          <div className="flex items-start gap-2.5">
            <Smartphone
              className="mt-0.5 h-4 w-4 shrink-0 text-accent-gold"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink-primary">
                {t("adhan.systemAlertsTitle")}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                {notifCaps.requiresIosPwaInstall
                  ? t("adhan.systemAlertsIosPwa")
                  : !notifCaps.supported
                    ? t("adhan.systemAlertsUnsupported")
                    : notifCaps.permission === "granted"
                      ? t("adhan.systemAlertsGranted")
                      : notifCaps.permission === "denied"
                        ? t("adhan.systemAlertsDenied")
                        : t("adhan.systemAlertsSupported")}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            {notifCaps.supported && notifCaps.permission === "default" && (
              <button
                type="button"
                onClick={handleRequestNotifications}
                className="touch-manipulation inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-accent-emerald px-3.5 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
              >
                <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t("adhan.enableNotificationsBtn")}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportIcs}
              className="touch-manipulation inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-xs font-bold text-ink-primary transition-colors hover:border-accent-emerald/50 focus-visible:outline-2 focus-visible:outline-accent-emerald"
            >
              {icsExported ? (
                <Check
                  className="h-3.5 w-3.5 shrink-0 text-accent-emerald"
                  aria-hidden="true"
                />
              ) : (
                <CalendarPlus
                  className="h-3.5 w-3.5 shrink-0 text-accent-gold"
                  aria-hidden="true"
                />
              )}
              <span>
                {icsExported
                  ? t("adhan.exportIcsDone")
                  : t("adhan.exportIcsBtn")}
              </span>
            </button>
          </div>

          <p className="text-[11px] leading-relaxed text-ink-muted">
            {t("adhan.exportIcsHint")}
          </p>
        </div>
      )}

      {import.meta.env.DEV && (
        <div className="space-y-2 rounded-2xl border border-dashed border-accent-gold/45 bg-accent-gold/8 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-accent-gold rtl:tracking-normal">
            {t("adhan.devSimulatorTitle")}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("miqatak:dev-adhan-test", {
                    detail: { type: "pre", prayerKey: "asr" },
                  }),
                )
              }
              className="touch-manipulation min-h-9 rounded-xl border border-border-subtle bg-surface px-2.5 py-1.5 text-[11px] font-bold text-ink-primary transition-colors hover:border-accent-emerald/50"
            >
              {t("adhan.devTestPreAlert")}
            </button>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("miqatak:dev-adhan-test", {
                    detail: { type: "adhan", prayerKey: "dhuhr" },
                  }),
                )
              }
              className="touch-manipulation min-h-9 rounded-xl border border-border-subtle bg-surface px-2.5 py-1.5 text-[11px] font-bold text-ink-primary transition-colors hover:border-accent-emerald/50"
            >
              {t("adhan.devTestDhuhrAdhan")}
            </button>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("miqatak:dev-adhan-test", {
                    detail: { type: "adhan", prayerKey: "fajr" },
                  }),
                )
              }
              className="touch-manipulation min-h-9 rounded-xl border border-border-subtle bg-surface px-2.5 py-1.5 text-[11px] font-bold text-ink-primary transition-colors hover:border-accent-emerald/50"
            >
              {t("adhan.devTestFajrAdhan")}
            </button>
          </div>
        </div>
      )}

      <p className="text-[11px] leading-relaxed text-ink-muted">
        {t("adhan.scholarlyNote")}
      </p>
    </div>
  );
}

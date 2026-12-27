import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { selectActiveCity } from "@brain/store/slices/locationsSlice.js";
import { setAdhanVolume } from "@brain/store/slices/preferencesSlice.js";
import {
  ADHAN_PRAYER_KEYS,
  evaluateAdhanTick,
  pruneFiredKeys,
  toEpochMs,
} from "@tools/adhan/adhanScheduler.js";
import { adhanAudioEngine } from "@tools/adhan/audioEngine.js";
import { sendSystemNotification } from "@tools/adhan/notificationBridge.js";
import { getNativeAdhanSnapshot } from "@tools/native/nativeAdhanScheduler.js";
import { isNativePlatform } from "@tools/native/platform.js";
import { computeDailyPrayerSchedule } from "@tools/prayer/prayerEngine.js";
import {
  formatTimeInZone,
  getZonedCalendarDate,
} from "@tools/time/timezoneFormat.js";
import { AdhanPlayerOverlay } from "./AdhanPlayerOverlay.jsx";
import { PrePrayerAlertBanner } from "./PrePrayerAlertBanner.jsx";

const SESSION_FIRED_STORAGE_KEY = "miqatak:adhan-fired-v1";

function buildZonedDateKey(nowMs, timeZone) {
  const { year, month, day } = getZonedCalendarDate(new Date(nowMs), timeZone);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatTemplate(template, vars) {
  let out = String(template || "");
  for (const [key, val] of Object.entries(vars)) {
    out = out.replaceAll(`{${key}}`, String(val));
  }
  return out;
}

function loadSessionFiredKeys(todayDateKey) {
  if (typeof window === "undefined" || !window.sessionStorage) {
    return new Set();
  }
  try {
    const raw = window.sessionStorage.getItem(SESSION_FIRED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return pruneFiredKeys(new Set(parsed), [todayDateKey]);
  } catch {
    return new Set();
  }
}

function persistSessionFiredKeys(firedSet) {
  if (typeof window === "undefined" || !window.sessionStorage) return;
  try {
    window.sessionStorage.setItem(
      SESSION_FIRED_STORAGE_KEY,
      JSON.stringify(Array.from(firedSet)),
    );
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function AdhanRuntimeController() {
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

  const [dateKey, setDateKey] = useState(() =>
    buildZonedDateKey(Date.now(), activeCity.timeZone),
  );
  const [preAlert, setPreAlert] = useState(null);
  const [preRemainingMinutes, setPreRemainingMinutes] = useState(15);
  const [adhanSession, setAdhanSession] = useState(null);

  const dailySchedule = useMemo(() => {
    const [year, month, day] = dateKey.split("-").map(Number);
    const noonUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    return computeDailyPrayerSchedule(activeCity, {
      now: noonUtc,
      dayOffset: 0,
      calculationMethod,
      madhab,
      locale,
      timeFormat,
    });
  }, [activeCity, dateKey, calculationMethod, madhab, locale, timeFormat]);

  const firedKeysRef = useRef(null);
  const preloadedEventRef = useRef("");
  const latestRef = useRef(null);

  const cityName = locale === "ar" ? activeCity.name.ar : activeCity.name.en;

  // Keep latest values accessible inside the 1s timer without recreating intervals
  useEffect(() => {
    latestRef.current = {
      activeCity,
      cityName,
      dateKey,
      dailySchedule,
      locale,
      timeFormat,
      adhanEnabled,
      prePrayerAlertEnabled,
      adhanLeadMinutes,
      muadhinId,
      adhanVolume,
      mutedAdhanPrayers,
      t,
    };
  }, [
    activeCity,
    cityName,
    dateKey,
    dailySchedule,
    locale,
    timeFormat,
    adhanEnabled,
    prePrayerAlertEnabled,
    adhanLeadMinutes,
    muadhinId,
    adhanVolume,
    mutedAdhanPrayers,
    t,
  ]);

  // Keep audio engine volume synced with user preference
  useEffect(() => {
    adhanAudioEngine.setVolume(adhanVolume);
  }, [adhanVolume]);

  // Silently unlock HTMLAudioElement on the user's first natural gesture
  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const handleFirstGesture = () => {
      adhanAudioEngine.unlock();
      window.removeEventListener("pointerdown", handleFirstGesture, true);
      window.removeEventListener("keydown", handleFirstGesture, true);
    };

    window.addEventListener("pointerdown", handleFirstGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener("keydown", handleFirstGesture, {
      capture: true,
      passive: true,
    });

    return () => {
      window.removeEventListener("pointerdown", handleFirstGesture, true);
      window.removeEventListener("keydown", handleFirstGesture, true);
    };
  }, []);

  // Core 1-second & wake-up scheduler loop (zero React re-renders while idle)
  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const runTick = () => {
      const ctx = latestRef.current;
      if (!ctx) return;

      const nowMs = Date.now();
      const currentDateKey = buildZonedDateKey(nowMs, ctx.activeCity.timeZone);
      if (currentDateKey !== ctx.dateKey) {
        setDateKey(currentDateKey);
        if (firedKeysRef.current) {
          firedKeysRef.current = pruneFiredKeys(firedKeysRef.current, [
            currentDateKey,
          ]);
          persistSessionFiredKeys(firedKeysRef.current);
        }
        return;
      }

      if (!firedKeysRef.current) {
        firedKeysRef.current = loadSessionFiredKeys(currentDateKey);
      }

      const times = ctx.dailySchedule?.times;
      if (!times) return;

      const nativeHandlingAlerts =
        isNativePlatform() &&
        getNativeAdhanSnapshot().permission === "granted";

      // Smart preload 60s before next unmuted obligatory prayer (web / non-native only)
      if (ctx.adhanEnabled && !nativeHandlingAlerts) {
        const mutedSet = new Set(ctx.mutedAdhanPrayers || []);
        for (const prayerKey of ADHAN_PRAYER_KEYS) {
          if (mutedSet.has(prayerKey)) continue;
          const prayerMs = toEpochMs(times[prayerKey]);
          if (prayerMs === null) continue;
          const delta = prayerMs - nowMs;
          if (delta > 0 && delta <= 60_000) {
            const preloadId = `${ctx.activeCity.id}::${currentDateKey}::${prayerKey}::${ctx.muadhinId}`;
            if (preloadedEventRef.current !== preloadId) {
              preloadedEventRef.current = preloadId;
              adhanAudioEngine.preloadTrack({
                muadhinId: ctx.muadhinId,
                prayerKey,
              });
            }
            break;
          }
        }
      }

      // Refresh visible pre-prayer countdown or auto-clear once prayer arrives
      setPreAlert((prev) => {
        if (!prev) return null;
        if (
          prev.cityId !== ctx.activeCity.id ||
          prev.dateKey !== currentDateKey
        ) {
          return null;
        }
        const remainingMs = prev.prayerMs - nowMs;
        if (remainingMs <= 0) return null;
        const mins = Math.max(1, Math.ceil(remainingMs / 60_000));
        setPreRemainingMinutes((cur) => (cur === mins ? cur : mins));
        return prev;
      });

      const event = evaluateAdhanTick({
        nowMs,
        schedule: times,
        cityId: ctx.activeCity.id,
        dateKey: currentDateKey,
        settings: {
          adhanEnabled: ctx.adhanEnabled,
          prePrayerAlertEnabled: ctx.prePrayerAlertEnabled,
          leadMinutes: ctx.adhanLeadMinutes,
          mutedPrayers: ctx.mutedAdhanPrayers,
        },
        firedKeys: firedKeysRef.current,
      });

      if (!event) return;

      firedKeysRef.current.add(event.eventKey);
      persistSessionFiredKeys(firedKeysRef.current);

      const formattedTime = formatTimeInZone(
        new Date(event.prayerMs),
        ctx.activeCity.timeZone,
        { locale: ctx.locale, timeFormat: ctx.timeFormat },
      );
      const prayerName = ctx.t(`prayers.${event.prayerKey}`);
      const dir = ctx.locale === "ar" ? "rtl" : "ltr";

      if (event.type === "pre") {
        const mins = Math.max(1, Math.ceil(event.remainingMs / 60_000));
        setPreRemainingMinutes(mins);
        setPreAlert({
          ...event,
          cityId: ctx.activeCity.id,
          dateKey: currentDateKey,
          formattedTime,
          cityName: ctx.cityName,
        });

        if (!nativeHandlingAlerts) {
          sendSystemNotification({
            title: formatTemplate(ctx.t("adhan.notifPreTitle"), {
              prayer: prayerName,
              minutes: mins,
            }),
            body: formatTemplate(ctx.t("adhan.notifPreBody"), {
              prayer: prayerName,
              time: formattedTime,
              city: ctx.cityName,
            }),
            tag: event.eventKey,
            dir,
            lang: ctx.locale,
          });
        }
        return;
      }

      if (event.type === "adhan") {
        setPreAlert(null);

        // Native OS notification channels handle sound & lock-screen alerts without echo
        if (nativeHandlingAlerts) {
          return;
        }

        setAdhanSession({
          prayerKey: event.prayerKey,
          prayerMs: event.prayerMs,
          muadhinId: ctx.muadhinId,
          formattedTime,
          cityName: ctx.cityName,
        });

        adhanAudioEngine.playAdhan({
          muadhinId: ctx.muadhinId,
          prayerKey: event.prayerKey,
          volume: ctx.adhanVolume,
        });

        sendSystemNotification({
          title: formatTemplate(ctx.t("adhan.notifAdhanTitle"), {
            prayer: prayerName,
          }),
          body: formatTemplate(ctx.t("adhan.notifAdhanBody"), {
            time: formattedTime,
            city: ctx.cityName,
          }),
          tag: event.eventKey,
          dir,
          lang: ctx.locale,
        });
      }
    };

    const intervalId = window.setInterval(runTick, 1000);
    const handleWake = () => {
      if (document.visibilityState === "visible") {
        runTick();
      }
    };

    document.addEventListener("visibilitychange", handleWake);
    window.addEventListener("focus", handleWake);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleWake);
      window.removeEventListener("focus", handleWake);
    };
  }, []);

  // DEV-only live simulator (completely stripped from production bundles by Vite)
  useEffect(() => {
    if (!import.meta.env.DEV || typeof window === "undefined") return undefined;

    const handleDevTest = (evt) => {
      const ctx = latestRef.current;
      if (!ctx) return;

      const detail = evt?.detail || {};
      const type = detail.type === "pre" ? "pre" : "adhan";
      const prayerKey = detail.prayerKey || "dhuhr";
      const leadMinutes = ctx.adhanLeadMinutes || 15;
      const simulatedPrayerMs =
        type === "pre" ? Date.now() + leadMinutes * 60_000 : Date.now();
      const formattedTime = formatTimeInZone(
        new Date(simulatedPrayerMs),
        ctx.activeCity.timeZone,
        { locale: ctx.locale, timeFormat: ctx.timeFormat },
      );

      if (type === "pre") {
        adhanAudioEngine.stop();
        setAdhanSession(null);
        setPreRemainingMinutes(leadMinutes);
        setPreAlert({
          type: "pre",
          prayerKey,
          prayerMs: simulatedPrayerMs,
          leadMinutes,
          cityId: ctx.activeCity.id,
          dateKey: ctx.dateKey,
          formattedTime,
          cityName: ctx.cityName,
          eventKey: "dev-sim-pre",
        });
        return;
      }

      setPreAlert(null);
      setAdhanSession({
        prayerKey,
        prayerMs: simulatedPrayerMs,
        muadhinId: ctx.muadhinId,
        formattedTime,
        cityName: ctx.cityName,
      });
      adhanAudioEngine.playAdhan({
        muadhinId: ctx.muadhinId,
        prayerKey,
        volume: ctx.adhanVolume,
      });
    };

    window.addEventListener("miqatak:dev-adhan-test", handleDevTest);
    return () => {
      window.removeEventListener("miqatak:dev-adhan-test", handleDevTest);
    };
  }, []);

  const handleDismissPre = useCallback(() => {
    setPreAlert(null);
  }, []);

  const handlePlayAdhanNow = useCallback(() => {
    if (!adhanSession) return;
    adhanAudioEngine.playAdhan({
      muadhinId: adhanSession.muadhinId || muadhinId,
      prayerKey: adhanSession.prayerKey,
      volume: adhanVolume,
    });
  }, [adhanSession, muadhinId, adhanVolume]);

  const handleStopAdhan = useCallback(() => {
    adhanAudioEngine.stop();
    setAdhanSession(null);
  }, []);

  const handleVolumeChange = useCallback(
    (nextVolume) => {
      dispatch(setAdhanVolume(nextVolume));
      adhanAudioEngine.setVolume(nextVolume);
    },
    [dispatch],
  );

  // Auto-hide Adhan player once playback finishes naturally
  const showAdhanOverlay = Boolean(
    adhanSession &&
      audioState.mode === "adhan" &&
      (audioState.status === "loading" ||
        audioState.status === "playing" ||
        audioState.status === "blocked" ||
        audioState.status === "error"),
  );

  return (
    <>
      {!showAdhanOverlay && preAlert && (
        <PrePrayerAlertBanner
          alert={preAlert}
          remainingMinutes={preRemainingMinutes}
          formattedTime={preAlert.formattedTime}
          cityName={preAlert.cityName}
          onDismiss={handleDismissPre}
        />
      )}

      {showAdhanOverlay && (
        <AdhanPlayerOverlay
          session={adhanSession}
          audioState={audioState}
          locale={locale}
          volume={adhanVolume}
          onVolumeChange={handleVolumeChange}
          onPlayNow={handlePlayAdhanNow}
          onStop={handleStopAdhan}
        />
      )}
    </>
  );
}

import { useCallback, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { selectActiveCity } from "@brain/store/slices/locationsSlice.js";
import {
  attachNativeAppResumeListener,
  refreshNativeAdhanPermissions,
  syncNativeAdhanSchedule,
} from "@tools/native/nativeAdhanScheduler.js";
import { refreshNativeReliability } from "@tools/native/nativeReliabilityTracker.js";
import { isNativePlatform } from "@tools/native/platform.js";

export const NATIVE_SYNC_REQUEST_EVENT = "miqatak:native-adhan-resync";

export function NativeAdhanSyncController() {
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
  const mutedAdhanPrayers = useSelector(
    (state) => state.preferences.mutedAdhanPrayers,
  );

  const buildPlanParams = useCallback(
    () => ({
      city: activeCity,
      calculationMethod,
      madhab,
      locale,
      timeFormat,
      settings: {
        adhanEnabled,
        prePrayerAlertEnabled,
        leadMinutes: adhanLeadMinutes,
        muadhinId,
        mutedPrayers: mutedAdhanPrayers,
      },
      prayerLabels: {
        fajr: t("prayers.fajr"),
        dhuhr: t("prayers.dhuhr"),
        asr: t("prayers.asr"),
        maghrib: t("prayers.maghrib"),
        isha: t("prayers.isha"),
      },
      templates: {
        adhanTitle: t("adhan.notifAdhanTitle"),
        adhanBody: t("adhan.notifAdhanBody"),
        preTitle: t("adhan.notifPreTitle"),
        preBody: t("adhan.notifPreBody"),
      },
    }),
    [
      activeCity,
      adhanEnabled,
      adhanLeadMinutes,
      calculationMethod,
      locale,
      madhab,
      muadhinId,
      mutedAdhanPrayers,
      prePrayerAlertEnabled,
      t,
      timeFormat,
    ],
  );

  const buildPlanParamsRef = useRef(buildPlanParams);
  useEffect(() => {
    buildPlanParamsRef.current = buildPlanParams;
  }, [buildPlanParams]);

  useEffect(() => {
    if (!isNativePlatform()) return undefined;

    const timer = window.setTimeout(() => {
      syncNativeAdhanSchedule(buildPlanParams(), { allowPrompt: false });
    }, 350);

    return () => window.clearTimeout(timer);
  }, [buildPlanParams]);

  useEffect(() => {
    if (!isNativePlatform()) return undefined;

    let cancelled = false;
    let detachResume = () => {};

    refreshNativeAdhanPermissions();
    refreshNativeReliability({ allowAutoOpen: true });

    attachNativeAppResumeListener(async () => {
      await Promise.all([
        refreshNativeAdhanPermissions(),
        refreshNativeReliability({ allowAutoOpen: false }),
      ]);
      await syncNativeAdhanSchedule(buildPlanParamsRef.current(), {
        allowPrompt: false,
      });
    }).then((cleanup) => {
      if (cancelled) {
        cleanup();
      } else {
        detachResume = cleanup;
      }
    });

    const handleManualResync = (evt) => {
      const allowPrompt = Boolean(evt?.detail?.allowPrompt);
      syncNativeAdhanSchedule(buildPlanParamsRef.current(), { allowPrompt });
    };

    window.addEventListener(NATIVE_SYNC_REQUEST_EVENT, handleManualResync);

    return () => {
      cancelled = true;
      detachResume();
      window.removeEventListener(NATIVE_SYNC_REQUEST_EVENT, handleManualResync);
    };
  }, []);

  return null;
}

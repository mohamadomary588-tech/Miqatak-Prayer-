import { useCallback, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import {
  selectActiveCity,
  selectGlobalCity,
} from "@brain/store/slices/locationsSlice.js";
import {
  computeQiblaTelemetry,
  evaluateQiblaAlignment,
  getShortestAngularDelta,
} from "@tools/prayer/qiblaCompassEngine.js";
import { useCompassHeading } from "@tools/prayer/useCompassHeading.js";
import { QiblaCompassDial } from "@ui/widgets/qibla/QiblaCompassDial.jsx";
import { QiblaHeaderBanner } from "@ui/widgets/qibla/QiblaHeaderBanner.jsx";
import { QiblaTelemetryPanel } from "@ui/widgets/qibla/QiblaTelemetryPanel.jsx";

export function QiblaCompassPage() {
  const dispatch = useDispatch();
  const { t, locale } = useTranslation();

  const city = useSelector(selectActiveCity);
  const [manualHeading, setManualHeading] = useState(0);
  const [alignedLock, setAlignedLock] = useState(false);

  const {
    mode,
    isLive,
    heading: liveHeading,
    unwrappedHeading,
    enableLiveCompass,
    disableLiveCompass,
  } = useCompassHeading();

  const telemetry = useMemo(
    () => computeQiblaTelemetry(city.lat, city.lng),
    [city.lat, city.lng],
  );

  const cardinalLabel = t(
    `prayerPage.qiblaCard.cardinals.${telemetry.cardinalKey}`,
  );
  const activeHeading = isLive ? liveHeading : manualHeading;
  const dialRotation = isLive ? -unwrappedHeading : -manualHeading;

  const delta = getShortestAngularDelta(activeHeading, telemetry.bearing);
  const nextAligned =
    !telemetry.isAtKaaba && evaluateQiblaAlignment(delta, alignedLock);

  if (nextAligned !== alignedLock) {
    setAlignedLock(nextAligned);
  }

  const handleGpsLocated = useCallback(
    (gpsCity) => {
      dispatch(selectGlobalCity(gpsCity));
    },
    [dispatch],
  );

  return (
    <div className="space-y-6">
      <QiblaHeaderBanner
        city={city}
        mode={mode}
        isLive={isLive}
        locale={locale}
        onGpsLocated={handleGpsLocated}
        onEnableLive={enableLiveCompass}
        onDisableLive={disableLiveCompass}
        t={t}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <QiblaCompassDial
            bearing={telemetry.bearing}
            cardinalLabel={cardinalLabel}
            isAtKaaba={telemetry.isAtKaaba}
            mode={mode}
            isLive={isLive}
            activeHeading={activeHeading}
            dialRotation={dialRotation}
            isAligned={nextAligned}
            manualHeading={manualHeading}
            onManualHeadingChange={setManualHeading}
            onResetManualHeading={() => setManualHeading(0)}
            t={t}
          />
        </div>

        <div className="lg:col-span-5">
          <QiblaTelemetryPanel
            city={city}
            telemetry={telemetry}
            cardinalLabel={cardinalLabel}
            locale={locale}
            t={t}
          />
        </div>
      </div>
    </div>
  );
}

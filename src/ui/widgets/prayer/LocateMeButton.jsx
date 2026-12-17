import { useEffect, useRef, useState } from 'react';
import { Loader2, LocateFixed } from 'lucide-react';
import { locateUserCity } from '@tools/services/geolocationService.js';

export function LocateMeButton({ locale, onLocated, onStatusChange, t }) {
  const [locating, setLocating] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleLocate = async () => {
    if (locating) return;
    abortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;
    setLocating(true);
    onStatusChange(null);

    try {
      const { city, usedFallback } = await locateUserCity({
        locale,
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      onLocated(city);
      onStatusChange({
        tone: 'success',
        message: usedFallback
          ? t('prayerPage.gps.locatedOffline')
          : t('prayerPage.gps.located'),
      });
    } catch (error) {
      if (error?.name === 'AbortError' || controller.signal.aborted) return;
      const code = error?.code ?? 'unknown';
      const errorKey = [
        'unsupported',
        'denied',
        'unavailable',
        'timeout',
      ].includes(code)
        ? code
        : 'unknown';

      onStatusChange({
        tone: 'error',
        message: t(`prayerPage.gps.errors.${errorKey}`),
      });
    } finally {
      if (!controller.signal.aborted) {
        setLocating(false);
      }
    }
  };

  return (
    <button
      type="button"
      disabled={locating}
      aria-busy={locating}
      onClick={handleLocate}
      className="touch-manipulation inline-flex items-center gap-1.5 rounded-full border border-[#2DD4BF]/35 bg-[#2DD4BF]/12 px-3 py-1.5 text-xs font-semibold text-[#2DD4BF] transition-colors hover:bg-[#2DD4BF]/22 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF] disabled:cursor-wait disabled:opacity-75"
    >
      {locating ? (
        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
      ) : (
        <LocateFixed className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>
        {locating ? t('prayerPage.gps.locating') : t('prayerPage.gps.locateMe')}
      </span>
    </button>
  );
}

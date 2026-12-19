import { useCallback, useEffect, useRef, useState } from 'react';
import {
  extractSensorHeading,
  normalizeAngle,
  smoothHeadingCircular,
  unwrapAngle,
} from './qiblaCompassEngine.js';

const SENSOR_SILENCE_TIMEOUT_MS = 1500;

function getScreenOrientationAngle() {
  if (typeof window === 'undefined') return 0;
  const angle = window.screen?.orientation?.angle;
  return typeof angle === 'number' && Number.isFinite(angle) ? angle : 0;
}

export function useCompassHeading() {
  const [mode, setMode] = useState('static');
  const [heading, setHeading] = useState(0);
  const [unwrappedHeading, setUnwrappedHeading] = useState(0);

  const cleanupRef = useRef(null);
  const smoothedRef = useRef(null);
  const unwrappedRef = useRef(0);
  const receivedAbsoluteRef = useRef(false);
  const receivedAnyRef = useRef(false);
  const pendingSampleRef = useRef(null);
  const rafIdRef = useRef(null);
  const timeoutIdRef = useRef(null);

  const stopListeners = useCallback(() => {
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }
    if (timeoutIdRef.current !== null) {
      window.clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    pendingSampleRef.current = null;
    smoothedRef.current = null;
    receivedAbsoluteRef.current = false;
    receivedAnyRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      stopListeners();
    };
  }, [stopListeners]);

  const flushSample = useCallback(() => {
    rafIdRef.current = null;
    const sample = pendingSampleRef.current;
    if (!sample) return;
    pendingSampleRef.current = null;

    const smoothed = smoothHeadingCircular(smoothedRef.current, sample.heading, 0.24);
    smoothedRef.current = smoothed;
    const continuous = unwrapAngle(unwrappedRef.current, smoothed);
    unwrappedRef.current = continuous;

    setHeading(smoothed);
    setUnwrappedHeading(continuous);
    setMode(sample.isAbsolute ? 'live-absolute' : 'live-relative');
  }, []);

  const disableLiveCompass = useCallback(() => {
    stopListeners();
    unwrappedRef.current = 0;
    setHeading(0);
    setUnwrappedHeading(0);
    setMode('static');
  }, [stopListeners]);

  const enableLiveCompass = useCallback(async () => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setMode('unsupported');
      return;
    }

    stopListeners();
    setMode('requesting');

    try {
      const OrientationCtor = window.DeviceOrientationEvent;
      if (typeof OrientationCtor.requestPermission === 'function') {
        const permission = await OrientationCtor.requestPermission();
        if (permission !== 'granted') {
          setMode('denied');
          return;
        }
      }
    } catch {
      setMode('denied');
      return;
    }

    const handleOrientation = (event) => {
      const parsed = extractSensorHeading(event, getScreenOrientationAngle());
      if (!parsed) return;

      // Once an absolute sensor stream arrives, ignore lower-fidelity relative events
      if (parsed.isAbsolute) {
        receivedAbsoluteRef.current = true;
      } else if (receivedAbsoluteRef.current) {
        return;
      }

      if (!receivedAnyRef.current) {
        receivedAnyRef.current = true;
        if (timeoutIdRef.current !== null) {
          window.clearTimeout(timeoutIdRef.current);
          timeoutIdRef.current = null;
        }
      }

      pendingSampleRef.current = parsed;
      if (rafIdRef.current === null) {
        rafIdRef.current = window.requestAnimationFrame(flushSample);
      }
    };

    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    window.addEventListener('deviceorientation', handleOrientation, true);

    cleanupRef.current = () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };

    timeoutIdRef.current = window.setTimeout(() => {
      if (!receivedAnyRef.current) {
        stopListeners();
        setMode('unsupported');
      }
    }, SENSOR_SILENCE_TIMEOUT_MS);
  }, [flushSample, stopListeners]);

  const isLive = mode === 'live-absolute' || mode === 'live-relative';

  return {
    mode,
    isLive,
    heading: normalizeAngle(heading),
    unwrappedHeading,
    enableLiveCompass,
    disableLiveCompass,
  };
}

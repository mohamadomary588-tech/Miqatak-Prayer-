import { Coordinates, Qibla } from 'adhan';
import {
  computeDistanceToMakkahKm,
  getCardinalDirectionKey,
} from './qiblaUtils.js';

export const ALIGNMENT_LOCK_DEGREES = 3;
export const ALIGNMENT_RELEASE_DEGREES = 8;
export const KAABA_PROXIMITY_KM = 1;

const KM_TO_MILES = 0.621371;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function normalizeAngle(degrees) {
  if (typeof degrees !== 'number' || !Number.isFinite(degrees)) {
    return 0;
  }
  return ((degrees % 360) + 360) % 360;
}

export function getShortestAngularDelta(fromDegrees, toDegrees) {
  const from = normalizeAngle(fromDegrees);
  const to = normalizeAngle(toDegrees);
  const delta = (((to - from + 180) % 360) + 360) % 360 - 180;
  return delta === -180 ? 180 : delta;
}

export function unwrapAngle(previousUnwrapped, targetDegrees) {
  if (typeof previousUnwrapped !== 'number' || !Number.isFinite(previousUnwrapped)) {
    return normalizeAngle(targetDegrees);
  }
  const delta = getShortestAngularDelta(previousUnwrapped, targetDegrees);
  return previousUnwrapped + delta;
}

export function smoothHeadingCircular(previousHeading, nextHeading, alpha = 0.22) {
  const clampedAlpha = Math.min(1, Math.max(0.05, alpha));
  if (typeof previousHeading !== 'number' || !Number.isFinite(previousHeading)) {
    return normalizeAngle(nextHeading);
  }

  const prevRad = normalizeAngle(previousHeading) * DEG_TO_RAD;
  const nextRad = normalizeAngle(nextHeading) * DEG_TO_RAD;

  const sinAvg =
    (1 - clampedAlpha) * Math.sin(prevRad) + clampedAlpha * Math.sin(nextRad);
  const cosAvg =
    (1 - clampedAlpha) * Math.cos(prevRad) + clampedAlpha * Math.cos(nextRad);

  if (Math.hypot(sinAvg, cosAvg) < 1e-6) {
    return normalizeAngle(nextHeading);
  }

  return normalizeAngle(Math.atan2(sinAvg, cosAvg) * RAD_TO_DEG);
}

export function evaluateQiblaAlignment(deltaDegrees, wasAligned = false) {
  if (typeof deltaDegrees !== 'number' || !Number.isFinite(deltaDegrees)) {
    return false;
  }
  const absDelta = Math.abs(deltaDegrees);
  return wasAligned
    ? absDelta <= ALIGNMENT_RELEASE_DEGREES
    : absDelta <= ALIGNMENT_LOCK_DEGREES;
}

export function extractSensorHeading(event, screenAngle = 0) {
  if (!event || typeof event !== 'object') return null;

  const orientationOffset =
    typeof screenAngle === 'number' && Number.isFinite(screenAngle)
      ? screenAngle
      : 0;

  if (
    typeof event.webkitCompassHeading === 'number' &&
    Number.isFinite(event.webkitCompassHeading)
  ) {
    if (
      typeof event.webkitCompassAccuracy === 'number' &&
      event.webkitCompassAccuracy < 0
    ) {
      return null;
    }
    return {
      heading: normalizeAngle(event.webkitCompassHeading + orientationOffset),
      isAbsolute: true,
    };
  }

  if (typeof event.alpha === 'number' && Number.isFinite(event.alpha)) {
    const heading = normalizeAngle(360 - event.alpha + orientationOffset);
    const isAbsolute =
      event.absolute === true || event.type === 'deviceorientationabsolute';
    return { heading, isAbsolute };
  }

  return null;
}

export function computeQiblaTelemetry(lat, lng) {
  const coords = new Coordinates(lat, lng);
  const bearing = Number(normalizeAngle(Qibla(coords)).toFixed(1));
  const cardinalKey = getCardinalDirectionKey(bearing);
  const distanceKm = computeDistanceToMakkahKm(lat, lng);
  const distanceMiles = Math.round(distanceKm * KM_TO_MILES);

  return {
    bearing,
    cardinalKey,
    distanceKm,
    distanceMiles,
    isAtKaaba: distanceKm < KAABA_PROXIMITY_KM,
  };
}

import { describe, expect, it } from 'vitest';
import {
  computeQiblaTelemetry,
  evaluateQiblaAlignment,
  extractSensorHeading,
  getShortestAngularDelta,
  normalizeAngle,
  smoothHeadingCircular,
  unwrapAngle,
} from './qiblaCompassEngine.js';

describe('qiblaCompassEngine', () => {
  it('normalizes negative, overflow, and non-finite angles safely', () => {
    expect(normalizeAngle(-10)).toBe(350);
    expect(normalizeAngle(725)).toBe(5);
    expect(normalizeAngle(Number.NaN)).toBe(0);
  });

  it('computes shortest signed angular deltas across the 359° -> 0° North seam', () => {
    expect(getShortestAngularDelta(350, 10)).toBe(20);
    expect(getShortestAngularDelta(10, 350)).toBe(-20);
    expect(getShortestAngularDelta(90, 90)).toBe(0);
    expect(getShortestAngularDelta(0, 180)).toBe(180);
  });

  it('unwraps continuous angles across North without 360° CSS snapback', () => {
    const step1 = unwrapAngle(355, 5);
    expect(step1).toBe(365);
    const step2 = unwrapAngle(step1, 12);
    expect(step2).toBe(372);
    const stepBack = unwrapAngle(step2, 358);
    expect(stepBack).toBe(358);
  });

  it('smooths headings circularly across the North seam without drifting through 180°', () => {
    const mid = smoothHeadingCircular(355, 5, 0.5);
    expect(mid < 1 || mid > 359).toBe(true);
  });

  it('applies hysteresis to Qibla alignment lock (±3°) and release (±8°)', () => {
    expect(evaluateQiblaAlignment(2.5, false)).toBe(true);
    expect(evaluateQiblaAlignment(5, false)).toBe(false);
    expect(evaluateQiblaAlignment(5, true)).toBe(true);
    expect(evaluateQiblaAlignment(9, true)).toBe(false);
  });

  it('extracts iOS webkitCompassHeading and Android absolute/relative headings cleanly', () => {
    const ios = extractSensorHeading(
      { webkitCompassHeading: 120, webkitCompassAccuracy: 15 },
      0,
    );
    expect(ios).toEqual({ heading: 120, isAbsolute: true });

    const invalidIos = extractSensorHeading(
      { webkitCompassHeading: 120, webkitCompassAccuracy: -1 },
      0,
    );
    expect(invalidIos).toBeNull();

    const androidAbs = extractSensorHeading(
      { type: 'deviceorientationabsolute', alpha: 90, absolute: true },
      0,
    );
    expect(androidAbs).toEqual({ heading: 270, isAbsolute: true });

    const relative = extractSensorHeading(
      { type: 'deviceorientation', alpha: 45, absolute: false },
      0,
    );
    expect(relative).toEqual({ heading: 315, isAbsolute: false });
  });

  it('computes accurate Qibla telemetry and detects Makkah proximity', () => {
    const damascus = computeQiblaTelemetry(33.5138, 36.2765);
    expect(damascus.bearing).toBeGreaterThan(155);
    expect(damascus.bearing).toBeLessThan(175);
    expect(damascus.cardinalKey).toBe('S');
    expect(damascus.distanceKm).toBeGreaterThan(1300);
    expect(damascus.distanceMiles).toBeGreaterThan(800);
    expect(damascus.isAtKaaba).toBe(false);

    const kaaba = computeQiblaTelemetry(21.4225, 39.8262);
    expect(kaaba.isAtKaaba).toBe(true);
  });
});

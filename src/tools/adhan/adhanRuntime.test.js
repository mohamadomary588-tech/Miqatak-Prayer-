import { describe, expect, it, vi } from 'vitest';
import '../schemas/zodConfig.js';
import { preferencesSchema } from '../schemas/stateSchemas.js';
import preferencesReducer, {
  setAdhanEnabled,
  setAdhanLeadMinutes,
  setAdhanVolume,
  setMuadhinId,
  setPrePrayerAlertEnabled,
  toggleMutedAdhanPrayer,
} from '../../brain/store/slices/preferencesSlice.js';
import { createAdhanAudioEngine } from './audioEngine.js';
import {
  getNotificationCapabilities,
  sendSystemNotification,
} from './notificationBridge.js';

function createMockAudioElement({ playImpl } = {}) {
  const listeners = new Map();
  const el = {
    src: '',
    preload: 'none',
    volume: 1,
    muted: false,
    currentTime: 0,
    playsInline: false,
    pause: vi.fn(),
    load: vi.fn(),
    play: vi.fn(playImpl || (() => Promise.resolve())),
    addEventListener(event, cb) {
      listeners.set(event, cb);
    },
    emit(event) {
      const cb = listeners.get(event);
      if (cb) cb();
    },
  };
  return el;
}

describe('preferencesSchema & preferencesSlice (Adhan defaults & guards)', () => {
  it('enables Adhan & 15-min pre-prayer alerts by default while preserving legacy fields', () => {
    const defaults = preferencesSchema.parse({});
    expect(defaults.adhanAlert).toBe(false);
    expect(defaults.adhanEnabled).toBe(true);
    expect(defaults.prePrayerAlertEnabled).toBe(true);
    expect(defaults.adhanLeadMinutes).toBe(15);
    expect(defaults.muadhinId).toBe('makkah-mulla');
    expect(defaults.adhanVolume).toBe(0.85);
    expect(defaults.mutedAdhanPrayers).toEqual([]);
  });

  it('rejects invalid lead minutes and unknown Muadhin IDs cleanly', () => {
    let state = preferencesSchema.parse({});
    state = preferencesReducer(state, setAdhanLeadMinutes(30));
    expect(state.adhanLeadMinutes).toBe(30);

    state = preferencesReducer(state, setAdhanLeadMinutes(45));
    expect(state.adhanLeadMinutes).toBe(30);

    state = preferencesReducer(state, setMuadhinId('alafasy'));
    expect(state.muadhinId).toBe('alafasy');

    state = preferencesReducer(state, setMuadhinId('__proto__'));
    expect(state.muadhinId).toBe('alafasy');

    state = preferencesReducer(state, setAdhanVolume(1.5));
    expect(state.adhanVolume).toBe(1);

    state = preferencesReducer(state, toggleMutedAdhanPrayer('sunrise'));
    expect(state.mutedAdhanPrayers).toEqual([]);

    state = preferencesReducer(state, toggleMutedAdhanPrayer('fajr'));
    expect(state.mutedAdhanPrayers).toEqual(['fajr']);

    state = preferencesReducer(state, toggleMutedAdhanPrayer('fajr'));
    expect(state.mutedAdhanPrayers).toEqual([]);

    state = preferencesReducer(state, setAdhanEnabled(false));
    state = preferencesReducer(state, setPrePrayerAlertEnabled(false));
    expect(state.adhanEnabled).toBe(false);
    expect(state.prePrayerAlertEnabled).toBe(false);
  });
});

describe('createAdhanAudioEngine', () => {
  it('plays Fajr track cleanly and transitions back to idle on ended', async () => {
    const mockEl = createMockAudioElement();
    const engine = createAdhanAudioEngine({ createAudio: () => mockEl });

    const res = await engine.playAdhan({
      muadhinId: 'makkah-mulla',
      prayerKey: 'fajr',
      volume: 0.7,
    });

    expect(res.status).toBe('playing');
    expect(engine.getSnapshot().status).toBe('playing');
    expect(engine.getSnapshot().isFajrTrack).toBe(true);
    expect(mockEl.src).toBe('/audio/adhan/makkah-mulla-fajr.mp3');
    expect(mockEl.volume).toBe(0.7);

    mockEl.emit('ended');
    expect(engine.getSnapshot().status).toBe('idle');
  });

  it('transitions to blocked state on browser autoplay NotAllowedError without throwing', async () => {
    const blockedErr = new Error('Autoplay blocked');
    blockedErr.name = 'NotAllowedError';
    const mockEl = createMockAudioElement({
      playImpl: () => Promise.reject(blockedErr),
    });
    const engine = createAdhanAudioEngine({ createAudio: () => mockEl });

    const res = await engine.playAdhan({
      muadhinId: 'alafasy',
      prayerKey: 'dhuhr',
    });

    expect(res.status).toBe('blocked');
    expect(engine.getSnapshot().status).toBe('blocked');
    expect(engine.getSnapshot().errorCode).toBe('AUTOPLAY_BLOCKED');
  });

  it('auto-stops preview playback after maxDurationMs', async () => {
    vi.useFakeTimers();
    try {
      const mockEl = createMockAudioElement();
      const engine = createAdhanAudioEngine({ createAudio: () => mockEl });

      await engine.playPreview({
        muadhinId: 'madinah-bukhari',
        maxDurationMs: 5_000,
      });
      expect(engine.getSnapshot().status).toBe('playing');
      expect(engine.getSnapshot().mode).toBe('preview');

      vi.advanceTimersByTime(5_000);
      expect(engine.getSnapshot().status).toBe('idle');
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('notificationBridge', () => {
  it('flags iOS Safari tabs as requiring PWA installation and supports standalone iOS PWAs', () => {
    const safariIos = getNotificationCapabilities({
      win: { Notification: { permission: 'default' } },
      nav: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', standalone: false },
    });
    expect(safariIos.isIos).toBe(true);
    expect(safariIos.requiresIosPwaInstall).toBe(true);
    expect(safariIos.supported).toBe(false);

    const pwaIos = getNotificationCapabilities({
      win: { Notification: { permission: 'granted' } },
      nav: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', standalone: true },
    });
    expect(pwaIos.supported).toBe(true);
    expect(pwaIos.permission).toBe('granted');
  });

  it('sends system notification only when permission is granted', () => {
    const ctorSpy = vi.fn();
    class FakeNotification {
      static permission = 'granted';
      constructor(title, opts) {
        ctorSpy(title, opts);
      }
      close() {}
    }

    const sent = sendSystemNotification(
      { title: 'Fajr in 15 min', body: 'Damascus', tag: 'test-1' },
      { win: { Notification: FakeNotification, focus: vi.fn() }, nav: { userAgent: 'Chrome' } },
    );

    expect(sent).toBe(true);
    expect(ctorSpy).toHaveBeenCalledWith(
      'Fajr in 15 min',
      expect.objectContaining({ body: 'Damascus', tag: 'test-1' }),
    );
  });
});

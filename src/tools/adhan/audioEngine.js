import { getAdhanTrackForPrayer } from '../../brain/data/adhan/muadhinCatalog.js';

// 44-byte silent PCM WAV used solely to unlock HTMLAudioElement on first user gesture (0 network cost)
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

function clampVolume(value, fallback = 0.85) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(1, Math.max(0, num));
}

function isSaveDataEnabled() {
  if (typeof navigator === 'undefined') return false;
  return Boolean(navigator.connection && navigator.connection.saveData);
}

function defaultCreateAudio() {
  if (typeof Audio === 'undefined') return null;
  const audio = new Audio();
  audio.preload = 'none';
  audio.playsInline = true;
  return audio;
}

export function createAdhanAudioEngine({ createAudio = defaultCreateAudio } = {}) {
  let audioEl = null;
  let unlocked = false;
  let playToken = 0;
  let previewTimerId = null;
  let preloadedSrc = null;
  const listeners = new Set();

  let snapshot = Object.freeze({
    status: 'idle', // 'idle' | 'loading' | 'playing' | 'blocked' | 'error'
    mode: null, // 'adhan' | 'preview' | null
    muadhinId: null,
    prayerKey: null,
    isFajrTrack: false,
    src: null,
    unlocked: false,
    errorCode: null,
  });

  const emit = (patch) => {
    snapshot = Object.freeze({ ...snapshot, ...patch });
    listeners.forEach((listener) => listener());
  };

  const clearPreviewTimer = () => {
    if (previewTimerId !== null) {
      clearTimeout(previewTimerId);
      previewTimerId = null;
    }
  };

  const ensureAudioElement = () => {
    if (!audioEl) {
      audioEl = createAudio();
      if (audioEl && typeof audioEl.addEventListener === 'function') {
        audioEl.addEventListener('ended', () => {
          clearPreviewTimer();
          if (snapshot.status === 'playing' || snapshot.status === 'loading') {
            emit({
              status: 'idle',
              mode: null,
              prayerKey: null,
              errorCode: null,
            });
          }
        });

        audioEl.addEventListener('error', () => {
          clearPreviewTimer();
          if (snapshot.status === 'playing' || snapshot.status === 'loading') {
            emit({
              status: 'error',
              errorCode: 'MEDIA_LOAD_FAILED',
            });
          }
        });
      }
    }
    return audioEl;
  };

  const stop = () => {
    playToken += 1;
    clearPreviewTimer();
    if (audioEl) {
      try {
        audioEl.pause();
        audioEl.currentTime = 0;
      } catch {
        // Ignore media reset errors when audio element is uninitialized
      }
    }
    emit({
      status: 'idle',
      mode: null,
      muadhinId: null,
      prayerKey: null,
      isFajrTrack: false,
      src: null,
      errorCode: null,
    });
  };

  const setVolume = (volume) => {
    const next = clampVolume(volume);
    if (audioEl) {
      audioEl.volume = next;
    }
    return next;
  };

  const unlock = async () => {
    if (unlocked) return true;
    const el = ensureAudioElement();
    if (!el) return false;

    // Do not interrupt active playback
    if (snapshot.status === 'playing' || snapshot.status === 'loading') {
      unlocked = true;
      emit({ unlocked: true });
      return true;
    }

    const prevMuted = el.muted;
    const prevSrc = el.src;
    try {
      el.muted = true;
      el.src = SILENT_WAV_DATA_URI;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        await playPromise;
      }
      el.pause();
      el.currentTime = 0;
      el.muted = prevMuted;
      if (prevSrc && prevSrc !== SILENT_WAV_DATA_URI) {
        el.src = prevSrc;
      }
      unlocked = true;
      emit({ unlocked: true });
      return true;
    } catch {
      el.muted = prevMuted;
      return false;
    }
  };

  const preloadTrack = ({ muadhinId, prayerKey = 'dhuhr' } = {}) => {
    if (isSaveDataEnabled()) return false;
    if (snapshot.status === 'playing' || snapshot.status === 'loading') return false;

    const el = ensureAudioElement();
    if (!el) return false;

    const { src } = getAdhanTrackForPrayer(muadhinId, prayerKey);
    if (preloadedSrc === src) return true;

    try {
      el.preload = 'auto';
      el.src = src;
      if (typeof el.load === 'function') el.load();
      preloadedSrc = src;
      return true;
    } catch {
      return false;
    }
  };

  const startPlayback = async ({
    mode,
    muadhinId,
    prayerKey = 'dhuhr',
    volume = 0.85,
    maxDurationMs = null,
  }) => {
    const el = ensureAudioElement();
    const track = getAdhanTrackForPrayer(muadhinId, prayerKey);

    if (!el) {
      emit({
        status: 'error',
        mode,
        muadhinId: track.muadhin.id,
        prayerKey,
        isFajrTrack: track.isFajrTrack,
        src: track.src,
        errorCode: 'AUDIO_UNSUPPORTED',
      });
      return { status: 'error', track, errorCode: 'AUDIO_UNSUPPORTED' };
    }

    const token = ++playToken;
    clearPreviewTimer();

    try {
      el.pause();
      el.currentTime = 0;
    } catch {
      // Safe reset before switching source
    }

    el.muted = false;
    el.volume = clampVolume(volume);
    el.preload = 'auto';
    el.src = track.src;

    emit({
      status: 'loading',
      mode,
      muadhinId: track.muadhin.id,
      prayerKey,
      isFajrTrack: track.isFajrTrack,
      src: track.src,
      errorCode: null,
    });

    try {
      const playResult = el.play();
      if (playResult && typeof playResult.then === 'function') {
        await playResult;
      }

      if (token !== playToken) {
        return { status: 'cancelled', track };
      }

      unlocked = true;
      emit({
        status: 'playing',
        mode,
        muadhinId: track.muadhin.id,
        prayerKey,
        isFajrTrack: track.isFajrTrack,
        src: track.src,
        unlocked: true,
        errorCode: null,
      });

      if (Number.isFinite(maxDurationMs) && maxDurationMs > 0) {
        previewTimerId = setTimeout(() => {
          if (token === playToken) {
            stop();
          }
        }, maxDurationMs);
      }

      return { status: 'playing', track };
    } catch (error) {
      if (token !== playToken) {
        return { status: 'cancelled', track };
      }

      const errorName = error && typeof error === 'object' ? String(error.name || '') : '';
      const isAutoplayBlocked = errorName === 'NotAllowedError';

      emit({
        status: isAutoplayBlocked ? 'blocked' : 'error',
        mode,
        muadhinId: track.muadhin.id,
        prayerKey,
        isFajrTrack: track.isFajrTrack,
        src: track.src,
        errorCode: isAutoplayBlocked ? 'AUTOPLAY_BLOCKED' : 'MEDIA_LOAD_FAILED',
      });

      return {
        status: isAutoplayBlocked ? 'blocked' : 'error',
        track,
        errorCode: isAutoplayBlocked ? 'AUTOPLAY_BLOCKED' : 'MEDIA_LOAD_FAILED',
      };
    }
  };

  const playAdhan = ({ muadhinId, prayerKey, volume = 0.85 }) =>
    startPlayback({
      mode: 'adhan',
      muadhinId,
      prayerKey,
      volume,
      maxDurationMs: null,
    });

  const playPreview = ({
    muadhinId,
    prayerKey = 'dhuhr',
    volume = 0.85,
    maxDurationMs = 12_000,
  }) =>
    startPlayback({
      mode: 'preview',
      muadhinId,
      prayerKey,
      volume,
      maxDurationMs,
    });

  const subscribe = (listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const getSnapshot = () => snapshot;

  return {
    unlock,
    preloadTrack,
    playAdhan,
    playPreview,
    stop,
    setVolume,
    subscribe,
    getSnapshot,
  };
}

export const adhanAudioEngine = createAdhanAudioEngine();

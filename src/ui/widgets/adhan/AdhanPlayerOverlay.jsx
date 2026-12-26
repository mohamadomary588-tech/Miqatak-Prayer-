import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Play,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getMuadhinById } from '@brain/data/adhan/muadhinCatalog.js';
import { useTranslation } from '@brain/i18n/useTranslation.js';

function formatTemplate(template, vars) {
  let out = String(template || '');
  for (const [key, val] of Object.entries(vars)) {
    out = out.replaceAll(`{${key}}`, String(val));
  }
  return out;
}

export function AdhanPlayerOverlay({
  session,
  audioState,
  locale,
  volume,
  onVolumeChange,
  onPlayNow,
  onStop,
}) {
  const { t } = useTranslation();

  if (!session || typeof document === 'undefined') return null;

  const isAr = locale === 'ar';
  const muadhin = getMuadhinById(audioState.muadhinId || session.muadhinId);
  const prayerName = t(`prayers.${session.prayerKey}`);
  const headline = formatTemplate(t('adhan.nowPlayingTitle'), {
    prayer: prayerName,
  });

  const isBlocked = audioState.status === 'blocked';
  const isError = audioState.status === 'error';
  const isLoading = audioState.status === 'loading';
  const isPlaying = audioState.status === 'playing';
  const volumePercent = Math.round((Number(volume) || 0) * 100);

  return createPortal(
    <aside
      role="region"
      aria-label={headline}
      aria-live="assertive"
      className="pointer-events-auto fixed inset-x-3 bottom-4 z-50 sm:inset-x-auto sm:inset-e-5 sm:bottom-5 sm:w-[25rem]"
    >
      <div className="overflow-hidden rounded-3xl border border-accent-emerald/45 bg-surface text-ink-primary shadow-2xl">
        <div
          style={{ background: 'var(--mq-nav-top-bg)' }}
          className="flex items-start justify-between gap-3 border-b border-white/10 px-4 py-3.5 text-white"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B869]/40 bg-[#E5B869]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E5B869]">
                {isPlaying && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2DD4BF] motion-safe:animate-pulse" />
                )}
                <span>{t('adhan.nowPlayingBadge')}</span>
              </span>
              {audioState.isFajrTrack && (
                <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/90">
                  {t('adhan.fajrTrackNote')}
                </span>
              )}
            </div>
            <h3 className="mt-1.5 text-base font-bold leading-snug text-white">
              {headline}
            </h3>
            <p className="mq-tabular mt-0.5 text-xs text-white/75">
              {session.formattedTime} · {session.cityName}
            </p>
          </div>

          <button
            type="button"
            onClick={onStop}
            aria-label={t('adhan.dismiss')}
            className="touch-manipulation inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3.5 p-4">
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-border-subtle bg-surface-elevated px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-ink-primary">
                {isAr ? muadhin.name.ar : muadhin.name.en}
              </p>
              <p className="truncate text-[11px] text-ink-muted">
                {isAr ? muadhin.origin.ar : muadhin.origin.en}
              </p>
            </div>
            <span className="shrink-0 text-[11px] font-semibold text-accent-emerald">
              {isLoading
                ? t('adhan.loadingAudio')
                : isPlaying
                  ? t('adhan.playingAudio')
                  : ''}
            </span>
          </div>

          {isBlocked && (
            <div className="space-y-2.5 rounded-2xl border border-accent-gold/40 bg-accent-gold/10 p-3">
              <p className="text-xs font-bold text-ink-primary">
                {t('adhan.autoplayBlockedTitle')}
              </p>
              <p className="text-[11px] leading-relaxed text-ink-secondary">
                {t('adhan.autoplayBlockedDesc')}
              </p>
              <button
                type="button"
                onClick={onPlayNow}
                className="touch-manipulation inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent-emerald px-4 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{t('adhan.tapToPlay')}</span>
              </button>
            </div>
          )}

          {isError && (
            <div className="space-y-2.5 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-ink-primary">
                    {t('adhan.audioErrorTitle')}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-ink-secondary">
                    {t('adhan.audioErrorDesc')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onPlayNow}
                className="touch-manipulation inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface-elevated px-3.5 py-2 text-xs font-bold text-ink-primary transition-colors hover:border-accent-emerald/50"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('adhan.retryAudio')}</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface-elevated text-ink-secondary">
              {volumePercent === 0 ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-accent-emerald" aria-hidden="true" />
              )}
            </span>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={volumePercent}
              aria-label={t('adhan.volumeLabel')}
              onChange={(event) => onVolumeChange(Number(event.target.value) / 100)}
              className="h-2 flex-1 cursor-pointer accent-accent-emerald"
            />
            <button
              type="button"
              onClick={onStop}
              className="touch-manipulation inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated px-3.5 py-2 text-xs font-bold text-ink-primary transition-colors hover:border-rose-400/50 hover:text-rose-400 focus-visible:outline-2 focus-visible:outline-accent-emerald"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{t('adhan.stopAdhan')}</span>
            </button>
          </div>
        </div>
      </div>
    </aside>,
    document.body,
  );
}

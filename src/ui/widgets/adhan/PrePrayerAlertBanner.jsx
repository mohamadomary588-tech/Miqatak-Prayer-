import { createPortal } from 'react-dom';
import { BellRing, Clock, X } from 'lucide-react';
import { useTranslation } from '@brain/i18n/useTranslation.js';

function formatTemplate(template, vars) {
  let out = String(template || '');
  for (const [key, val] of Object.entries(vars)) {
    out = out.replaceAll(`{${key}}`, String(val));
  }
  return out;
}

export function PrePrayerAlertBanner({
  alert,
  remainingMinutes,
  formattedTime,
  cityName,
  onDismiss,
}) {
  const { t } = useTranslation();

  if (!alert || typeof document === 'undefined') return null;

  const prayerName = t(`prayers.${alert.prayerKey}`);
  const safeMinutes = Math.max(1, Number(remainingMinutes) || alert.leadMinutes || 15);
  const titleText = formatTemplate(t('adhan.preBannerTitle'), {
    prayer: prayerName,
    minutes: safeMinutes,
  });
  const subtitleText = formatTemplate(t('adhan.preBannerSubtitle'), {
    time: formattedTime,
    city: cityName,
  });

  return createPortal(
    <aside
      role="status"
      aria-live="polite"
      className="pointer-events-auto fixed inset-x-3 bottom-4 z-40 sm:inset-x-auto sm:inset-e-5 sm:bottom-5 sm:w-[23rem]"
    >
      <div className="flex items-start gap-3 rounded-2xl border border-accent-gold/40 bg-surface/95 p-4 text-ink-primary shadow-2xl backdrop-blur-md">
        <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent-gold/30 bg-accent-gold/15 text-accent-gold">
          <BellRing className="h-5 w-5" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-accent-gold">
            {t('adhan.preBannerBadge')}
          </p>
          <p className="mt-0.5 text-sm font-bold leading-snug text-ink-primary">
            {titleText}
          </p>
          <p className="mq-tabular mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
            <Clock className="h-3.5 w-3.5 shrink-0 text-accent-emerald" aria-hidden="true" />
            <span className="truncate">{subtitleText}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label={t('adhan.dismiss')}
          className="touch-manipulation inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-elevated text-ink-secondary transition-colors hover:border-accent-emerald/40 hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-accent-emerald"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </aside>,
    document.body,
  );
}

import { useCallback, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  BellRing,
  CalendarDays,
  Check,
  Clock,
  Plane,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CALCULATION_METHODS, MADHABS } from '@brain/config/prayerConfig.js';
import { useTranslation } from '@brain/i18n/useTranslation.js';
import {
  setCalculationMethod,
  setHijriOffset,
  setMadhab,
  setTimeFormat,
} from '@brain/store/slices/preferencesSlice.js';
import { closeSettingsModal } from '@brain/store/slices/uiSlice.js';
import { adhanAudioEngine } from '@tools/adhan/audioEngine.js';
import { HIJRI_OFFSETS } from '@tools/schemas/stateSchemas.js';
import { useOverlayBehavior } from '@ui/primitives/useOverlayBehavior.js';
import { AdhanSettingsPanel } from '@ui/widgets/adhan/AdhanSettingsPanel.jsx';
import { OfflineTravelPanel } from '@ui/widgets/offline/OfflineTravelPanel.jsx';

export function QuickSettingsModal() {
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const open = useSelector((state) => state.ui.settingsModalOpen);
  const calculationMethod = useSelector((state) => state.preferences.calculationMethod);
  const madhab = useSelector((state) => state.preferences.madhab);
  const timeFormat = useSelector((state) => state.preferences.timeFormat);
  const hijriOffset = useSelector((state) => state.preferences.hijriOffset);

  const [activeTab, setActiveTab] = useState('calculation');

  const titleId = useId();
  const descId = useId();
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);

  const stopPreviewIfRunning = useCallback(() => {
    if (adhanAudioEngine.getSnapshot().mode === 'preview') {
      adhanAudioEngine.stop();
    }
  }, []);

  const handleClose = useCallback(() => {
    stopPreviewIfRunning();
    dispatch(closeSettingsModal());
  }, [dispatch, stopPreviewIfRunning]);

  const handleTabChange = useCallback(
    (nextTab) => {
      if (nextTab !== 'adhan') {
        stopPreviewIfRunning();
      }
      setActiveTab(nextTab);
    },
    [stopPreviewIfRunning],
  );

  useOverlayBehavior({
    open,
    onClose: handleClose,
    panelRef,
    initialFocusRef: closeBtnRef,
  });

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      data-open={open ? 'true' : 'false'}
      aria-hidden={!open}
      inert={!open}
      className="mq-overlay-root fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={handleClose}
        aria-hidden="true"
        className="mq-overlay-scrim fixed inset-0 bg-black/55"
      />

      <div
        ref={panelRef}
        id="mq-settings-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="mq-modal-panel relative z-10 flex max-h-[min(92dvh,46rem)] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-border-subtle bg-surface text-ink-primary"
      >
        <div
          style={{ background: 'var(--mq-nav-top-bg)' }}
          className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4 text-white"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#E5B869]">
              <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id={titleId} className="text-base font-bold leading-snug text-white sm:text-lg">
                {t('settings.title')}
              </h2>
              <p id={descId} className="mt-0.5 text-xs text-white/70">
                {t('settings.subtitle')}
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            aria-label={t('a11y.closeMenu')}
            onClick={handleClose}
            className="touch-manipulation inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label={t('settings.title')}
          className="grid grid-cols-3 gap-1.5 border-b border-border-subtle bg-surface-elevated/60 px-4 py-2.5 sm:gap-2 sm:px-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'calculation'}
            onClick={() => handleTabChange('calculation')}
            className={`touch-manipulation inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
              activeTab === 'calculation'
                ? 'border-accent-emerald bg-accent-emerald/14 text-accent-emerald'
                : 'border-transparent text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{t('settings.tabCalculation')}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'adhan'}
            onClick={() => handleTabChange('adhan')}
            className={`touch-manipulation inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
              activeTab === 'adhan'
                ? 'border-accent-emerald bg-accent-emerald/14 text-accent-emerald'
                : 'border-transparent text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{t('settings.tabAdhan')}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'offline'}
            onClick={() => handleTabChange('offline')}
            className={
              'touch-manipulation inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ' +
              (activeTab === 'offline'
                ? 'border-accent-emerald bg-accent-emerald/14 text-accent-emerald'
                : 'border-transparent text-ink-secondary hover:text-ink-primary')
            }
          >
            <Plane className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{t('settings.tabOffline')}</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-6">
          {activeTab === 'calculation' ? (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="mq-calc-method"
                  className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
                >
                  {t('settings.method')}
                </label>
                <select
                  id="mq-calc-method"
                  value={calculationMethod}
                  onChange={(event) => dispatch(setCalculationMethod(event.target.value))}
                  className="h-11 w-full rounded-xl border border-border-subtle bg-surface-elevated px-3.5 text-sm font-medium text-ink-primary transition-colors focus:border-accent-emerald focus:outline-none"
                >
                  {CALCULATION_METHODS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {t(m.labelKey)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  {t('settings.madhab')}
                </span>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {MADHABS.map((item) => {
                    const selected = madhab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => dispatch(setMadhab(item.id))}
                        className={`touch-manipulation flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-start text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                          selected
                            ? 'border-accent-emerald bg-accent-emerald/14 text-accent-emerald'
                            : 'border-border-subtle bg-surface-elevated text-ink-secondary hover:border-accent-emerald/40 hover:text-ink-primary'
                        }`}
                      >
                        <span className="min-w-0 leading-snug">{t(item.labelKey)}</span>
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? 'border-accent-emerald bg-accent-emerald text-white'
                              : 'border-border-subtle'
                          }`}
                        >
                          {selected && <Check className="h-2.5 w-2.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <Clock className="h-3.5 w-3.5 text-accent-gold" aria-hidden="true" />
                  <span>{t('settings.timeFormat')}</span>
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: '12h', label: t('settings.format12h') },
                    { id: '24h', label: t('settings.format24h') },
                  ].map((opt) => {
                    const selected = timeFormat === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => dispatch(setTimeFormat(opt.id))}
                        className={`touch-manipulation flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                          selected
                            ? 'border-accent-emerald bg-accent-emerald/14 text-accent-emerald'
                            : 'border-border-subtle bg-surface-elevated text-ink-secondary hover:border-accent-emerald/40 hover:text-ink-primary'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <CalendarDays className="h-3.5 w-3.5 text-accent-emerald" aria-hidden="true" />
                  <span>{t('settings.hijriOffset')}</span>
                </span>
                <p className="mb-2.5 text-xs text-ink-muted">{t('settings.hijriOffsetHint')}</p>
                <div className="grid grid-cols-5 gap-2">
                  {HIJRI_OFFSETS.map((offset) => {
                    const selected = hijriOffset === offset;
                    const display = offset > 0 ? `+${offset}` : String(offset);
                    return (
                      <button
                        key={offset}
                        type="button"
                        aria-pressed={selected}
                        aria-label={offset === 0 ? t('settings.hijriDefault') : display}
                        onClick={() => dispatch(setHijriOffset(offset))}
                        className={`mq-tabular touch-manipulation flex h-10 items-center justify-center rounded-xl border text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                          selected
                            ? 'border-accent-emerald bg-accent-emerald/14 text-accent-emerald'
                            : 'border-border-subtle bg-surface-elevated text-ink-secondary hover:border-accent-emerald/40 hover:text-ink-primary'
                        }`}
                      >
                        {display}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : activeTab === 'adhan' ? (
            <AdhanSettingsPanel />
          ) : (
            <OfflineTravelPanel />
          )}
        </div>

        <div className="flex items-center justify-end border-t border-border-subtle bg-surface-elevated/60 px-6 py-3.5">
          <button
            type="button"
            onClick={handleClose}
            className="touch-manipulation rounded-xl bg-accent-emerald px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
          >
            {t('settings.done')}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

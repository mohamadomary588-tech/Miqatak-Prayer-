import { Link } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { Check, ChevronDown, Globe, Settings } from 'lucide-react';
import { useTranslation } from '@brain/i18n/useTranslation.js';
import { setLocale } from '@brain/store/slices/preferencesSlice.js';
import { openSettingsModal } from '@brain/store/slices/uiSlice.js';
import { BrandMark } from '@ui/primitives/BrandMark.jsx';
import { DisclosureDropdown } from '@ui/primitives/DisclosureDropdown.jsx';
import { LocationSearchBox } from './LocationSearchBox.jsx';

export function NavbarUtilityBar() {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const locale = useSelector((state) => state.preferences.locale);
  const settingsModalOpen = useSelector((state) => state.ui.settingsModalOpen);

  return (
    <div
      style={{ background: 'var(--mq-nav-top-bg)' }}
      className="border-b border-white/10 text-white"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:flex-nowrap sm:px-6">
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-2.5 rounded-lg py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
        >
          <BrandMark className="h-8 w-8 shrink-0" />
          <span className="text-lg font-bold tracking-tight text-white">
            {t('brand.name')}
          </span>
        </Link>

        <div className="order-3 flex w-full justify-center sm:order-2 sm:w-auto sm:flex-1 sm:px-4">
          <LocationSearchBox />
        </div>

        <div className="order-2 flex shrink-0 items-center gap-2 sm:order-3">
          <button
            type="button"
            aria-label={t('a11y.openSettings')}
            aria-expanded={settingsModalOpen}
            aria-controls="mq-settings-modal"
            onClick={() => dispatch(openSettingsModal())}
            className="touch-manipulation inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white/85 transition-colors hover:bg-white/16 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>

          <DisclosureDropdown
            align="end"
            triggerAriaLabel={t('a11y.selectLanguage')}
            triggerClassName="touch-manipulation inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 text-xs font-semibold text-white/90 transition-colors hover:bg-white/16 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
            panelClassName="w-36 overflow-hidden rounded-xl border border-border-subtle bg-surface p-1 shadow-xl"
            renderTrigger={({ open }) => (
              <>
                <Globe className="h-3.5 w-3.5 text-[#E5B869]" aria-hidden="true" />
                <span>{t('language.short')}</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 text-white/70 transition-transform duration-150 ${
                    open ? 'rotate-180' : ''
                  }`}
                />
              </>
            )}
          >
            {({ close }) => (
              <ul className="space-y-0.5">
                {[
                  { id: 'en', label: t('language.english') },
                  { id: 'ar', label: t('language.arabic') },
                ].map((opt) => {
                  const selected = locale === opt.id;
                  return (
                    <li key={opt.id}>
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(setLocale(opt.id));
                          close();
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                          selected
                            ? 'bg-accent-emerald/15 text-accent-emerald'
                            : 'text-ink-primary hover:bg-surface-elevated'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </DisclosureDropdown>
        </div>
      </div>
    </div>
  );
}

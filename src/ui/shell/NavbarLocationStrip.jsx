import { useSyncExternalStore } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Monitor,
  Moon,
  Sun,
} from 'lucide-react';
import { useTranslation } from '@brain/i18n/useTranslation.js';
import {
  selectPinnedCities,
  setStripPage,
} from '@brain/store/slices/locationsSlice.js';
import { setTheme } from '@brain/store/slices/preferencesSlice.js';
import { DisclosureDropdown } from '@ui/primitives/DisclosureDropdown.jsx';
import { QuickLocationCard } from './QuickLocationCard.jsx';

function subscribeViewport(callback) {
  if (typeof window === 'undefined') return () => {};
  const mqLg = window.matchMedia('(min-width: 1024px)');
  const mqSm = window.matchMedia('(min-width: 640px)');
  mqLg.addEventListener('change', callback);
  mqSm.addEventListener('change', callback);
  return () => {
    mqLg.removeEventListener('change', callback);
    mqSm.removeEventListener('change', callback);
  };
}

function getViewportPageSize() {
  if (typeof window === 'undefined') return 4;
  if (window.matchMedia('(min-width: 1024px)').matches) return 4;
  if (window.matchMedia('(min-width: 640px)').matches) return 2;
  return 1;
}

const THEME_OPTIONS = [
  { id: 'light', icon: Sun, labelKey: 'theme.light' },
  { id: 'dark', icon: Moon, labelKey: 'theme.dark' },
  { id: 'system', icon: Monitor, labelKey: 'theme.system' },
];

export function NavbarLocationStrip() {
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const activeCityId = useSelector((state) => state.locations.activeCityId);
  const pinnedCities = useSelector(selectPinnedCities);
  const stripPage = useSelector((state) => state.locations.stripPage);
  const theme = useSelector((state) => state.preferences.theme);

  const pageSize = useSyncExternalStore(
    subscribeViewport,
    getViewportPageSize,
    () => 4,
  );

  const totalPages = Math.max(1, Math.ceil(pinnedCities.length / pageSize));
  const safePage = Math.min(stripPage, totalPages - 1);
  const visibleCities = pinnedCities.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize,
  );

  const ActiveThemeIcon =
    THEME_OPTIONS.find((opt) => opt.id === theme)?.icon ?? Moon;

  return (
    <section
      aria-label={t('a11y.quickLocations')}
      style={{ background: 'var(--mq-strip-bg)' }}
      className="border-b border-border-subtle"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:gap-3">
        <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleCities.map((city) => (
            <QuickLocationCard
              key={city.id}
              city={city}
              isActive={city.id === activeCityId}
            />
          ))}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 lg:justify-end">
          <div className="mq-glass-card inline-flex h-10 items-center gap-1 rounded-full px-1.5">
            <button
              type="button"
              disabled={totalPages <= 1}
              aria-label={t('a11y.previousLocations')}
              onClick={() =>
                dispatch(setStripPage((safePage - 1 + totalPages) % totalPages))
              }
              className="touch-manipulation inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-accent-emerald/12 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </button>

            <span className="mq-tabular min-w-9 text-center text-xs font-semibold text-ink-secondary">
              {safePage + 1}/{totalPages}
            </span>

            <button
              type="button"
              disabled={totalPages <= 1}
              aria-label={t('a11y.nextLocations')}
              onClick={() =>
                dispatch(setStripPage((safePage + 1) % totalPages))
              }
              className="touch-manipulation inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-accent-emerald/12 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </button>
          </div>

          <DisclosureDropdown
            align="end"
            triggerAriaLabel={t('a11y.selectTheme')}
            triggerClassName="mq-glass-card touch-manipulation inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
            panelClassName="w-36 overflow-hidden rounded-xl border border-border-subtle bg-surface p-1 shadow-xl"
            renderTrigger={({ open }) => (
              <>
                <ActiveThemeIcon
                  className="h-3.5 w-3.5 text-accent-gold"
                  aria-hidden="true"
                />
                <span>{t('theme.label')}</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 text-ink-muted transition-transform duration-150 ${
                    open ? 'rotate-180' : ''
                  }`}
                />
              </>
            )}
          >
            {({ close }) => (
              <ul className="space-y-0.5">
                {THEME_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = theme === opt.id;
                  return (
                    <li key={opt.id}>
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(setTheme(opt.id));
                          close();
                        }}
                        className={`touch-manipulation flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                          selected
                            ? 'bg-accent-emerald/15 text-accent-emerald'
                            : 'text-ink-primary hover:bg-surface-elevated'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t(opt.labelKey)}</span>
                        </span>
                        {selected && (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </DisclosureDropdown>
        </div>
      </div>
    </section>
  );
}

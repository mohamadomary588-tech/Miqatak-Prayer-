import { useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { NavLink } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { Globe, MapPin, Settings, SlidersHorizontal, Trash2, X } from 'lucide-react';
import {
  PRIMARY_NAV_LINKS,
  TALK_DROPDOWN_LINKS,
  TOOLS_DROPDOWN_LINKS,
} from '@brain/config/prayerConfig.js';
import { useTranslation } from '@brain/i18n/useTranslation.js';
import {
  selectActiveCity,
  selectPinnedCities,
  setActiveCity,
  togglePinCity,
} from '@brain/store/slices/locationsSlice.js';
import { closeDrawer, openSettingsModal } from '@brain/store/slices/uiSlice.js';
import { resolveCalculationMethod } from '@tools/prayer/prayerEngine.js';
import { BrandMark } from '@ui/primitives/BrandMark.jsx';
import { useOverlayBehavior } from '@ui/primitives/useOverlayBehavior.js';

function DrawerNavSection({ title, links, muted = false, onNavigate, t }) {
  return (
    <div>
      <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        {title}
      </p>
      <ul className="space-y-1">
        {links.map((item) => (
          <li key={item.id}>
            <NavLink
              to={item.to}
              end={item.to === '/'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `block rounded-xl px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                  isActive
                    ? 'bg-accent-emerald/14 text-accent-emerald ring-1 ring-accent-emerald/25'
                    : muted
                      ? 'text-ink-secondary hover:bg-surface-elevated hover:text-ink-primary'
                      : 'text-ink-primary hover:bg-surface-elevated'
                }`
              }
            >
              {t(item.labelKey)}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function NavigationDrawer() {
  const dispatch = useDispatch();
  const { t, locale } = useTranslation();

  const open = useSelector((state) => state.ui.drawerOpen);
  const settingsModalOpen = useSelector((state) => state.ui.settingsModalOpen);
  const calculationMethod = useSelector((state) => state.preferences.calculationMethod);
  const madhab = useSelector((state) => state.preferences.madhab);
  const activeCity = useSelector(selectActiveCity);
  const pinnedCities = useSelector(selectPinnedCities);

  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);

  const handleClose = useCallback(() => {
    dispatch(closeDrawer());
  }, [dispatch]);

  useOverlayBehavior({
    open,
    onClose: handleClose,
    panelRef,
    initialFocusRef: closeBtnRef,
    suppressRestoreFocus: settingsModalOpen,
  });

  if (typeof document === 'undefined') return null;

  const resolvedMethod = resolveCalculationMethod(
    calculationMethod,
    activeCity.defaultMethod,
  );
  const methodDisplay =
    calculationMethod === 'Auto'
      ? `${t('methods.Auto')} · ${t(`methods.${resolvedMethod}`)}`
      : t(`methods.${calculationMethod}`);

  return createPortal(
    <div
      data-open={open ? 'true' : 'false'}
      aria-hidden={!open}
      inert={!open}
      className="mq-overlay-root fixed inset-0 z-50 flex"
    >
      <div
        onClick={handleClose}
        aria-hidden="true"
        className="mq-overlay-scrim fixed inset-0 bg-black/55"
      />

      <aside
        ref={panelRef}
        id="mq-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={t('drawer.navigation')}
        className="mq-drawer-panel relative z-10 flex h-full w-[min(86vw,21rem)] flex-col border-e border-border-subtle bg-surface text-ink-primary"
      >
        <div
          style={{ background: 'var(--mq-nav-top-bg)' }}
          className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 text-white"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandMark className="h-7 w-7 shrink-0" />
            <div className="min-w-0">
              <span className="block truncate text-base font-bold leading-tight">
                {t('brand.name')}
              </span>
              <span className="block truncate text-[11px] text-white/65">
                {t('brand.tagline')}
              </span>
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

        <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain p-4">
          <nav aria-label={t('drawer.navigation')} className="space-y-5">
            <DrawerNavSection
              title={t('drawer.navigation')}
              links={PRIMARY_NAV_LINKS}
              onNavigate={handleClose}
              t={t}
            />
            <DrawerNavSection
              title={t('nav.featuresTools')}
              links={TOOLS_DROPDOWN_LINKS}
              muted
              onNavigate={handleClose}
              t={t}
            />
            <DrawerNavSection
              title={t('nav.talkToUs')}
              links={TALK_DROPDOWN_LINKS}
              muted
              onNavigate={handleClose}
              t={t}
            />
          </nav>

          <div className="rounded-2xl border border-border-subtle bg-surface-elevated p-3.5">
            <div className="mb-2.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <SlidersHorizontal
                className="h-3.5 w-3.5 text-accent-gold"
                aria-hidden="true"
              />
              <span>{t('drawer.calculationSummary')}</span>
            </div>
            <dl className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="shrink-0 text-ink-muted">
                  {t('drawer.methodLabel')}
                </dt>
                <dd
                  title={methodDisplay}
                  className="truncate text-end font-semibold text-ink-primary"
                >
                  {methodDisplay}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="shrink-0 text-ink-muted">
                  {t('drawer.madhabLabel')}
                </dt>
                <dd className="truncate text-end font-semibold text-ink-primary">
                  {t(`madhabs.${madhab}`)}
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              {t('drawer.pinnedCities')} ({pinnedCities.length})
            </p>
            <ul className="space-y-1">
              {pinnedCities.map((city) => {
                const isActive = city.id === activeCity.id;
                const isGlobal = city.source === 'global';
                const subtitle = [city.admin1?.[locale], city.country[locale]]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <li
                    key={city.id}
                    className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-surface-elevated"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(setActiveCity(city.id));
                        handleClose();
                      }}
                      className="touch-manipulation flex min-w-0 flex-1 items-center gap-2 text-start focus-visible:outline-2 focus-visible:outline-accent-emerald"
                    >
                      {isGlobal ? (
                        <Globe
                          aria-hidden="true"
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive ? 'text-accent-emerald' : 'text-accent-gold'
                          }`}
                        />
                      ) : (
                        <MapPin
                          aria-hidden="true"
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive ? 'text-accent-emerald' : 'text-ink-muted'
                          }`}
                        />
                      )}
                      <span className="min-w-0">
                        <span
                          className={`block truncate text-sm ${
                            isActive
                              ? 'font-semibold text-accent-emerald'
                              : 'text-ink-primary'
                          }`}
                        >
                          {city.name[locale]}
                        </span>
                        <span className="block truncate text-[11px] text-ink-muted">
                          {subtitle}
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={pinnedCities.length <= 1}
                      aria-label={`${t('search.unpinAction')} ${city.name[locale]}`}
                      onClick={() => dispatch(togglePinCity(city.id))}
                      className="touch-manipulation inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-red-500/10 hover:text-red-500 focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="border-t border-border-subtle bg-surface p-3.5">
          <button
            type="button"
            onClick={() => dispatch(openSettingsModal())}
            className="touch-manipulation flex w-full items-center justify-center gap-2 rounded-xl bg-accent-emerald px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            <span>{t('drawer.openFullSettings')}</span>
          </button>
        </div>
      </aside>
    </div>,
    document.body,
  );
}

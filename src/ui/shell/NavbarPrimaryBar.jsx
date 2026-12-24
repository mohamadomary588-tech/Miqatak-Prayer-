import { Link, NavLink, useLocation } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertTriangle,
  BookOpenCheck,
  CalendarDays,
  ChevronDown,
  Compass,
  Info,
  Menu,
  MessageSquare,
  MoonStar,
  Sparkles,
} from 'lucide-react';
import {
  PRIMARY_NAV_LINKS,
  TALK_DROPDOWN_LINKS,
  TOOLS_DROPDOWN_LINKS,
} from '@brain/config/prayerConfig.js';
import { useTranslation } from '@brain/i18n/useTranslation.js';
import { openDrawer } from '@brain/store/slices/uiSlice.js';
import { DisclosureDropdown } from '@ui/primitives/DisclosureDropdown.jsx';

const TOOL_ICONS = {
  qibla: Compass,
  tasbih: Sparkles,
  dua: BookOpenCheck,
  sunnah: MoonStar,
  timetable: CalendarDays,
};

const TALK_ICONS = {
  contact: MessageSquare,
  report: AlertTriangle,
  about: Info,
};

export function NavbarPrimaryBar() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const drawerOpen = useSelector((state) => state.ui.drawerOpen);

  const isToolsActive = TOOLS_DROPDOWN_LINKS.some((item) => pathname.startsWith(item.to));
  const isTalkActive = TALK_DROPDOWN_LINKS.some((item) => pathname.startsWith(item.to));

  return (
    <div
      style={{ backgroundColor: 'var(--mq-nav-sub-bg)' }}
      className="border-b border-white/10 text-white"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 sm:px-6">
        <button
          type="button"
          aria-label={t('a11y.openMenu')}
          aria-expanded={drawerOpen}
          aria-controls="mq-nav-drawer"
          onClick={() => dispatch(openDrawer())}
          className="touch-manipulation inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <span aria-hidden="true" className="hidden h-4 w-px bg-white/15 md:inline-block" />

        <nav
          aria-label={t('a11y.primaryNav')}
          className="hidden flex-1 items-center gap-1 md:flex"
        >
          {PRIMARY_NAV_LINKS.map((item) => (
            <div key={item.id} className="flex items-center gap-1">
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF] ${
                    isActive
                      ? 'bg-[#2DD4BF]/18 text-[#2DD4BF] ring-1 ring-[#2DD4BF]/35'
                      : 'text-white/80 hover:bg-white/8 hover:text-white'
                  }`
                }
              >
                {t(item.labelKey)}
              </NavLink>
              <span aria-hidden="true" className="h-3.5 w-px bg-white/12" />
            </div>
          ))}

          <div className="flex items-center gap-1">
            <DisclosureDropdown
              align="start"
              triggerClassName={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF] ${
                isToolsActive
                  ? 'bg-[#2DD4BF]/18 text-[#2DD4BF] ring-1 ring-[#2DD4BF]/35'
                  : 'text-white/80 hover:bg-white/8 hover:text-white'
              }`}
              panelClassName="w-72 rounded-2xl border border-border-subtle bg-surface p-2 shadow-2xl"
              renderTrigger={({ open }) => (
                <>
                  <span>{t('nav.featuresTools')}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </>
              )}
            >
              {({ close }) => (
                <ul className="space-y-1">
                  {TOOLS_DROPDOWN_LINKS.map((item) => {
                    const Icon = TOOL_ICONS[item.id];
                    const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
                    return (
                      <li key={item.id}>
                        <Link
                          to={item.to}
                          onClick={close}
                          className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                            active
                              ? 'bg-accent-emerald/14 text-accent-emerald'
                              : 'text-ink-primary hover:bg-surface-elevated'
                          }`}
                        >
                          <Icon
                            aria-hidden="true"
                            className="mt-0.5 h-4 w-4 shrink-0 text-accent-gold"
                          />
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold">{t(item.labelKey)}</span>
                            <span className="block text-xs text-ink-muted">{t(item.descKey)}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </DisclosureDropdown>
            <span aria-hidden="true" className="h-3.5 w-px bg-white/12" />
          </div>

          <DisclosureDropdown
            align="start"
            triggerClassName={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF] ${
              isTalkActive
                ? 'bg-[#2DD4BF]/18 text-[#2DD4BF] ring-1 ring-[#2DD4BF]/35'
                : 'text-white/80 hover:bg-white/8 hover:text-white'
            }`}
            panelClassName="w-72 rounded-2xl border border-border-subtle bg-surface p-2 shadow-2xl"
            renderTrigger={({ open }) => (
              <>
                <span>{t('nav.talkToUs')}</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    open ? 'rotate-180' : ''
                  }`}
                />
              </>
            )}
          >
            {({ close }) => (
              <ul className="space-y-1">
                {TALK_DROPDOWN_LINKS.map((item) => {
                  const Icon = TALK_ICONS[item.id];
                  const active = pathname === item.to;
                  return (
                    <li key={item.id}>
                      <Link
                        to={item.to}
                        onClick={close}
                        className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                          active
                            ? 'bg-accent-emerald/14 text-accent-emerald'
                            : 'text-ink-primary hover:bg-surface-elevated'
                        }`}
                      >
                        <Icon
                          aria-hidden="true"
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald"
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold">{t(item.labelKey)}</span>
                          <span className="block text-xs text-ink-muted">{t(item.descKey)}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </DisclosureDropdown>
        </nav>

        <div className="flex flex-1 items-center gap-2 overflow-x-auto md:hidden">
          {PRIMARY_NAV_LINKS.map((item) => (
            <NavLink
              key={item.id}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#2DD4BF]/20 text-[#2DD4BF]'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {t(item.labelKey)}
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
}

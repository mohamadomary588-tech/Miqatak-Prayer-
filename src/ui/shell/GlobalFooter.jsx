import { useId } from "react";
import { Link, NavLink } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { Settings, ShieldCheck, SlidersHorizontal } from "lucide-react";
import {
  APP_VERSION,
  PRIMARY_NAV_LINKS,
  TALK_DROPDOWN_LINKS,
  TOOLS_DROPDOWN_LINKS,
} from "@brain/config/prayerConfig.js";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { selectActiveCity } from "@brain/store/slices/locationsSlice.js";
import { openSettingsModal } from "@brain/store/slices/uiSlice.js";
import { resolveCalculationMethod } from "@tools/prayer/prayerEngine.js";
import { BrandMark } from "@ui/primitives/BrandMark.jsx";

const CURRENT_YEAR = new Date().getFullYear();

function FooterLinkColumn({ title, links, t, extraAction }) {
  const headingId = useId();

  return (
    <nav aria-labelledby={headingId} className="space-y-3">
      <h2
        id={headingId}
        className="text-xs font-semibold uppercase tracking-wider text-[#E5B869]"
      >
        {title}
      </h2>
      <ul className="space-y-2">
        {links.map((item) => (
          <li key={item.id}>
            <NavLink
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-md py-0.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF] ${
                  isActive
                    ? "font-semibold text-[#2DD4BF]"
                    : "text-white/75 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#2DD4BF]"
                    />
                  )}
                  <span>{t(item.labelKey)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
        {extraAction && <li className="pt-1">{extraAction}</li>}
      </ul>
    </nav>
  );
}

export function GlobalFooter() {
  const dispatch = useDispatch();
  const { t, locale } = useTranslation();

  const activeCity = useSelector(selectActiveCity);
  const calculationMethod = useSelector(
    (state) => state.preferences.calculationMethod,
  );
  const madhab = useSelector((state) => state.preferences.madhab);
  const settingsModalOpen = useSelector((state) => state.ui.settingsModalOpen);

  const resolvedMethod = resolveCalculationMethod(
    calculationMethod,
    activeCity.defaultMethod,
  );

  const activeLocationLabel = [
    activeCity.name[locale],
    activeCity.country[locale],
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <footer
      aria-label={t("a11y.siteFooter")}
      style={{ background: "var(--mq-nav-top-bg)" }}
      className="mt-auto border-t border-white/12 text-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 sm:col-span-2 lg:col-span-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-lg py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
            >
              <BrandMark className="h-8 w-8 shrink-0" />
              <div className="min-w-0">
                <span className="block text-lg font-bold leading-tight tracking-tight text-white">
                  {t("brand.name")}
                </span>
                <span className="block text-xs text-white/70">
                  {t("brand.tagline")}
                </span>
              </div>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-white/75">
              {t("footer.description")}
            </p>

            <div className="rounded-2xl border border-white/12 bg-white/6 p-3.5">
              <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#E5B869]">
                <SlidersHorizontal
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{t("footer.activeProfile")}</span>
              </div>
              <dl className="space-y-1 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <dt className="shrink-0 text-white/70">
                    {t("footer.activeCity")}
                  </dt>
                  <dd className="truncate text-end font-semibold text-white">
                    {activeLocationLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="shrink-0 text-white/70">
                    {t("drawer.methodLabel")}
                  </dt>
                  <dd className="truncate text-end font-semibold text-white">
                    {t(`methods.${resolvedMethod}`)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="shrink-0 text-white/70">
                    {t("drawer.madhabLabel")}
                  </dt>
                  <dd className="truncate text-end font-semibold text-white">
                    {t(`madhabs.${madhab}`)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="lg:col-span-2">
            <FooterLinkColumn
              title={t("footer.coreHeading")}
              links={PRIMARY_NAV_LINKS}
              t={t}
            />
          </div>

          <div className="lg:col-span-3">
            <FooterLinkColumn
              title={t("footer.toolsHeading")}
              links={TOOLS_DROPDOWN_LINKS}
              t={t}
            />
          </div>

          <div className="lg:col-span-3">
            <FooterLinkColumn
              title={t("footer.supportHeading")}
              links={TALK_DROPDOWN_LINKS}
              t={t}
              extraAction={
                <button
                  type="button"
                  aria-expanded={settingsModalOpen}
                  aria-controls="mq-settings-modal"
                  onClick={() => dispatch(openSettingsModal())}
                  className="touch-manipulation inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/16 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
                >
                  <Settings
                    className="h-3.5 w-3.5 text-[#E5B869]"
                    aria-hidden="true"
                  />
                  <span>{t("footer.configureSettings")}</span>
                </button>
              }
            />
          </div>
        </div>
      </div>

      <div
        style={{ backgroundColor: "var(--mq-nav-sub-bg)" }}
        className="border-t border-white/10"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-4 text-xs text-white/70 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="mq-tabular font-medium text-white/85">
              © {CURRENT_YEAR} {t("brand.name")} — {t("footer.rights")}
            </span>
            <span aria-hidden="true" className="hidden text-white/25 sm:inline">
              |
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck
                className="h-3.5 w-3.5 shrink-0 text-[#2DD4BF]"
                aria-hidden="true"
              />
              <span>{t("footer.privacyNote")}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{t("footer.engineCredits")}</span>
            <span className="mq-tabular rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 text-[11px] font-semibold text-[#E5B869]">
              {APP_VERSION}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { useEffect } from "react";
import { useLocation } from "react-router";
import { useSelector } from "react-redux";
import { useTranslation } from "@brain/i18n/useTranslation.js";

const ROUTE_TITLE_KEYS = {
  "/": "nav.prayerTimes",
  "/calendar": "nav.islamicCalendar",
  "/quran": "nav.alQuran",
  "/tools/qibla": "nav.tools.qibla",
  "/tools/tasbih": "nav.tools.tasbih",
  "/tools/sunnah": "nav.tools.sunnah",
  "/tools/timetable": "nav.tools.timetable",
  "/contact": "nav.talk.contact",
  "/report-timing": "nav.talk.report",
  "/about": "nav.talk.about",
};

export function RouteMeta() {
  const { pathname } = useLocation();
  const { t, locale, dir } = useTranslation();
  const theme = useSelector((state) => state.preferences.theme);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dir;
  }, [locale, dir]);

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const applyTheme = () => {
      const resolved =
        theme === "system" ? (mediaQuery.matches ? "dark" : "light") : theme;
      root.dataset.theme = resolved;
    };

    applyTheme();
    if (theme === "system") {
      mediaQuery.addEventListener("change", applyTheme);
      return () => mediaQuery.removeEventListener("change", applyTheme);
    }
    return undefined;
  }, [theme]);

  useEffect(() => {
    const titleKey = ROUTE_TITLE_KEYS[pathname];
    const pageLabel = titleKey ? t(titleKey) : t("pages.notFoundTitle");
    document.title = `${pageLabel} — ${t("brand.name")}`;
  }, [pathname, t]);

  return null;
}

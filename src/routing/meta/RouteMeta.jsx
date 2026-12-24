import { useEffect } from "react";
import { useLocation } from "react-router";
import { useSelector } from "react-redux";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { DUA_CATEGORIES } from "@brain/data/dua/categories.js";

const SITE_ORIGIN = "https://miqatak-prayer.vercel.app";

const ROUTE_META = {
  "/": {
    titleKey: "nav.prayerTimes",
    description: {
      en: "Accurate astronomically calculated prayer times worldwide with live city clock, next-prayer countdown, and regional calculation authorities.",
      ar: "مواقيت الصلاة المحسوبة فلكيًا بدقة حول العالم مع ساعة المدينة المباشرة والعدّ التنازلي للصلاة القادمة وضبط الهيئات الإقليمية.",
    },
  },
  "/calendar": {
    titleKey: "nav.islamicCalendar",
    description: {
      en: "Bilingual Hijri and Gregorian monthly Islamic calendar with adjustable day offset and clear local moon-sighting transparency.",
      ar: "التقويم الهجري والميلادي الشهري ثنائي اللغة مع إمكانية تعديل فارق الأيام ومراعاة الرؤية الشرعية المحلية للهلال.",
    },
  },
  "/quran": {
    titleKey: "nav.alQuran",
    description: {
      en: "Read all 114 Surahs of the Noble Quran in verified Uthmani script with optional Saheeh International English translation, Mushaf flow, and local bookmarks.",
      ar: "قراءة سور القرآن الكريم الـ114 بالرسم العثماني الموثّق مع ترجمة إنجليزية اختيارية ونمط القراءة المتصلة والإشارات المرجعية المحلية.",
    },
  },
  "/tools/qibla": {
    titleKey: "nav.tools.qibla",
    description: {
      en: "Find the exact great-circle Qibla direction toward the Sacred Kaaba in Makkah using a live mobile compass or manual true-north dial.",
      ar: "تحديد اتجاه القبلة الدقيق نحو الكعبة المشرّفة بحساب الدائرة العظمى مع البوصلة المباشرة والقرص اليدوي الاحتياطي.",
    },
  },
  "/tools/tasbih": {
    titleKey: "nav.tools.tasbih",
    description: {
      en: "Calm digital Tasbih counter with cited Prophetic morning and evening Adhkar checklists, custom Dhikr, and private on-device persistence.",
      ar: "عدّاد تسبيح رقمي هادئ مع أذكار الصباح والمساء المأثورة وإمكانية إضافة أذكار مخصّصة بحفظ محلي على جهازك.",
    },
  },
  "/tools/dua": {
    titleKey: "nav.tools.dua",
    description: {
      en: "Comprehensive Islamic supplications organized into five dedicated collections: Quranic, Ramadan, Travel, Friday, and Healing Duas.",
      ar: "الأدعية الشاملة الموثّقة موزّعة في خمسة أقسام مخصّصة: أدعية من القرآن الكريم، وأدعية رمضان، وأدعية السفر، وأدعية يوم الجمعة، وأدعية الشفاء والمرض.",
    },
  },
  ...Object.fromEntries(
    DUA_CATEGORIES.map((cat) => [
      `/tools/dua/${cat.slug}`,
      { titleKey: cat.titleKey, description: cat.metaDescription },
    ]),
  ),
  "/tools/sunnah": {
    titleKey: "nav.tools.sunnah",
    description: {
      en: "Live Islamic night tracker calculating Maghrib-to-Fajr Islamic midnight, the last third of the night, and prohibited prayer windows.",
      ar: "متابع الليل الشرعي لحساب منتصف الليل والثلث الأخير من الليل بين المغرب والفجر وأوقات النهي عن الصلاة.",
    },
  },
  "/tools/timetable": {
    titleKey: "nav.tools.timetable",
    description: {
      en: "Full monthly prayer times timetable for your active city with verified IANA timezone handling and print-friendly layout.",
      ar: "جدول مواقيت الصلاة الشهري الكامل لمدينتك الحالية مع ضبط المنطقة الزمنية وتنسيق واضح سهل القراءة والطباعة.",
    },
  },
  "/contact": {
    titleKey: "nav.talk.contact",
    description: {
      en: "Contact Miqatak with feedback, technical bug reports, feature suggestions, or religious content verification inquiries.",
      ar: "تواصل مع فريق ميقاتك لإرسال الملاحظات أو الإبلاغ عن الأعطال التقنية أو طلب مراجعة وتوثيق محتوى شرعي.",
    },
  },
  "/report-timing": {
    titleKey: "nav.talk.report",
    description: {
      en: "Report a local prayer-time discrepancy with automatic minute-delta calculation and opt-in privacy-rounded diagnostic details.",
      ar: "الإبلاغ عن فرق توقيت الصلاة مقارنةً بالمسجد المحلي أو التقويم الرسمي مع حساب تلقائي للفارق ولقطة تقنية اختيارية.",
    },
  },
  "/about": {
    titleKey: "nav.talk.about",
    description: {
      en: "Explore Miqatak's astronomical prayer calculation methods, Qibla math, Hijri calendar notes, verified Quran sources, and privacy guarantees.",
      ar: "تعرّف على منهجية حساب مواقيت الصلاة في ميقاتك ومعادلات القبلة والتقويم الهجري ومصادر القرآن الموثّقة وسياسة الخصوصية.",
    },
  },
};

function normalizePathname(pathname) {
  if (!pathname || pathname === "/") return "/";
  return pathname.replace(/\/+$/, "") || "/";
}

function upsertMeta(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  if (el.getAttribute("content") !== content) {
    el.setAttribute("content", content);
  }
}
function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  if (link.getAttribute("href") !== href) {
    link.setAttribute("href", href);
  }
}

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
      const barColor = resolved === "light" ? "#F6F9F8" : "#0B3B38";
      upsertMeta(
        'meta[name="theme-color"][data-mq-active="true"]',
        "name",
        "theme-color",
        barColor,
      );
      const activeMeta = document.head.querySelector(
        'meta[name="theme-color"]:last-of-type',
      );
      if (activeMeta && !activeMeta.hasAttribute("media")) {
        activeMeta.setAttribute("data-mq-active", "true");
      }
    };

    applyTheme();
    if (theme === "system") {
      mediaQuery.addEventListener("change", applyTheme);
      return () => mediaQuery.removeEventListener("change", applyTheme);
    }
    return undefined;
  }, [theme]);

  useEffect(() => {
    const normalizedPath = normalizePathname(pathname);
    const config = ROUTE_META[normalizedPath];
    const pageLabel = config ? t(config.titleKey) : t("pages.notFoundTitle");
    const fullTitle = `${pageLabel} — ${t("brand.name")}`;
    const langKey = locale === "ar" ? "ar" : "en";
    const description = config
      ? config.description[langKey]
      : ROUTE_META["/"].description[langKey];
    const canonicalUrl = `${SITE_ORIGIN}${normalizedPath === "/" ? "/" : normalizedPath}`;

    document.title = fullTitle;
    upsertCanonical(canonicalUrl);
    upsertMeta('meta[name="description"]', "name", "description", description);
    upsertMeta('meta[property="og:title"]', "property", "og:title", fullTitle);
    upsertMeta(
      'meta[property="og:description"]',
      "property",
      "og:description",
      description,
    );
    upsertMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    upsertMeta(
      'meta[property="og:locale"]',
      "property",
      "og:locale",
      locale === "ar" ? "ar_AR" : "en_US",
    );
    upsertMeta(
      'meta[name="twitter:title"]',
      "name",
      "twitter:title",
      fullTitle,
    );
    upsertMeta(
      'meta[name="twitter:description"]',
      "name",
      "twitter:description",
      description,
    );
  }, [pathname, locale, t]);

  return null;
}

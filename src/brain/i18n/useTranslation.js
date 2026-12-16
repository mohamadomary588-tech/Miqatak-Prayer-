import { useCallback } from "react";
import { useSelector } from "react-redux";
import en from "./en.json";
import ar from "./ar.json";

const DICTIONARIES = { en, ar };

function resolvePath(obj, path) {
  return path
    .split(".")
    .reduce(
      (acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined),
      obj,
    );
}

export function useTranslation() {
  const locale = useSelector((state) => state.preferences.locale);
  const dict = DICTIONARIES[locale] ?? en;

  const t = useCallback(
    (key) => {
      const value = resolvePath(dict, key);
      if (typeof value === "string") return value;
      const fallback = resolvePath(en, key);
      return typeof fallback === "string" ? fallback : key;
    },
    [dict],
  );

  return {
    t,
    locale,
    isRtl: locale === "ar",
    dir: locale === "ar" ? "rtl" : "ltr",
  };
}

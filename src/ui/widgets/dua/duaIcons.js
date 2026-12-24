export function formatNumber(value, locale) {
  return new Intl.NumberFormat(
    locale === "ar" ? "ar-SA-u-nu-latn" : "en-US",
  ).format(value);
}

export function formatDuaCount(count, locale, t) {
  if (count <= 0) {
    return t("duaPage.hub.comingSoonBadge");
  }
  if (count === 1) {
    return t("duaPage.hub.duaCountOne");
  }
  if (count === 2) {
    return t("duaPage.hub.duaCountTwo");
  }
  const formatted = formatNumber(count, locale);
  if (count <= 10) {
    return `${formatted} ${t("duaPage.hub.duaCountFew")}`;
  }
  return `${formatted} ${t("duaPage.hub.duaCountMany")}`;
}

export function formatRepeatBadge(repeat, locale, t) {
  if (typeof repeat !== "number" || repeat <= 1) return null;
  const formatted = formatNumber(repeat, locale);
  const unit =
    repeat <= 10
      ? t("duaPage.card.repeatTimesFew")
      : t("duaPage.card.repeatTimesMany");
  return `${t("duaPage.card.repeatPrefix")} ${formatted} ${unit}`;
}

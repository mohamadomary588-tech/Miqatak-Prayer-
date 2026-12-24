import { useMemo } from "react";
import { Info } from "lucide-react";
import {
  ALL_DUAS,
  DUA_BY_CATEGORY,
  DUA_CATEGORIES,
} from "@brain/data/dua/index.js";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { DuaCategoryGrid } from "@ui/widgets/dua/DuaCategoryGrid.jsx";
import { DuaHeaderBanner } from "@ui/widgets/dua/DuaHeaderBanner.jsx";
import { formatNumber } from "@ui/widgets/dua/duaIcons.js";

export function ComprehensiveDuasPage() {
  const { t, locale } = useTranslation();

  const countsByCategory = useMemo(() => {
    const map = {};
    for (const cat of DUA_CATEGORIES) {
      map[cat.slug] = DUA_BY_CATEGORY[cat.slug]?.length ?? 0;
    }
    return map;
  }, []);

  const stats = useMemo(
    () => [
      {
        id: "sections",
        label: t("duaPage.stats.sections"),
        value: formatNumber(DUA_CATEGORIES.length, locale),
        tone: "gold",
      },
      {
        id: "total",
        label: t("duaPage.stats.totalDuas"),
        value: formatNumber(ALL_DUAS.length, locale),
        tone: "emerald",
      },
    ],
    [locale, t],
  );

  return (
    <div className="space-y-6">
      <DuaHeaderBanner
        eyebrow={t("duaPage.eyebrow")}
        title={t("duaPage.title")}
        subtitle={t("duaPage.subtitle")}
        iconKey="default"
        stats={stats}
      />

      <DuaCategoryGrid
        categories={DUA_CATEGORIES}
        countsByCategory={countsByCategory}
        locale={locale}
        t={t}
      />

      <p className="flex items-start gap-2.5 rounded-2xl border border-border-subtle bg-surface p-4 text-xs leading-relaxed text-ink-muted">
        <Info
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald"
        />
        <span className="min-w-0 wrap-break-word">
          {t("duaPage.integrityNote")}
        </span>
      </p>
    </div>
  );
}

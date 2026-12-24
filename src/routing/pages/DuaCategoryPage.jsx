import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Info, Languages } from "lucide-react";
import {
  DUA_CATEGORIES,
  getDuaCategory,
  getDuasForCategory,
} from "@brain/data/dua/index.js";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { NotFoundPage } from "./NotFoundPage.jsx";
import { DuaCard } from "@ui/widgets/dua/DuaCard.jsx";
import { DuaCategoryIcon } from "@ui/widgets/dua/DuaCategoryIcon.jsx";
import { DuaCategoryTabs } from "@ui/widgets/dua/DuaCategoryTabs.jsx";
import { DuaHeaderBanner } from "@ui/widgets/dua/DuaHeaderBanner.jsx";
import { formatDuaCount, formatNumber } from "@ui/widgets/dua/duaIcons.js";

export function DuaCategoryPage() {
  const { categoryId } = useParams();
  const { t, locale } = useTranslation();
  const [showTransliteration, setShowTransliteration] = useState(true);

  const category = getDuaCategory(categoryId);
  const items = useMemo(
    () => (category ? getDuasForCategory(category.slug) : []),
    [category],
  );

  if (!category) {
    return <NotFoundPage />;
  }

  const categoryTitle = t(category.titleKey);

  return (
    <div className="space-y-6">
      <DuaHeaderBanner
        eyebrow={t("duaPage.eyebrow")}
        title={categoryTitle}
        subtitle={t(category.descKey)}
        iconKey={category.iconKey}
        breadcrumbLabel={categoryTitle}
        backToHubLabel={t("duaPage.breadcrumb.hub")}
        breadcrumbAriaLabel={t("duaPage.breadcrumb.ariaLabel")}
        stats={[
          {
            id: "sectionCount",
            label: t("duaPage.stats.inSection"),
            value: formatNumber(items.length, locale),
            tone: category.accent === "gold" ? "gold" : "emerald",
          },
        ]}
      />

      <DuaCategoryTabs categories={DUA_CATEGORIES} t={t} />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border-subtle bg-surface px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/tools/dua"
            className="touch-manipulation inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:border-accent-emerald/45 hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
          >
            <ArrowLeft
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 rtl:rotate-180"
            />
            <span>{t("duaPage.nav.backToHub")}</span>
          </Link>

          <span className="mq-tabular text-xs font-semibold text-ink-muted">
            {formatDuaCount(items.length, locale, t)}
          </span>
        </div>

        <button
          type="button"
          aria-pressed={showTransliteration}
          onClick={() => setShowTransliteration((prev) => !prev)}
          className={`touch-manipulation inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald ${
            showTransliteration
              ? "border-accent-emerald/50 bg-accent-emerald/12 text-accent-emerald"
              : "border-border-subtle bg-surface-elevated text-ink-secondary"
          }`}
        >
          <Languages aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span>{t("duaPage.controls.showTranslit")}</span>
        </button>
      </div>

      {items.length > 0 ? (
        <ol className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
          {items.map((item, idx) => (
            <DuaCard
              key={item.id}
              item={item}
              index={idx}
              showTransliteration={showTransliteration}
              locale={locale}
              t={t}
            />
          ))}
        </ol>
      ) : (
        <section
          aria-live="polite"
          className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border-subtle bg-surface px-6 py-12 text-center"
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-accent-emerald/25 bg-accent-emerald/10 text-accent-emerald">
            <DuaCategoryIcon iconKey={category.iconKey} className="h-6 w-6" />
          </span>
          <h2 className="text-base font-bold text-ink-primary sm:text-lg">
            {t("duaPage.empty.title")}
          </h2>
          <p className="max-w-md text-xs leading-relaxed text-ink-muted sm:text-sm">
            {t("duaPage.empty.desc")}
          </p>
          <Link
            to="/tools/dua"
            className="mq-btn-primary touch-manipulation mt-1 inline-flex min-h-11 items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
          >
            <span>{t("duaPage.empty.backToHub")}</span>
          </Link>
        </section>
      )}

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

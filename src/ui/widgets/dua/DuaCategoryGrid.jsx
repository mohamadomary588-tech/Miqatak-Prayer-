import { Link } from "react-router";
import { ChevronRight } from "lucide-react";
import { DuaCategoryIcon } from "./DuaCategoryIcon.jsx";
import { formatDuaCount } from "./duaIcons.js";

export function DuaCategoryGrid({ categories, countsByCategory, locale, t }) {
  return (
    <section aria-labelledby="mq-dua-sections-heading" className="space-y-4">
      <div className="min-w-0 space-y-1">
        <h2
          id="mq-dua-sections-heading"
          className="text-lg font-bold tracking-tight text-ink-primary sm:text-xl"
        >
          {t("duaPage.hub.sectionsHeading")}
        </h2>
        <p className="text-xs text-ink-muted sm:text-sm">
          {t("duaPage.hub.sectionsSubtitle")}
        </p>
      </div>

      <ul className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const count = countsByCategory[cat.slug] ?? 0;
          const countLabel = formatDuaCount(count, locale, t);
          const isGold = cat.accent === "gold";

          return (
            <li key={cat.id} className="min-w-0">
              <Link
                to={`/tools/dua/${cat.slug}`}
                className="group touch-manipulation flex h-full min-w-0 flex-col justify-between gap-4 rounded-3xl border border-border-subtle bg-surface p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-accent-emerald/50 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
              >
                <div className="min-w-0 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                        isGold
                          ? "border-accent-gold/25 bg-accent-gold/12 text-accent-gold"
                          : "border-accent-emerald/25 bg-accent-emerald/12 text-accent-emerald"
                      }`}
                    >
                      <DuaCategoryIcon
                        iconKey={cat.iconKey}
                        className="h-5 w-5"
                      />
                    </span>

                    <span
                      className={`mq-tabular shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        count > 0
                          ? "border-accent-emerald/30 bg-accent-emerald/10 text-accent-emerald"
                          : "border-border-subtle bg-surface-elevated text-ink-muted"
                      }`}
                    >
                      {countLabel}
                    </span>
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <h3 className="wrap-break-word text-base font-bold text-ink-primary transition-colors group-hover:text-accent-emerald sm:text-lg">
                      {t(cat.titleKey)}
                    </h3>
                    <p className="wrap-break-word text-xs leading-relaxed text-ink-secondary sm:text-sm">
                      {t(cat.descKey)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border-subtle/70 pt-3 text-xs font-bold text-accent-emerald">
                  <span>{t("duaPage.hub.openSection")}</span>
                  <ChevronRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                  />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

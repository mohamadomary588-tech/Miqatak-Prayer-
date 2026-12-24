import { NavLink } from "react-router";
import { DuaCategoryIcon } from "./DuaCategoryIcon.jsx";

export function DuaCategoryTabs({ categories, t }) {
  return (
    <nav
      aria-label={t("duaPage.nav.switcherLabel")}
      className="min-w-0 rounded-3xl border border-border-subtle bg-surface p-2.5 sm:p-3"
    >
      <div className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {categories.map((cat) => (
          <NavLink
            key={cat.id}
            to={`/tools/dua/${cat.slug}`}
            className={({ isActive }) =>
              `touch-manipulation inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl px-3.5 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald sm:text-sm ${
                isActive
                  ? "mq-btn-primary shadow-xs"
                  : "border border-border-subtle bg-surface-elevated text-ink-secondary hover:border-accent-emerald/45 hover:text-ink-primary"
              }`
            }
          >
            <DuaCategoryIcon
              iconKey={cat.iconKey}
              className="h-4 w-4 shrink-0"
            />
            <span>{t(cat.shortTitleKey)}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

import { CheckCircle2, Info, Languages, RotateCcw } from "lucide-react";
import { ADHKAR_CATEGORIES } from "@brain/data/adhkarCatalog.js";

const LONG_ARABIC_THRESHOLD = 110;

export function AdhkarChecklistPanel({
  activeCategory,
  items,
  adhkarCounts,
  showTransliteration,
  locale,
  onChangeCategory,
  onToggleTransliteration,
  onIncrementItem,
  onResetCategory,
  t,
}) {
  const categoryItems = items.filter(
    (item) => item.category === activeCategory,
  );
  const completedInCat = categoryItems.filter(
    (item) => (adhkarCounts[item.id] ?? 0) >= item.target,
  ).length;
  const progressRatio =
    categoryItems.length > 0 ? completedInCat / categoryItems.length : 0;
  const progressPct = Math.round(progressRatio * 100);
  const hasProgress = categoryItems.some(
    (item) => (adhkarCounts[item.id] ?? 0) > 0,
  );

  return (
    <section
      aria-label={t("tasbihPage.tabs.adhkar")}
      className="min-w-0 space-y-5"
    >
      {/* Category Toolbar */}
      <div className="min-w-0 rounded-3xl border border-border-subtle bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label={t("tasbihPage.tabs.adhkar")}
            className="flex flex-wrap items-center gap-1.5"
          >
            {ADHKAR_CATEGORIES.map((cat) => {
              const selected = cat.id === activeCategory;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onChangeCategory(cat.id)}
                  className={`touch-manipulation rounded-xl px-3.5 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald sm:text-sm ${
                    selected
                      ? "bg-accent-emerald text-white"
                      : "border border-border-subtle bg-surface-elevated text-ink-secondary hover:text-ink-primary"
                  }`}
                >
                  {t(cat.labelKey)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={showTransliteration}
              onClick={onToggleTransliteration}
              className={`touch-manipulation inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                showTransliteration
                  ? "border-accent-emerald/50 bg-accent-emerald/12 text-accent-emerald"
                  : "border-border-subtle bg-surface-elevated text-ink-secondary"
              }`}
            >
              <Languages aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{t("tasbihPage.adhkar.showTranslit")}</span>
            </button>

            <button
              type="button"
              disabled={!hasProgress}
              onClick={() =>
                onResetCategory(categoryItems.map((item) => item.id))
              }
              className="touch-manipulation inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:border-amber-500/50 hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{t("tasbihPage.adhkar.resetCategory")}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span>{t("tasbihPage.adhkar.progressLabel")}</span>
            <span
              aria-live="polite"
              className="mq-tabular font-bold text-accent-emerald"
            >
              {completedInCat} / {categoryItems.length} ({progressPct}%)
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={t("tasbihPage.adhkar.progressLabel")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPct}
            className="h-2 w-full overflow-hidden rounded-full bg-surface-elevated"
          >
            <div
              style={{ transform: `scaleX(${progressRatio})` }}
              className="h-full w-full origin-left rounded-full bg-accent-emerald motion-safe:transition-transform motion-safe:duration-200 rtl:origin-right"
            />
          </div>
        </div>
      </div>

      {/* Adhkar Cards */}
      <ol className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
        {categoryItems.map((item) => {
          const currentCount = Math.min(
            item.target,
            adhkarCounts[item.id] ?? 0,
          );
          const done = currentCount >= item.target;
          const cardRatio = item.target > 0 ? currentCount / item.target : 0;
          const isLongArabic =
            (item.arabic?.length ?? 0) > LONG_ARABIC_THRESHOLD;
          const localizedSource = item.source?.[locale] ?? "";
          const localizedMeaning = item.meaning?.[locale] ?? "";
          const actionLabel = done
            ? t("tasbihPage.adhkar.completed")
            : t("tasbihPage.adhkar.tapToCount");

          return (
            <li
              key={item.id}
              className={`flex min-w-0 flex-col justify-between gap-4 rounded-3xl border p-5 transition-colors ${
                done
                  ? "border-accent-emerald/55 bg-accent-emerald/8"
                  : "border-border-subtle bg-surface"
              }`}
            >
              <div className="min-w-0 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="max-w-full wrap-break-word rounded-full border border-border-subtle bg-surface-elevated px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
                    {localizedSource}
                  </span>

                  {done ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent-emerald px-2.5 py-0.5 text-[11px] font-bold text-white">
                      <CheckCircle2 aria-hidden="true" className="h-3 w-3" />
                      <span>{t("tasbihPage.adhkar.completed")}</span>
                    </span>
                  ) : (
                    <span className="mq-tabular shrink-0 text-xs font-bold text-accent-gold">
                      {currentCount} / {item.target}
                    </span>
                  )}
                </div>

                <p
                  lang="ar"
                  dir="rtl"
                  className={`pt-1 font-bold tracking-normal wrap-break-word text-ink-primary ${
                    isLongArabic
                      ? "text-lg leading-loose sm:text-xl"
                      : "text-xl leading-loose sm:text-2xl"
                  }`}
                >
                  {item.arabic}
                </p>

                {showTransliteration && item.transliteration && (
                  <p className="wrap-break-word text-xs font-semibold leading-relaxed text-accent-emerald sm:text-sm">
                    {item.transliteration}
                  </p>
                )}

                {localizedMeaning && (
                  <p className="wrap-break-word text-xs leading-relaxed text-ink-secondary">
                    {localizedMeaning}
                  </p>
                )}
              </div>

              <div className="min-w-0 space-y-2.5 pt-1">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-elevated">
                  <div
                    style={{ transform: `scaleX(${cardRatio})` }}
                    className="h-full w-full origin-left rounded-full bg-accent-emerald motion-safe:transition-transform motion-safe:duration-150 rtl:origin-right"
                  />
                </div>

                <button
                  type="button"
                  disabled={done}
                  aria-label={`${actionLabel} (${currentCount} / ${item.target}): ${localizedMeaning || localizedSource}`}
                  onClick={() => onIncrementItem(item.id, item.target)}
                  className={`touch-manipulation flex w-full items-center justify-between gap-2 rounded-2xl px-4 py-3 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald ${
                    done
                      ? "cursor-default bg-accent-emerald/15 text-accent-emerald"
                      : "bg-accent-emerald text-white hover:opacity-92 active:scale-[0.99]"
                  }`}
                >
                  <span>{actionLabel}</span>
                  <span className="mq-tabular shrink-0 text-sm">
                    {currentCount} / {item.target}
                  </span>
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="flex items-start gap-2 rounded-2xl border border-border-subtle bg-surface p-3.5 text-xs text-ink-muted">
        <Info
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald"
        />
        <span className="min-w-0 wrap-break-word">
          {t("tasbihPage.adhkar.dailyResetNote")}
        </span>
      </p>
    </section>
  );
}

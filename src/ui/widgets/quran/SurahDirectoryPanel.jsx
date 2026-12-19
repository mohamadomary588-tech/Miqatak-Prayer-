import { useEffect, useMemo, useState } from "react";
import { Bookmark, Search, Trash2, X } from "lucide-react";
import { QuranDirectorySkeleton, QuranErrorPanel } from "./QuranStateViews.jsx";

function normalizeSearchText(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[-'\s]+/g, " ")
    .trim();
}

function DirectoryBody({
  surahs,
  indexLoading,
  indexError,
  activeSurahNumber,
  bookmarks,
  activeTab,
  locale,
  onChangeTab,
  onSelectSurah,
  onSelectBookmark,
  onRemoveBookmark,
  onRetryIndex,
  t,
}) {
  const [query, setQuery] = useState("");
  const [revelationFilter, setRevelationFilter] = useState("all");

  const filteredSurahs = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query);
    return surahs.filter((surah) => {
      if (revelationFilter === "meccan" && surah.revelationType !== "Meccan") {
        return false;
      }
      if (
        revelationFilter === "medinan" &&
        surah.revelationType !== "Medinan"
      ) {
        return false;
      }
      if (!normalizedQuery) return true;

      if (String(surah.number) === normalizedQuery) return true;
      const haystack = normalizeSearchText(
        `${surah.number} ${surah.name} ${surah.englishName} ${surah.englishNameTranslation}`,
      );
      return haystack.includes(normalizedQuery);
    });
  }, [surahs, query, revelationFilter]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Directory Tabs: Surahs | Bookmarks */}
      <div
        role="tablist"
        aria-label={t("quranPage.directory.title")}
        className="grid grid-cols-2 gap-1 rounded-2xl border border-border-subtle bg-surface-elevated p-1"
      >
        {[
          { id: "surahs", label: t("quranPage.directory.tabs.surahs") },
          {
            id: "bookmarks",
            label: `${t("quranPage.directory.tabs.bookmarks")} (${bookmarks.length})`,
          },
        ].map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onChangeTab(tab.id)}
              className={`touch-manipulation rounded-xl px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                selected
                  ? "bg-accent-emerald text-white"
                  : "text-ink-secondary hover:text-ink-primary"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "surahs" ? (
        <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3">
          {/* Search Input */}
          <div className="relative">
            <label htmlFor="mq-surah-search" className="sr-only">
              {t("quranPage.directory.searchLabel")}
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute inset-s-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            />
            <input
              id="mq-surah-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("quranPage.directory.searchPlaceholder")}
              className="h-10 w-full min-w-0 rounded-xl border border-border-subtle bg-surface-elevated pe-9 ps-9 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent-emerald focus:outline-none sm:text-sm"
            />
            {query && (
              <button
                type="button"
                aria-label={t("quranPage.directory.clearSearch")}
                onClick={() => setQuery("")}
                className="touch-manipulation absolute inset-e-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-surface hover:text-ink-primary"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Revelation Filters */}
          <div className="grid grid-cols-3 gap-1.5">
            {["all", "meccan", "medinan"].map((filterId) => {
              const selected = revelationFilter === filterId;
              return (
                <button
                  key={filterId}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setRevelationFilter(filterId)}
                  className={`touch-manipulation rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                    selected
                      ? "border-accent-emerald bg-accent-emerald/15 text-accent-emerald"
                      : "border-border-subtle bg-surface-elevated/60 text-ink-secondary hover:text-ink-primary"
                  }`}
                >
                  {t(`quranPage.directory.filters.${filterId}`)}
                </button>
              );
            })}
          </div>

          {/* Surah List */}
          <div className="min-h-0 flex-1 overflow-y-auto pe-1">
            {indexLoading ? (
              <QuranDirectorySkeleton
                label={t("quranPage.states.loadingIndex")}
              />
            ) : indexError ? (
              <QuranErrorPanel
                errorCode={indexError}
                onRetry={onRetryIndex}
                compact
                t={t}
              />
            ) : filteredSurahs.length === 0 ? (
              <p className="rounded-2xl border border-border-subtle bg-surface-elevated/60 p-6 text-center text-xs text-ink-muted">
                {t("quranPage.directory.noMatches")}
              </p>
            ) : (
              <ul className="space-y-1.5">
                {filteredSurahs.map((surah) => {
                  const selected = surah.number === activeSurahNumber;
                  return (
                    <li
                      key={surah.number}
                      className="[content-visibility:auto] [contain-intrinsic-size:auto_62px]"
                    >
                      <button
                        type="button"
                        aria-current={selected ? "true" : undefined}
                        onClick={() => onSelectSurah(surah.number)}
                        className={`touch-manipulation flex w-full min-w-0 items-center justify-between gap-2.5 rounded-2xl border px-3 py-2.5 text-start transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                          selected
                            ? "border-accent-emerald bg-accent-emerald/12 ring-1 ring-accent-emerald/30"
                            : "border-border-subtle bg-surface-elevated/55 hover:border-accent-emerald/40 hover:bg-surface-elevated"
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          <span
                            className={`mq-tabular inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                              selected
                                ? "bg-accent-emerald text-white"
                                : "border border-border-subtle bg-surface text-ink-secondary"
                            }`}
                          >
                            {surah.number}
                          </span>

                          <div className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-bold text-ink-primary sm:text-sm">
                              {locale === "ar" ? surah.name : surah.englishName}
                            </span>
                            <span className="block truncate text-[11px] text-ink-muted">
                              {t(
                                `quranPage.reader.revelation.${surah.revelationType}`,
                              )}{" "}
                              · {surah.numberOfAyahs}{" "}
                              {t("quranPage.directory.ayahsUnit")}
                            </span>
                          </div>
                        </div>

                        <span
                          lang="ar"
                          dir="rtl"
                          className={`font-quran shrink-0 text-base font-bold ${
                            selected
                              ? "text-accent-emerald"
                              : "text-accent-gold"
                          }`}
                        >
                          {locale === "ar" ? surah.englishName : surah.name}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      ) : (
        /* Bookmarks Tab */
        <div className="mt-3 min-h-0 flex-1 overflow-y-auto pe-1">
          {bookmarks.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border-subtle bg-surface-elevated/50 px-4 py-10 text-center">
              <Bookmark aria-hidden="true" className="h-7 w-7 text-ink-muted" />
              <p className="text-sm font-bold text-ink-primary">
                {t("quranPage.directory.noBookmarksTitle")}
              </p>
              <p className="max-w-xs text-xs leading-relaxed text-ink-muted">
                {t("quranPage.directory.noBookmarksDesc")}
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {bookmarks.map((bm) => (
                <li
                  key={bm.key}
                  className="flex w-full min-w-0 items-stretch gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onSelectBookmark(bm.surahNumber, bm.ayahNumber)
                    }
                    className="touch-manipulation flex min-w-0 flex-1 items-center justify-between gap-2.5 rounded-2xl border border-border-subtle bg-surface-elevated/60 px-3.5 py-3 text-start transition-colors hover:border-accent-emerald/45 hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-accent-emerald"
                  >
                    <div className="min-w-0 flex-1">
                      <span
                        lang="ar"
                        dir="rtl"
                        className="font-quran block truncate text-base font-bold text-ink-primary ltr:text-left rtl:text-right"
                      >
                        {bm.surahNameAr}
                      </span>
                      <span className="block truncate text-xs text-ink-muted">
                        {bm.surahNameEn} · {t("quranPage.directory.ayahShort")}{" "}
                        {bm.ayahNumber}
                      </span>
                    </div>

                    <span className="mq-tabular shrink-0 rounded-full border border-accent-emerald/35 bg-accent-emerald/12 px-2.5 py-0.5 text-[11px] font-bold text-accent-emerald">
                      {bm.surahNumber}:{bm.ayahNumber}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-label={`${t("quranPage.directory.removeBookmark")}: ${bm.surahNameEn} ${bm.ayahNumber}`}
                    onClick={() => onRemoveBookmark(bm.key)}
                    className="touch-manipulation inline-flex w-10 shrink-0 items-center justify-center rounded-2xl border border-border-subtle bg-surface-elevated/60 text-ink-muted transition-colors hover:border-rose-500/45 hover:bg-rose-500/10 hover:text-rose-500 focus-visible:outline-2 focus-visible:outline-rose-500"
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export function SurahDirectoryPanel({
  surahs,
  indexLoading,
  indexError,
  activeSurahNumber,
  bookmarks,
  activeTab,
  mobileOpen,
  locale,
  onChangeTab,
  onSelectSurah,
  onSelectBookmark,
  onRemoveBookmark,
  onCloseMobile,
  onRetryIndex,
  t,
}) {
  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const handleMobileSurahSelect = (surahNumber) => {
    onSelectSurah(surahNumber);
    onCloseMobile();
  };

  const handleMobileBookmarkSelect = (surahNumber, ayahNumber) => {
    onSelectBookmark(surahNumber, ayahNumber);
    onCloseMobile();
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        aria-label={t("quranPage.directory.title")}
        className="hidden h-[calc(100vh-13.5rem)] max-h-184 min-w-0 flex-col rounded-3xl border border-border-subtle bg-surface p-4 lg:sticky lg:top-48 lg:flex"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
            {t("quranPage.directory.title")}
          </h2>
          <span className="mq-tabular text-[11px] font-semibold text-accent-gold">
            {t("quranPage.surahCountBadge")}
          </span>
        </div>

        <DirectoryBody
          surahs={surahs}
          indexLoading={indexLoading}
          indexError={indexError}
          activeSurahNumber={activeSurahNumber}
          bookmarks={bookmarks}
          activeTab={activeTab}
          locale={locale}
          onChangeTab={onChangeTab}
          onSelectSurah={onSelectSurah}
          onSelectBookmark={onSelectBookmark}
          onRemoveBookmark={onRemoveBookmark}
          onRetryIndex={onRetryIndex}
          t={t}
        />
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("quranPage.directory.title")}
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label={t("quranPage.directory.closeDrawer")}
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          <div className="relative z-10 flex h-full w-full max-w-sm flex-col border-e border-border-subtle bg-surface p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-ink-primary">
                {t("quranPage.directory.title")}
              </h2>
              <button
                type="button"
                aria-label={t("quranPage.directory.closeDrawer")}
                onClick={onCloseMobile}
                className="touch-manipulation inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-surface-elevated text-ink-primary hover:border-accent-emerald/50 focus-visible:outline-2 focus-visible:outline-accent-emerald"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <DirectoryBody
              surahs={surahs}
              indexLoading={indexLoading}
              indexError={indexError}
              activeSurahNumber={activeSurahNumber}
              bookmarks={bookmarks}
              activeTab={activeTab}
              locale={locale}
              onChangeTab={onChangeTab}
              onSelectSurah={handleMobileSurahSelect}
              onSelectBookmark={handleMobileBookmarkSelect}
              onRemoveBookmark={onRemoveBookmark}
              onRetryIndex={onRetryIndex}
              t={t}
            />
          </div>
        </div>
      )}
    </>
  );
}

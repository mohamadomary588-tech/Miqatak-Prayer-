import {
  Bookmark,
  BookOpen,
  BookOpenCheck,
  List,
  ShieldCheck,
} from "lucide-react";

export function QuranHeaderBanner({
  activeSurahSummary,
  lastRead,
  bookmarksCount,
  isOfflineArabic = false,
  locale,
  onOpenMobileDirectory,
  onJumpToLastRead,
  onOpenBookmarks,
  t,
}) {
  const activeSurahLabel = activeSurahSummary
    ? locale === "ar"
      ? `${activeSurahSummary.number}. ${activeSurahSummary.name}`
      : `${activeSurahSummary.number}. ${activeSurahSummary.englishName}`
    : t("quranPage.chooseSurah");

  const lastReadLabel = lastRead
    ? locale === "ar"
      ? `${lastRead.surahNameAr} · ${t("quranPage.directory.ayahShort")} ${lastRead.ayahNumber}`
      : `${lastRead.surahNameEn} (${lastRead.surahNumber}:${lastRead.ayahNumber})`
    : null;

  return (
    <section
      aria-labelledby="mq-quran-heading"
      style={{ background: "var(--mq-nav-top-bg)" }}
      className="relative overflow-hidden rounded-3xl border border-white/12 p-5 text-white shadow-xl sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-e-20 -top-20 h-56 w-56 rounded-full bg-[#2DD4BF]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -inset-s-20 h-56 w-56 rounded-full bg-[#E5B869]/10 blur-3xl"
      />

      <div className="relative z-10 space-y-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
                <BookOpen aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span>{t("quranPage.eyebrow")}</span>
              </span>

              <span className="mq-tabular inline-flex items-center rounded-full border border-white/12 bg-white/6 px-3 py-1 text-xs font-medium text-[#E5B869]">
                {t("quranPage.surahCountBadge")}
              </span>

              {isOfflineArabic && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2DD4BF]/40 bg-[#2DD4BF]/15 px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
                  <ShieldCheck
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0"
                  />
                  <span>{t("quranPage.offlineArabicBadge")}</span>
                </span>
              )}
            </div>

            <div>
              <h1
                id="mq-quran-heading"
                className="text-2xl font-bold tracking-tight text-white sm:text-4xl"
              >
                {t("quranPage.title")}
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-white/75">
                {t("quranPage.subtitle")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Mobile Surah Drawer Trigger */}
            <button
              type="button"
              onClick={onOpenMobileDirectory}
              className="touch-manipulation inline-flex max-w-full items-center gap-2 rounded-2xl bg-[#2DD4BF] px-4 py-2.5 text-xs font-bold text-[#062220] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:hidden"
            >
              <List aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className="truncate">{activeSurahLabel}</span>
            </button>

            {/* Continue Reading Chip */}
            {lastRead && (
              <button
                type="button"
                onClick={onJumpToLastRead}
                className="touch-manipulation inline-flex max-w-full items-center gap-2 rounded-2xl border border-[#E5B869]/40 bg-[#E5B869]/15 px-3.5 py-2.5 text-xs font-semibold text-[#E5B869] transition-colors hover:bg-[#E5B869]/24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5B869]"
              >
                <BookOpenCheck
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0"
                />
                <span className="truncate">
                  {t("quranPage.continueReading")}:{" "}
                  <strong className="font-bold text-white">
                    {lastReadLabel}
                  </strong>
                </span>
              </button>
            )}

            {/* Bookmarks Counter Button */}
            <button
              type="button"
              onClick={onOpenBookmarks}
              className="touch-manipulation inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/8 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
            >
              <Bookmark
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-[#2DD4BF]"
              />
              <span>{t("quranPage.bookmarksCount")}</span>
              <span className="mq-tabular rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold text-[#2DD4BF]">
                {bookmarksCount}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

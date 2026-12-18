import { memo, useEffect, useRef, useState } from "react";
import {
  Bookmark,
  BookMarked,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Info,
  Sparkles,
  X,
} from "lucide-react";
import { buildBookmarkKey } from "@tools/quran/quranStorage.js";
import { formatArabicIndicDigits } from "@tools/services/quranService.js";

const ARABIC_FONT_CLASSES = {
  sm: "text-2xl leading-[2.25] sm:text-[1.65rem]",
  md: "text-[1.65rem] leading-[2.3] sm:text-[1.95rem]",
  lg: "text-[1.95rem] leading-[2.35] sm:text-[2.3rem]",
  xl: "text-[2.2rem] leading-[2.4] sm:text-[2.65rem]",
};

export const QuranVerseList = memo(function QuranVerseList({
  surah,
  fontScale,
  showTranslation,
  readingMode,
  bookmarkedKeys,
  lastRead,
  highlightedAyah,
  notice,
  onDismissNotice,
  onToggleBookmark,
  onMarkLastRead,
  onPrevSurah,
  onNextSurah,
  t,
}) {
  const [copiedAyah, setCopiedAyah] = useState(null);
  const [copyErrorAyah, setCopyErrorAyah] = useState(null);
  const [selectedFlowAyahNum, setSelectedFlowAyahNum] = useState(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const arabicTextClass =
    ARABIC_FONT_CLASSES[fontScale] ?? ARABIC_FONT_CLASSES.md;

  const handleCopyAyah = async (ayah) => {
    const lines = [ayah.arabicText];
    if (showTranslation && readingMode === "cards") {
      lines.push(ayah.englishText);
    }
    lines.push(
      `— ${surah.englishName} (${surah.number}:${ayah.numberInSurah})`,
    );

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopyErrorAyah(null);
      setCopiedAyah(ayah.numberInSurah);
    } catch {
      setCopiedAyah(null);
      setCopyErrorAyah(ayah.numberInSurah);
    }

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedAyah(null);
      setCopyErrorAyah(null);
    }, 2200);
  };

  const selectedFlowAyah =
    readingMode === "flow" && selectedFlowAyahNum !== null
      ? (surah.ayahs.find((a) => a.numberInSurah === selectedFlowAyahNum) ??
        null)
      : null;

  return (
    <div className="min-w-0 space-y-5">
      {/* Surah Masthead & Verified Bismillah Banner */}
      <header className="rounded-3xl border border-border-subtle bg-surface p-5 text-center sm:p-7">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="mq-tabular rounded-full border border-accent-emerald/35 bg-accent-emerald/12 px-3 py-1 font-bold text-accent-emerald">
            {t("quranPage.reader.surahLabel")} {surah.number}
          </span>
          <span className="rounded-full border border-border-subtle bg-surface-elevated px-3 py-1 font-semibold text-ink-secondary">
            {t(`quranPage.reader.revelation.${surah.revelationType}`)}
          </span>
          <span className="mq-tabular rounded-full border border-border-subtle bg-surface-elevated px-3 py-1 font-semibold text-ink-secondary">
            {surah.numberOfAyahs} {t("quranPage.reader.ayahsLabel")}
          </span>
        </div>

        <h2
          lang="ar"
          dir="rtl"
          className="font-quran mt-4 text-3xl font-bold text-ink-primary sm:text-4xl"
        >
          {surah.name}
        </h2>

        <p className="mt-1 text-sm font-semibold text-accent-gold sm:text-base">
          {surah.englishName}{" "}
          <span className="font-normal text-ink-muted">
            — {surah.englishNameTranslation}
          </span>
        </p>

        {/* Sacred Bismillah Banner: Strictly omitted on Surah 1 (Al-Fatihah) & Surah 9 (At-Tawbah) */}
        {surah.showBismillahBanner && surah.bismillahText && (
          <div className="mt-5 border-t border-border-subtle pt-5">
            <p
              lang="ar"
              dir="rtl"
              className="font-quran text-2xl leading-[2.2] text-accent-emerald sm:text-3xl"
            >
              {surah.bismillahText}
            </p>
          </div>
        )}
      </header>

      {/* Transient Reader Status Notice */}
      {notice && (
        <div
          role={notice.tone === "warn" ? "alert" : "status"}
          aria-live="polite"
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-xs font-semibold ${
            notice.tone === "warn"
              ? "border-amber-500/40 bg-amber-500/12 text-amber-800 dark:text-amber-200"
              : "border-accent-emerald/40 bg-accent-emerald/12 text-accent-emerald"
          }`}
        >
          <span>{notice.message}</span>
          <button
            type="button"
            aria-label={t("quranPage.reader.dismissNotice")}
            onClick={onDismissNotice}
            className="touch-manipulation inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full hover:bg-black/10 dark:hover:bg-white/10"
          >
            <X aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Reading Canvas */}
      {readingMode === "cards" ? (
        <ol className="min-w-0 space-y-3.5">
          {surah.ayahs.map((ayah) => {
            const bmKey = buildBookmarkKey(surah.number, ayah.numberInSurah);
            const isBookmarked = bookmarkedKeys.has(bmKey);
            const isHighlighted = highlightedAyah === ayah.numberInSurah;
            const isLastRead =
              lastRead?.surahNumber === surah.number &&
              lastRead?.ayahNumber === ayah.numberInSurah;
            const isCopied = copiedAyah === ayah.numberInSurah;
            const isCopyErr = copyErrorAyah === ayah.numberInSurah;

            return (
              <li
                key={ayah.globalNumber}
                id={`ayah-${ayah.numberInSurah}`}
                className={`min-w-0 scroll-mt-28 rounded-3xl border p-4 transition-colors [content-visibility:auto] [contain-intrinsic-size:auto_180px] sm:p-6 ${
                  isHighlighted
                    ? "border-accent-gold bg-accent-gold/8 ring-1 ring-accent-gold/35"
                    : isBookmarked
                      ? "border-accent-emerald/45 bg-surface"
                      : "border-border-subtle bg-surface"
                }`}
              >
                {/* Verse Action & Metadata Header */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mq-tabular inline-flex items-center rounded-full border border-accent-emerald/35 bg-accent-emerald/12 px-2.5 py-0.5 text-xs font-bold text-accent-emerald">
                      {surah.number}:{ayah.numberInSurah}
                    </span>

                    <span className="mq-tabular text-[11px] font-medium text-ink-muted">
                      {t("quranPage.reader.juzLabel")} {ayah.juz} ·{" "}
                      {t("quranPage.reader.pageLabel")} {ayah.page}
                    </span>

                    {ayah.hasSajda && (
                      <span
                        title={t("quranPage.reader.sajdaHint")}
                        className="inline-flex items-center gap-1 rounded-full border border-accent-gold/45 bg-accent-gold/15 px-2.5 py-0.5 text-[11px] font-bold text-accent-gold"
                      >
                        <Sparkles
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0"
                        />
                        <span>{t("quranPage.reader.sajdaBadge")}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`${t("quranPage.reader.markLastRead")} ${surah.number}:${ayah.numberInSurah}`}
                      title={t("quranPage.reader.markLastRead")}
                      onClick={() => onMarkLastRead(ayah.numberInSurah)}
                      className={`touch-manipulation inline-flex h-8 w-8 items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                        isLastRead
                          ? "border-accent-gold/60 bg-accent-gold/15 text-accent-gold"
                          : "border-border-subtle bg-surface-elevated text-ink-muted hover:border-accent-gold/50 hover:text-accent-gold"
                      }`}
                    >
                      <BookMarked aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      aria-label={`${t("quranPage.reader.copyAyah")} ${surah.number}:${ayah.numberInSurah}`}
                      title={
                        isCopied
                          ? t("quranPage.reader.copied")
                          : isCopyErr
                            ? t("quranPage.reader.copyFailed")
                            : t("quranPage.reader.copyAyah")
                      }
                      onClick={() => handleCopyAyah(ayah)}
                      className={`touch-manipulation inline-flex h-8 items-center gap-1 rounded-xl border px-2 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                        isCopied
                          ? "border-accent-emerald bg-accent-emerald/15 text-accent-emerald"
                          : isCopyErr
                            ? "border-amber-500/50 bg-amber-500/12 text-amber-600 dark:text-amber-300"
                            : "border-border-subtle bg-surface-elevated text-ink-muted hover:border-accent-emerald/50 hover:text-ink-primary"
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>{t("quranPage.reader.copied")}</span>
                        </>
                      ) : isCopyErr ? (
                        <span>{t("quranPage.reader.copyFailed")}</span>
                      ) : (
                        <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      aria-pressed={isBookmarked}
                      aria-label={
                        isBookmarked
                          ? `${t("quranPage.reader.bookmarkRemove")} ${surah.number}:${ayah.numberInSurah}`
                          : `${t("quranPage.reader.bookmarkAdd")} ${surah.number}:${ayah.numberInSurah}`
                      }
                      onClick={() => onToggleBookmark(ayah.numberInSurah)}
                      className={`touch-manipulation inline-flex h-8 w-8 items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                        isBookmarked
                          ? "border-accent-emerald bg-accent-emerald text-white"
                          : "border-border-subtle bg-surface-elevated text-ink-muted hover:border-accent-emerald/50 hover:text-accent-emerald"
                      }`}
                    >
                      <Bookmark
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 ${isBookmarked ? "fill-current" : ""}`}
                      />
                    </button>
                  </div>
                </div>

                {/* Sacred Uthmani Arabic Verse */}
                <p
                  lang="ar"
                  dir="rtl"
                  className={`font-quran whitespace-normal wrap-break-words text-right text-ink-primary ${arabicTextClass}`}
                >
                  <span>{ayah.arabicText}</span>{" "}
                  <span
                    aria-hidden="true"
                    className="inline-block px-1 text-[0.75em] font-bold text-accent-gold"
                  >
                    ﴿{formatArabicIndicDigits(ayah.numberInSurah)}﴾
                  </span>
                </p>

                {/* Optional Saheeh International English Translation */}
                {showTranslation && (
                  <p
                    lang="en"
                    dir="ltr"
                    className="mt-4 whitespace-normal wrap-break-words border-t border-border-subtle/70 pt-3.5 text-left text-sm leading-relaxed text-ink-secondary sm:text-[0.95rem]"
                  >
                    {ayah.englishText}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        /* Compact Arabic Mushaf Flow Mode */
        <section
          aria-label={t("quranPage.toolbar.modes.flow")}
          className="min-w-0 space-y-4 rounded-3xl border border-border-subtle bg-surface p-5 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
            <p className="text-xs text-ink-muted">
              {t("quranPage.reader.flowHint")}
            </p>

            {selectedFlowAyah && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mq-tabular rounded-full bg-accent-emerald/15 px-2.5 py-0.5 text-xs font-bold text-accent-emerald">
                  {surah.number}:{selectedFlowAyah.numberInSurah}
                </span>

                <button
                  type="button"
                  onClick={() => onMarkLastRead(selectedFlowAyah.numberInSurah)}
                  className="touch-manipulation inline-flex items-center gap-1 rounded-xl border border-border-subtle bg-surface-elevated px-2.5 py-1 text-[11px] font-semibold text-ink-primary hover:border-accent-gold/50"
                >
                  <BookMarked
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-accent-gold"
                  />
                  <span>{t("quranPage.reader.markLastRead")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyAyah(selectedFlowAyah)}
                  className="touch-manipulation inline-flex items-center gap-1 rounded-xl border border-border-subtle bg-surface-elevated px-2.5 py-1 text-[11px] font-semibold text-ink-primary hover:border-accent-emerald/50"
                >
                  {copiedAyah === selectedFlowAyah.numberInSurah ? (
                    <Check
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-accent-emerald"
                    />
                  ) : (
                    <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {copiedAyah === selectedFlowAyah.numberInSurah
                      ? t("quranPage.reader.copied")
                      : t("quranPage.reader.copyAyah")}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onToggleBookmark(selectedFlowAyah.numberInSurah)
                  }
                  className={`touch-manipulation inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-semibold ${
                    bookmarkedKeys.has(
                      buildBookmarkKey(
                        surah.number,
                        selectedFlowAyah.numberInSurah,
                      ),
                    )
                      ? "border-accent-emerald bg-accent-emerald text-white"
                      : "border-border-subtle bg-surface-elevated text-ink-primary"
                  }`}
                >
                  <Bookmark aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>
                    {bookmarkedKeys.has(
                      buildBookmarkKey(
                        surah.number,
                        selectedFlowAyah.numberInSurah,
                      ),
                    )
                      ? t("quranPage.reader.bookmarkRemove")
                      : t("quranPage.reader.bookmarkAdd")}
                  </span>
                </button>
              </div>
            )}
          </div>

          <div
            lang="ar"
            dir="rtl"
            className={`font-quran whitespace-normal wrap-break-words text-justify text-ink-primary ${arabicTextClass}`}
          >
            {surah.ayahs.map((ayah) => {
              const isBookmarked = bookmarkedKeys.has(
                buildBookmarkKey(surah.number, ayah.numberInSurah),
              );
              const isSelected = selectedFlowAyahNum === ayah.numberInSurah;
              const isHighlighted = highlightedAyah === ayah.numberInSurah;

              return (
                <span
                  key={ayah.globalNumber}
                  id={`ayah-${ayah.numberInSurah}`}
                  className={`scroll-mt-28 rounded-lg px-0.5 transition-colors ${
                    isHighlighted || isSelected ? "bg-accent-gold/18" : ""
                  }`}
                >
                  <span>{ayah.arabicText}</span>{" "}
                  <button
                    type="button"
                    aria-label={`${t("quranPage.directory.ayahShort")} ${ayah.numberInSurah}`}
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelectedFlowAyahNum((prev) =>
                        prev === ayah.numberInSurah ? null : ayah.numberInSurah,
                      )
                    }
                    className={`touch-manipulation mx-1 inline-flex items-center rounded-lg px-1 text-[0.72em] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                      isBookmarked
                        ? "bg-accent-emerald/15 text-accent-emerald"
                        : isSelected
                          ? "bg-accent-gold/25 text-accent-gold"
                          : "text-accent-gold hover:bg-accent-gold/15"
                    }`}
                  >
                    ﴿{formatArabicIndicDigits(ayah.numberInSurah)}﴾
                  </button>{" "}
                </span>
              );
            })}
          </div>
        </section>
      )}

      {/* Bottom Surah Navigation & Source Attribution */}
      <footer className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={surah.number <= 1}
            onClick={onPrevSurah}
            className="touch-manipulation inline-flex items-center gap-1.5 rounded-2xl border border-border-subtle bg-surface px-4 py-2.5 text-xs font-bold text-ink-primary transition-colors hover:border-accent-emerald/50 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft
              aria-hidden="true"
              className="h-4 w-4 rtl:rotate-180"
            />
            <span>{t("quranPage.toolbar.prevSurah")}</span>
          </button>

          <button
            type="button"
            disabled={surah.number >= 114}
            onClick={onNextSurah}
            className="touch-manipulation inline-flex items-center gap-1.5 rounded-2xl border border-border-subtle bg-surface px-4 py-2.5 text-xs font-bold text-ink-primary transition-colors hover:border-accent-emerald/50 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>{t("quranPage.toolbar.nextSurah")}</span>
            <ChevronRight
              aria-hidden="true"
              className="h-4 w-4 rtl:rotate-180"
            />
          </button>
        </div>

        <div className="space-y-2 rounded-2xl border border-border-subtle bg-surface p-4 text-xs leading-relaxed text-ink-muted">
          {showTranslation && readingMode === "cards" && (
            <p className="flex items-start gap-2">
              <Info
                aria-hidden="true"
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-gold"
              />
              <span>{t("quranPage.reader.translationNotice")}</span>
            </p>
          )}
          <p className="text-[11px] text-ink-muted/85">
            {t("quranPage.reader.sourceAttribution")}
          </p>
        </div>
      </footer>
    </div>
  );
});

import { ensureQuranFontLoaded } from "@tools/quran/quranFontLoader.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import {
  loadQuranPrefs,
  removeQuranBookmark,
  saveQuranPrefs,
  toggleQuranBookmark,
  updateLastRead,
  updateQuranDisplayPrefs,
} from "@tools/quran/quranStorage.js";
import {
  clampSurahNumber,
  fetchSurahDetail,
  fetchSurahIndex,
} from "@tools/services/quranService.js";
import { QuranHeaderBanner } from "@ui/widgets/quran/QuranHeaderBanner.jsx";
import { QuranReadingToolbar } from "@ui/widgets/quran/QuranReadingToolbar.jsx";
import {
  QuranErrorPanel,
  QuranSurahSkeleton,
} from "@ui/widgets/quran/QuranStateViews.jsx";
import { QuranVerseList } from "@ui/widgets/quran/QuranVerseList.jsx";
import { SurahDirectoryPanel } from "@ui/widgets/quran/SurahDirectoryPanel.jsx";

function parseAyahParam(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 286) {
    return null;
  }
  return num;
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function QuranReaderPage() {
  const { t, locale } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeSurahNumber = clampSurahNumber(searchParams.get("surah"), 1);
  const targetAyah = parseAyahParam(searchParams.get("ayah"));

  const [prefs, setPrefs] = useState(() => loadQuranPrefs());
  const [directoryTab, setDirectoryTab] = useState("surahs");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [indexRetryToken, setIndexRetryToken] = useState(0);
  const [indexFetchState, setIndexFetchState] = useState({
    token: -1,
    data: [],
    errorCode: null,
  });

  const [surahRetryToken, setSurahRetryToken] = useState(0);
  const surahRequestKey = `${activeSurahNumber}:${surahRetryToken}`;
  const [surahFetchState, setSurahFetchState] = useState({
    key: null,
    data: null,
    errorCode: null,
  });

  const [highlightedAyah, setHighlightedAyah] = useState(() => targetAyah);
  const [scrollNonce, setScrollNonce] = useState(0);
  const [notice, setNotice] = useState(null);
  const noticeTimerRef = useRef(null);

  // Persist bounded user preferences & bookmarks
    useEffect(() => {
    ensureQuranFontLoaded();
  }, []);

  useEffect(() => {
    saveQuranPrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  // Fetch verified 114-Surah directory (cached in-memory after first load)
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    fetchSurahIndex({ signal: controller.signal })
      .then((data) => {
        if (cancelled) return;
        setIndexFetchState({ token: indexRetryToken, data, errorCode: null });
      })
      .catch((err) => {
        if (cancelled || err?.code === "ABORTED") return;
        setIndexFetchState((prev) => ({
          token: indexRetryToken,
          data: prev.data,
          errorCode: err?.code ?? "DEFAULT",
        }));
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [indexRetryToken]);

  // Fetch verified dual-edition Surah (Uthmani Arabic + Saheeh English, LRU-cached)
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    fetchSurahDetail(activeSurahNumber, { signal: controller.signal })
      .then((data) => {
        if (cancelled) return;
        setSurahFetchState({ key: surahRequestKey, data, errorCode: null });
      })
      .catch((err) => {
        if (cancelled || err?.code === "ABORTED") return;
        setSurahFetchState({
          key: surahRequestKey,
          data: null,
          errorCode: err?.code ?? "DEFAULT",
        });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeSurahNumber, surahRequestKey]);

  const indexLoading = indexFetchState.token !== indexRetryToken;
  const surahs = indexFetchState.data;
  const indexError =
    indexFetchState.token === indexRetryToken
      ? indexFetchState.errorCode
      : null;

  const surahLoading = surahFetchState.key !== surahRequestKey;
  const surahDetail =
    surahFetchState.key === surahRequestKey ? surahFetchState.data : null;
  const surahError =
    surahFetchState.key === surahRequestKey ? surahFetchState.errorCode : null;

  // Scroll to target Ayah after Surah DOM renders
  useEffect(() => {
    if (
      !surahDetail ||
      targetAyah === null ||
      targetAyah > surahDetail.numberOfAyahs
    ) {
      return undefined;
    }

    const rafId = window.requestAnimationFrame(() => {
      const targetEl = document.getElementById(`ayah-${targetAyah}`);
      if (targetEl) {
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "center",
        });
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [surahDetail, targetAyah, scrollNonce]);

  // Auto-clear temporary Ayah highlight
  useEffect(() => {
    if (highlightedAyah === null) return undefined;
    const timer = window.setTimeout(() => {
      setHighlightedAyah(null);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [highlightedAyah, scrollNonce]);

  const bookmarkedKeys = useMemo(
    () => new Set(prefs.bookmarks.map((item) => item.key)),
    [prefs.bookmarks],
  );

  const activeSurahSummary = useMemo(() => {
    const fromIndex = surahs.find((item) => item.number === activeSurahNumber);
    if (fromIndex) return fromIndex;
    if (surahDetail) {
      return {
        number: surahDetail.number,
        name: surahDetail.name,
        englishName: surahDetail.englishName,
      };
    }
    return null;
  }, [surahs, activeSurahNumber, surahDetail]);

  const showNotice = useCallback((message, tone = "info") => {
    setNotice({ message, tone });
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
    }, 3200);
  }, []);

  const handleDismissNotice = useCallback(() => {
    setNotice(null);
  }, []);

  const navigateToSurah = useCallback(
    (nextNumber, ayahNumber = null) => {
      const safeNumber = clampSurahNumber(nextNumber, 1);
      if (ayahNumber !== null) {
        setSearchParams({
          surah: String(safeNumber),
          ayah: String(ayahNumber),
        });
        setHighlightedAyah(ayahNumber);
        setScrollNonce((prev) => prev + 1);
        return;
      }

      setSearchParams({ surah: String(safeNumber) });
      setHighlightedAyah(null);
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    },
    [setSearchParams],
  );

  const handleSelectSurah = useCallback(
    (surahNumber) => {
      navigateToSurah(surahNumber, null);
    },
    [navigateToSurah],
  );

  const handleSelectBookmark = useCallback(
    (surahNumber, ayahNumber) => {
      navigateToSurah(surahNumber, ayahNumber);
    },
    [navigateToSurah],
  );

  const handleJumpToLastRead = useCallback(() => {
    if (!prefs.lastRead) return;
    navigateToSurah(prefs.lastRead.surahNumber, prefs.lastRead.ayahNumber);
  }, [prefs.lastRead, navigateToSurah]);

  const handlePrevSurah = useCallback(() => {
    if (activeSurahNumber <= 1) return;
    navigateToSurah(activeSurahNumber - 1, null);
  }, [activeSurahNumber, navigateToSurah]);

  const handleNextSurah = useCallback(() => {
    if (activeSurahNumber >= 114) return;
    navigateToSurah(activeSurahNumber + 1, null);
  }, [activeSurahNumber, navigateToSurah]);

  const handleOpenMobileDirectory = useCallback(() => {
    setDirectoryTab("surahs");
    setMobileDrawerOpen(true);
  }, []);

  const handleCloseMobileDirectory = useCallback(() => {
    setMobileDrawerOpen(false);
  }, []);

  const handleOpenBookmarks = useCallback(() => {
    setDirectoryTab("bookmarks");
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023px)").matches
    ) {
      setMobileDrawerOpen(true);
    }
  }, []);

  const handleToggleBookmark = useCallback(
    (ayahNumber) => {
      if (!surahDetail) return;
      let hitLimit = false;
      setPrefs((prev) => {
        const res = toggleQuranBookmark(prev, {
          surahNumber: surahDetail.number,
          ayahNumber,
          surahNameAr: surahDetail.name,
          surahNameEn: surahDetail.englishName,
        });
        hitLimit = res.limitReached;
        return res.prefs;
      });
      if (hitLimit) {
        showNotice(t("quranPage.reader.bookmarkLimitReached"), "warn");
      }
    },
    [surahDetail, showNotice, t],
  );

  const handleRemoveBookmark = useCallback((key) => {
    setPrefs((prev) => removeQuranBookmark(prev, key));
  }, []);

  const handleMarkLastRead = useCallback(
    (ayahNumber) => {
      if (!surahDetail) return;
      setPrefs((prev) =>
        updateLastRead(prev, {
          surahNumber: surahDetail.number,
          ayahNumber,
          surahNameAr: surahDetail.name,
          surahNameEn: surahDetail.englishName,
        }),
      );
      showNotice(t("quranPage.reader.lastReadSaved"), "info");
    },
    [surahDetail, showNotice, t],
  );

  const handleChangeFontScale = useCallback((fontScale) => {
    setPrefs((prev) => updateQuranDisplayPrefs(prev, { fontScale }));
  }, []);

  const handleToggleTranslation = useCallback(() => {
    setPrefs((prev) =>
      updateQuranDisplayPrefs(prev, { showTranslation: !prev.showTranslation }),
    );
  }, []);

  const handleChangeReadingMode = useCallback((readingMode) => {
    setPrefs((prev) => updateQuranDisplayPrefs(prev, { readingMode }));
  }, []);

  const handleRetryIndex = useCallback(() => {
    setIndexRetryToken((prev) => prev + 1);
  }, []);

  const handleRetrySurah = useCallback(() => {
    setSurahRetryToken((prev) => prev + 1);
  }, []);

  return (
    <div className="min-w-0 space-y-6">
      <QuranHeaderBanner
        activeSurahSummary={activeSurahSummary}
        lastRead={prefs.lastRead}
        bookmarksCount={prefs.bookmarks.length}
        locale={locale}
        onOpenMobileDirectory={handleOpenMobileDirectory}
        onJumpToLastRead={handleJumpToLastRead}
        onOpenBookmarks={handleOpenBookmarks}
        t={t}
      />

      <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-4">
          <SurahDirectoryPanel
            surahs={surahs}
            indexLoading={indexLoading}
            indexError={indexError}
            activeSurahNumber={activeSurahNumber}
            bookmarks={prefs.bookmarks}
            activeTab={directoryTab}
            mobileOpen={mobileDrawerOpen}
            locale={locale}
            onChangeTab={setDirectoryTab}
            onSelectSurah={handleSelectSurah}
            onSelectBookmark={handleSelectBookmark}
            onRemoveBookmark={handleRemoveBookmark}
            onCloseMobile={handleCloseMobileDirectory}
            onRetryIndex={handleRetryIndex}
            t={t}
          />
        </div>

        <div className="min-w-0 space-y-5 lg:col-span-8">
          <QuranReadingToolbar
            surahNumber={activeSurahNumber}
            fontScale={prefs.fontScale}
            showTranslation={prefs.showTranslation}
            readingMode={prefs.readingMode}
            onChangeFontScale={handleChangeFontScale}
            onToggleTranslation={handleToggleTranslation}
            onChangeReadingMode={handleChangeReadingMode}
            onPrevSurah={handlePrevSurah}
            onNextSurah={handleNextSurah}
            t={t}
          />

          {surahLoading ? (
            <QuranSurahSkeleton label={t("quranPage.states.loadingSurah")} />
          ) : surahError || !surahDetail ? (
            <QuranErrorPanel
              errorCode={surahError}
              onRetry={handleRetrySurah}
              t={t}
            />
          ) : (
            <QuranVerseList
              key={surahDetail.number}
              surah={surahDetail}
              fontScale={prefs.fontScale}
              showTranslation={prefs.showTranslation}
              readingMode={prefs.readingMode}
              bookmarkedKeys={bookmarkedKeys}
              lastRead={prefs.lastRead}
              highlightedAyah={highlightedAyah}
              notice={notice}
              onDismissNotice={handleDismissNotice}
              onToggleBookmark={handleToggleBookmark}
              onMarkLastRead={handleMarkLastRead}
              onPrevSurah={handlePrevSurah}
              onNextSurah={handleNextSurah}
              t={t}
            />
          )}
        </div>
      </div>
    </div>
  );
}

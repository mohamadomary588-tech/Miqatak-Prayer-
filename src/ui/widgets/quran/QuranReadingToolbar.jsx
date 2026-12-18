import {
  AlignRight,
  ChevronLeft,
  ChevronRight,
  Languages,
  LayoutList,
} from "lucide-react";
import {
  QURAN_FONT_SCALES,
  QURAN_READING_MODES,
} from "@tools/schemas/stateSchemas.js";

export function QuranReadingToolbar({
  surahNumber,
  fontScale,
  showTranslation,
  readingMode,
  onChangeFontScale,
  onToggleTranslation,
  onChangeReadingMode,
  onPrevSurah,
  onNextSurah,
  t,
}) {
  const isFirst = surahNumber <= 1;
  const isLast = surahNumber >= 114;
  const isFlowMode = readingMode === "flow";

  return (
    <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2.5 rounded-3xl border border-border-subtle bg-surface p-3 sm:p-4">
      {/* Left/Start Group: Reading Mode + Translation + Font Scale */}
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {/* Reading Mode Switcher */}
        <div
          role="group"
          aria-label={t("quranPage.toolbar.modeLabel")}
          className="inline-flex items-center gap-1 rounded-xl border border-border-subtle bg-surface-elevated p-1"
        >
          {QURAN_READING_MODES.map((modeId) => {
            const selected = readingMode === modeId;
            const Icon = modeId === "cards" ? LayoutList : AlignRight;
            return (
              <button
                key={modeId}
                type="button"
                aria-pressed={selected}
                onClick={() => onChangeReadingMode(modeId)}
                className={`touch-manipulation inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                  selected
                    ? "bg-accent-emerald text-white"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span>{t(`quranPage.toolbar.modes.${modeId}`)}</span>
              </button>
            );
          })}
        </div>

        {/* English Translation Toggle (active in Verse Cards mode) */}
        <button
          type="button"
          disabled={isFlowMode}
          aria-pressed={!isFlowMode && showTranslation}
          aria-label={t("quranPage.toolbar.translationToggle")}
          onClick={onToggleTranslation}
          className={`touch-manipulation inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-45 ${
            !isFlowMode && showTranslation
              ? "border-accent-emerald/50 bg-accent-emerald/12 text-accent-emerald"
              : "border-border-subtle bg-surface-elevated text-ink-secondary hover:text-ink-primary"
          }`}
        >
          <Languages aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span>{t("quranPage.toolbar.translationShort")}</span>
        </button>

        {/* Arabic Font Scale */}
        <div
          role="group"
          aria-label={t("quranPage.toolbar.fontSizeLabel")}
          className="inline-flex items-center gap-0.5 rounded-xl border border-border-subtle bg-surface-elevated p-1"
        >
          {QURAN_FONT_SCALES.map((scaleId) => {
            const selected = fontScale === scaleId;
            return (
              <button
                key={scaleId}
                type="button"
                aria-pressed={selected}
                onClick={() => onChangeFontScale(scaleId)}
                className={`touch-manipulation min-w-7 rounded-lg px-2 py-1 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                  selected
                    ? "bg-accent-gold text-slate-950"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                {t(`quranPage.toolbar.scales.${scaleId}`)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right/End Group: Prev / Next Surah */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          disabled={isFirst}
          aria-label={t("quranPage.toolbar.prevSurah")}
          onClick={onPrevSurah}
          className="touch-manipulation inline-flex h-9 items-center gap-1 rounded-xl border border-border-subtle bg-surface-elevated px-2.5 text-xs font-semibold text-ink-primary transition-colors hover:border-accent-emerald/50 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
          <span className="hidden sm:inline">
            {t("quranPage.toolbar.prevSurah")}
          </span>
        </button>

        <button
          type="button"
          disabled={isLast}
          aria-label={t("quranPage.toolbar.nextSurah")}
          onClick={onNextSurah}
          className="touch-manipulation inline-flex h-9 items-center gap-1 rounded-xl border border-border-subtle bg-surface-elevated px-2.5 text-xs font-semibold text-ink-primary transition-colors hover:border-accent-emerald/50 hover:text-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="hidden sm:inline">
            {t("quranPage.toolbar.nextSurah")}
          </span>
          <ChevronRight aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
}

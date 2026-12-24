import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { formatNumber, formatRepeatBadge } from "./duaIcons.js";

const LONG_ARABIC_THRESHOLD = 110;

export function DuaCard({ item, index, showTransliteration, locale, t }) {
  const [copyState, setCopyState] = useState("idle");
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const isQuran = item.provenanceType === "quran";
  const isLongArabic = (item.arabic?.length ?? 0) > LONG_ARABIC_THRESHOLD;
  const localizedSource = item.source?.[locale] ?? "";
  const localizedMeaning = item.meaning?.[locale] ?? "";
  const repeatLabel = formatRepeatBadge(item.repeat, locale, t);
  const provenanceLabel = t(`duaPage.card.provenance.${item.provenanceType}`);
  const cardIndexLabel = String(index + 1).padStart(2, "0");

  const handleCopy = async () => {
    const payload = localizedSource
      ? `${item.arabic}\n— ${localizedSource}`
      : item.arabic;

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }
      await navigator.clipboard.writeText(payload);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopyState("idle");
    }, 2400);
  };

  const copyLabel =
    copyState === "copied"
      ? t("duaPage.card.copied")
      : copyState === "failed"
        ? t("duaPage.card.copyFailed")
        : t("duaPage.card.copy");

  return (
    <li
      className={`flex min-w-0 flex-col justify-between gap-4 rounded-3xl border p-5 transition-colors ${
        isQuran
          ? "border-accent-gold/35 bg-surface"
          : "border-border-subtle bg-surface"
      }`}
    >
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mq-tabular inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-border-subtle bg-surface-elevated px-2 text-[11px] font-bold text-ink-muted">
              {formatNumber(Number(cardIndexLabel), locale)}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                isQuran
                  ? "border-accent-gold/35 bg-accent-gold/12 text-accent-gold"
                  : item.provenanceType === "hadith"
                    ? "border-accent-emerald/30 bg-accent-emerald/10 text-accent-emerald"
                    : "border-border-subtle bg-surface-elevated text-ink-muted"
              }`}
            >
              {provenanceLabel}
            </span>
          </div>

          {repeatLabel && (
            <span className="mq-tabular shrink-0 rounded-full border border-accent-gold/30 bg-accent-gold/10 px-2.5 py-0.5 text-[11px] font-bold text-accent-gold">
              {repeatLabel}
            </span>
          )}
        </div>

        <div
          className={`min-w-0 rounded-2xl px-4 py-3.5 ${
            isQuran
              ? "border border-accent-gold/20 bg-accent-gold/6"
              : "bg-surface-elevated/80"
          }`}
        >
          <p
            lang="ar"
            dir="rtl"
            className={`wrap-break-word text-ink-primary ${
              isQuran
                ? "font-quran text-xl leading-[2.3] sm:text-2xl"
                : isLongArabic
                  ? "text-lg font-bold leading-loose sm:text-xl"
                  : "text-xl font-bold leading-loose sm:text-2xl"
            }`}
          >
            {item.arabic}
          </p>
        </div>

        {showTransliteration && item.transliteration && (
          <p
            dir="ltr"
            className="wrap-break-word text-start text-xs font-semibold leading-relaxed text-accent-emerald sm:text-sm"
          >
            {item.transliteration}
          </p>
        )}

        {localizedMeaning && (
          <p className="wrap-break-word text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {localizedMeaning}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border-subtle/70 pt-3">
        <span className="max-w-full wrap-break-word rounded-full border border-border-subtle bg-surface-elevated px-3 py-1 text-[11px] font-semibold text-ink-muted">
          {localizedSource}
        </span>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={`${t("duaPage.card.copyAriaPrefix")}: ${localizedSource || cardIndexLabel}`}
          className={`touch-manipulation inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald ${
            copyState === "copied"
              ? "border-accent-emerald/50 bg-accent-emerald/12 text-accent-emerald"
              : "border-border-subtle bg-surface-elevated text-ink-secondary hover:border-accent-emerald/45 hover:text-ink-primary"
          }`}
        >
          {copyState === "copied" ? (
            <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <Copy aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          )}
          <span aria-live="polite">{copyLabel}</span>
        </button>
      </div>
    </li>
  );
}

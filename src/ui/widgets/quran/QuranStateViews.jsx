import { AlertTriangle, RefreshCw } from "lucide-react";

const KNOWN_ERROR_CODES = new Set([
  "TIMEOUT",
  "NETWORK_ERROR",
  "HTTP_ERROR",
  "ALIGNMENT_ERROR",
  "EDITION_MISMATCH",
  "INVALID_PAYLOAD",
]);

export function QuranDirectorySkeleton({ label }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="space-y-2 p-1"
    >
      {Array.from({ length: 8 }, (_, idx) => (
        <div
          key={idx}
          className="h-14 w-full animate-pulse rounded-2xl border border-border-subtle bg-surface-elevated/70"
        />
      ))}
    </div>
  );
}

export function QuranSurahSkeleton({ label }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="space-y-4"
    >
      <div className="h-36 w-full animate-pulse rounded-3xl border border-border-subtle bg-surface" />
      {Array.from({ length: 4 }, (_, idx) => (
        <div
          key={idx}
          className="space-y-3 rounded-3xl border border-border-subtle bg-surface p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="h-6 w-24 animate-pulse rounded-full bg-surface-elevated" />
            <div className="h-6 w-20 animate-pulse rounded-full bg-surface-elevated" />
          </div>
          <div className="ms-auto h-8 w-11/12 animate-pulse rounded-xl bg-surface-elevated" />
          <div className="ms-auto h-8 w-3/4 animate-pulse rounded-xl bg-surface-elevated" />
          <div className="h-4 w-5/6 animate-pulse rounded-lg bg-surface-elevated/70" />
        </div>
      ))}
    </div>
  );
}
export function QuranErrorPanel({ errorCode, onRetry, compact = false, t }) {
  const safeCode = KNOWN_ERROR_CODES.has(errorCode) ? errorCode : "DEFAULT";

  return (
    <section
      role="alert"
      className={`flex flex-col items-center justify-center rounded-3xl border border-amber-500/35 bg-surface text-center ${
        compact ? "gap-3 p-4" : "gap-4 p-6 sm:p-10"
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 ${
          compact ? "h-10 w-10" : "h-12 w-12"
        }`}
      >
        <AlertTriangle className={compact ? "h-5 w-5" : "h-6 w-6"} />
      </span>

      <div className="max-w-md space-y-1.5">
        <h2
          className={`font-bold text-ink-primary ${
            compact ? "text-sm" : "text-base sm:text-lg"
          }`}
        >
          {t("quranPage.states.errorTitle")}
        </h2>
        <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
          {t(`quranPage.states.errors.${safeCode}`)}
        </p>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="touch-manipulation inline-flex items-center gap-2 rounded-xl bg-accent-emerald px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
        >
          <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
          <span>{t("quranPage.states.retry")}</span>
        </button>
      )}
    </section>
  );
}

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, CheckCircle2, Copy, Mail } from "lucide-react";

export function ReportDeliveryCard({ report, mailto, t }) {
  const [copyStatus, setCopyStatus] = useState("idle");
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!report) return null;

  const fullText = `${report.subject}\n\n${report.body}`;

  const handleCopyFullReport = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }
      await navigator.clipboard.writeText(fullText);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setCopyStatus("idle"), 2800);
  };

  return (
    <section
      role="status"
      aria-live="polite"
      className="min-w-0 space-y-4 rounded-3xl border border-accent-emerald/45 bg-accent-emerald/8 p-4 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent-emerald/15 text-accent-emerald"
        >
          <CheckCircle2 className="h-5 w-5" />
        </span>

        <div className="min-w-0 space-y-1">
          <h3 className="text-sm font-bold text-ink-primary sm:text-base">
            {t("supportCommon.delivery.readyTitle")}
          </h3>
          <p className="text-xs leading-relaxed text-ink-secondary">
            {mailto.canOpenMailto
              ? t("supportCommon.delivery.readyWithEmail")
              : t("supportCommon.delivery.readyCopyOnly")}
          </p>
        </div>
      </div>

      {mailto.canOpenMailto && mailto.isTruncated && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-amber-500/40 bg-amber-500/12 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800 dark:text-amber-200"
        >
          <AlertTriangle
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          <span>{t("supportCommon.delivery.truncatedWarning")}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        {mailto.canOpenMailto && mailto.href && (
          <a
            href={mailto.href}
            className="touch-manipulation inline-flex min-h-11 items-center gap-2 rounded-2xl bg-accent-emerald px-4 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
          >
            <Mail aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t("supportCommon.actions.openEmail")}</span>
          </a>
        )}

        <button
          type="button"
          onClick={handleCopyFullReport}
          className={`touch-manipulation inline-flex min-h-11 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald ${
            mailto.canOpenMailto
              ? "border-border-subtle bg-surface text-ink-primary hover:border-accent-emerald/55"
              : "border-accent-emerald bg-accent-emerald text-white hover:opacity-90"
          }`}
        >
          {copyStatus === "copied" ? (
            <>
              <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t("supportCommon.actions.copied")}</span>
            </>
          ) : (
            <>
              <Copy aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t("supportCommon.actions.copyReport")}</span>
            </>
          )}
        </button>
      </div>

      {copyStatus === "failed" && (
        <p
          role="alert"
          className="text-xs font-semibold text-amber-600 dark:text-amber-300"
        >
          {t("supportCommon.actions.copyFailed")}
        </p>
      )}

      <div className="min-w-0 space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
          {t("supportCommon.delivery.previewLabel")}
        </p>
        <pre
          dir="auto"
          className="max-h-72 w-full min-w-0 overflow-auto whitespace-pre-wrap wrap-break-words rounded-2xl border border-border-subtle bg-surface p-3.5 font-mono text-xs leading-relaxed text-ink-secondary"
        >
          {fullText}
        </pre>
      </div>
    </section>
  );
}

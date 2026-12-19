import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, ShieldCheck } from "lucide-react";
import { formatDiagnosticBlock } from "@tools/contact/contactReportBuilder.js";

export function DiagnosticPreviewCard({
  snapshot,
  included,
  onToggleIncluded,
  checkboxId,
  t,
}) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopySnapshot = async () => {
    try {
      if (!navigator.clipboard?.writeText) return;
      await navigator.clipboard.writeText(formatDiagnosticBlock(snapshot));
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failure; user can still inspect details
    }
  };

  const rows = [
    {
      label: t("supportCommon.diagnostics.fields.location"),
      value: `${snapshot.cityName} (${snapshot.countryCode})`,
    },
    {
      label: t("supportCommon.diagnostics.fields.timezone"),
      value: snapshot.timezone,
    },
    {
      label: t("supportCommon.diagnostics.fields.coords"),
      value: snapshot.approxCoords ?? "—",
    },
    {
      label: t("supportCommon.diagnostics.fields.method"),
      value: snapshot.calculationMethod,
    },
    {
      label: t("supportCommon.diagnostics.fields.madhab"),
      value: snapshot.madhab,
    },
    {
      label: t("supportCommon.diagnostics.fields.highLat"),
      value: snapshot.highLatitudeRule,
    },
    {
      label: t("supportCommon.diagnostics.fields.hijriOffset"),
      value:
        snapshot.hijriOffset >= 0
          ? `+${snapshot.hijriOffset}`
          : String(snapshot.hijriOffset),
    },
    {
      label: t("supportCommon.diagnostics.fields.date"),
      value: snapshot.dateIso,
    },
  ];

  return (
    <div className="min-w-0 rounded-2xl border border-border-subtle bg-surface-elevated/65 p-4">
      <div className="flex items-start gap-3">
        <input
          id={checkboxId}
          type="checkbox"
          checked={included}
          onChange={(event) => onToggleIncluded(event.target.checked)}
          className="mt-1 h-4 w-4 shrink-0 rounded border-border-subtle accent-accent-emerald focus-visible:outline-2 focus-visible:outline-accent-emerald"
        />

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={checkboxId}
              className="cursor-pointer text-xs font-bold text-ink-primary sm:text-sm"
            >
              {t("supportCommon.diagnostics.toggleLabel")}
            </label>
            <span className="inline-flex items-center gap-1 rounded-full border border-accent-emerald/35 bg-accent-emerald/12 px-2 py-0.5 text-[10px] font-bold text-accent-emerald">
              <ShieldCheck aria-hidden="true" className="h-3 w-3 shrink-0" />
              <span>{t("supportCommon.diagnostics.privacyBadge")}</span>
            </span>
          </div>

          <p className="text-xs leading-relaxed text-ink-muted">
            {t("supportCommon.diagnostics.toggleDesc")}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1.5">
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
              className="touch-manipulation inline-flex items-center gap-1 rounded-xl border border-border-subtle bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-ink-secondary transition-colors hover:border-accent-emerald/50 hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-accent-emerald"
            >
              <span>
                {expanded
                  ? t("supportCommon.diagnostics.hideDetails")
                  : t("supportCommon.diagnostics.showDetails")}
              </span>
              {expanded ? (
                <ChevronUp aria-hidden="true" className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleCopySnapshot}
              className="touch-manipulation inline-flex items-center gap-1 rounded-xl border border-border-subtle bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-ink-secondary transition-colors hover:border-accent-emerald/50 hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-accent-emerald"
            >
              {copied ? (
                <>
                  <Check
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-accent-emerald"
                  />
                  <span className="text-accent-emerald">
                    {t("supportCommon.actions.copied")}
                  </span>
                </>
              ) : (
                <>
                  <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{t("supportCommon.diagnostics.copySnapshot")}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {expanded && (
        <dl className="mt-3.5 grid min-w-0 grid-cols-1 gap-2 border-t border-border-subtle pt-3.5 sm:grid-cols-2">
          {rows.map((row) => (
            <div
              key={row.label}
              className="min-w-0 rounded-xl border border-border-subtle bg-surface px-3 py-2"
            >
              <dt className="text-[11px] font-medium text-ink-muted">
                {row.label}
              </dt>
              <dd className="mq-tabular mt-0.5 wrap-break-words text-xs font-semibold text-ink-primary">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

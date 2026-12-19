import { useState } from "react";
import { Link } from "react-router";
import {
  AlertCircle,
  BookOpen,
  Clock,
  Info,
  RefreshCw,
  RotateCcw,
  Send,
} from "lucide-react";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import {
  DISCREPANCY_PRAYERS,
  DISCREPANCY_SOURCES,
  extractFieldErrors,
  timingDiscrepancySchema,
} from "@tools/schemas/contactSchemas.js";
import {
  buildDiscrepancyReport,
  buildSafeMailtoUri,
  computeMinuteDifference,
  resolveContactEmail,
} from "@tools/contact/contactReportBuilder.js";
import { ContactPageHero } from "@ui/widgets/contact/ContactPageHero.jsx";
import { DiagnosticPreviewCard } from "@ui/widgets/contact/DiagnosticPreviewCard.jsx";
import { ReportDeliveryCard } from "@ui/widgets/contact/ReportDeliveryCard.jsx";
import { useActiveDiagnosticSnapshot } from "@ui/widgets/contact/useActiveDiagnosticSnapshot.js";

const FIELD_INPUT_IDS = {
  cityLabel: "mq-disc-city",
  dateIso: "mq-disc-date",
  miqatakTime: "mq-disc-miqatak-time",
  observedTime: "mq-disc-observed-time",
  sourceType: "mq-disc-source-type",
  sourceDetails: "mq-disc-source-details",
  notes: "mq-disc-notes",
};

export function ReportDiscrepancyPage() {
  const { t, locale } = useTranslation();
  const { displayCityLabel, todayIso, scheduleHHmm, snapshot } =
    useActiveDiagnosticSnapshot(locale);

  const [form, setForm] = useState(() => ({
    prayer: "fajr",
    cityLabel: displayCityLabel,
    dateIso: todayIso,
    miqatakTime: scheduleHHmm.fajr ?? "",
    observedTime: "",
    sourceType: "localMosque",
    sourceDetails: "",
    notes: "",
    includeDiagnostics: true,
  }));

  const [errors, setErrors] = useState({});
  const [prepared, setPrepared] = useState(null);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setPrepared(null);
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSelectPrayer = (prayerId) => {
    setForm((prev) => ({
      ...prev,
      prayer: prayerId,
      miqatakTime: scheduleHHmm[prayerId] ?? prev.miqatakTime,
    }));
    setPrepared(null);
    if (errors.prayer || errors.miqatakTime) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.prayer;
        delete next.miqatakTime;
        return next;
      });
    }
  };

  const handleSyncFromActiveCity = () => {
    setForm((prev) => ({
      ...prev,
      cityLabel: displayCityLabel || prev.cityLabel,
      dateIso: todayIso,
      miqatakTime: scheduleHHmm[prev.prayer] ?? prev.miqatakTime,
    }));
    setPrepared(null);
  };

  const handleReset = () => {
    setForm({
      prayer: "fajr",
      cityLabel: displayCityLabel,
      dateIso: todayIso,
      miqatakTime: scheduleHHmm.fajr ?? "",
      observedTime: "",
      sourceType: "localMosque",
      sourceDetails: "",
      notes: "",
      includeDiagnostics: true,
    });
    setErrors({});
    setPrepared(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const parsed = timingDiscrepancySchema.safeParse(form);

    if (!parsed.success) {
      const nextErrors = extractFieldErrors(parsed.error);
      setErrors(nextErrors);
      setPrepared(null);

      const firstInvalidKey = Object.keys(nextErrors).find(
        (key) => FIELD_INPUT_IDS[key],
      );
      if (firstInvalidKey) {
        document.getElementById(FIELD_INPUT_IDS[firstInvalidKey])?.focus();
      }
      return;
    }

    setErrors({});
    const report = buildDiscrepancyReport(parsed.data, snapshot);
    const mailto = buildSafeMailtoUri({
      recipientEmail: resolveContactEmail(),
      subject: report.subject,
      body: report.body,
    });
    setPrepared({ report, mailto });
  };

  const diffMinutes = computeMinuteDifference(
    form.miqatakTime,
    form.observedTime,
  );
  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="min-w-0 space-y-6">
      <ContactPageHero
        activeRoute="report-timing"
        eyebrow={t("discrepancyPage.eyebrow")}
        title={t("discrepancyPage.title")}
        subtitle={t("discrepancyPage.subtitle")}
        t={t}
      />

      <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Main Discrepancy Form */}
        <section
          aria-labelledby="mq-disc-form-heading"
          className="min-w-0 space-y-5 rounded-3xl border border-border-subtle bg-surface p-5 sm:p-7 lg:col-span-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <h2
                id="mq-disc-form-heading"
                className="text-lg font-bold text-ink-primary sm:text-xl"
              >
                {t("discrepancyPage.formTitle")}
              </h2>
              <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                {t("discrepancyPage.formSubtitle")}
              </p>
            </div>

            <button
              type="button"
              onClick={handleSyncFromActiveCity}
              className="touch-manipulation inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated px-3 py-2 text-xs font-semibold text-accent-emerald transition-colors hover:border-accent-emerald/50 focus-visible:outline-2 focus-visible:outline-accent-emerald"
            >
              <RefreshCw aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>{t("discrepancyPage.syncFromActiveCity")}</span>
            </button>
          </div>

          {hasErrors && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-700 dark:text-rose-300"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0"
              />
              <span>{t("supportCommon.errorSummaryTitle")}</span>
            </div>
          )}

          <form
            noValidate
            onSubmit={handleSubmit}
            className="min-w-0 space-y-5"
          >
            {/* Affected Prayer Selector */}
            <fieldset className="min-w-0 space-y-2">
              <legend className="text-xs font-bold text-ink-secondary">
                {t("discrepancyPage.prayersLabel")}
              </legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {DISCREPANCY_PRAYERS.map((prayerId) => {
                  const selected = form.prayer === prayerId;
                  const computedVal = scheduleHHmm[prayerId];
                  return (
                    <button
                      key={prayerId}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSelectPrayer(prayerId)}
                      className={`touch-manipulation flex min-h-12 flex-col items-center justify-center rounded-2xl border px-2 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                        selected
                          ? "border-accent-emerald bg-accent-emerald/14 text-accent-emerald ring-1 ring-accent-emerald/30"
                          : "border-border-subtle bg-surface-elevated/60 text-ink-secondary hover:border-accent-emerald/45 hover:text-ink-primary"
                      }`}
                    >
                      <span className="text-xs font-bold">
                        {t(`discrepancyPage.prayers.${prayerId}`)}
                      </span>
                      {computedVal && (
                        <span className="mq-tabular mt-0.5 text-[11px] opacity-80">
                          {computedVal}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* City & Date */}
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <label
                  htmlFor={FIELD_INPUT_IDS.cityLabel}
                  className="block text-xs font-bold text-ink-secondary"
                >
                  {t("discrepancyPage.fields.cityLabel")}
                </label>
                <input
                  id={FIELD_INPUT_IDS.cityLabel}
                  type="text"
                  required
                  maxLength={120}
                  value={form.cityLabel}
                  onChange={(e) => updateField("cityLabel", e.target.value)}
                  placeholder={t("discrepancyPage.fields.cityPlaceholder")}
                  aria-invalid={Boolean(errors.cityLabel)}
                  aria-describedby={
                    errors.cityLabel ? "mq-disc-city-err" : undefined
                  }
                  className="h-11 w-full min-w-0 rounded-2xl border border-border-subtle bg-surface-elevated px-3.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-emerald focus:outline-none"
                />
                {errors.cityLabel && (
                  <p
                    id="mq-disc-city-err"
                    role="alert"
                    className="text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {t(`supportCommon.errors.${errors.cityLabel}`)}
                  </p>
                )}
              </div>

              <div className="min-w-0 space-y-1.5">
                <label
                  htmlFor={FIELD_INPUT_IDS.dateIso}
                  className="block text-xs font-bold text-ink-secondary"
                >
                  {t("discrepancyPage.fields.dateLabel")}
                </label>
                <input
                  id={FIELD_INPUT_IDS.dateIso}
                  type="date"
                  required
                  value={form.dateIso}
                  onChange={(e) => updateField("dateIso", e.target.value)}
                  aria-invalid={Boolean(errors.dateIso)}
                  aria-describedby={
                    errors.dateIso ? "mq-disc-date-err" : undefined
                  }
                  className="mq-tabular h-11 w-full min-w-0 rounded-2xl border border-border-subtle bg-surface-elevated px-3.5 text-sm text-ink-primary focus:border-accent-emerald focus:outline-none"
                />
                {errors.dateIso && (
                  <p
                    id="mq-disc-date-err"
                    role="alert"
                    className="text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {t(`supportCommon.errors.${errors.dateIso}`)}
                  </p>
                )}
              </div>
            </div>

            {/* Miqatak Time vs Observed Time */}
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <label
                  htmlFor={FIELD_INPUT_IDS.miqatakTime}
                  className="block text-xs font-bold text-ink-secondary"
                >
                  {t("discrepancyPage.fields.miqatakTimeLabel")}
                </label>
                <input
                  id={FIELD_INPUT_IDS.miqatakTime}
                  type="time"
                  required
                  value={form.miqatakTime}
                  onChange={(e) => updateField("miqatakTime", e.target.value)}
                  aria-invalid={Boolean(errors.miqatakTime)}
                  aria-describedby={
                    errors.miqatakTime ? "mq-disc-miqatak-err" : undefined
                  }
                  className="mq-tabular h-11 w-full min-w-0 rounded-2xl border border-border-subtle bg-surface-elevated px-3.5 text-sm font-semibold text-ink-primary focus:border-accent-emerald focus:outline-none"
                />
                {errors.miqatakTime && (
                  <p
                    id="mq-disc-miqatak-err"
                    role="alert"
                    className="text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {t(`supportCommon.errors.${errors.miqatakTime}`)}
                  </p>
                )}
              </div>

              <div className="min-w-0 space-y-1.5">
                <label
                  htmlFor={FIELD_INPUT_IDS.observedTime}
                  className="block text-xs font-bold text-ink-secondary"
                >
                  {t("discrepancyPage.fields.observedTimeLabel")}
                </label>
                <input
                  id={FIELD_INPUT_IDS.observedTime}
                  type="time"
                  required
                  value={form.observedTime}
                  onChange={(e) => updateField("observedTime", e.target.value)}
                  aria-invalid={Boolean(errors.observedTime)}
                  aria-describedby={
                    errors.observedTime ? "mq-disc-observed-err" : undefined
                  }
                  className="mq-tabular h-11 w-full min-w-0 rounded-2xl border border-border-subtle bg-surface-elevated px-3.5 text-sm font-semibold text-ink-primary focus:border-accent-emerald focus:outline-none"
                />
                {errors.observedTime && (
                  <p
                    id="mq-disc-observed-err"
                    role="alert"
                    className="text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {t(`supportCommon.errors.${errors.observedTime}`)}
                  </p>
                )}
              </div>
            </div>

            {/* Live Computed Minute Delta Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border-subtle bg-surface-elevated/75 px-4 py-3">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-ink-secondary">
                <Clock
                  aria-hidden="true"
                  className="h-4 w-4 text-accent-gold"
                />
                <span>{t("discrepancyPage.diff.label")}</span>
              </span>

              <span
                className={`mq-tabular text-xs font-bold ${
                  diffMinutes === null
                    ? "text-ink-muted"
                    : diffMinutes === 0
                      ? "text-accent-emerald"
                      : "text-accent-gold"
                }`}
              >
                {diffMinutes === null
                  ? t("discrepancyPage.diff.incomplete")
                  : diffMinutes === 0
                    ? t("discrepancyPage.diff.exact")
                    : diffMinutes > 0
                      ? `+${diffMinutes} ${t("discrepancyPage.diff.laterSuffix")}`
                      : `${Math.abs(diffMinutes)} ${t("discrepancyPage.diff.earlierSuffix")}`}
              </span>
            </div>

            {/* Reference Source Type & Details */}
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <label
                  htmlFor={FIELD_INPUT_IDS.sourceType}
                  className="block text-xs font-bold text-ink-secondary"
                >
                  {t("discrepancyPage.fields.sourceTypeLabel")}
                </label>
                <select
                  id={FIELD_INPUT_IDS.sourceType}
                  value={form.sourceType}
                  onChange={(e) => updateField("sourceType", e.target.value)}
                  className="h-11 w-full min-w-0 rounded-2xl border border-border-subtle bg-surface-elevated px-3.5 text-sm text-ink-primary focus:border-accent-emerald focus:outline-none"
                >
                  {DISCREPANCY_SOURCES.map((sourceId) => (
                    <option key={sourceId} value={sourceId}>
                      {t(`discrepancyPage.sources.${sourceId}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0 space-y-1.5">
                <label
                  htmlFor={FIELD_INPUT_IDS.sourceDetails}
                  className="block text-xs font-bold text-ink-secondary"
                >
                  {t("discrepancyPage.fields.sourceDetailsLabel")}
                </label>
                <input
                  id={FIELD_INPUT_IDS.sourceDetails}
                  type="text"
                  required
                  maxLength={200}
                  value={form.sourceDetails}
                  onChange={(e) => updateField("sourceDetails", e.target.value)}
                  placeholder={t(
                    "discrepancyPage.fields.sourceDetailsPlaceholder",
                  )}
                  aria-invalid={Boolean(errors.sourceDetails)}
                  aria-describedby={
                    errors.sourceDetails ? "mq-disc-source-err" : undefined
                  }
                  className="h-11 w-full min-w-0 rounded-2xl border border-border-subtle bg-surface-elevated px-3.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-emerald focus:outline-none"
                />
                {errors.sourceDetails && (
                  <p
                    id="mq-disc-source-err"
                    role="alert"
                    className="text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {t(`supportCommon.errors.${errors.sourceDetails}`)}
                  </p>
                )}
              </div>
            </div>

            {/* Optional Notes */}
            <div className="min-w-0 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={FIELD_INPUT_IDS.notes}
                  className="text-xs font-bold text-ink-secondary"
                >
                  {t("discrepancyPage.fields.notesLabel")}
                </label>
                <span className="text-[11px] text-ink-muted">
                  {t("supportCommon.optionalTag")} · {form.notes.length} / 1200
                </span>
              </div>
              <textarea
                id={FIELD_INPUT_IDS.notes}
                rows={3}
                maxLength={1200}
                value={form.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                placeholder={t("discrepancyPage.fields.notesPlaceholder")}
                aria-invalid={Boolean(errors.notes)}
                aria-describedby={
                  errors.notes ? "mq-disc-notes-err" : undefined
                }
                className="w-full min-w-0 resize-y rounded-2xl border border-border-subtle bg-surface-elevated px-3.5 py-3 text-sm leading-relaxed text-ink-primary placeholder:text-ink-muted focus:border-accent-emerald focus:outline-none"
              />
              {errors.notes && (
                <p
                  id="mq-disc-notes-err"
                  role="alert"
                  className="text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {t(`supportCommon.errors.${errors.notes}`)}
                </p>
              )}
            </div>

            {/* Opt-In Technical Snapshot */}
            <DiagnosticPreviewCard
              snapshot={snapshot}
              included={form.includeDiagnostics}
              onToggleIncluded={(checked) =>
                updateField("includeDiagnostics", checked)
              }
              checkboxId="mq-disc-include-diag"
              t={t}
            />

            {/* Submit & Reset */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  className="touch-manipulation inline-flex min-h-11 items-center gap-2 rounded-2xl bg-accent-emerald px-5 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
                >
                  <Send aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{t("supportCommon.actions.prepareReport")}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="touch-manipulation inline-flex min-h-11 items-center gap-1.5 rounded-2xl border border-border-subtle bg-surface-elevated px-4 py-2.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-accent-emerald/45 hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-accent-emerald"
                >
                  <RotateCcw
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0"
                  />
                  <span>{t("supportCommon.actions.resetForm")}</span>
                </button>
              </div>

              <p className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                <Info aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span>{t("supportCommon.delivery.honestNotice")}</span>
              </p>
            </div>
          </form>

          {prepared && (
            <ReportDeliveryCard
              report={prepared.report}
              mailto={prepared.mailto}
              t={t}
            />
          )}
        </section>

        {/* Pre-Check Guidance Sidebar */}
        <aside className="min-w-0 space-y-4 lg:col-span-4">
          <div className="space-y-3.5 rounded-3xl border border-border-subtle bg-surface p-5">
            <h2 className="text-sm font-bold text-ink-primary">
              {t("discrepancyPage.precheck.title")}
            </h2>
            <p className="text-xs leading-relaxed text-ink-muted">
              {t("discrepancyPage.precheck.intro")}
            </p>
            <ul className="space-y-3 text-xs leading-relaxed text-ink-secondary">
              <li className="rounded-2xl border border-border-subtle bg-surface-elevated/60 p-3">
                {t("discrepancyPage.precheck.tipMethod")}
              </li>
              <li className="rounded-2xl border border-border-subtle bg-surface-elevated/60 p-3">
                {t("discrepancyPage.precheck.tipMadhab")}
              </li>
              <li className="rounded-2xl border border-border-subtle bg-surface-elevated/60 p-3">
                {t("discrepancyPage.precheck.tipMosque")}
              </li>
            </ul>

            <Link
              to="/about"
              className="touch-manipulation inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-accent-emerald/45 bg-accent-emerald/12 px-3.5 py-2 text-xs font-bold text-accent-emerald transition-colors hover:bg-accent-emerald/20 focus-visible:outline-2 focus-visible:outline-accent-emerald"
            >
              <BookOpen aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>{t("discrepancyPage.precheck.methodologyLink")}</span>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

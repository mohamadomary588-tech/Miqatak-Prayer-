import { useState } from "react";
import { Link } from "react-router";
import {
  AlertCircle,
  BookCheck,
  ClockAlert,
  Info,
  RotateCcw,
  Send,
} from "lucide-react";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import {
  FEEDBACK_TOPICS,
  extractFieldErrors,
  feedbackFormSchema,
} from "@tools/schemas/contactSchemas.js";
import {
  buildFeedbackReport,
  buildSafeMailtoUri,
  resolveContactEmail,
} from "@tools/contact/contactReportBuilder.js";
import { ContactPageHero } from "@ui/widgets/contact/ContactPageHero.jsx";
import { DiagnosticPreviewCard } from "@ui/widgets/contact/DiagnosticPreviewCard.jsx";
import { ReportDeliveryCard } from "@ui/widgets/contact/ReportDeliveryCard.jsx";
import { useActiveDiagnosticSnapshot } from "@ui/widgets/contact/useActiveDiagnosticSnapshot.js";

const INITIAL_FORM = {
  topic: "general",
  name: "",
  replyEmail: "",
  subject: "",
  message: "",
  includeContext: true,
};

const FIELD_INPUT_IDS = {
  name: "mq-contact-name",
  replyEmail: "mq-contact-email",
  subject: "mq-contact-subject",
  message: "mq-contact-message",
};

export function ContactFeedbackPage() {
  const { t, locale } = useTranslation();
  const { snapshot } = useActiveDiagnosticSnapshot(locale);

  const [form, setForm] = useState(INITIAL_FORM);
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

  const handleSubmit = (event) => {
    event.preventDefault();
    const parsed = feedbackFormSchema.safeParse(form);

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
    const report = buildFeedbackReport(parsed.data, snapshot);
    const mailto = buildSafeMailtoUri({
      recipientEmail: resolveContactEmail(),
      subject: report.subject,
      body: report.body,
    });
    setPrepared({ report, mailto });
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setPrepared(null);
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="min-w-0 space-y-6">
      <ContactPageHero
        activeRoute="contact"
        eyebrow={t("contactPage.eyebrow")}
        title={t("contactPage.title")}
        subtitle={t("contactPage.subtitle")}
        t={t}
      />

      <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Main Form Card */}
        <section
          aria-labelledby="mq-contact-form-heading"
          className="min-w-0 space-y-5 rounded-3xl border border-border-subtle bg-surface p-5 sm:p-7 lg:col-span-8"
        >
          <div className="space-y-1">
            <h2
              id="mq-contact-form-heading"
              className="text-lg font-bold text-ink-primary sm:text-xl"
            >
              {t("contactPage.formTitle")}
            </h2>
            <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
              {t("contactPage.formSubtitle")}
            </p>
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
            {/* Topic Category Pills */}
            <fieldset className="min-w-0 space-y-2">
              <legend className="text-xs font-bold text-ink-secondary">
                {t("contactPage.topicsLabel")}
              </legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {FEEDBACK_TOPICS.map((topicId) => {
                  const selected = form.topic === topicId;
                  return (
                    <button
                      key={topicId}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => updateField("topic", topicId)}
                      className={`touch-manipulation min-h-11 rounded-2xl border px-3.5 py-2.5 text-start text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                        selected
                          ? "border-accent-emerald bg-accent-emerald/14 text-accent-emerald ring-1 ring-accent-emerald/30"
                          : "border-border-subtle bg-surface-elevated/60 text-ink-secondary hover:border-accent-emerald/45 hover:text-ink-primary"
                      }`}
                    >
                      {t(`contactPage.topics.${topicId}`)}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Name & Optional Reply Email */}
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <label
                  htmlFor={FIELD_INPUT_IDS.name}
                  className="flex items-center justify-between gap-2 text-xs font-bold text-ink-secondary"
                >
                  <span>{t("contactPage.fields.nameLabel")}</span>
                  <span className="font-normal text-ink-muted">
                    {t("supportCommon.optionalTag")}
                  </span>
                </label>
                <input
                  id={FIELD_INPUT_IDS.name}
                  type="text"
                  maxLength={80}
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder={t("contactPage.fields.namePlaceholder")}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "mq-contact-name-err" : undefined
                  }
                  className="h-11 w-full min-w-0 rounded-2xl border border-border-subtle bg-surface-elevated px-3.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-emerald focus:outline-none"
                />
                {errors.name && (
                  <p
                    id="mq-contact-name-err"
                    role="alert"
                    className="text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {t(`supportCommon.errors.${errors.name}`)}
                  </p>
                )}
              </div>

              <div className="min-w-0 space-y-1.5">
                <label
                  htmlFor={FIELD_INPUT_IDS.replyEmail}
                  className="flex items-center justify-between gap-2 text-xs font-bold text-ink-secondary"
                >
                  <span>{t("contactPage.fields.emailLabel")}</span>
                  <span className="font-normal text-ink-muted">
                    {t("supportCommon.optionalTag")}
                  </span>
                </label>
                <input
                  id={FIELD_INPUT_IDS.replyEmail}
                  type="email"
                  dir="ltr"
                  maxLength={120}
                  value={form.replyEmail}
                  onChange={(e) => updateField("replyEmail", e.target.value)}
                  placeholder={t("contactPage.fields.emailPlaceholder")}
                  aria-invalid={Boolean(errors.replyEmail)}
                  aria-describedby={
                    errors.replyEmail ? "mq-contact-email-err" : undefined
                  }
                  className="h-11 w-full min-w-0 rounded-2xl border border-border-subtle bg-surface-elevated px-3.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-emerald focus:outline-none"
                />
                {errors.replyEmail && (
                  <p
                    id="mq-contact-email-err"
                    role="alert"
                    className="text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {t(`supportCommon.errors.${errors.replyEmail}`)}
                  </p>
                )}
              </div>
            </div>

            {/* Subject */}
            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor={FIELD_INPUT_IDS.subject}
                className="block text-xs font-bold text-ink-secondary"
              >
                {t("contactPage.fields.subjectLabel")}
              </label>
              <input
                id={FIELD_INPUT_IDS.subject}
                type="text"
                required
                maxLength={120}
                value={form.subject}
                onChange={(e) => updateField("subject", e.target.value)}
                placeholder={t("contactPage.fields.subjectPlaceholder")}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={
                  errors.subject ? "mq-contact-subject-err" : undefined
                }
                className="h-11 w-full min-w-0 rounded-2xl border border-border-subtle bg-surface-elevated px-3.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-emerald focus:outline-none"
              />
              {errors.subject && (
                <p
                  id="mq-contact-subject-err"
                  role="alert"
                  className="text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {t(`supportCommon.errors.${errors.subject}`)}
                </p>
              )}
            </div>

            {/* Message */}
            <div className="min-w-0 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={FIELD_INPUT_IDS.message}
                  className="text-xs font-bold text-ink-secondary"
                >
                  {t("contactPage.fields.messageLabel")}
                </label>
                <span className="mq-tabular text-[11px] text-ink-muted">
                  {form.message.length} / 2000
                </span>
              </div>
              <textarea
                id={FIELD_INPUT_IDS.message}
                rows={5}
                required
                maxLength={2000}
                value={form.message}
                onChange={(e) => updateField("message", e.target.value)}
                placeholder={t("contactPage.fields.messagePlaceholder")}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message ? "mq-contact-message-err" : undefined
                }
                className="w-full min-w-0 resize-y rounded-2xl border border-border-subtle bg-surface-elevated px-3.5 py-3 text-sm leading-relaxed text-ink-primary placeholder:text-ink-muted focus:border-accent-emerald focus:outline-none"
              />
              {errors.message && (
                <p
                  id="mq-contact-message-err"
                  role="alert"
                  className="text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {t(`supportCommon.errors.${errors.message}`)}
                </p>
              )}
            </div>

            {/* Privacy-Safe Snapshot Toggle */}
            <DiagnosticPreviewCard
              snapshot={snapshot}
              included={form.includeContext}
              onToggleIncluded={(checked) =>
                updateField("includeContext", checked)
              }
              checkboxId="mq-contact-include-diag"
              t={t}
            />

            {/* Submit & Reset Controls */}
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

        {/* Guidance Sidebar */}
        <aside className="min-w-0 space-y-4 lg:col-span-4">
          <div className="rounded-3xl border border-accent-emerald/35 bg-surface p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-emerald/15 text-accent-emerald"
              >
                <ClockAlert className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-bold text-ink-primary">
                {t("contactPage.sidebar.timingCardTitle")}
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-ink-secondary">
              {t("contactPage.sidebar.timingCardDesc")}
            </p>
            <Link
              to="/report-timing"
              className="touch-manipulation inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-accent-emerald/45 bg-accent-emerald/12 px-3.5 py-2 text-xs font-bold text-accent-emerald transition-colors hover:bg-accent-emerald/20 focus-visible:outline-2 focus-visible:outline-accent-emerald"
            >
              <span>{t("contactPage.sidebar.timingCardCta")}</span>
            </Link>
          </div>

          <div className="rounded-3xl border border-accent-gold/35 bg-surface p-5 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-gold/15 text-accent-gold"
              >
                <BookCheck className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-bold text-ink-primary">
                {t("contactPage.sidebar.integrityCardTitle")}
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-ink-secondary">
              {t("contactPage.sidebar.integrityCardDesc")}
            </p>
          </div>

          <div className="rounded-3xl border border-border-subtle bg-surface p-5 space-y-3">
            <h2 className="text-sm font-bold text-ink-primary">
              {t("contactPage.sidebar.guidelinesTitle")}
            </h2>
            <ul className="list-disc space-y-2 ps-4 text-xs leading-relaxed text-ink-secondary">
              <li>{t("contactPage.sidebar.guidelines.one")}</li>
              <li>{t("contactPage.sidebar.guidelines.two")}</li>
              <li>{t("contactPage.sidebar.guidelines.three")}</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

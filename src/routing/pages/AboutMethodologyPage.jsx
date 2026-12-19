import { Link } from "react-router";
import {
  BookOpen,
  Calendar,
  ClockAlert,
  Compass,
  Globe,
  Info,
  Lock,
  MessageSquare,
  MoonStar,
  Scale,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import {
  QURAN_ARABIC_EDITION,
  QURAN_ENGLISH_EDITION,
} from "@tools/services/quranService.js";
import { ContactPageHero } from "@ui/widgets/contact/ContactPageHero.jsx";

const AUTHORITY_ROW_KEYS = [
  "mwl",
  "ummAlQura",
  "egyptian",
  "karachi",
  "isna",
  "dubai",
  "kuwait",
  "qatar",
  "singapore",
  "turkey",
];

const PILLAR_ITEMS = [
  {
    id: "precision",
    icon: Sun,
    titleKey: "aboutPage.pillars.precisionTitle",
    descKey: "aboutPage.pillars.precisionDesc",
  },
  {
    id: "integrity",
    icon: BookOpen,
    titleKey: "aboutPage.pillars.integrityTitle",
    descKey: "aboutPage.pillars.integrityDesc",
  },
  {
    id: "privacy",
    icon: ShieldCheck,
    titleKey: "aboutPage.pillars.privacyTitle",
    descKey: "aboutPage.pillars.privacyDesc",
  },
  {
    id: "bilingual",
    icon: Globe,
    titleKey: "aboutPage.pillars.bilingualTitle",
    descKey: "aboutPage.pillars.bilingualDesc",
  },
];

export function AboutMethodologyPage() {
  const { t } = useTranslation();

  return (
    <div className="min-w-0 space-y-6">
      <ContactPageHero
        activeRoute="about"
        eyebrow={t("aboutPage.eyebrow")}
        title={t("aboutPage.title")}
        subtitle={t("aboutPage.subtitle")}
        t={t}
      />

      {/* Four Engineering & Integrity Pillars */}
      <section className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PILLAR_ITEMS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <article
              key={pillar.id}
              className="min-w-0 space-y-2.5 rounded-3xl border border-border-subtle bg-surface p-5"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-accent-emerald/14 text-accent-emerald"
              >
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="text-sm font-bold text-ink-primary">
                {t(pillar.titleKey)}
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                {t(pillar.descKey)}
              </p>
            </article>
          );
        })}
      </section>

      {/* Prayer Time Engine & Calculation Authority Table */}
      <section
        aria-labelledby="mq-about-prayer-heading"
        className="min-w-0 space-y-5 rounded-3xl border border-border-subtle bg-surface p-5 sm:p-7"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-emerald/14 text-accent-emerald"
            >
              <Scale className="h-4 w-4" />
            </span>
            <h2
              id="mq-about-prayer-heading"
              className="text-lg font-bold text-ink-primary sm:text-xl"
            >
              {t("aboutPage.sections.prayer.title")}
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {t("aboutPage.sections.prayer.intro")}
          </p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface-elevated/60 p-4 space-y-1.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-accent-gold">
            {t("aboutPage.sections.prayer.madhabTitle")}
          </h3>
          <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {t("aboutPage.sections.prayer.madhabDesc")}
          </p>
        </div>

        {/* Horizontally Contained Preset Table */}
        <div className="min-w-0 overflow-x-auto rounded-2xl border border-border-subtle">
          <table className="w-full min-w-xl border-collapse text-start text-xs sm:text-sm">
            <caption className="sr-only">
              {t("aboutPage.sections.prayer.tableCaption")}
            </caption>
            <thead>
              <tr className="border-b border-border-subtle bg-surface-elevated/85 text-ink-muted">
                <th scope="col" className="px-4 py-3 text-start font-bold">
                  {t("aboutPage.sections.prayer.columns.authority")}
                </th>
                <th scope="col" className="px-4 py-3 text-start font-bold">
                  {t("aboutPage.sections.prayer.columns.fajrAngle")}
                </th>
                <th scope="col" className="px-4 py-3 text-start font-bold">
                  {t("aboutPage.sections.prayer.columns.ishaRule")}
                </th>
                <th scope="col" className="px-4 py-3 text-start font-bold">
                  {t("aboutPage.sections.prayer.columns.region")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {AUTHORITY_ROW_KEYS.map((rowKey) => (
                <tr
                  key={rowKey}
                  className="bg-surface transition-colors hover:bg-surface-elevated/45"
                >
                  <th
                    scope="row"
                    className="px-4 py-3 text-start font-semibold text-ink-primary"
                  >
                    {t(`aboutPage.sections.prayer.rows.${rowKey}.name`)}
                  </th>
                  <td className="mq-tabular px-4 py-3 font-semibold text-accent-emerald">
                    {t(`aboutPage.sections.prayer.rows.${rowKey}.fajr`)}
                  </td>
                  <td className="mq-tabular px-4 py-3 font-medium text-ink-secondary">
                    {t(`aboutPage.sections.prayer.rows.${rowKey}.isha`)}
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {t(`aboutPage.sections.prayer.rows.${rowKey}.region`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="flex items-start gap-2.5 rounded-2xl border border-accent-gold/35 bg-accent-gold/10 px-4 py-3 text-xs leading-relaxed text-ink-primary">
          <Info
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-accent-gold"
          />
          <span>{t("aboutPage.sections.prayer.varianceNotice")}</span>
        </p>
      </section>

      {/* Qibla, Hijri, Sunnah & Quran Methodology Cards */}
      <section className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Qibla */}
        <article className="min-w-0 space-y-3 rounded-3xl border border-border-subtle bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-emerald/14 text-accent-emerald"
            >
              <Compass className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-ink-primary">
              {t("aboutPage.sections.qibla.title")}
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {t("aboutPage.sections.qibla.desc")}
          </p>
          <p className="mq-tabular inline-flex rounded-xl border border-border-subtle bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-accent-gold">
            {t("aboutPage.sections.qibla.kaabaCoordsLabel")}
          </p>
          <p className="text-xs leading-relaxed text-ink-muted">
            {t("aboutPage.sections.qibla.sensorNote")}
          </p>
        </article>

        {/* Hijri Calendar */}
        <article className="min-w-0 space-y-3 rounded-3xl border border-border-subtle bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-emerald/14 text-accent-emerald"
            >
              <Calendar className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-ink-primary">
              {t("aboutPage.sections.hijri.title")}
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {t("aboutPage.sections.hijri.desc")}
          </p>
          <p className="rounded-2xl border border-accent-gold/35 bg-accent-gold/10 px-3.5 py-2.5 text-xs leading-relaxed text-ink-primary">
            {t("aboutPage.sections.hijri.hilalNotice")}
          </p>
        </article>

        {/* Sunnah & Prohibited Times */}
        <article className="min-w-0 space-y-3 rounded-3xl border border-border-subtle bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-emerald/14 text-accent-emerald"
            >
              <MoonStar className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-ink-primary">
              {t("aboutPage.sections.sunnah.title")}
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {t("aboutPage.sections.sunnah.desc")}
          </p>
          <p className="rounded-2xl border border-border-subtle bg-surface-elevated/70 px-3.5 py-2.5 text-xs leading-relaxed text-ink-muted">
            {t("aboutPage.sections.sunnah.scholarlyNote")}
          </p>
        </article>

        {/* Al-Quran & Devotional Integrity */}
        <article className="min-w-0 space-y-3 rounded-3xl border border-border-subtle bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-emerald/14 text-accent-emerald"
            >
              <BookOpen className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-ink-primary">
              {t("aboutPage.sections.quran.title")}
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {t("aboutPage.sections.quran.desc")}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span
              dir="ltr"
              className="rounded-xl border border-accent-emerald/35 bg-accent-emerald/10 px-2.5 py-1 font-mono text-[11px] font-bold text-accent-emerald"
            >
              {QURAN_ARABIC_EDITION}
            </span>
            <span
              dir="ltr"
              className="rounded-xl border border-accent-gold/35 bg-accent-gold/10 px-2.5 py-1 font-mono text-[11px] font-bold text-accent-gold"
            >
              {QURAN_ENGLISH_EDITION}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-ink-primary">
            {t("aboutPage.sections.quran.translationNotice")}
          </p>
          <p className="text-xs leading-relaxed text-ink-muted">
            {t("aboutPage.sections.quran.adhkarNote")}
          </p>
        </article>
      </section>

      {/* Privacy & Data Transparency */}
      <section
        aria-labelledby="mq-about-privacy-heading"
        className="min-w-0 space-y-4 rounded-3xl border border-border-subtle bg-surface p-5 sm:p-7"
      >
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-emerald/14 text-accent-emerald"
          >
            <Lock className="h-4 w-4" />
          </span>
          <h2
            id="mq-about-privacy-heading"
            className="text-lg font-bold text-ink-primary sm:text-xl"
          >
            {t("aboutPage.sections.privacy.title")}
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-ink-secondary">
          {t("aboutPage.sections.privacy.intro")}
        </p>

        <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border-subtle bg-surface-elevated/60 p-4 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-accent-emerald">
              {t("aboutPage.sections.privacy.localTitle")}
            </h3>
            <p className="text-xs leading-relaxed text-ink-secondary">
              {t("aboutPage.sections.privacy.localDesc")}
            </p>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-surface-elevated/60 p-4 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-accent-gold">
              {t("aboutPage.sections.privacy.networkTitle")}
            </h3>
            <p className="text-xs leading-relaxed text-ink-secondary">
              {t("aboutPage.sections.privacy.networkDesc")}
            </p>
          </div>
        </div>

        <p className="text-xs font-semibold text-ink-muted">
          {t("aboutPage.sections.privacy.zeroTrackingNote")}
        </p>
      </section>

      {/* Bottom Action Callout */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-accent-emerald/35 bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="min-w-0 space-y-1">
          <h2 className="text-base font-bold text-ink-primary">
            {t("aboutPage.cta.title")}
          </h2>
          <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {t("aboutPage.cta.desc")}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Link
            to="/report-timing"
            className="touch-manipulation inline-flex min-h-11 items-center gap-2 rounded-2xl bg-accent-emerald px-4 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
          >
            <ClockAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t("aboutPage.cta.reportBtn")}</span>
          </Link>

          <Link
            to="/contact"
            className="touch-manipulation inline-flex min-h-11 items-center gap-2 rounded-2xl border border-border-subtle bg-surface-elevated px-4 py-2.5 text-xs font-bold text-ink-primary transition-colors hover:border-accent-emerald/50 focus-visible:outline-2 focus-visible:outline-accent-emerald"
          >
            <MessageSquare aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t("aboutPage.cta.contactBtn")}</span>
          </Link>
        </div>
      </section>
    </div>
  );
}

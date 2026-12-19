import { Link } from "react-router";
import { useTranslation } from "@brain/i18n/useTranslation.js";

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-border-subtle bg-surface p-8 text-center">
      <p className="mq-tabular text-4xl font-bold text-accent-gold">404</p>
      <h1 className="mt-2 text-xl font-bold text-ink-primary">
        {t("pages.notFoundTitle")}
      </h1>
      <Link
        to="/"
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-accent-emerald px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
      >
        {t("pages.backHome")}
      </Link>
    </div>
  );
}

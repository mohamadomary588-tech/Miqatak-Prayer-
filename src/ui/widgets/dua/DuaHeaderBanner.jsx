import { Link } from "react-router";
import { ChevronRight } from "lucide-react";
import { DuaCategoryIcon } from "./DuaCategoryIcon.jsx";

export function DuaHeaderBanner({
  eyebrow,
  title,
  subtitle,
  iconKey = "default",
  stats = [],
  breadcrumbLabel = null,
  backToHubLabel = null,
  breadcrumbAriaLabel = null,
}) {
  return (
    <section
      aria-labelledby="mq-dua-heading"
      style={{ background: "var(--mq-nav-top-bg)" }}
      className="relative overflow-hidden rounded-3xl border border-white/12 p-5 text-white shadow-xl sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-e-20 -top-20 h-56 w-56 rounded-full bg-[#2DD4BF]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -inset-s-20 h-56 w-56 rounded-full bg-[#E5B869]/10 blur-3xl"
      />

      <div className="relative z-10 space-y-4">
        {breadcrumbLabel && backToHubLabel && (
          <nav
            aria-label={breadcrumbAriaLabel || breadcrumbLabel}
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-white/75"
          >
            <Link
              to="/tools/dua"
              className="rounded-md py-0.5 text-white/80 transition-colors hover:text-[#2DD4BF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
            >
              {backToHubLabel}
            </Link>
            <ChevronRight
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 text-white/45 rtl:rotate-180"
            />
            <span aria-current="page" className="font-semibold text-[#E5B869]">
              {breadcrumbLabel}
            </span>
          </nav>
        )}

        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="min-w-0 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
              <DuaCategoryIcon
                iconKey={iconKey}
                className="h-3.5 w-3.5 shrink-0"
              />
              <span>{eyebrow}</span>
            </span>

            <div className="min-w-0">
              <h1
                id="mq-dua-heading"
                className="wrap-break-word text-2xl font-bold tracking-tight text-white sm:text-4xl"
              >
                {title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-white/75">
                {subtitle}
              </p>
            </div>
          </div>

          {stats.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5">
              {stats.map((stat) => (
                <div
                  key={stat.id}
                  className="rounded-2xl border border-white/12 bg-white/8 px-3.5 py-2 text-xs"
                >
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-white/65">
                    {stat.label}
                  </span>
                  <span
                    className={`mq-tabular text-base font-bold ${
                      stat.tone === "gold" ? "text-[#E5B869]" : "text-[#2DD4BF]"
                    }`}
                  >
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

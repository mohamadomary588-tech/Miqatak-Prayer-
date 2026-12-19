import { Link } from "react-router";
import { BookOpen, ClockAlert, MessageSquare } from "lucide-react";

const HERO_ICONS = {
  contact: MessageSquare,
  "report-timing": ClockAlert,
  about: BookOpen,
};

const QUICK_LINKS = [
  { id: "contact", to: "/contact", labelKey: "supportCommon.quickNav.contact" },
  {
    id: "report-timing",
    to: "/report-timing",
    labelKey: "supportCommon.quickNav.reportTiming",
  },
  { id: "about", to: "/about", labelKey: "supportCommon.quickNav.about" },
];

export function ContactPageHero({ activeRoute, eyebrow, title, subtitle, t }) {
  const EyebrowIcon = HERO_ICONS[activeRoute] ?? MessageSquare;

  return (
    <section
      aria-labelledby="mq-support-page-heading"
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

      <div className="relative z-10 space-y-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="min-w-0 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
              <EyebrowIcon
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0"
              />
              <span>{eyebrow}</span>
            </span>

            <div>
              <h1
                id="mq-support-page-heading"
                className="text-2xl font-bold tracking-tight text-white sm:text-4xl"
              >
                {title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-white/78">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Cross-Page Quick Navigation */}
          <nav
            aria-label={eyebrow}
            className="flex flex-wrap items-center gap-2"
          >
            {QUICK_LINKS.map((item) => {
              const isActive = item.id === activeRoute;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  aria-current={isActive ? "page" : undefined}
                  className={`touch-manipulation inline-flex items-center rounded-2xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF] ${
                    isActive
                      ? "border-[#2DD4BF]/60 bg-[#2DD4BF] font-bold text-[#062220]"
                      : "border-white/15 bg-white/8 text-white/90 hover:bg-white/15"
                  }`}
                >
                  {t(item.labelKey)}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </section>
  );
}

import { BookOpenCheck, Sparkles, Vibrate, VibrateOff } from "lucide-react";
import { isHapticsSupported } from "@tools/tasbih/tasbihEngine.js";

export function TasbihHeaderBanner({
  activeTab,
  lifetimeTotal,
  completedAdhkarCount,
  totalAdhkarCount,
  hapticsEnabled,
  locale,
  onChangeTab,
  onToggleHaptics,
  t,
}) {
  const numFmt = new Intl.NumberFormat(
    locale === "ar" ? "ar-SA-u-nu-latn" : "en-US",
  );
  const hapticsAvailable = isHapticsSupported();

  return (
    <section
      aria-labelledby="mq-tasbih-heading"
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
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span>{t("tasbihPage.eyebrow")}</span>
            </span>

            <div>
              <h1
                id="mq-tasbih-heading"
                className="text-2xl font-bold tracking-tight text-white sm:text-4xl"
              >
                {t("tasbihPage.title")}
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-white/75">
                {t("tasbihPage.subtitle")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-2xl border border-white/12 bg-white/8 px-3.5 py-2 text-xs">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-white/65">
                {t("tasbihPage.stats.lifetime")}
              </span>
              <span className="mq-tabular text-base font-bold text-[#E5B869]">
                {numFmt.format(lifetimeTotal)}
              </span>
            </div>

            <div className="rounded-2xl border border-white/12 bg-white/8 px-3.5 py-2 text-xs">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-white/65">
                {t("tasbihPage.stats.dailyAdhkar")}
              </span>
              <span className="mq-tabular text-base font-bold text-[#2DD4BF]">
                {completedAdhkarCount} / {totalAdhkarCount}
              </span>
            </div>

            {hapticsAvailable && (
              <button
                type="button"
                aria-pressed={hapticsEnabled}
                aria-label={t("tasbihPage.haptics.toggleLabel")}
                onClick={onToggleHaptics}
                className={`touch-manipulation inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF] ${
                  hapticsEnabled
                    ? "border-[#2DD4BF]/45 bg-[#2DD4BF]/15 text-[#2DD4BF]"
                    : "border-white/15 bg-white/8 text-white/75 hover:bg-white/15"
                }`}
              >
                {hapticsEnabled ? (
                  <Vibrate aria-hidden="true" className="h-4 w-4 shrink-0" />
                ) : (
                  <VibrateOff aria-hidden="true" className="h-4 w-4 shrink-0" />
                )}
                <span>
                  {hapticsEnabled
                    ? t("tasbihPage.haptics.on")
                    : t("tasbihPage.haptics.off")}
                </span>
              </button>
            )}
          </div>
        </div>

        <div
          role="tablist"
          aria-label={t("tasbihPage.title")}
          className="inline-flex rounded-2xl border border-white/15 bg-white/8 p-1"
        >
          {[
            {
              id: "counter",
              icon: Sparkles,
              label: t("tasbihPage.tabs.counter"),
            },
            {
              id: "adhkar",
              icon: BookOpenCheck,
              label: t("tasbihPage.tabs.adhkar"),
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onChangeTab(tab.id)}
                className={`touch-manipulation inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#2DD4BF] sm:text-sm ${
                  selected
                    ? "bg-[#2DD4BF] text-[#062220]"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

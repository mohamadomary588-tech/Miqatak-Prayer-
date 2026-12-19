import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  CheckCircle2,
  Infinity as InfinityIcon,
  Plus,
  RotateCcw,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { QUICK_TARGETS } from "@tools/tasbih/tasbihEngine.js";

const RING_RADIUS = 106;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function TasbihCounterPanel({
  allDhikr,
  activeDhikr,
  progress,
  milestoneNotice,
  locale,
  onSelectDhikr,
  onIncrement,
  onDecrement,
  onResetCurrent,
  onChangeTarget,
  onAddCustomDhikr,
  onDeleteCustomDhikr,
  t,
}) {
  const drawerOpen = useSelector((state) => state.ui.drawerOpen);
  const settingsModalOpen = useSelector((state) => state.ui.settingsModalOpen);

  const [showAddForm, setShowAddForm] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [draftArabic, setDraftArabic] = useState("");
  const [draftTranslit, setDraftTranslit] = useState("");
  const [draftMeaning, setDraftMeaning] = useState("");
  const [draftTarget, setDraftTarget] = useState(33);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    if (!confirmReset) return undefined;
    const timer = window.setTimeout(() => setConfirmReset(false), 3000);
    return () => window.clearTimeout(timer);
  }, [confirmReset]);

  // Global Spacebar shortcut strictly guarded against typing, focused controls, or open overlays
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.code !== "Space" || event.repeat) return;
      if (drawerOpen || settingsModalOpen || showAddForm) return;

      const tag = event.target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        tag === "BUTTON" ||
        tag === "A" ||
        event.target?.isContentEditable
      ) {
        return;
      }

      event.preventDefault();
      onIncrement();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen, settingsModalOpen, showAddForm, onIncrement]);

  const hasTarget = progress.target > 0;
  const ratio = hasTarget ? Math.min(1, progress.count / progress.target) : 0;
  const dashOffset = RING_CIRCUMFERENCE * (1 - ratio);

  const handleSubmitCustom = (event) => {
    event.preventDefault();
    const res = onAddCustomDhikr({
      arabic: draftArabic,
      transliteration: draftTranslit,
      meaning: draftMeaning,
      defaultTarget: draftTarget,
    });

    if (!res.ok) {
      setFormError(
        res.reason === "limitReached"
          ? t("tasbihPage.counter.limitReached")
          : t("tasbihPage.counter.invalidInput"),
      );
      return;
    }

    setDraftArabic("");
    setDraftTranslit("");
    setDraftMeaning("");
    setDraftTarget(33);
    setFormError(null);
    setShowAddForm(false);
  };

  const handleResetClick = () => {
    if (progress.count === 0) return;
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    onResetCurrent();
  };

  const activeMeaning =
    typeof activeDhikr.meaning === "string"
      ? activeDhikr.meaning
      : (activeDhikr.meaning?.[locale] ?? "");

  const isLongFocalText = (activeDhikr.arabic?.length ?? 0) > 55;
  const isLargeCount = progress.count >= 1000;

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* Dhikr Selector & Custom Dhikr Manager */}
      <section
        aria-labelledby="mq-dhikr-selector-heading"
        className="w-full min-w-0 rounded-3xl border border-border-subtle bg-surface p-4 sm:p-5 lg:col-span-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="mq-dhikr-selector-heading"
            className="text-sm font-bold uppercase tracking-wider text-ink-muted"
          >
            {t("tasbihPage.counter.selectDhikr")}
          </h2>

          <button
            type="button"
            onClick={() => {
              setShowAddForm((prev) => !prev);
              setFormError(null);
            }}
            className="touch-manipulation inline-flex shrink-0 items-center gap-1 rounded-xl border border-border-subtle bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-accent-emerald transition-colors hover:border-accent-emerald/50 focus-visible:outline-2 focus-visible:outline-accent-emerald"
          >
            {showAddForm ? (
              <>
                <X aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{t("tasbihPage.counter.closeForm")}</span>
              </>
            ) : (
              <>
                <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{t("tasbihPage.counter.addCustom")}</span>
              </>
            )}
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleSubmitCustom}
            className="mt-4 min-w-0 space-y-3 rounded-2xl border border-accent-emerald/35 bg-surface-elevated/85 p-3.5 sm:p-4"
          >
            <div className="min-w-0">
              <label
                htmlFor="mq-custom-arabic"
                className="mb-1 block text-xs font-semibold text-ink-secondary"
              >
                {t("tasbihPage.counter.arabicLabel")}
              </label>
              <textarea
                id="mq-custom-arabic"
                rows={2}
                maxLength={120}
                required
                value={draftArabic}
                onChange={(e) => setDraftArabic(e.target.value)}
                placeholder={t("tasbihPage.counter.arabicPlaceholder")}
                className="w-full resize-none rounded-xl border border-border-subtle bg-surface px-3 py-2 text-sm leading-relaxed text-ink-primary focus:border-accent-emerald focus:outline-none"
              />
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="mq-custom-translit"
                  className="mb-1 block text-xs font-semibold text-ink-secondary"
                >
                  {t("tasbihPage.counter.translitLabel")}
                </label>
                <input
                  id="mq-custom-translit"
                  type="text"
                  maxLength={120}
                  value={draftTranslit}
                  onChange={(e) => setDraftTranslit(e.target.value)}
                  placeholder={t("tasbihPage.counter.translitPlaceholder")}
                  className="h-10 w-full min-w-0 rounded-xl border border-border-subtle bg-surface px-3 text-xs text-ink-primary focus:border-accent-emerald focus:outline-none"
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="mq-custom-target"
                  className="mb-1 block text-xs font-semibold text-ink-secondary"
                >
                  {t("tasbihPage.counter.targetLabel")}
                </label>
                <input
                  id="mq-custom-target"
                  type="number"
                  min={0}
                  max={10000}
                  value={draftTarget}
                  onChange={(e) => setDraftTarget(Number(e.target.value))}
                  className="mq-tabular h-10 w-full min-w-0 rounded-xl border border-border-subtle bg-surface px-3 text-xs font-semibold text-ink-primary focus:border-accent-emerald focus:outline-none"
                />
              </div>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="mq-custom-meaning"
                className="mb-1 block text-xs font-semibold text-ink-secondary"
              >
                {t("tasbihPage.counter.meaningLabel")}
              </label>
              <input
                id="mq-custom-meaning"
                type="text"
                maxLength={160}
                value={draftMeaning}
                onChange={(e) => setDraftMeaning(e.target.value)}
                placeholder={t("tasbihPage.counter.meaningPlaceholder")}
                className="h-10 w-full min-w-0 rounded-xl border border-border-subtle bg-surface px-3 text-xs text-ink-primary focus:border-accent-emerald focus:outline-none"
              />
            </div>

            {formError && (
              <p
                role="alert"
                className="whitespace-normal wrap-break-words rounded-xl border border-amber-500/35 bg-amber-500/12 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-300"
              >
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="touch-manipulation w-full rounded-xl bg-accent-emerald px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-emerald"
            >
              {t("tasbihPage.counter.saveDhikr")}
            </button>
          </form>
        )}

        <ul className="mt-4 min-w-0 space-y-2">
          {allDhikr.map((item) => {
            const selected = item.id === activeDhikr.id;
            return (
              <li
                key={item.id}
                className="flex w-full min-w-0 items-stretch gap-1.5"
              >
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    onSelectDhikr(item.id);
                    setConfirmReset(false);
                  }}
                  className={`touch-manipulation flex min-w-0 flex-1 items-start justify-between gap-2.5 rounded-2xl border px-3 py-3 text-start transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald sm:px-3.5 ${
                    selected
                      ? "border-accent-emerald bg-accent-emerald/12 ring-1 ring-accent-emerald/30"
                      : "border-border-subtle bg-surface-elevated/60 hover:border-accent-emerald/40 hover:bg-surface-elevated"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <span
                      lang="ar"
                      dir="rtl"
                      className="block w-full whitespace-normal  wrap:anywhere text-sm font-bold leading-relaxed text-ink-primary ltr:text-left rtl:text-right sm:text-base"
                    >
                      {item.arabic}
                    </span>
                    {item.transliteration && (
                      <span className="mt-0.5 block w-full whitespace-normal wrap:anywhere text-xs leading-snug text-ink-muted">
                        {item.transliteration}
                      </span>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1 pt-0.5 sm:flex-row sm:items-center sm:gap-1.5">
                    {item.isCustom && (
                      <span className="rounded-full bg-accent-gold/15 px-2 py-0.5 text-[10px] font-bold text-accent-gold">
                        {t("tasbihPage.counter.customBadge")}
                      </span>
                    )}
                    <span className="mq-tabular rounded-full border border-border-subtle bg-surface px-2 py-0.5 text-[11px] font-bold text-ink-secondary">
                      {item.defaultTarget > 0 ? item.defaultTarget : "∞"}
                    </span>
                  </div>
                </button>

                {item.isCustom && (
                  <button
                    type="button"
                    aria-label={`${t("tasbihPage.counter.deleteCustom")}: ${item.arabic}`}
                    onClick={() => onDeleteCustomDhikr(item.id)}
                    className="touch-manipulation inline-flex w-10 shrink-0 items-center justify-center rounded-2xl border border-border-subtle bg-surface-elevated/60 text-ink-muted transition-colors hover:border-rose-500/45 hover:bg-rose-500/10 hover:text-rose-500 focus-visible:outline-2 focus-visible:outline-rose-500"
                  >
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Focal Counter Canvas */}
      <section
        aria-label={t("tasbihPage.tabs.counter")}
        className="flex w-full min-w-0 flex-col items-center rounded-3xl border border-border-subtle bg-surface p-5 text-center sm:p-8 lg:col-span-7"
      >
        <div className="w-full max-w-lg min-w-0 space-y-1.5">
          <p
            lang="ar"
            dir="rtl"
            className={`whitespace-normal wrap:anywhere font-bold text-ink-primary ${
              isLongFocalText
                ? "text-xl leading-loose sm:text-2xl"
                : "text-2xl leading-relaxed sm:text-3xl"
            }`}
          >
            {activeDhikr.arabic}
          </p>
          {activeDhikr.transliteration && (
            <p className="whitespace-normal wrap:anywhere text-sm font-semibold text-accent-emerald">
              {activeDhikr.transliteration}
            </p>
          )}
          {activeMeaning && (
            <p className="whitespace-normal wrap:anywhere text-xs leading-relaxed text-ink-muted">
              {activeMeaning}
            </p>
          )}
        </div>

        {/* Milestone announcement only when a cycle completes (never per tap) */}
        <div className="mt-4 min-h-7">
          {milestoneNotice && (
            <div
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 rounded-full border border-accent-emerald/40 bg-accent-emerald/14 px-3.5 py-1 text-xs font-bold text-accent-emerald"
            >
              <CheckCircle2
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0"
              />
              <span>{milestoneNotice}</span>
            </div>
          )}
        </div>

        {/* Tactile SVG Progress Ring Counter */}
        <div className="relative my-3 flex items-center justify-center">
          <svg
            viewBox="0 0 240 240"
            className="pointer-events-none h-60 w-60 -rotate-90 sm:h-68 sm:w-68"
            aria-hidden="true"
          >
            <circle
              cx="120"
              cy="120"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="10"
              className="stroke-surface-elevated"
            />
            <circle
              cx="120"
              cy="120"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={hasTarget ? dashOffset : 0}
              className={`${
                hasTarget ? "stroke-accent-emerald" : "stroke-accent-gold/55"
              } motion-safe:transition-[stroke-dashoffset] motion-safe:duration-150 motion-safe:ease-out`}
            />
          </svg>

          <button
            type="button"
            onClick={onIncrement}
            aria-label={`${t("tasbihPage.counter.tapAriaLabel")}: ${progress.count}${
              hasTarget ? ` / ${progress.target}` : ""
            }`}
            className="touch-manipulation absolute inset-5 flex select-none flex-col items-center justify-center overflow-hidden rounded-full border border-border-subtle bg-surface-elevated/85 px-5 shadow-inner transition-transform active:scale-[0.97] hover:border-accent-emerald/55 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-emerald"
          >
            <span
              className={`mq-tabular font-bold tracking-tight text-ink-primary ${
                isLargeCount ? "text-4xl sm:text-5xl" : "text-5xl sm:text-6xl"
              }`}
            >
              {progress.count}
            </span>
            <span className="mq-tabular mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-ink-muted">
              {hasTarget ? (
                <span>/ {progress.target}</span>
              ) : (
                <>
                  <InfinityIcon
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-accent-gold"
                  />
                  <span>{t("tasbihPage.counter.freeMode")}</span>
                </>
              )}
            </span>
            <span className="mt-2.5 max-w-42 text-[11px] font-medium leading-tight text-accent-emerald">
              {t("tasbihPage.counter.tapHint")}
            </span>
          </button>
        </div>

        {/* Cycles Badge & Target Switcher */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <span className="mq-tabular rounded-full border border-border-subtle bg-surface-elevated px-3.5 py-1.5 text-xs font-semibold text-ink-secondary">
            {t("tasbihPage.stats.cycles")}:{" "}
            <strong className="font-bold text-accent-gold">
              {progress.cycles}
            </strong>
          </span>

          <div
            role="group"
            aria-label={t("tasbihPage.counter.targetStepLabel")}
            className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-elevated p-1"
          >
            {QUICK_TARGETS.map((targetVal) => {
              const selected = progress.target === targetVal;
              return (
                <button
                  key={targetVal}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChangeTarget(targetVal)}
                  className={`mq-tabular touch-manipulation rounded-full px-3 py-1 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald ${
                    selected
                      ? "bg-accent-emerald text-white"
                      : "text-ink-secondary hover:text-ink-primary"
                  }`}
                >
                  {targetVal === 0 ? "∞" : targetVal}
                </button>
              );
            })}
          </div>
        </div>

        {/* Undo & Guarded Reset Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={progress.count === 0}
            onClick={onDecrement}
            className="touch-manipulation inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated px-4 py-2 text-xs font-semibold text-ink-primary transition-colors hover:border-accent-emerald/50 focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Undo2 aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{t("tasbihPage.counter.undo")}</span>
          </button>

          <button
            type="button"
            disabled={progress.count === 0}
            onClick={handleResetClick}
            className={`touch-manipulation inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent-emerald disabled:cursor-not-allowed disabled:opacity-40 ${
              confirmReset
                ? "border-amber-500 bg-amber-500/18 text-amber-700 dark:text-amber-300"
                : "border-border-subtle bg-surface-elevated text-ink-primary hover:border-amber-500/50"
            }`}
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            <span>
              {confirmReset
                ? t("tasbihPage.counter.confirmReset")
                : t("tasbihPage.counter.reset")}
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}

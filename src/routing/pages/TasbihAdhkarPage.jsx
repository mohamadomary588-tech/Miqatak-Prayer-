import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { ADHKAR_ITEMS, TASBIH_PRESETS } from "@brain/data/adhkarCatalog.js";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { selectActiveCity } from "@brain/store/slices/locationsSlice.js";
import {
  addCustomDhikrItem,
  decrementTasbih,
  getEntryProgress,
  incrementAdhkarItemCount,
  incrementTasbih,
  loadTasbihState,
  removeCustomDhikrItem,
  resetAdhkarCategoryCounts,
  resetCurrentTasbih,
  saveTasbihState,
  syncAdhkarDateKey,
  triggerHapticPulse,
  updateTasbihTarget,
} from "@tools/tasbih/tasbihEngine.js";
import {
  formatDateKey,
  getTodayYmdInZone,
} from "@tools/time/hijriCalendarEngine.js";
import { useLiveClock } from "@tools/time/useLiveClock.js";
import { AdhkarChecklistPanel } from "@ui/widgets/tasbih/AdhkarChecklistPanel.jsx";
import { TasbihCounterPanel } from "@ui/widgets/tasbih/TasbihCounterPanel.jsx";
import { TasbihHeaderBanner } from "@ui/widgets/tasbih/TasbihHeaderBanner.jsx";

export function TasbihAdhkarPage() {
  const { t, locale } = useTranslation();
  const city = useSelector(selectActiveCity);
  const minuteMs = useLiveClock("minute");

  const todayKey = useMemo(() => {
    const ymd = getTodayYmdInZone(new Date(minuteMs), city.timeZone);
    return formatDateKey(ymd.year, ymd.month, ymd.day);
  }, [minuteMs, city.timeZone]);

  const [tasbihState, setTasbihState] = useState(() =>
    loadTasbihState(todayKey),
  );
  const [activeTab, setActiveTab] = useState("counter");
  const [activeCategory, setActiveCategory] = useState("afterPrayer");
  const [milestoneNotice, setMilestoneNotice] = useState(null);
  const milestoneTimerRef = useRef(null);

  const syncedState = useMemo(
    () => syncAdhkarDateKey(tasbihState, todayKey),
    [tasbihState, todayKey],
  );

  useEffect(() => {
    saveTasbihState(syncedState);
  }, [syncedState]);

  useEffect(() => {
    return () => {
      if (milestoneTimerRef.current !== null) {
        window.clearTimeout(milestoneTimerRef.current);
      }
    };
  }, []);

  const allDhikr = useMemo(
    () => [
      ...TASBIH_PRESETS.map((item) => ({ ...item, isCustom: false })),
      ...syncedState.customDhikr.map((item) => ({ ...item, isCustom: true })),
    ],
    [syncedState.customDhikr],
  );

  const activeDhikr = useMemo(
    () =>
      allDhikr.find((item) => item.id === syncedState.activeDhikrId) ??
      allDhikr[0],
    [allDhikr, syncedState.activeDhikrId],
  );

  const activeProgress = useMemo(
    () =>
      getEntryProgress(syncedState, activeDhikr.id, activeDhikr.defaultTarget),
    [syncedState, activeDhikr.id, activeDhikr.defaultTarget],
  );

  const completedAdhkarCount = useMemo(
    () =>
      ADHKAR_ITEMS.filter(
        (item) => (syncedState.adhkarCounts[item.id] ?? 0) >= item.target,
      ).length,
    [syncedState.adhkarCounts],
  );

  const announceMilestone = useCallback((message) => {
    setMilestoneNotice(message);
    if (milestoneTimerRef.current !== null) {
      window.clearTimeout(milestoneTimerRef.current);
    }
    milestoneTimerRef.current = window.setTimeout(() => {
      setMilestoneNotice(null);
    }, 3200);
  }, []);

  const handleSelectDhikr = useCallback((dhikrId) => {
    setTasbihState((prev) => ({ ...prev, activeDhikrId: dhikrId }));
    setMilestoneNotice(null);
  }, []);

  const handleIncrement = useCallback(() => {
    setTasbihState((prev) => {
      const base = syncAdhkarDateKey(prev, todayKey);
      const { state: next, completedCycle } = incrementTasbih(
        base,
        activeDhikr.id,
        activeDhikr.defaultTarget,
      );
      if (completedCycle) {
        triggerHapticPulse(base.hapticsEnabled, [20, 40, 20]);
        announceMilestone(t("tasbihPage.counter.cycleCompleted"));
      } else {
        triggerHapticPulse(base.hapticsEnabled, 10);
      }
      return next;
    });
  }, [
    todayKey,
    activeDhikr.id,
    activeDhikr.defaultTarget,
    announceMilestone,
    t,
  ]);

  const handleDecrement = useCallback(() => {
    setTasbihState((prev) =>
      decrementTasbih(prev, activeDhikr.id, activeDhikr.defaultTarget),
    );
  }, [activeDhikr.id, activeDhikr.defaultTarget]);

  const handleResetCurrent = useCallback(() => {
    setTasbihState((prev) =>
      resetCurrentTasbih(prev, activeDhikr.id, activeDhikr.defaultTarget),
    );
    setMilestoneNotice(null);
  }, [activeDhikr.id, activeDhikr.defaultTarget]);

  const handleChangeTarget = useCallback(
    (nextTarget) => {
      setTasbihState((prev) =>
        updateTasbihTarget(
          prev,
          activeDhikr.id,
          nextTarget,
          activeDhikr.defaultTarget,
        ),
      );
    },
    [activeDhikr.id, activeDhikr.defaultTarget],
  );

  const handleAddCustomDhikr = useCallback(
    (draft) => {
      const res = addCustomDhikrItem(syncedState, draft);
      if (res.ok) {
        setTasbihState(res.state);
      }
      return res;
    },
    [syncedState],
  );

  const handleDeleteCustomDhikr = useCallback((itemId) => {
    setTasbihState((prev) =>
      removeCustomDhikrItem(prev, itemId, "subhanallah"),
    );
  }, []);

  const handleIncrementAdhkar = useCallback(
    (itemId, target) => {
      setTasbihState((prev) => {
        const { state: next, reachedTarget } = incrementAdhkarItemCount(
          prev,
          itemId,
          target,
          todayKey,
        );
        triggerHapticPulse(
          prev.hapticsEnabled,
          reachedTarget ? [18, 35, 18] : 10,
        );
        return next;
      });
    },
    [todayKey],
  );

  const handleResetCategory = useCallback(
    (itemIds) => {
      setTasbihState((prev) =>
        resetAdhkarCategoryCounts(prev, itemIds, todayKey),
      );
    },
    [todayKey],
  );
  return (
    <div className="space-y-6">
      <TasbihHeaderBanner
        activeTab={activeTab}
        lifetimeTotal={syncedState.lifetimeTotal}
        completedAdhkarCount={completedAdhkarCount}
        totalAdhkarCount={ADHKAR_ITEMS.length}
        hapticsEnabled={syncedState.hapticsEnabled}
        locale={locale}
        onChangeTab={setActiveTab}
        onToggleHaptics={() =>
          setTasbihState((prev) => ({
            ...prev,
            hapticsEnabled: !prev.hapticsEnabled,
          }))
        }
        t={t}
      />

      {activeTab === "counter" ? (
        <TasbihCounterPanel
          allDhikr={allDhikr}
          activeDhikr={activeDhikr}
          progress={activeProgress}
          milestoneNotice={milestoneNotice}
          locale={locale}
          onSelectDhikr={handleSelectDhikr}
          onIncrement={handleIncrement}
          onDecrement={handleDecrement}
          onResetCurrent={handleResetCurrent}
          onChangeTarget={handleChangeTarget}
          onAddCustomDhikr={handleAddCustomDhikr}
          onDeleteCustomDhikr={handleDeleteCustomDhikr}
          t={t}
        />
      ) : (
        <AdhkarChecklistPanel
          activeCategory={activeCategory}
          items={ADHKAR_ITEMS}
          adhkarCounts={syncedState.adhkarCounts}
          showTransliteration={syncedState.showTransliteration}
          locale={locale}
          onChangeCategory={setActiveCategory}
          onToggleTransliteration={() =>
            setTasbihState((prev) => ({
              ...prev,
              showTransliteration: !prev.showTransliteration,
            }))
          }
          onIncrementItem={handleIncrementAdhkar}
          onResetCategory={handleResetCategory}
          t={t}
        />
      )}
    </div>
  );
}

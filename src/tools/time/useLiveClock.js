import { useSyncExternalStore } from "react";

function createAlignedClockStore(intervalMs) {
  let currentTimestamp = Date.now();
  let timerId = null;
  const listeners = new Set();

  const notify = () => {
    currentTimestamp = Date.now();
    listeners.forEach((listener) => listener());
  };

  const scheduleNext = () => {
    const now = Date.now();
    const delay = intervalMs - (now % intervalMs) + 25;
    timerId = setTimeout(() => {
      notify();
      if (listeners.size > 0) {
        scheduleNext();
      }
    }, delay);
  };

  const handleWake = () => {
    if (
      typeof document !== "undefined" &&
      document.visibilityState === "visible"
    ) {
      if (timerId !== null) clearTimeout(timerId);
      notify();
      if (listeners.size > 0) scheduleNext();
    }
  };

  const subscribe = (listener) => {
    const wasEmpty = listeners.size === 0;
    listeners.add(listener);

    if (wasEmpty && typeof window !== "undefined") {
      currentTimestamp = Date.now();
      scheduleNext();
      document.addEventListener("visibilitychange", handleWake);
      window.addEventListener("focus", handleWake);
    }

    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && typeof window !== "undefined") {
        if (timerId !== null) {
          clearTimeout(timerId);
          timerId = null;
        }
        document.removeEventListener("visibilitychange", handleWake);
        window.removeEventListener("focus", handleWake);
      }
    };
  };

  const getSnapshot = () => currentTimestamp;

  return { subscribe, getSnapshot };
}

const secondClock = createAlignedClockStore(1000);
const minuteClock = createAlignedClockStore(60_000);

export function useLiveClock(granularity = "minute") {
  const store = granularity === "second" ? secondClock : minuteClock;
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );
}

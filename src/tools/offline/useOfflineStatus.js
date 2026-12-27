import { useCallback, useEffect, useState } from "react";
import {
  SW_UPDATE_EVENT,
  applySwUpdate,
  hasPendingSwUpdate,
} from "./swRegister.js";

export function useOfflineStatus() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine !== false,
  );
  const [swUpdateReady, setSwUpdateReady] = useState(() =>
    hasPendingSwUpdate(),
  );
  const [storageEstimate, setStorageEstimate] = useState({
    supported:
      typeof navigator !== "undefined" &&
      typeof navigator.storage?.estimate === "function",
    usageBytes: 0,
    quotaBytes: 0,
  });

  const refreshStorage = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      typeof navigator.storage?.estimate !== "function"
    ) {
      return;
    }

    try {
      const estimate = await navigator.storage.estimate();
      setStorageEstimate({
        supported: true,
        usageBytes: Number(estimate?.usage || 0),
        quotaBytes: Number(estimate?.quota || 0),
      });
    } catch {
      // Ignore storage estimate permission failures
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleSwUpdate = () => setSwUpdateReady(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener(SW_UPDATE_EVENT, handleSwUpdate);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener(SW_UPDATE_EVENT, handleSwUpdate);
    };
  }, []);

  return {
    isOnline,
    swUpdateReady,
    applySwUpdate,
    storageEstimate,
    refreshStorage,
  };
}

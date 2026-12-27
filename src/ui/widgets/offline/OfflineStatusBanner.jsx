import { useEffect, useState } from "react";
import { RefreshCw, WifiOff, X } from "lucide-react";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { useOfflineStatus } from "@tools/offline/useOfflineStatus.js";

export function OfflineStatusBanner() {
  const { t } = useTranslation();
  const { isOnline, swUpdateReady, applySwUpdate } = useOfflineStatus();
  const [dismissedOffline, setDismissedOffline] = useState(false);

  // Reset dismissal when connectivity returns so a future offline drop shows again
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const handleOnline = () => setDismissedOffline(false);
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, []);

  const showOffline = !isOnline && !dismissedOffline;
  if (!showOffline && !swUpdateReady) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 inset-s-4 inset-e-4 z-40 mx-auto flex max-w-md flex-col gap-2 sm:inset-e-4 sm:inset-s-auto sm:mx-0"
    >
      {showOffline && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-accent-gold/40 bg-surface/95 px-3.5 py-2.5 text-xs shadow-lg backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2.5">
            <WifiOff
              className="h-4 w-4 shrink-0 text-accent-gold"
              aria-hidden="true"
            />
            <span className="truncate font-semibold text-ink-primary">
              {t("offline.bannerOffline")}
            </span>
          </div>
          <button
            type="button"
            aria-label={t("a11y.closeMenu")}
            onClick={() => setDismissedOffline(true)}
            className="touch-manipulation inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-ink-muted hover:text-ink-primary"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {swUpdateReady && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-accent-emerald/45 bg-surface/95 px-3.5 py-2.5 text-xs shadow-lg backdrop-blur-md">
          <span className="font-semibold text-ink-primary">
            {t("offline.updateAvailable")}
          </span>
          <button
            type="button"
            onClick={applySwUpdate}
            className="touch-manipulation inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-accent-emerald px-3 py-1 text-[11px] font-bold text-white hover:opacity-90"
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            <span>{t("offline.refreshNow")}</span>
          </button>
        </div>
      )}
    </div>
  );
}

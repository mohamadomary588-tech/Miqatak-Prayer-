import { Outlet } from "react-router";
import { useTranslation } from "@brain/i18n/useTranslation.js";
import { RouteMeta } from "@routing/meta/RouteMeta.jsx";
import { GlobalFooter } from "@ui/shell/GlobalFooter.jsx";
import { GlobalNavbar } from "@ui/shell/GlobalNavbar.jsx";
import { NavigationDrawer } from "@ui/shell/NavigationDrawer.jsx";
import { QuickSettingsModal } from "@ui/shell/QuickSettingsModal.jsx";
import { AdhanRuntimeController } from "@ui/widgets/adhan/AdhanRuntimeController.jsx";
import { NativeAdhanSyncController } from "@ui/widgets/adhan/NativeAdhanSyncController.jsx";
import { NativeReliabilityAlertBanner } from "@ui/widgets/adhan/NativeReliabilityAlertBanner.jsx";
import { NativeSetupGuardModal } from "@ui/widgets/adhan/NativeSetupGuardModal.jsx";
import { ForceUpdateGate } from "@ui/widgets/native/ForceUpdateGate.jsx";
import { OfflineStatusBanner } from "@ui/widgets/offline/OfflineStatusBanner.jsx";

export function AppShell() {
  const { t } = useTranslation();

  return (
    <ForceUpdateGate>
      <div className="flex min-h-dvh flex-col bg-canvas text-ink-primary">
        <RouteMeta />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:inset-s-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-accent-emerald focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          {t("a11y.skipToContent")}
        </a>

        <GlobalNavbar />
        <NavigationDrawer />
        <QuickSettingsModal />
        <AdhanRuntimeController />
        <NativeAdhanSyncController />
        <NativeSetupGuardModal />
        <OfflineStatusBanner />
        <NativeReliabilityAlertBanner />

        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6"
        >
          <Outlet />
        </main>

        <GlobalFooter />
      </div>
    </ForceUpdateGate>
  );
}

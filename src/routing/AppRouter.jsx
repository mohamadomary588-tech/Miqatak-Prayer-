import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router";
import { AppShell } from "./layouts/AppShell.jsx";

const PrayerTimesPage = lazy(() =>
  import("./pages/PrayerTimesPage.jsx").then((mod) => ({
    default: mod.PrayerTimesPage,
  })),
);

const IslamicCalendarPage = lazy(() =>
  import("./pages/IslamicCalendarPage.jsx").then((mod) => ({
    default: mod.IslamicCalendarPage,
  })),
);

const QuranReaderPage = lazy(() =>
  import("./pages/QuranReaderPage.jsx").then((mod) => ({
    default: mod.QuranReaderPage,
  })),
);

const QiblaCompassPage = lazy(() =>
  import("./pages/QiblaCompassPage.jsx").then((mod) => ({
    default: mod.QiblaCompassPage,
  })),
);

const TasbihAdhkarPage = lazy(() =>
  import("./pages/TasbihAdhkarPage.jsx").then((mod) => ({
    default: mod.TasbihAdhkarPage,
  })),
);

const ComprehensiveDuasPage = lazy(() =>
  import("./pages/ComprehensiveDuasPage.jsx").then((mod) => ({
    default: mod.ComprehensiveDuasPage,
  })),
);

const DuaCategoryPage = lazy(() =>
  import("./pages/DuaCategoryPage.jsx").then((mod) => ({
    default: mod.DuaCategoryPage,
  })),
);

const SunnahTimesPage = lazy(() =>
  import("./pages/SunnahTimesPage.jsx").then((mod) => ({
    default: mod.SunnahTimesPage,
  })),
);

const MonthlyTimetablePage = lazy(() =>
  import("./pages/MonthlyTimetablePage.jsx").then((mod) => ({
    default: mod.MonthlyTimetablePage,
  })),
);

const ContactFeedbackPage = lazy(() =>
  import("./pages/ContactFeedbackPage.jsx").then((mod) => ({
    default: mod.ContactFeedbackPage,
  })),
);

const ReportDiscrepancyPage = lazy(() =>
  import("./pages/ReportDiscrepancyPage.jsx").then((mod) => ({
    default: mod.ReportDiscrepancyPage,
  })),
);

const AboutMethodologyPage = lazy(() =>
  import("./pages/AboutMethodologyPage.jsx").then((mod) => ({
    default: mod.AboutMethodologyPage,
  })),
);

const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage.jsx").then((mod) => ({
    default: mod.NotFoundPage,
  })),
);

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-4 rounded-3xl border border-border-subtle bg-surface p-6"
    >
      <div className="h-5 w-40 animate-pulse rounded-full bg-surface-elevated" />
      <div className="h-8 w-64 animate-pulse rounded-xl bg-surface-elevated" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-2xl bg-surface-elevated"
          />
        ))}
      </div>
    </div>
  );
}

function LazyRoute({ children }) {
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>;
}

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route
          index
          element={
            <LazyRoute>
              <PrayerTimesPage />
            </LazyRoute>
          }
        />

        <Route
          path="calendar"
          element={
            <LazyRoute>
              <IslamicCalendarPage />
            </LazyRoute>
          }
        />

        <Route
          path="quran"
          element={
            <LazyRoute>
              <QuranReaderPage />
            </LazyRoute>
          }
        />

        <Route
          path="tools/qibla"
          element={
            <LazyRoute>
              <QiblaCompassPage />
            </LazyRoute>
          }
        />

        <Route
          path="tools/tasbih"
          element={
            <LazyRoute>
              <TasbihAdhkarPage />
            </LazyRoute>
          }
        />

        <Route
          path="tools/sunnah"
          element={
            <LazyRoute>
              <SunnahTimesPage />
            </LazyRoute>
          }
        />

        <Route
          path="tools/timetable"
          element={
            <LazyRoute>
              <MonthlyTimetablePage />
            </LazyRoute>
          }
        />

        <Route
          path="contact"
          element={
            <LazyRoute>
              <ContactFeedbackPage />
            </LazyRoute>
          }
        />

        <Route
          path="report-timing"
          element={
            <LazyRoute>
              <ReportDiscrepancyPage />
            </LazyRoute>
          }
        />

        <Route
          path="about"
          element={
            <LazyRoute>
              <AboutMethodologyPage />
            </LazyRoute>
          }
        />

        <Route
          path="*"
          element={
            <LazyRoute>
              <NotFoundPage />
            </LazyRoute>
          }
        />
      </Route>

        <Route
          path="tools/dua"
          element={
            <LazyRoute>
              <ComprehensiveDuasPage />
            </LazyRoute>
          }
        />

        <Route
          path="tools/dua/:categoryId"
          element={
            <LazyRoute>
              <DuaCategoryPage />
            </LazyRoute>
          }
        />
    </Routes>
  );
}

const AMIRI_STYLESHEET_ID = "mq-font-amiri";
const AMIRI_STYLESHEET_HREF =
  "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap";

/**
 * Loads the calligraphic Amiri font stylesheet on demand when the Quran Reader
 * mounts, avoiding render-blocking Quran font CSS on non-Quran routes while
 * remaining 100% compliant with strict CSP (no inline event handlers).
 */
export function ensureQuranFontLoaded() {
  if (typeof document === "undefined") return;
  if (document.getElementById(AMIRI_STYLESHEET_ID)) return;

  const link = document.createElement("link");
  link.id = AMIRI_STYLESHEET_ID;
  link.rel = "stylesheet";
  link.href = AMIRI_STYLESHEET_HREF;
  document.head.appendChild(link);
}

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import "@ui/tokens/tokens.css";
import { store } from "@brain/store/store.js";
import { isNativePlatform } from "@tools/native/platform.js";
import { initServiceWorker } from "@tools/offline/swRegister.js";
import App from "./App.jsx";
import { Analytics } from "@vercel/analytics/react";

function dismissSplashScreen() {
  const splash = document.getElementById("mq-splash");
  if (!splash || splash.dataset.dismissing === "1") return;
  splash.dataset.dismissing = "1";

  try {
    window.sessionStorage.setItem("miqatak:splash-seen", "1");
  } catch {
    // Ignore restricted sessionStorage environments
  }

  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const instantExit =
    document.documentElement.dataset.splash === "skip" || reducedMotion;

  if (instantExit) {
    splash.remove();
    return;
  }

  const minVisualMs = 360;
  const elapsed =
    typeof performance !== "undefined" ? performance.now() : minVisualMs;
  const holdMs = Math.max(0, Math.round(minVisualMs - elapsed));

  window.setTimeout(() => {
    splash.classList.add("mq-splash--exit");
    window.setTimeout(() => {
      splash.remove();
    }, 270);
  }, holdMs);
}

const nativeApp = isNativePlatform();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <App />
      {!nativeApp && <Analytics />}
    </Provider>
  </StrictMode>,
);

window.requestAnimationFrame(() => {
  window.requestAnimationFrame(dismissSplashScreen);
});

initServiceWorker();

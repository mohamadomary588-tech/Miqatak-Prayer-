
globalThis.__zod_globalConfig = {
  ...globalThis.__zod_globalConfig,
  jitless: true,
};


(() => {
  try {
    const raw = window.localStorage.getItem('miqatak:preferences');
    const parsed = raw ? JSON.parse(raw) : {};
    const locale = parsed.locale === 'ar' ? 'ar' : 'en';
    const prefTheme = parsed.theme || 'dark';
    const resolvedTheme =
      prefTheme === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : prefTheme === 'light'
          ? 'light'
          : 'dark';

    const root = document.documentElement;
    root.lang = locale;
    root.dir = locale === 'ar' ? 'rtl' : 'ltr';
    root.dataset.theme = resolvedTheme;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const seenThisSession =
      window.sessionStorage.getItem('miqatak:splash-seen') === '1';

    if (reducedMotion || seenThisSession) {
      root.dataset.splash = 'skip';
    }
  } catch {
    document.documentElement.dataset.theme = 'dark';
  }

  try {
    const fontLink = document.getElementById('mq-fonts-ui');
    if (fontLink && fontLink.media !== 'all') {
      const activate = () => {
        fontLink.media = 'all';
      };
      if (fontLink.sheet) {
        activate();
      } else {
        fontLink.addEventListener('load', activate, { once: true });
      }
    }
  } catch {
    // System font fallback remains readable
  }
})();

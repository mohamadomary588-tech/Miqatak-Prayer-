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
  } catch {
    document.documentElement.dataset.theme = 'dark';
  }
})();

function detectIos(nav) {
  if (!nav) return false;
  const ua = String(nav.userAgent || '');
  const platform = String(nav.platform || '');
  const maxTouch = Number(nav.maxTouchPoints || 0);
  return (
    /iPad|iPhone|iPod/i.test(ua) ||
    (platform === 'MacIntel' && maxTouch > 1)
  );
}

function detectStandalonePwa(win, nav) {
  if (nav && nav.standalone === true) return true;
  if (win && typeof win.matchMedia === 'function') {
    try {
      return win.matchMedia('(display-mode: standalone)').matches;
    } catch {
      return false;
    }
  }
  return false;
}

export function getNotificationCapabilities({
  win = typeof window !== 'undefined' ? window : null,
  nav = typeof navigator !== 'undefined' ? navigator : null,
} = {}) {
  const isIos = detectIos(nav);
  const isStandalonePwa = detectStandalonePwa(win, nav);
  const hasNotificationApi = Boolean(win && 'Notification' in win && win.Notification);
  const requiresIosPwaInstall = isIos && !isStandalonePwa;
  const supported = hasNotificationApi && !requiresIosPwaInstall;
  const permission = supported
    ? String(win.Notification.permission || 'default')
    : 'unsupported';

  return {
    supported,
    permission, // 'default' | 'granted' | 'denied' | 'unsupported'
    isIos,
    isStandalonePwa,
    requiresIosPwaInstall,
  };
}

export async function requestNotificationPermission({
  win = typeof window !== 'undefined' ? window : null,
  nav = typeof navigator !== 'undefined' ? navigator : null,
} = {}) {
  const caps = getNotificationCapabilities({ win, nav });
  if (!caps.supported) {
    return caps.permission;
  }

  try {
    const result = win.Notification.requestPermission();
    if (result && typeof result.then === 'function') {
      return await result;
    }
    return String(result || win.Notification.permission || 'default');
  } catch {
    return String(win.Notification.permission || 'denied');
  }
}

export function sendSystemNotification(
  { title, body, tag, dir = 'ltr', lang = 'en', icon = '/favicon.svg' },
  {
    win = typeof window !== 'undefined' ? window : null,
    nav = typeof navigator !== 'undefined' ? navigator : null,
  } = {},
) {
  const caps = getNotificationCapabilities({ win, nav });
  if (!caps.supported || caps.permission !== 'granted') {
    return false;
  }

  try {
    const notification = new win.Notification(String(title || 'Miqatak'), {
      body: String(body || ''),
      tag: tag ? String(tag) : undefined,
      icon,
      dir,
      lang,
      silent: false,
    });
    notification.onclick = () => {
      try {
        if (typeof win.focus === 'function') win.focus();
        notification.close();
      } catch {
        // Ignore focus restriction
      }
    };
    return true;
  } catch {
    return false;
  }
}

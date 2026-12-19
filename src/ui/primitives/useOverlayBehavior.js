import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'select:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

let activeScrollLocks = 0;

function acquireScrollLock() {
  activeScrollLocks += 1;
  if (activeScrollLocks === 1 && typeof document !== 'undefined') {
    document.documentElement.dataset.scrollLocked = 'true';
  }
}

function releaseScrollLock() {
  activeScrollLocks = Math.max(0, activeScrollLocks - 1);
  if (activeScrollLocks === 0 && typeof document !== 'undefined') {
    delete document.documentElement.dataset.scrollLocked;
  }
}

export function useOverlayBehavior({
  open,
  onClose,
  panelRef,
  initialFocusRef,
  suppressRestoreFocus = false,
}) {
  const wasOpenRef = useRef(false);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        if (!suppressRestoreFocus) {
          const target = previousFocusRef.current;
          if (target && typeof target.focus === 'function' && target.isConnected) {
            target.focus({ preventScroll: true });
          }
        }
        previousFocusRef.current = null;
      }
      return undefined;
    }

    wasOpenRef.current = true;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    acquireScrollLock();

    const rafId = window.requestAnimationFrame(() => {
      const focusTarget = initialFocusRef?.current ?? panelRef?.current;
      focusTarget?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && panelRef?.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', handleKeyDown);
      releaseScrollLock();
    };
  }, [open, onClose, panelRef, initialFocusRef, suppressRestoreFocus]);
}

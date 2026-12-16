import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, m as Motion } from 'motion/react';


export function DisclosureDropdown({
  align = "start",
  triggerClassName = "",
  panelClassName = "",
  triggerAriaLabel,
  renderTrigger,
  children,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const panelId = useId();

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, close]);

  const alignClass = align === "end" ? "end-0" : "start-0";

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={triggerAriaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={triggerClassName}
      >
        {renderTrigger({ open })}
      </button>

      <AnimatePresence>
        {open && (
          <Motion.div
            id={panelId}
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            className={`absolute top-full z-50 mt-2 ${alignClass} ${panelClassName}`}
          >
            {children({ close: () => close(false) })}
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

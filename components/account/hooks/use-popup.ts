import { useEffect, useEffectEvent, useRef, useState } from "react";

/** Opens and closes a small popup. A click outside, Escape or tabbing out closes it. */
export function usePopup() {
  const [isOpen, setIsOpen] = useState(false);
  /** Must hold both the button and the popup. */
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const closeFromOutside = useEffectEvent((event: Event) => {
    if (!container.current?.contains(event.target as Node)) setIsOpen(false);
  });

  const closeWithEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    setIsOpen(false);
    button.current?.focus(); // the focused part of the popup disappears
  });

  useEffect(() => {
    if (!isOpen) return;

    document.addEventListener("pointerdown", closeFromOutside);
    document.addEventListener("focusin", closeFromOutside);
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("pointerdown", closeFromOutside);
      document.removeEventListener("focusin", closeFromOutside);
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, [isOpen]);

  return { isOpen, toggle: () => setIsOpen(!isOpen), container, button };
}

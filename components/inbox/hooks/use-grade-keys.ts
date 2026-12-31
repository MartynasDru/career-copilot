import { useEffect, useEffectEvent, type RefObject } from "react";

/** Lets the user grade with the keyboard: R means relevant, N means not relevant. */
export function useGradeKeys(
  buttons: RefObject<HTMLElement | null>,
  onGrade: (relevant: boolean) => void,
) {
  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    const key = event.key.toLowerCase();

    if (key !== "r" && key !== "n") return;
    // Ctrl+R reloads the page, and a key held down would grade many jobs.
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (isTypingField(event.target)) return;
    // The user can't see which job they would grade, e.g. after scrolling down
    // to the graded jobs, or when a phone shows the list.
    if (!isOnScreen(buttons.current)) return;

    onGrade(key === "r");
  });

  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);
}

function isTypingField(target: EventTarget | null) {
  return target instanceof Element && target.matches("input, textarea, select");
}

function isOnScreen(element: HTMLElement | null) {
  if (!element) return false;

  const { top, bottom } = element.getBoundingClientRect(); // both 0 if hidden
  return bottom > 0 && top < window.innerHeight;
}

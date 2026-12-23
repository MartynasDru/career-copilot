export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Animates a throwaway copy of an element and then removes it. The real page
 * has already moved on underneath, so the animation never blocks a click.
 */
export function animateCopy(
  element: Element,
  container: Element,
  keyframes: Keyframe[],
  duration: number,
) {
  if (prefersReducedMotion()) return;

  const { left, top, width, height } = element.getBoundingClientRect();
  const copy = element.cloneNode(true) as HTMLElement;
  copy.inert = true; // can't be focused or clicked
  copy.ariaHidden = "true";
  Object.assign(copy.style, {
    position: "fixed",
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    margin: "0",
    zIndex: "30",
    animation: "none",
    pointerEvents: "none",
  });
  container.append(copy);
  copy
    .animate(keyframes, { duration, fill: "forwards" })
    .finished.finally(() => copy.remove());
}

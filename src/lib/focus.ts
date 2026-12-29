/** Moves focus as a side effect of something opening, but never out of a dialog that is in use. */
export function moveFocus(element: HTMLElement | null | undefined) {
  if (!element || document.querySelector('[aria-modal="true"]')) return;
  element.focus({ preventScroll: true });
}

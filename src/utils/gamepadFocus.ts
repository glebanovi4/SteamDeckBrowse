import { FocusDirection, SpatialRect, chooseNextSpatialCandidate } from './gamepadMath';

const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[role="tab"]:not([aria-disabled="true"])',
  '[role="switch"]:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

let currentFocusedEl: HTMLElement | null = null;

function isElementVisible(el: HTMLElement): boolean {
  if (el.getAttribute('aria-hidden') === 'true') return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width >= 6 && rect.height >= 6;
}

function getSearchScope(): ParentNode {
  const modal = document.querySelector('[role="dialog"][aria-modal="true"]');
  if (modal) return modal;
  const decky = document.querySelector('[data-gamepad-scope="decky"]');
  if (decky) return decky;
  return document;
}

function getVisibleFocusables(): HTMLElement[] {
  const scope = getSearchScope();
  const nodes = Array.from(scope.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return nodes.filter((el) => {
    if (el.closest('[aria-hidden="true"]')) return false;
    // Skip virtual keyboard keys here (keyboard has its own dedicated cursor mode)
    if (el.closest('[data-virtual-keyboard="true"]')) return false;
    return isElementVisible(el);
  });
}

export function clearGamepadFocus(): void {
  if (currentFocusedEl) {
    currentFocusedEl.classList.remove('gamepad-focused');
    currentFocusedEl = null;
  }
}

function applyFocusToElement(el: HTMLElement): void {
  if (currentFocusedEl && currentFocusedEl !== el) {
    currentFocusedEl.classList.remove('gamepad-focused');
  }
  currentFocusedEl = el;
  el.classList.add('gamepad-focused');
  el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  try {
    el.focus({ preventScroll: true });
  } catch {
    // Ignore non-focusable edge cases
  }
}

export function moveSpatialGamepadFocus(direction: FocusDirection): HTMLElement | null {
  if (typeof window === 'undefined') return null;
  const candidates = getVisibleFocusables();
  if (candidates.length === 0) return null;

  const active =
    (currentFocusedEl && candidates.includes(currentFocusedEl) ? currentFocusedEl : null) ||
    (document.activeElement instanceof HTMLElement && candidates.includes(document.activeElement)
      ? document.activeElement
      : null);

  if (!active) {
    // Prefer Speed Dial search input or first drawer button as clean entry focus
    const first = candidates[0];
    applyFocusToElement(first);
    return first;
  }

  const currentIdx = candidates.indexOf(active);
  const currentRectRaw = active.getBoundingClientRect();
  const currentRect: SpatialRect = {
    left: currentRectRaw.left,
    top: currentRectRaw.top,
    right: currentRectRaw.right,
    bottom: currentRectRaw.bottom,
    width: currentRectRaw.width,
    height: currentRectRaw.height,
  };

  const rects: SpatialRect[] = candidates.map((el) => {
    const r = el.getBoundingClientRect();
    return {
      left: r.left,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
      width: r.width,
      height: r.height,
    };
  });

  const nextIdx = chooseNextSpatialCandidate(currentRect, rects, direction, currentIdx);
  if (nextIdx >= 0 && candidates[nextIdx]) {
    applyFocusToElement(candidates[nextIdx]);
    return candidates[nextIdx];
  }

  // Fallback wrap gently when reaching vertical scroll areas
  if (direction === 'down') {
    scrollActiveContainer(260);
  } else if (direction === 'up') {
    scrollActiveContainer(-260);
  }
  return active;
}

export function activateGamepadFocusedElement(onNeedKeyboard?: () => void): boolean {
  const el =
    (currentFocusedEl && document.body.contains(currentFocusedEl) ? currentFocusedEl : null) ||
    (document.activeElement instanceof HTMLElement && document.activeElement !== document.body
      ? document.activeElement
      : null);

  if (!el) {
    const first = getVisibleFocusables()[0];
    if (first) {
      applyFocusToElement(first);
      return true;
    }
    return false;
  }

  const tag = el.tagName.toLowerCase();
  if (tag === 'input') {
    const type = (el as HTMLInputElement).type;
    if (type === 'checkbox' || type === 'radio') {
      el.click();
    } else {
      el.focus();
      onNeedKeyboard?.();
    }
    return true;
  }

  if (tag === 'textarea') {
    el.focus();
    onNeedKeyboard?.();
    return true;
  }

  el.click();
  return true;
}

export function scrollActiveContainer(deltaY: number): void {
  if (typeof window === 'undefined' || Math.abs(deltaY) < 1) return;

  // Scroll the focused element's closest scrollable parent first (supports drawers, Decky QAM, mail, and home feed!)
  const anchor = currentFocusedEl ?? (document.activeElement as HTMLElement | null);
  let node: HTMLElement | null = anchor;
  while (node && node !== document.body) {
    const style = window.getComputedStyle(node);
    const canScroll =
      (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 8;
    if (canScroll) {
      node.scrollBy({ top: deltaY, behavior: 'auto' });
      return;
    }
    node = node.parentElement;
  }

  // Otherwise scroll main visible area
  const fallback =
    document.querySelector<HTMLElement>('[data-gamepad-scope="decky"] .overflow-y-auto') ||
    document.querySelector<HTMLElement>('aside .overflow-y-auto') ||
    document.querySelector<HTMLElement>('main .overflow-y-auto');
  fallback?.scrollBy({ top: deltaY, behavior: 'auto' });
}

/**
 * Shared Performance & Security Utilities
 */

const coarsePointerMql =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(pointer: coarse)')
    : null;

const reducedMotionMql =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

let cachedCoarsePointer = coarsePointerMql ? coarsePointerMql.matches : false;
let cachedReducedMotion = reducedMotionMql ? reducedMotionMql.matches : false;

if (coarsePointerMql) {
  const onCoarseChange = (e: MediaQueryListEvent): void => {
    cachedCoarsePointer = e.matches;
  };
  if (typeof coarsePointerMql.addEventListener === 'function') {
    coarsePointerMql.addEventListener('change', onCoarseChange);
  }
}

if (reducedMotionMql) {
  const onReducedMotionChange = (e: MediaQueryListEvent): void => {
    cachedReducedMotion = e.matches;
  };
  if (typeof reducedMotionMql.addEventListener === 'function') {
    reducedMotionMql.addEventListener('change', onReducedMotionChange);
  }
}

export function isCoarsePointer(): boolean {
  return cachedCoarsePointer;
}

export function prefersReducedMotion(): boolean {
  return cachedReducedMotion;
}

export function isMobileDevice(): boolean {
  return cachedCoarsePointer || window.innerWidth <= 860;
}

export function toPersianNumber(num: number): string {
  if (document.documentElement.lang === 'en') {
    return num.toString();
  }
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, (d) => persianDigits[Number.parseInt(d, 10)]);
}

const CONTROL_CHARS_RE = /[\u0000-\u001f\u007f]/;

/**
 * Validates that a URL is a safe same-origin relative path or fragment identifier.
 */
export function isSafeSameOriginPath(url: string): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || CONTROL_CHARS_RE.test(trimmed)) return false;
  if (trimmed.startsWith('//') || trimmed.includes('\\')) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return false;
  return trimmed.startsWith('/') || trimmed.startsWith('#');
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]+$/i.test(slug);
}

/**
 * Safely resolves an in-page anchor hash without passing untrusted strings to querySelector.
 */
export function getSafeElementByHash(hashHref: string): HTMLElement | null {
  if (!hashHref || !hashHref.startsWith('#') || hashHref.length <= 1) {
    return null;
  }
  const rawId = hashHref.slice(1);
  try {
    const decoded = decodeURIComponent(rawId);
    return document.getElementById(decoded);
  } catch {
    return document.getElementById(rawId);
  }
}

/**
 * Fires callback only when window.innerWidth changes, ignoring mobile URL-bar height shifts.
 */
export function onWidthResize(callback: () => void, debounceMs = 150): () => void {
  let lastWidth = window.innerWidth;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const handler = (): void => {
    const nextWidth = window.innerWidth;
    if (nextWidth === lastWidth) return;
    lastWidth = nextWidth;

    if (debounceMs <= 0) {
      callback();
      return;
    }
    if (timer !== undefined) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = undefined;
      callback();
    }, debounceMs);
  };

  window.addEventListener('resize', handler, { passive: true });
  return () => {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
    window.removeEventListener('resize', handler);
  };
}

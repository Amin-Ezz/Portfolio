import { EN_TRANSLATIONS, FA_RUNTIME, type Language, PAGE_META } from '../data/translations.ts';
import { isSafeSameOriginPath } from './utils.ts';

let currentLang: Language = 'fa';
let initialized = false;
const textSnapshots = new WeakMap<Element, string>();
const htmlSnapshots = new WeakMap<Element, string>();
const attrSnapshots = new WeakMap<Element, Record<string, string>>();

const SAFE_DIR_VALUES = new Set(['ltr', 'rtl']);

/**
 * Sanitizes translation HTML fragments to allow only text nodes, <br>, and <span>
 * with safe `class` and `dir` attributes, preventing DOM XSS.
 */
function sanitizeTranslationHtml(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const container = document.createElement('div');

  const appendSanitizedChildren = (source: Node, target: Node): void => {
    source.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        target.appendChild(document.createTextNode(node.textContent ?? ''));
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;

      const el = node as Element;
      const tag = el.tagName.toUpperCase();
      if (tag === 'BR') {
        target.appendChild(document.createElement('br'));
        return;
      }
      if (tag === 'SPAN') {
        const span = document.createElement('span');
        const cls = el.getAttribute('class');
        if (cls) {
          span.setAttribute('class', cls);
        }
        const dir = el.getAttribute('dir');
        if (dir && SAFE_DIR_VALUES.has(dir)) {
          span.setAttribute('dir', dir);
        }
        appendSanitizedChildren(el, span);
        target.appendChild(span);
        return;
      }

      // Flatten any unexpected tags into safe text/descendants
      appendSanitizedChildren(el, target);
    });
  };

  appendSanitizedChildren(doc.body, container);
  return container.innerHTML;
}

export function detectLangFromUrl(pathname: string = window.location.pathname): Language {
  return /^\/en(\/|$)/i.test(pathname || '/') ? 'en' : 'fa';
}

export function getCurrentLang(): Language {
  return currentLang;
}

export function isEnglish(): boolean {
  return currentLang === 'en';
}

export function t(key: string, vars: Record<string, string | number> | null = null): string {
  const dict = currentLang === 'en' ? EN_TRANSLATIONS : FA_RUNTIME;
  let str = dict[key];
  if (str === undefined) {
    str = FA_RUNTIME[key] !== undefined ? FA_RUNTIME[key] : EN_TRANSLATIONS[key] || '';
  }
  if (vars && typeof str === 'string') {
    Object.keys(vars).forEach((k) => {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
    });
  }
  return str;
}

function isLocalizablePath(href: string | null): href is string {
  if (!href || typeof href !== 'string') return false;
  const trimmed = href.trim();
  if (!trimmed || trimmed.startsWith('#')) return false;
  if (!isSafeSameOriginPath(trimmed)) return false;
  if (/^\/(images|videos|fonts|assets|api|static|media)\//i.test(trimmed)) return false;
  if (/\.(pdf|png|jpe?g|webp|svg|ico|xml|txt|mp4|webm|json)(\?.*)?$/i.test(trimmed)) return false;
  return trimmed.startsWith('/');
}

export function localizeUrl(href: string, lang: Language = currentLang): string {
  if (!href || typeof href !== 'string') return href;
  const trimmed = href.trim();
  if (!isLocalizablePath(trimmed)) return trimmed;

  const hashIdx = trimmed.indexOf('#');
  const beforeHash = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
  const hash = hashIdx >= 0 ? trimmed.slice(hashIdx) : '';

  const qIdx = beforeHash.indexOf('?');
  const rawPath = qIdx >= 0 ? beforeHash.slice(0, qIdx) : beforeHash;
  const query = qIdx >= 0 ? beforeHash.slice(qIdx) : '';

  let basePath = rawPath.replace(/^\/en(?=\/|$)/i, '') || '/';
  if (basePath === '/index.html') basePath = '/';

  if (lang === 'en') {
    if (basePath === '/') {
      return `/en${query}${hash}`;
    }
    return `/en${basePath}${query}${hash}`;
  }

  return `${basePath}${query}${hash}`;
}

function captureSnapshots(): void {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (!textSnapshots.has(el)) {
      textSnapshots.set(el, el.textContent ?? '');
    }
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    if (!htmlSnapshots.has(el)) {
      htmlSnapshots.set(el, el.innerHTML);
    }
  });

  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    if (!attrSnapshots.has(el)) {
      const spec = el.getAttribute('data-i18n-attr') || '';
      const saved: Record<string, string> = {};
      spec.split(/[;,]/).forEach((pair) => {
        const idx = pair.indexOf(':');
        if (idx <= 0) return;
        const attrName = pair.slice(0, idx).trim();
        if (attrName) {
          saved[attrName] = el.getAttribute(attrName) || '';
        }
      });
      attrSnapshots.set(el, saved);
    }
  });

  document.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
    if (a.dataset.baseHref === undefined) {
      const raw = a.getAttribute('href');
      if (isLocalizablePath(raw)) {
        a.dataset.baseHref = localizeUrl(raw, 'fa');
      }
    }
  });

  document.querySelectorAll<HTMLElement>('[data-href]').forEach((el) => {
    if (el.dataset.baseDataHref === undefined) {
      const raw = el.getAttribute('data-href');
      if (isLocalizablePath(raw)) {
        el.dataset.baseDataHref = localizeUrl(raw, 'fa');
      }
    }
  });
}

function updateMetaTags(lang: Language): void {
  const pageId = document.documentElement.dataset.pageId || 'home';
  const metaGroup = PAGE_META[pageId];
  if (!metaGroup) return;

  const meta = metaGroup[lang] || metaGroup.fa;
  if (!meta) return;

  if (meta.title) {
    document.title = meta.title;
  }

  const descEl = document.querySelector('meta[name="description"]');
  if (descEl && meta.description) {
    descEl.setAttribute('content', meta.description);
  }

  const canonicalEl = document.querySelector('link[rel="canonical"]');
  if (canonicalEl && meta.canonical) {
    canonicalEl.setAttribute('href', meta.canonical);
  }

  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl && meta.canonical) {
    ogUrl.setAttribute('content', meta.canonical);
  }

  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle && (meta.ogTitle || meta.title)) {
    ogTitle.setAttribute('content', meta.ogTitle || meta.title);
  }

  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc && (meta.ogDescription || meta.description)) {
    ogDesc.setAttribute('content', meta.ogDescription || meta.description);
  }

  const ogAlt = document.querySelector('meta[property="og:image:alt"]');
  if (ogAlt && (meta.ogTitle || meta.title)) {
    ogAlt.setAttribute('content', meta.ogTitle || meta.title);
  }

  const twUrl = document.querySelector('meta[name="twitter:url"]');
  if (twUrl && meta.canonical) {
    twUrl.setAttribute('content', meta.canonical);
  }

  const twTitle = document.querySelector('meta[name="twitter:title"]');
  if (twTitle && (meta.ogTitle || meta.title)) {
    twTitle.setAttribute('content', meta.ogTitle || meta.title);
  }

  const twDesc = document.querySelector('meta[name="twitter:description"]');
  if (twDesc && (meta.ogDescription || meta.description)) {
    twDesc.setAttribute('content', meta.ogDescription || meta.description);
  }
}

function applyDomTranslations(lang: Language): void {
  const isEn = lang === 'en';

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (!key) return;
    if (isEn) {
      if (EN_TRANSLATIONS[key] !== undefined) {
        el.textContent = EN_TRANSLATIONS[key];
      }
    } else if (textSnapshots.has(el)) {
      el.textContent = textSnapshots.get(el) ?? '';
    }
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (!key) return;
    if (isEn) {
      if (EN_TRANSLATIONS[key] !== undefined) {
        el.innerHTML = sanitizeTranslationHtml(EN_TRANSLATIONS[key]);
      }
    } else if (htmlSnapshots.has(el)) {
      el.innerHTML = htmlSnapshots.get(el) ?? '';
    }
  });

  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    const spec = el.getAttribute('data-i18n-attr') || '';
    const saved = attrSnapshots.get(el) || {};
    spec.split(/[;,]/).forEach((pair) => {
      const idx = pair.indexOf(':');
      if (idx <= 0) return;
      const attrName = pair.slice(0, idx).trim();
      const key = pair.slice(idx + 1).trim();
      if (!attrName || !key) return;
      if (isEn) {
        if (EN_TRANSLATIONS[key] !== undefined) {
          el.setAttribute(attrName, EN_TRANSLATIONS[key]);
        }
      } else if (saved[attrName] !== undefined) {
        el.setAttribute(attrName, saved[attrName]);
      }
    });
  });

  document.querySelectorAll<HTMLAnchorElement>('a[data-base-href]').forEach((a) => {
    const baseHref = a.dataset.baseHref;
    if (baseHref) {
      a.setAttribute('href', localizeUrl(baseHref, lang));
    }
  });

  document.querySelectorAll<HTMLElement>('[data-base-data-href]').forEach((el) => {
    const baseDataHref = el.dataset.baseDataHref;
    if (baseDataHref) {
      el.setAttribute('data-href', localizeUrl(baseDataHref, lang));
    }
  });

  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.textContent = t('nav.switchLangText');
    const label = t('nav.switchLangLabel');
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.setAttribute('aria-pressed', isEn ? 'true' : 'false');
  });
}

export function setLanguage(
  lang: Language,
  { updateUrl = true, replaceState = false }: { updateUrl?: boolean; replaceState?: boolean } = {}
): void {
  const targetLang: Language = lang === 'en' ? 'en' : 'fa';
  captureSnapshots();

  currentLang = targetLang;
  const htmlEl = document.documentElement;
  htmlEl.lang = targetLang;
  htmlEl.dir = targetLang === 'en' ? 'ltr' : 'rtl';
  htmlEl.classList.toggle('lang-en', targetLang === 'en');

  applyDomTranslations(targetLang);
  updateMetaTags(targetLang);

  if (updateUrl) {
    const currentFull = window.location.pathname + window.location.search + window.location.hash;
    const nextFull = localizeUrl(currentFull, targetLang);
    if (nextFull && nextFull !== currentFull && isSafeSameOriginPath(nextFull)) {
      if (replaceState) {
        window.history.replaceState({ lang: targetLang }, '', nextFull);
      } else {
        window.history.pushState({ lang: targetLang }, '', nextFull);
      }
    }
  }

  window.dispatchEvent(new CustomEvent('amin:langchange', { detail: { lang: targetLang } }));

  requestAnimationFrame(() => {
    if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
      window.ScrollTrigger.refresh();
    }
  });
}

export function toggleLanguage(): void {
  setLanguage(currentLang === 'en' ? 'fa' : 'en', { updateUrl: true });
}

export function initI18n(): void {
  if (initialized) return;
  initialized = true;

  captureSnapshots();

  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleLanguage();
    });
  });

  window.addEventListener('popstate', () => {
    const nextLang = detectLangFromUrl();
    if (nextLang !== currentLang) {
      setLanguage(nextLang, { updateUrl: false });
    }
  });

  const initialLang = detectLangFromUrl();
  setLanguage(initialLang, { updateUrl: false });
}

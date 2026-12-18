import { isEnglish, t } from './i18n.ts';
import { isSafeSameOriginPath } from './utils.ts';

export interface ContactPayload {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  website: string;
}

export interface ContactApiResponse {
  success?: boolean;
  message?: string;
  errors?: Record<string, string[]>;
}

interface ApiError {
  status: number;
  data: ContactApiResponse;
}

// Strict same-origin API base URL (prevents DOM clobbering of window.API_BASE_URL)
const rawBase = import.meta.env.VITE_API_BASE_URL || '/api';
const API_BASE_URL = isSafeSameOriginPath(rawBase) ? rawBase.replace(/\/+$/, '') : '/api';

export async function checkBackendHealth(): Promise<unknown | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/health/`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn('[API] Django backend health check note:', message);
    return null;
  }
}

export async function getProjects(): Promise<unknown | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/projects/`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn('[API] Could not fetch projects from backend:', message);
    return null;
  }
}

export async function sendContactMessage(payload: ContactPayload): Promise<ContactApiResponse> {
  const res = await fetch(`${API_BASE_URL}/contact/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const rawText = await res.text();
  let data: ContactApiResponse = {};
  try {
    data = rawText ? (JSON.parse(rawText) as ContactApiResponse) : {};
  } catch {
    data = {};
  }

  if (!res.ok) {
    const err: ApiError = {
      status: res.status,
      data
    };
    throw err;
  }
  return data;
}

function buildSpinnerNode(labelText: string): HTMLSpanElement {
  const wrapper = document.createElement('span');
  wrapper.style.cssText = 'display: inline-flex; align-items: center; gap: 0.5rem;';

  const svgNs = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNs, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.5');
  svg.style.cssText = 'animation: spin 1s linear infinite; width: 16px; height: 16px;';

  const circle = document.createElementNS(svgNs, 'circle');
  circle.setAttribute('cx', '12');
  circle.setAttribute('cy', '12');
  circle.setAttribute('r', '10');
  circle.setAttribute('stroke-opacity', '0.25');

  const path = document.createElementNS(svgNs, 'path');
  path.setAttribute('d', 'M12 2a10 10 0 0 1 10 10');
  path.setAttribute('stroke-linecap', 'round');

  svg.appendChild(circle);
  svg.appendChild(path);

  const label = document.createElement('span');
  label.textContent = labelText;

  wrapper.appendChild(svg);
  wrapper.appendChild(label);
  return wrapper;
}

export function initContactForm(): void {
  const form = document.getElementById('contactForm') as HTMLFormElement | null;
  if (!form) return;

  const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const statusBox = document.getElementById('contactFormStatus');
  let savedChildren: Node[] = submitBtn
    ? Array.from(submitBtn.childNodes).map((node) => node.cloneNode(true))
    : [];

  // High-performance video background controller (Zero CPU/GPU waste when off-screen)
  const contactSec = document.getElementById('contact');
  const bgVideo = contactSec?.querySelector<HTMLVideoElement>('.contact-bg-video');
  if (contactSec && bgVideo && 'IntersectionObserver' in window) {
    const vidObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            bgVideo.play().catch(() => {});
          } else {
            bgVideo.pause();
          }
        });
      },
      { threshold: 0.05 }
    );
    vidObserver.observe(contactSec);
  }

  function clearStatus(): void {
    if (!statusBox) return;
    statusBox.style.display = 'none';
    statusBox.textContent = '';
  }

  function showStatus(msg: string, type: 'success' | 'error'): void {
    if (!statusBox) return;
    statusBox.style.display = 'block';
    statusBox.className = `contact-form-feedback feedback-${type}`;
    statusBox.textContent = '';

    const row = document.createElement('div');
    row.style.cssText = 'display: flex; align-items: center; gap: 0.6rem; justify-content: center;';

    const icon = document.createElement('span');
    icon.textContent = type === 'success' ? '✓' : '⚠';

    const text = document.createElement('span');
    text.textContent = String(msg || '');

    row.appendChild(icon);
    row.appendChild(text);
    statusBox.appendChild(row);

    if (type === 'success') {
      setTimeout(() => {
        statusBox.style.display = 'none';
      }, 7000);
    }
  }

  function setButtonLoading(isLoading: boolean): void {
    if (!submitBtn) return;
    if (isLoading) {
      savedChildren = Array.from(submitBtn.childNodes).map((node) => node.cloneNode(true));
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.75';
      submitBtn.style.pointerEvents = 'none';
      submitBtn.replaceChildren(buildSpinnerNode(t('contact.sending')));
    } else {
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
      submitBtn.style.pointerEvents = 'auto';
      if (savedChildren.length > 0) {
        submitBtn.replaceChildren(...savedChildren);
      } else {
        submitBtn.textContent = t('contact.submit');
      }
      const i18nNode = submitBtn.querySelector('[data-i18n="contact.submit"]');
      if (i18nNode) {
        i18nNode.textContent = t('contact.submit');
      } else if (!submitBtn.children.length) {
        submitBtn.textContent = t('contact.submit');
      }
    }
  }

  form.addEventListener('submit', async (e: SubmitEvent) => {
    e.preventDefault();

    const nameInput = form.querySelector<HTMLInputElement>('[name="name"]');
    const phoneInput = form.querySelector<HTMLInputElement>('[name="phone"]');
    const emailInput = form.querySelector<HTMLInputElement>('[name="email"]');
    const subjectInput = form.querySelector<HTMLInputElement>('[name="subject"]');
    const messageInput = form.querySelector<HTMLTextAreaElement>('[name="message"]');
    const websiteInput = form.querySelector<HTMLInputElement>('[name="website"]');

    const persianArabicDigits: Record<string, string> = {
      '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
      '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
      '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
      '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9'
    };
    const normalizeDigits = (val: string): string =>
      val.replace(/[۰-۹٠-٩]/g, (ch) => persianArabicDigits[ch] || ch);

    const name = nameInput ? nameInput.value.trim() : '';
    const phone = phoneInput ? normalizeDigits(phoneInput.value).trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const subject = subjectInput ? subjectInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';
    const website = websiteInput ? websiteInput.value.trim() : '';

    if (!name || name.length < 2) {
      showStatus(t('contact.errName'), 'error');
      nameInput?.focus();
      return;
    }

    const compactPhone = phone.replace(/[\s\-()]/g, '');
    if (!phone || !/^\+?\d{7,15}$/.test(compactPhone)) {
      showStatus(t('contact.errPhone'), 'error');
      phoneInput?.focus();
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showStatus(t('contact.errEmail'), 'error');
      emailInput?.focus();
      return;
    }

    if (!message || message.length < 5) {
      showStatus(t('contact.errMessage'), 'error');
      messageInput?.focus();
      return;
    }

    setButtonLoading(true);
    clearStatus();

    try {
      const response = await sendContactMessage({
        name,
        phone,
        email,
        subject,
        message,
        website
      });

      const successMsg = isEnglish() ? t('contact.success') : response.message || t('contact.success');
      showStatus(successMsg, 'success');
      form.reset();
    } catch (err) {
      const apiErr = err as Partial<ApiError>;
      let errMsg = t('contact.errGeneric');
      if (apiErr.status === 429) {
        errMsg = t('contact.errRateLimit');
      } else if (!isEnglish() && apiErr.data?.message) {
        errMsg = apiErr.data.message;
      } else if (!isEnglish() && apiErr.data?.errors) {
        const firstKey = Object.keys(apiErr.data.errors)[0];
        if (firstKey && apiErr.data.errors[firstKey]?.length) {
          errMsg = apiErr.data.errors[firstKey][0];
        }
      }
      showStatus(errMsg, 'error');
    } finally {
      setButtonLoading(false);
    }
  });
}

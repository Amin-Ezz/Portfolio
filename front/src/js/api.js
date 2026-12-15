/**
 * API Service & Backend Integration Module for AMIN.EZ Portfolio
 * Connects frontend with Django REST Backend (/api/...)
 */

// Base API URL (falls back to relative path for Vite proxy or same-origin)
const API_BASE_URL = window.API_BASE_URL || '/api';

/**
 * Check backend health status
 */
export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health/`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[API] Django backend health check note:', err.message);
    return null;
  }
}

/**
 * Fetch projects from Django backend
 */
export async function getProjects() {
  try {
    const res = await fetch(`${API_BASE_URL}/projects/`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[API] Could not fetch projects from backend:', err.message);
    return null;
  }
}

/**
 * Send contact message to Django backend
 */
export async function sendContactMessage(payload) {
  const res = await fetch(`${API_BASE_URL}/contact/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const rawText = await res.text();
  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    data = {};
  }

  if (!res.ok) {
    throw {
      status: res.status,
      data: data
    };
  }
  return data;
}

/**
 * Initialize interactive Contact Form
 */
export function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const statusBox = document.getElementById('contactFormStatus');
  const btnOriginalText = submitBtn ? submitBtn.innerHTML : 'ارسال پیام';

  // High-performance video background controller (Zero CPU/GPU waste when off-screen)
  const contactSec = document.getElementById('contact');
  const bgVideo = contactSec?.querySelector('.contact-bg-video');
  if (contactSec && bgVideo && 'IntersectionObserver' in window) {
    const vidObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          bgVideo.play().catch(() => {});
        } else {
          bgVideo.pause();
        }
      });
    }, { threshold: 0.05 });
    vidObserver.observe(contactSec);
  }


  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameInput = form.querySelector('[name="name"]');
    const phoneInput = form.querySelector('[name="phone"]');
    const emailInput = form.querySelector('[name="email"]');
    const subjectInput = form.querySelector('[name="subject"]');
    const messageInput = form.querySelector('[name="message"]');
    const websiteInput = form.querySelector('[name="website"]');

    const persianArabicDigits = {
      '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
      '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
      '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
      '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9'
    };
    const normalizeDigits = (val) => val.replace(/[۰-۹٠-٩]/g, (ch) => persianArabicDigits[ch] || ch);

    const name = nameInput ? nameInput.value.trim() : '';
    const phone = phoneInput ? normalizeDigits(phoneInput.value).trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const subject = subjectInput ? subjectInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';
    const website = websiteInput ? websiteInput.value.trim() : '';

    // Frontend quick validation
    if (!name || name.length < 2) {
      showStatus('لطفاً نام و نام‌خانوادگی خود را به درستی وارد کنید.', 'error');
      if (nameInput) nameInput.focus();
      return;
    }

    const compactPhone = phone.replace(/[\s\-()]/g, '');
    if (!phone || !/^\+?\d{7,15}$/.test(compactPhone)) {
      showStatus('لطفاً شماره تماس معتبری وارد کنید.', 'error');
      if (phoneInput) phoneInput.focus();
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showStatus('لطفاً یک آدرس ایمیل معتبر وارد کنید.', 'error');
      if (emailInput) emailInput.focus();
      return;
    }

    if (!message || message.length < 5) {
      showStatus('متن پیام شما باید حداقل شامل ۵ نویسه باشد.', 'error');
      if (messageInput) messageInput.focus();
      return;
    }

    // Set Loading State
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

      // Success
      showStatus(response.message || 'پیام شما با موفقیت ثبت شد. به‌زودی با شما تماس خواهم گرفت.', 'success');
      form.reset();
    } catch (err) {
      let errMsg = 'متأسفانه در ارسال پیام خطایی رخ داد. لطفاً مجدداً تلاش فرمایید یا مستقیماً ایمیل بزنید.';
      if (err.status === 429) {
        errMsg = 'تعداد درخواست‌های شما در یک دقیقه بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید.';
      } else if (err.data && err.data.message) {
        errMsg = err.data.message;
      } else if (err.data && err.data.errors) {
        const firstKey = Object.keys(err.data.errors)[0];
        if (firstKey && err.data.errors[firstKey].length) {
          errMsg = err.data.errors[firstKey][0];
        }
      }
      showStatus(errMsg, 'error');
    } finally {
      setButtonLoading(false);
    }
  });

  function setButtonLoading(isLoading) {
    if (!submitBtn) return;
    if (isLoading) {
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.75';
      submitBtn.style.pointerEvents = 'none';
      submitBtn.innerHTML = `
        <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
          <svg style="animation: spin 1s linear infinite; width: 16px; height: 16px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round"/></svg>
          <span>در حال ارسال پیام...</span>
        </span>
      `;
    } else {
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
      submitBtn.style.pointerEvents = 'auto';
      submitBtn.innerHTML = btnOriginalText;
    }
  }

  function showStatus(msg, type) {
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

  function clearStatus() {
    if (!statusBox) return;
    statusBox.style.display = 'none';
    statusBox.innerHTML = '';
  }
}

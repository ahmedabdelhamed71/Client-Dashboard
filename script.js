'use strict';

/* ==========================================================================
   AURALIS — Contact Page interactions
   Organized as small, single-purpose modules initialized on DOMContentLoaded.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initYear();
  initThemeToggle();
  initNavbarScroll();
  initMobileNav();
  initCustomCursor();
  initRipples();
  initScrollReveal();
  initBackToTop();
  initCopyEmail();
  initAccordion();
  initFormValidation();
});

/* ---------------------------------------------------------------------
   Footer year
--------------------------------------------------------------------- */
function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}

/* ---------------------------------------------------------------------
   Light / dark theme toggle, persisted in localStorage
--------------------------------------------------------------------- */
function initThemeToggle() {
  const toggle = document.getElementById('themeToggle');
  const root = document.body;
  const stored = safeGet('auralis-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = stored || (prefersDark ? 'dark' : 'light');

  applyTheme(initial);

  toggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    safeSet('auralis-theme', next);
  });

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  }
}

function safeGet(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function safeSet(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
}

/* ---------------------------------------------------------------------
   Sticky navbar shadow on scroll
--------------------------------------------------------------------- */
function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  const onScroll = () => navbar.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------------------------------------------------------------------
   Mobile nav burger (simple show/hide of links as a dropdown)
--------------------------------------------------------------------- */
function initMobileNav() {
  const burger = document.getElementById('navBurger');
  const navLinks = document.querySelector('.nav-links');
  if (!burger || !navLinks) return;

  burger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(isOpen));
    navLinks.style.display = isOpen ? 'flex' : '';
    if (isOpen) {
      navLinks.style.position = 'absolute';
      navLinks.style.top = 'var(--nav-h)';
      navLinks.style.left = '0';
      navLinks.style.right = '0';
      navLinks.style.flexDirection = 'column';
      navLinks.style.padding = '18px 24px';
      navLinks.style.background = 'var(--bg)';
      navLinks.style.borderBottom = '1px solid var(--surface-border)';
    }
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      navLinks.style.display = '';
      burger.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ---------------------------------------------------------------------
   Custom cursor (desktop pointer devices only)
--------------------------------------------------------------------- */
function initCustomCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  let ringX = 0, ringY = 0;

  window.addEventListener('mousemove', (e) => {
    dot.classList.add('is-active');
    ring.classList.add('is-active');
    dot.style.left = e.clientX + 'px';
    dot.style.top = e.clientY + 'px';
    ringX = e.clientX;
    ringY = e.clientY;
  });

  (function animateRing() {
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';
    requestAnimationFrame(animateRing);
  })();

  document.querySelectorAll('a, button, input, textarea, label').forEach(el => {
    el.addEventListener('mouseenter', () => ring.style.transform = 'translate(-50%, -50%) scale(1.6)');
    el.addEventListener('mouseleave', () => ring.style.transform = 'translate(-50%, -50%) scale(1)');
  });

  document.addEventListener('mouseleave', () => {
    dot.classList.remove('is-active');
    ring.classList.remove('is-active');
  });
}

/* ---------------------------------------------------------------------
   Ripple effect on all .btn elements
--------------------------------------------------------------------- */
function initRipples() {
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      if (btn.disabled) return;
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });
}

/* ---------------------------------------------------------------------
   Scroll reveal via IntersectionObserver
--------------------------------------------------------------------- */
function initScrollReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window) || items.length === 0) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.getAttribute('data-reveal-delay') || 0;
        setTimeout(() => entry.target.classList.add('is-visible'), Number(delay));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  items.forEach(el => observer.observe(el));
}

/* ---------------------------------------------------------------------
   Back-to-top floating button
--------------------------------------------------------------------- */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  const toggle = () => btn.classList.toggle('is-visible', window.scrollY > 500);
  toggle();
  window.addEventListener('scroll', toggle, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---------------------------------------------------------------------
   Copy email to clipboard
--------------------------------------------------------------------- */
function initCopyEmail() {
  const btn = document.getElementById('copyEmail');
  if (!btn) return;
  const email = 'hello@auralis.io';

  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch (e) {
      // Fallback for browsers without clipboard API access
      const temp = document.createElement('textarea');
      temp.value = email;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      temp.remove();
    }
    btn.classList.add('is-copied');
    showToast('Email copied to clipboard', 'success');
    setTimeout(() => btn.classList.remove('is-copied'), 1800);
  });
}

/* ---------------------------------------------------------------------
   FAQ accordion (single-open, keyboard accessible via native <button>)
--------------------------------------------------------------------- */
function initAccordion() {
  const items = document.querySelectorAll('.accordion__item');

  items.forEach(item => {
    const trigger = item.querySelector('.accordion__trigger');
    const panel = item.querySelector('.accordion__panel');

    // Initialize open/closed state from aria-expanded
    setPanelState(item, trigger, panel, trigger.getAttribute('aria-expanded') === 'true');

    trigger.addEventListener('click', () => {
      const willOpen = trigger.getAttribute('aria-expanded') !== 'true';

      // Close all others (single-open accordion)
      items.forEach(other => {
        if (other !== item) {
          const otherTrigger = other.querySelector('.accordion__trigger');
          const otherPanel = other.querySelector('.accordion__panel');
          setPanelState(other, otherTrigger, otherPanel, false);
        }
      });

      setPanelState(item, trigger, panel, willOpen);
    });
  });

  function setPanelState(item, trigger, panel, open) {
    trigger.setAttribute('aria-expanded', String(open));
    item.classList.toggle('is-open', open);
    panel.style.maxHeight = open ? panel.scrollHeight + 'px' : '0px';
  }

  // Recalculate open panel height on resize (text reflow)
  window.addEventListener('resize', debounce(() => {
    document.querySelectorAll('.accordion__item.is-open').forEach(item => {
      const panel = item.querySelector('.accordion__panel');
      panel.style.maxHeight = panel.scrollHeight + 'px';
    });
  }, 150));
}

function debounce(fn, wait) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

/* ---------------------------------------------------------------------
   Toast notifications
--------------------------------------------------------------------- */
function showToast(message, type = 'info', duration = 3600) {
  const stack = document.getElementById('toastStack');
  if (!stack) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', 'status');

  const icons = {
    success: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    error: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12.5"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="11" x2="12" y2="16"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
  };

  toast.innerHTML = `<span class="toast__icon">${icons[type] || icons.info}</span><span>${message}</span>`;
  stack.appendChild(toast);

  const timer = setTimeout(() => removeToast(toast), duration);
  toast.addEventListener('click', () => { clearTimeout(timer); removeToast(toast); });

  function removeToast(el) {
    el.classList.add('is-leaving');
    el.addEventListener('animationend', () => el.remove(), { once: true });
  }
}

/* ---------------------------------------------------------------------
   Contact form: field validation, live feedback, submit simulation
--------------------------------------------------------------------- */
function initFormValidation() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('submitBtn');
  const termsInput = document.getElementById('terms');
  const termsField = termsInput.closest('.checkbox-field');

  const fields = {
    fullName: {
      el: document.getElementById('fullName'),
      validate: (v) => {
        if (!v.trim()) return 'Full name is required.';
        if (v.trim().length < 3) return 'Enter at least 3 characters.';
        if (!/^[A-Za-z\u00C0-\u024F\s'-]+$/.test(v.trim())) return 'Letters and spaces only.';
        return '';
      }
    },
    email: {
      el: document.getElementById('email'),
      validate: (v) => {
        if (!v.trim()) return 'Email is required.';
        // Practical email pattern: local@domain.tld
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!re.test(v.trim())) return 'Enter a valid email address.';
        return '';
      }
    },
    phone: {
      el: document.getElementById('phone'),
      validate: (v) => {
        if (!v.trim()) return 'Phone number is required.';
        // Optional leading +, digits, spaces, dashes, parens allowed while typing,
        // but underlying digit count must be reasonable.
        if (!/^\+?[0-9\s\-().]+$/.test(v.trim())) return 'Numbers only, optional leading +.';
        const digits = v.replace(/\D/g, '');
        if (digits.length < 7 || digits.length > 15) return 'Enter a valid phone number.';
        return '';
      }
    },
    subject: {
      el: document.getElementById('subject'),
      validate: (v) => {
        if (!v.trim()) return 'Subject is required.';
        if (v.trim().length < 5) return 'Subject needs at least 5 characters.';
        return '';
      }
    },
    message: {
      el: document.getElementById('message'),
      validate: (v) => {
        if (!v.trim()) return 'Message is required.';
        if (v.trim().length < 20) return 'Write at least 20 characters.';
        if (v.length > 500) return 'Keep it under 500 characters.';
        return '';
      }
    }
  };

  // Wire up live validation for each required field
  Object.entries(fields).forEach(([name, cfg]) => {
    const wrapper = cfg.el.closest('.field');
    const errorEl = wrapper.querySelector('.field__error');

    cfg.el.addEventListener('input', () => {
      runValidation(name, cfg, wrapper, errorEl, { showErrorWhileTyping: true });
      if (name === 'message') updateCharCount(cfg.el);
      updateSubmitState();
    });

    cfg.el.addEventListener('blur', () => {
      runValidation(name, cfg, wrapper, errorEl, { showErrorWhileTyping: true });
      updateSubmitState();
    });
  });

  // Character counter for message
  const messageEl = fields.message.el;
  updateCharCount(messageEl);

  function updateCharCount(el) {
    const countEl = document.getElementById('message-count');
    const len = el.value.length;
    countEl.textContent = `${len} / 500`;
    countEl.classList.toggle('is-near-limit', len > 440 && len <= 500);
    countEl.classList.toggle('is-over-limit', len > 500);
  }

  function runValidation(name, cfg, wrapper, errorEl, opts) {
    const value = cfg.el.value;
    const errorMsg = cfg.validate(value);
    const isEmpty = value.trim() === '';

    wrapper.classList.remove('is-valid', 'is-invalid');

    if (isEmpty) {
      // Neutral state until the user has actually typed something
      if (errorEl) errorEl.textContent = errorEl.dataset.default || errorEl.textContent;
      return false;
    }

    if (errorMsg) {
      wrapper.classList.add('is-invalid');
      if (errorEl) errorEl.textContent = errorMsg;
      return false;
    }

    wrapper.classList.add('is-valid');
    return true;
  }

  // Terms checkbox live state
  termsInput.addEventListener('change', () => {
    if (termsInput.checked) termsField.classList.remove('is-invalid');
    updateSubmitState();
  });

  function allFieldsValid() {
    return Object.entries(fields).every(([name, cfg]) => {
      const val = cfg.el.value;
      return val.trim() !== '' && !cfg.validate(val);
    }) && termsInput.checked;
  }

  function updateSubmitState() {
    submitBtn.disabled = !allFieldsValid();
  }

  // Store default error text so it can be restored (currently just reused)
  form.querySelectorAll('.field__error').forEach(el => { el.dataset.default = el.textContent; });

  // Initial state: submit disabled
  updateSubmitState();

  let isSubmitting = false;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Final full validation pass; shake + focus first invalid field
    let firstInvalid = null;
    let valid = true;

    Object.entries(fields).forEach(([name, cfg]) => {
      const wrapper = cfg.el.closest('.field');
      const errorEl = wrapper.querySelector('.field__error');
      const ok = runValidation(name, cfg, wrapper, errorEl, { showErrorWhileTyping: true });
      if (!ok) {
        valid = false;
        wrapper.classList.add('is-shake');
        wrapper.addEventListener('animationend', () => wrapper.classList.remove('is-shake'), { once: true });
        if (!firstInvalid) firstInvalid = cfg.el;
      }
    });

    if (!termsInput.checked) {
      valid = false;
      termsField.classList.add('is-invalid', 'is-shake');
      termsField.addEventListener('animationend', () => termsField.classList.remove('is-shake'), { once: true });
      if (!firstInvalid) firstInvalid = termsInput;
    }

    if (!valid) {
      showToast('Please fix the highlighted fields.', 'error');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    submitForm();
  });

  function submitForm() {
    isSubmitting = true;
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;

    // Simulate an API request (2.5s)
    setTimeout(() => {
      submitBtn.classList.remove('is-loading');
      submitBtn.classList.add('is-success');

      openSuccessModal();
      showToast('Message sent successfully.', 'success');

      setTimeout(() => {
        resetForm();
        submitBtn.classList.remove('is-success');
        isSubmitting = false;
      }, 600);
    }, 2500);
  }

  function resetForm() {
    form.reset();
    Object.values(fields).forEach(cfg => {
      cfg.el.closest('.field').classList.remove('is-valid', 'is-invalid');
    });
    termsField.classList.remove('is-invalid');
    updateCharCount(messageEl);
    updateSubmitState();
  }

  /* --- Success modal --- */
  const modal = document.getElementById('successModal');
  const closeModalBtn = document.getElementById('closeModal');
  let lastFocused = null;

  function openSuccessModal() {
    lastFocused = document.activeElement;
    modal.hidden = false;
    closeModalBtn.focus();
    document.addEventListener('keydown', trapModalKeys);
  }

  function closeSuccessModal() {
    modal.hidden = true;
    document.removeEventListener('keydown', trapModalKeys);
    if (lastFocused) lastFocused.focus();
  }

  function trapModalKeys(e) {
    if (e.key === 'Escape') closeSuccessModal();
  }

  closeModalBtn.addEventListener('click', closeSuccessModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeSuccessModal();
  });
}

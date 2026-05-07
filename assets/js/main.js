/* ───────────────────────────────────────────────
   Reeves Auto Detail — Shared JavaScript
   ─────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  initPromoBanner();
  initMobileMenu();
  initNavScroll();
  initScrollAnimations();
  initComparisonSlider();
  initBookingForm();
  initPromoPopup();
  updateCopyrightYear();
});

/* ── Promo Banner (top strip) ─────────────────── */
function initPromoBanner() {
  const banner   = document.getElementById('promo-banner');
  const closeBtn = document.getElementById('promo-banner-close');
  if (!banner || !closeBtn) return;

  if (sessionStorage.getItem('promoBannerClosed')) {
    banner.style.display = 'none';
    syncNavTop();
    return;
  }

  closeBtn.addEventListener('click', () => {
    banner.style.overflow  = 'hidden';
    banner.style.maxHeight = banner.offsetHeight + 'px';
    banner.style.transition = 'max-height .3s ease, opacity .3s ease, padding .3s ease';
    requestAnimationFrame(() => {
      banner.style.maxHeight    = '0';
      banner.style.opacity      = '0';
      banner.style.paddingTop   = '0';
      banner.style.paddingBottom = '0';
    });
    sessionStorage.setItem('promoBannerClosed', '1');
    setTimeout(syncNavTop, 320);
  });
}

function syncNavTop() {
  const banner = document.getElementById('promo-banner');
  const header = document.getElementById('main-header');
  if (!header) return;
  const bannerH = (banner && banner.offsetHeight) || 0;
  header.style.top = bannerH + 'px';
}

/* ── Mobile Menu ──────────────────────────────── */
function initMobileMenu() {
  const toggle  = document.getElementById('mobile-menu-toggle');
  const menu    = document.getElementById('mobile-menu');
  const overlay = document.getElementById('mobile-overlay');
  const closeBtn = document.getElementById('mobile-menu-close');
  if (!toggle || !menu) return;

  function open() {
    menu.classList.add('open');
    overlay?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    toggle.setAttribute('aria-expanded', 'true');
  }
  function close() {
    menu.classList.remove('open');
    overlay?.classList.add('hidden');
    document.body.style.overflow = '';
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.addEventListener('click', () =>
    menu.classList.contains('open') ? close() : open()
  );
  closeBtn?.addEventListener('click', close);
  overlay?.addEventListener('click', close);
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
}

/* ── Sticky Nav Scroll Effect ─────────────────── */
function initNavScroll() {
  const header = document.getElementById('main-header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('nav-scrolled', window.scrollY > 60);
  }, { passive: true });
}

/* ── Scroll-triggered Fade-in ─────────────────── */
function initScrollAnimations() {
  const els = document.querySelectorAll('.fade-in-up');
  if (!els.length || !('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  els.forEach(el => obs.observe(el));
}

/* ── Before / After Comparison Slider ────────── */
function initComparisonSlider() {
  const container = document.getElementById('comparison-slider');
  if (!container) return;

  const afterWrapper = container.querySelector('.comparison-after-wrapper');
  const afterImg     = container.querySelector('.comparison-after-img');
  const handle       = container.querySelector('.comparison-handle-line');
  let dragging = false;

  function setSize() {
    afterImg.style.width = container.offsetWidth + 'px';
  }
  setSize();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(setSize, 100);
  });

  function setPos(clientX) {
    const rect = container.getBoundingClientRect();
    let pct = ((clientX - rect.left) / rect.width) * 100;
    pct = Math.max(3, Math.min(97, pct));
    afterWrapper.style.width = pct + '%';
    handle.style.left        = pct + '%';
  }

  // Default 55% so "after" side (clean) is wider to start
  afterWrapper.style.width = '55%';
  handle.style.left        = '55%';

  container.addEventListener('mousedown', e => {
    dragging = true; setPos(e.clientX); e.preventDefault();
  });
  window.addEventListener('mousemove', e => { if (dragging) setPos(e.clientX); });
  window.addEventListener('mouseup',   () => { dragging = false; });

  container.addEventListener('touchstart', e => {
    dragging = true; setPos(e.touches[0].clientX);
  }, { passive: true });
  window.addEventListener('touchmove', e => {
    if (dragging) setPos(e.touches[0].clientX);
  }, { passive: true });
  window.addEventListener('touchend', () => { dragging = false; });
}

/* ── Booking Form ─────────────────────────────── */
function initBookingForm() {
  const form    = document.getElementById('booking-form');
  const success = document.getElementById('booking-success');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    // Clear previous errors
    form.querySelectorAll('.field-error').forEach(el => el.remove());
    form.querySelectorAll('.border-red-500').forEach(el =>
      el.classList.remove('border-red-500')
    );

    const get = id => (form.querySelector(`#${id}`)?.value || '').trim();
    const name    = get('name');
    const phone   = get('phone');
    const email   = get('email');
    const vehicle = get('vehicle');
    const service = get('service');
    const date    = get('date');
    const notes   = get('notes');

    const errors = [];
    if (!name)    errors.push('name');
    if (!phone)   errors.push('phone');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('email');
    if (!service) errors.push('service');

    if (errors.length) {
      errors.forEach(id => {
        const input = form.querySelector(`#${id}`);
        if (!input) return;
        input.classList.add('border-red-500');
        const msg = document.createElement('p');
        msg.className = 'field-error text-red-400 text-xs mt-1';
        msg.textContent = 'This field is required.';
        input.parentNode.appendChild(msg);
      });
      form.querySelector(`#${errors[0]}`)?.focus();
      return;
    }

    const subject = `Appointment Request – ${service} – ${name}`;
    const body = [
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Email: ${email}`,
      `Vehicle: ${vehicle || 'Not specified'}`,
      `Service: ${service}`,
      `Preferred Date: ${date || 'Flexible'}`,
      `Notes: ${notes || 'None'}`,
    ].join('\n');

    window.location.href =
      `mailto:reevesautodetail@gmail.com` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;

    if (success) {
      form.style.display = 'none';
      success.classList.remove('hidden');
    }
  });
}

/* ── Promo Popup (bottom-right) ───────────────── */
function initPromoPopup() {
  document.querySelectorAll('.promo-popup').forEach(popup => {
    const closeBtn = popup.querySelector('.promo-popup-close');
    closeBtn?.addEventListener('click', () => {
      popup.classList.add('closing');
      setTimeout(() => popup.remove(), 400);
    });
  });
}

/* ── Auto copyright year ──────────────────────── */
function updateCopyrightYear() {
  document.querySelectorAll('.copyright-year').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
}

/**
 * Kids Fun Exhibition — Interactive Landing Page Scripts
 * Pure Vanilla JavaScript (ES6+)
 */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileNavigation();
  initSmoothScrollSpy();
  initScrollReveal();
  initGalleryFilters();
  initLightbox();
  initBookingForm();
  initConfettiButtons();
});

/* --------------------------------------------------------------------------
   1. Sticky Header Shadow on Scroll
   -------------------------------------------------------------------------- */
function initStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const toggleShadow = () => {
    header.classList.toggle('scrolled', window.scrollY > 16);
  };

  window.addEventListener('scroll', toggleShadow, { passive: true });
  toggleShadow();
}

/* --------------------------------------------------------------------------
   2. Responsive Mobile Navigation Drawer
   -------------------------------------------------------------------------- */
function initMobileNavigation() {
  const toggleBtn = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  if (!toggleBtn || !navMenu) return;

  const closeMenu = () => {
    toggleBtn.classList.remove('open');
    navMenu.classList.remove('open');
    toggleBtn.setAttribute('aria-expanded', 'false');
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    toggleBtn.classList.toggle('open', isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  // Close drawer when any navigation link or CTA inside it is clicked
  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Close drawer on Escape key
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navMenu.classList.contains('open')) {
      closeMenu();
    }
  });
}

/* --------------------------------------------------------------------------
   3. Active Nav Link Highlighting While Scrolling
   -------------------------------------------------------------------------- */
function initSmoothScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === id);
        });
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );

  sections.forEach((sec) => observer.observe(sec));
}

/* --------------------------------------------------------------------------
   4. Scroll Reveal Animations
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  if (!('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   5. Gallery Category Filter Tabs
   -------------------------------------------------------------------------- */
function initGalleryFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  if (!filterBtns.length || !galleryItems.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.filter;

      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      galleryItems.forEach((item) => {
        const matches = selected === 'all' || item.dataset.category === selected;
        item.classList.toggle('is-hidden', !matches);
        if (matches) {
          item.classList.add('visible');
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   6. Gallery Lightbox Modal
   -------------------------------------------------------------------------- */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const backdrop = document.getElementById('lightboxBackdrop');
  const closeBtn = document.getElementById('lightboxClose');
  const imgEl = document.getElementById('lightboxImg');
  const titleEl = document.getElementById('lightboxTitle');
  const descEl = document.getElementById('lightboxDesc');
  const triggers = document.querySelectorAll('.gallery-trigger');

  if (!lightbox || !triggers.length) return;

  const openLightbox = (trigger) => {
    const thumb = trigger.querySelector('img');
    if (!thumb) return;

    imgEl.src = thumb.src;
    imgEl.alt = thumb.alt;
    titleEl.textContent = trigger.dataset.title || '';
    descEl.textContent = trigger.dataset.caption || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(trigger));
  });

  backdrop?.addEventListener('click', closeLightbox);
  closeBtn?.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !lightbox.hidden) {
      closeLightbox();
    }
  });
}

/* --------------------------------------------------------------------------
   7. Ticket Registration / Enquiry Form & Live Price Calculator
   -------------------------------------------------------------------------- */
function initBookingForm() {
  const form = document.getElementById('bookingForm');
  const successBox = document.getElementById('bookingSuccess');
  if (!form || !successBox) return;

  const parentInput = document.getElementById('parentName');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const dateSelect = document.getElementById('visitDate');
  const kidsInput = document.getElementById('kidsCount');
  const adultsInput = document.getElementById('adultsCount');
  const totalEl = document.getElementById('totalPrice');
  const hintEl = document.getElementById('bundleHint');
  const bookAnotherBtn = document.getElementById('bookAnotherBtn');

  const calculatePrice = () => {
    const kids = Math.max(0, parseInt(kidsInput.value, 10) || 0);
    const adults = Math.max(1, parseInt(adultsInput.value, 10) || 1);
    const dayMultiplier = dateSelect.value.includes('Both Days') ? 1.8 : 1;

    // Family Bundle: every set of (2 kids + 2 adults) saves $10 per day
    const bundleCount = Math.min(Math.floor(kids / 2), Math.floor(adults / 2));
    const singleDayRaw = kids * 10 + adults * 15;
    const discount = bundleCount * 10;
    const finalTotal = Math.round((singleDayRaw - discount) * dayMultiplier);

    totalEl.textContent = `$${finalTotal}`;

    if (bundleCount > 0) {
      hintEl.textContent = `Family Bundle discount applied! (-$${discount}${
        dayMultiplier > 1 ? ' + Weekend Saver' : ''
      })`;
    } else {
      hintEl.textContent =
        dayMultiplier > 1
          ? 'Includes 2-Day Weekend Saver rate!'
          : 'Tip: 2 Kids + 2 Adults unlocks $40 Family Bundle!';
    }

    return { kids, adults, finalTotal };
  };

  [kidsInput, adultsInput, dateSelect].forEach((input) => {
    input.addEventListener('input', calculatePrice);
    input.addEventListener('change', calculatePrice);
  });
  calculatePrice();

  const setFieldError = (input, errorId, message) => {
    const errEl = document.getElementById(errorId);
    if (errEl) errEl.textContent = message;
    input.classList.toggle('invalid', Boolean(message));
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let isValid = true;

    const nameVal = parentInput.value.trim();
    const emailVal = emailInput.value.trim();
    const phoneVal = phoneInput.value.trim();

    if (nameVal.length < 2) {
      setFieldError(parentInput, 'parentNameError', 'Please enter a parent or guardian name.');
      isValid = false;
    } else {
      setFieldError(parentInput, 'parentNameError', '');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) {
      setFieldError(emailInput, 'emailError', 'Please enter a valid email address.');
      isValid = false;
    } else {
      setFieldError(emailInput, 'emailError', '');
    }

    const digitsOnly = phoneVal.replace(/\D/g, '');
    if (digitsOnly.length < 7) {
      setFieldError(phoneInput, 'phoneError', 'Please enter a valid phone number.');
      isValid = false;
    } else {
      setFieldError(phoneInput, 'phoneError', '');
    }

    if (!isValid) return;

    const { kids, adults, finalTotal } = calculatePrice();
    const passCode = `KFE-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    document.getElementById('successMessage').textContent =
      `Thank you, ${nameVal}! A copy of your pass details has been prepared for ${emailVal}.`;
    document.getElementById('stubCode').textContent = passCode;
    document.getElementById('stubDate').textContent = dateSelect.value;
    document.getElementById('stubGuests').textContent = `${kids} Kid${kids === 1 ? '' : 's'}, ${adults} Adult${adults === 1 ? '' : 's'}`;
    document.getElementById('stubTotal').textContent = `$${finalTotal}`;

    form.hidden = true;
    successBox.hidden = false;
    launchConfettiBurst();
  });

  bookAnotherBtn.addEventListener('click', () => {
    form.reset();
    kidsInput.value = 2;
    adultsInput.value = 2;
    calculatePrice();
    successBox.hidden = true;
    form.hidden = false;
    parentInput.focus();
  });
}

/* --------------------------------------------------------------------------
   8. Playful Confetti Burst Animation
   -------------------------------------------------------------------------- */
function initConfettiButtons() {
  const heroBtn = document.getElementById('heroBookBtn');
  const ctaBtn = document.getElementById('ctaRegisterBtn');

  [heroBtn, ctaBtn].forEach((btn) => {
    btn?.addEventListener('click', () => {
      launchConfettiBurst();
      // Gently focus the first form field after smooth scroll
      setTimeout(() => {
        document.getElementById('parentName')?.focus({ preventScroll: true });
      }, 650);
    });
  });
}

function launchConfettiBurst() {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#FF6B9D', '#FFD166', '#38BDF8', '#34D399', '#8B5CF6', '#FF8A3D'];
  const pieces = Array.from({ length: 65 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 120,
    w: 8 + Math.random() * 7,
    h: 5 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    vx: (Math.random() - 0.5) * 4,
    vy: 3 + Math.random() * 4,
    rotation: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.2,
  }));

  let frame = 0;
  const maxFrames = 110;

  const render = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vr;
      p.vy += 0.06;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    frame += 1;
    if (frame < maxFrames) {
      requestAnimationFrame(render);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  requestAnimationFrame(render);
}

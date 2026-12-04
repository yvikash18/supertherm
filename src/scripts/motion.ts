// Client behaviour, no libraries: entrance reveals, the milestones timeline,
// cursor effects (magnetic buttons, card tilt), header state, back-to-top,
// mobile nav, theme toggle and language switch.

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Cursor effects only where there is a mouse.
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------------------------------------------------------------- */
/*  Entrance reveals: fade and rise once when an element scrolls in  */
/* ---------------------------------------------------------------- */
function initReveals() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  const show = (el: HTMLElement) => el.classList.add('is-visible');

  if (prefersReduced || !('IntersectionObserver' in window)) {
    els.forEach(show);
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          show(entry.target as HTMLElement);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );
  els.forEach((el) => io.observe(el));

  // Safety net: anything already in view, or missed, is shown.
  const revealInView = () => {
    els.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.95 && r.bottom > 0) {
        show(el);
        io.unobserve(el);
      }
    });
  };
  requestAnimationFrame(revealInView);
  setTimeout(revealInView, 1200);
}

/* ---------------------------------------------------------------- */
/*  Milestones: the line fills as you scroll and each point lights   */
/*  up when the fill reaches it.                                     */
/* ---------------------------------------------------------------- */
function initTimelines() {
  document.querySelectorAll<HTMLElement>('[data-timeline]').forEach((tl) => {
    const fill = tl.querySelector<HTMLElement>('[data-timeline-fill]');
    const items = Array.from(tl.querySelectorAll<HTMLElement>('[data-milestone]'));

    if (prefersReduced) {
      if (fill) fill.style.transform = 'scaleY(1)';
      items.forEach((it) => it.classList.add('is-reached'));
      return;
    }

    let ticking = false;
    const update = () => {
      ticking = false;
      const r = tl.getBoundingClientRect();
      // The fill's leading edge sits at 60% of the viewport height.
      const edge = window.innerHeight * 0.6;
      const progress = Math.min(1, Math.max(0, (edge - r.top) / r.height));
      if (fill) fill.style.transform = `scaleY(${progress})`;
      const reachedY = r.top + progress * r.height;
      items.forEach((it) => {
        const dot = it.querySelector<HTMLElement>('[data-milestone-dot]') ?? it;
        const d = dot.getBoundingClientRect();
        it.classList.toggle('is-reached', d.top + d.height / 2 <= reachedY + 1);
      });
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  });
}

/* ---------------------------------------------------------------- */
/*  Magnetic buttons: the button leans towards the cursor            */
/* ---------------------------------------------------------------- */
function initMagnetic() {
  if (prefersReduced || !finePointer) return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const strength = parseFloat(el.dataset.magnetic || '0.35');
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * strength;
      const y = (e.clientY - r.top - r.height / 2) * strength;
      el.style.transition = 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s, border-color 0.2s';
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener('pointerleave', () => {
      // Springs back with a slight overshoot
      el.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.2s, border-color 0.2s';
      el.style.transform = '';
    });
  });
}

/* ---------------------------------------------------------------- */
/*  3D tilt: cards turn slightly to follow the cursor                */
/* ---------------------------------------------------------------- */
function initTilt() {
  if (prefersReduced || !finePointer) return;
  const max = 7; // degrees
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      // Wait until the entrance reveal has finished, so the two don't fight.
      if (el.hasAttribute('data-reveal') && !el.classList.contains('is-visible')) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transition = 'transform 0.2s ease-out';
      el.style.transform = `perspective(800px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
      el.style.transform = '';
    });
  });
}

/* ---------------------------------------------------------------- */
/*  Header state + back to top                                       */
/* ---------------------------------------------------------------- */
function initScrollUI() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const toTop = document.querySelector<HTMLElement>('[data-to-top]');

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 24);
    toTop?.classList.toggle('is-visible', y > 600);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  toTop?.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })
  );
}

/* ---------------------------------------------------------------- */
/*  Mobile nav toggle                                                */
/* ---------------------------------------------------------------- */
function initMobileNav() {
  const btn = document.querySelector<HTMLElement>('[data-nav-toggle]');
  const panel = document.querySelector<HTMLElement>('[data-nav-panel]');
  if (!btn || !panel) return;
  const setOpen = (open: boolean) => {
    panel.classList.toggle('is-open', open);
    btn.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setOpen(!panel.classList.contains('is-open')));
  panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) setOpen(false);
  });
}

/* ---------------------------------------------------------------- */
/*  Light / dark theme toggle                                        */
/* ---------------------------------------------------------------- */
function initTheme() {
  document.querySelectorAll<HTMLElement>('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const light = document.documentElement.classList.toggle('light');
      try {
        localStorage.setItem('theme', light ? 'light' : 'dark');
      } catch {}
    });
  });
}

/* ---------------------------------------------------------------- */
/*  Auto-translate language switch (Google Translate via cookie)     */
/* ---------------------------------------------------------------- */
function initLang() {
  const selects = document.querySelectorAll<HTMLSelectElement>('[data-lang]');
  if (!selects.length) return;

  const match = document.cookie.match(/googtrans=\/[^/]*\/([^;]+)/);
  const current = match ? decodeURIComponent(match[1]) : 'en';
  const host = location.hostname;

  const clearCookie = (attrs: string) =>
    (document.cookie = `googtrans=;${attrs};expires=Thu, 01 Jan 1970 00:00:00 GMT`);

  selects.forEach((sel) => {
    if ([...sel.options].some((o) => o.value === current)) sel.value = current;
    sel.addEventListener('change', () => {
      const lang = sel.value;
      if (lang === 'en') {
        clearCookie('path=/');
        clearCookie(`path=/;domain=${host}`);
        clearCookie(`path=/;domain=.${host}`);
      } else {
        const v = `/en/${lang}`;
        document.cookie = `googtrans=${v};path=/`;
        document.cookie = `googtrans=${v};path=/;domain=${host}`;
        document.cookie = `googtrans=${v};path=/;domain=.${host}`;
      }
      location.reload();
    });
  });
}

function boot() {
  initReveals();
  initTimelines();
  initMagnetic();
  initTilt();
  initScrollUI();
  initMobileNav();
  initTheme();
  initLang();
}

if (document.readyState !== 'loading') boot();
else document.addEventListener('DOMContentLoaded', boot);

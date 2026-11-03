/* ==========================================================================
   SAHIL FARUK SHAIKH — PORTFOLIO
   main.js — all interactions, no dependencies
   --------------------------------------------------------------------------
   01. Helpers
   02. Preloader
   03. Dynamic year
   04. Smooth scrolling
   05. Sticky nav + active section + sliding indicator
   06. Mobile menu
   07. Scroll reveal
   08. Custom cursor
   09. Ambient particles
   10. Back to top
   11. Project card tilt
   12. Contact form validation
   13. Placeholder link guard
   ========================================================================== */

(function () {
  'use strict';

  /* ── 01. HELPERS ──────────────────────────────────────────────────────── */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  function throttle(fn, wait) {
    let last = 0, timer = null;
    return function (...args) {
      const now = Date.now();
      const remaining = wait - (now - last);
      if (remaining <= 0) {
        clearTimeout(timer);
        timer = null;
        last = now;
        fn.apply(this, args);
      } else if (!timer) {
        timer = setTimeout(() => { last = Date.now(); timer = null; fn.apply(this, args); }, remaining);
      }
    };
  }

  /* ── 02. PRELOADER ────────────────────────────────────────────────────── */
  (function preloader() {
    const el = $('#preloader');
    if (!el) return;

    const bar = $('#preloaderBar');
    const pct = $('#preloaderPct');
    document.body.classList.add('is-loading');

    let value = 0;
    const tick = setInterval(() => {
      value = Math.min(value + Math.random() * 16 + 6, 92);
      if (bar) bar.style.width = value + '%';
      if (pct) pct.textContent = Math.round(value);
    }, 130);

    let done = false;
    function finish() {
      if (done) return;
      done = true;
      clearInterval(tick);
      if (bar) bar.style.width = '100%';
      if (pct) pct.textContent = '100';
      setTimeout(() => {
        el.classList.add('is-done');
        document.body.classList.remove('is-loading');
        document.body.classList.add('is-ready');
        // kick off the first reveal pass once the curtain lifts
        window.dispatchEvent(new Event('scroll'));
        setTimeout(() => el.remove(), 700);
      }, reduceMotion ? 60 : 420);
    }

    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish, { once: true });

    // safety net — never trap the visitor behind the curtain
    setTimeout(finish, 5000);
  })();

  /* ── 03. DYNAMIC YEAR ─────────────────────────────────────────────────── */
  (function year() {
    const y = $('#year');
    if (y) y.textContent = new Date().getFullYear();
  })();

  /* ── 04. SMOOTH SCROLLING ─────────────────────────────────────────────── */
  (function smoothScroll() {
    const navHeight = () => {
      const nav = $('#navWrap');
      return nav ? nav.offsetHeight + 24 : 100;
    };

    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (!id || id === '#' || id.length < 2) return;

        const target = document.getElementById(id.slice(1));
        if (!target) return;

        e.preventDefault();
        closeMenu();

        const top = target.getBoundingClientRect().top + window.pageYOffset - navHeight();
        window.scrollTo({
          top: Math.max(top, 0),
          behavior: reduceMotion ? 'auto' : 'smooth'
        });

        // keep the URL honest without a jump
        if (history.replaceState) history.replaceState(null, '', id);
      });
    });
  })();

  /* ── 05. STICKY NAV + ACTIVE SECTION + INDICATOR ──────────────────────── */
  const navWrap   = $('#navWrap');
  const navLinks  = $$('#navLinks .nav__link');
  const indicator = $('#navIndicator');

  function moveIndicator(link) {
    if (!indicator || !link) return;
    const parentBox = link.parentElement.parentElement.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    indicator.style.width = box.width + 'px';
    indicator.style.left  = (box.left - parentBox.left) + 'px';
    indicator.classList.add('is-ready');
  }

  function setActive(id) {
    let matched = null;
    navLinks.forEach((link) => {
      const on = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-active', on);
      if (on) matched = link;
    });
    if (matched) moveIndicator(matched);
  }

  (function navBehaviour() {
    if (!navWrap) return;

    let lastY = window.pageYOffset;

    const onScroll = throttle(() => {
      const y = window.pageYOffset;
      navWrap.classList.toggle('is-stuck', y > 40);

      // hide on scroll down, reveal on scroll up (not while the menu is open)
      if (!document.body.classList.contains('menu-open')) {
        if (y > 420 && y > lastY + 6) navWrap.classList.add('is-hidden');
        else if (y < lastY - 6) navWrap.classList.remove('is-hidden');
      }
      lastY = y;
    }, 90);

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // active section via IntersectionObserver
    const sections = ['hero', 'about', 'skills', 'projects', 'process', 'journey', 'testimonials', 'contact']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    // nav has links for: hero, about, skills, projects, journey, contact
    const navIds = navLinks.map((l) => l.getAttribute('href').slice(1));
    const fallbackFor = { process: 'projects', testimonials: 'journey' };

    if ('IntersectionObserver' in window && sections.length) {
      const io = new IntersectionObserver((entries) => {
        // choose the most visible intersecting section
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;

        let id = visible.target.id;
        if (!navIds.includes(id)) id = fallbackFor[id] || id;
        if (navIds.includes(id)) setActive(id);
      }, { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] });

      sections.forEach((s) => io.observe(s));
    }

    // position the indicator once fonts settle, and on resize
    const reposition = () => {
      const active = navLinks.find((l) => l.classList.contains('is-active'));
      if (active) moveIndicator(active);
    };
    window.addEventListener('resize', throttle(reposition, 160));
    window.addEventListener('load', () => setTimeout(reposition, 120));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(reposition, 60));
    setTimeout(reposition, 350);
  })();

  /* ── 06. MOBILE MENU ──────────────────────────────────────────────────── */
  const burger = $('#navBurger');
  const menu   = $('#mobileMenu');

  function closeMenu() {
    if (!menu || !burger) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-open');
  }

  function openMenu() {
    if (!menu || !burger) return;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('menu-open');
    navWrap && navWrap.classList.remove('is-hidden');
  }

  if (burger && menu) {
    burger.addEventListener('click', () => {
      menu.classList.contains('is-open') ? closeMenu() : openMenu();
    });

    menu.addEventListener('click', (e) => {
      if (e.target === menu) closeMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        closeMenu();
        burger.focus();
      }
    });

    window.addEventListener('resize', throttle(() => {
      if (window.innerWidth > 1024) closeMenu();
    }, 180));
  }

  /* ── 07. SCROLL REVEAL ────────────────────────────────────────────────── */
  (function reveal() {
    const items = $$('.reveal');
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = parseInt(entry.target.dataset.revealDelay || '0', 10);
        setTimeout(() => entry.target.classList.add('is-visible'), delay);
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    items.forEach((el) => io.observe(el));
  })();

  /* ── 08. CUSTOM CURSOR ────────────────────────────────────────────────── */
  (function cursor() {
    if (isTouch || reduceMotion) return;

    const dot  = $('#cursorDot');
    const ring = $('#cursorRing');
    if (!dot || !ring) return;

    const label = $('.cursor-ring__label', ring);

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;
    let active = false;

    document.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!active) {
        active = true;
        document.body.classList.add('has-cursor');
      }
    });

    document.addEventListener('mouseleave', () => document.body.classList.remove('has-cursor'));
    document.addEventListener('mouseenter', () => active && document.body.classList.add('has-cursor'));

    (function raf() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      dot.style.transform  = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(raf);
    })();

    const hoverables = 'a, button, input, textarea, [data-cursor]';
    document.addEventListener('mouseover', (e) => {
      const hit = e.target.closest(hoverables);
      if (!hit) return;
      const text = hit.dataset.cursor;
      if (text && label) {
        label.textContent = text;
        ring.classList.add('is-label');
        ring.classList.remove('is-hover');
      } else {
        ring.classList.add('is-hover');
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (!e.target.closest(hoverables)) return;
      ring.classList.remove('is-hover', 'is-label');
      if (label) label.textContent = '';
    });
  })();

  /* ── 09. AMBIENT PARTICLES ────────────────────────────────────────────── */
  (function particles() {
    const canvas = $('#particles');
    if (!canvas || reduceMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, dots = [], raf = null, running = true;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width  = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = Math.min(Math.round((w * h) / 26000), 70);
      dots = Array.from({ length: target }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.5,
        vx: (Math.random() - 0.5) * 0.17,
        vy: (Math.random() - 0.5) * 0.17,
        a: Math.random() * 0.4 + 0.12
      }));
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;
        if (d.y < -10) d.y = h + 10;
        if (d.y > h + 10) d.y = -10;

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(177, 140, 255, ${d.a})`;
        ctx.fill();
      }
      if (running) raf = requestAnimationFrame(frame);
    }

    size();
    frame();

    window.addEventListener('resize', throttle(size, 220));
    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running) frame();
      else if (raf) cancelAnimationFrame(raf);
    });
  })();

  /* ── 10. BACK TO TOP ──────────────────────────────────────────────────── */
  (function toTop() {
    const btn = $('#toTop');
    if (!btn) return;

    const onScroll = throttle(() => {
      btn.classList.toggle('is-visible', window.pageYOffset > 600);
    }, 150);

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', window.location.pathname);
    });
  })();

  /* ── 11. PROJECT CARD TILT ────────────────────────────────────────────── */
  (function tilt() {
    if (isTouch || reduceMotion) return;

    $$('.project__media').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const b = card.getBoundingClientRect();
        const px = (e.clientX - b.left) / b.width - 0.5;
        const py = (e.clientY - b.top) / b.height - 0.5;
        card.style.transform =
          `perspective(1000px) rotateY(${px * 5}deg) rotateX(${-py * 5}deg) translateY(-8px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  })();

  /* ── 12. CONTACT FORM VALIDATION ──────────────────────────────────────── */
  (function contactForm() {
    const form = $('#contactForm');
    if (!form) return;

    const status = $('#formStatus');
    const submit = $('#submitBtn');

    const rules = {
      name: {
        test: (v) => v.trim().length >= 2,
        msg: 'Please enter your name (at least 2 characters).'
      },
      email: {
        test: (v) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()),
        msg: 'Please enter a valid email address.'
      },
      subject: {
        test: (v) => v.trim().length >= 3,
        msg: 'Please add a short subject (at least 3 characters).'
      },
      message: {
        test: (v) => v.trim().length >= 10,
        msg: 'Please write a little more (at least 10 characters).'
      }
    };

    function fieldOf(input) { return input.closest('.field'); }
    function errorOf(input) { return document.getElementById('err-' + input.id); }

    function validate(input, silent) {
      const rule = rules[input.name];
      if (!rule) return true;

      const ok = rule.test(input.value);
      const wrap = fieldOf(input);
      const err  = errorOf(input);

      if (!silent) {
        wrap && wrap.classList.toggle('has-error', !ok);
        if (err) err.textContent = ok ? '' : rule.msg;
        input.setAttribute('aria-invalid', ok ? 'false' : 'true');
      }
      return ok;
    }

    const inputs = $$('input, textarea', form);

    inputs.forEach((input) => {
      input.addEventListener('blur', () => validate(input));
      input.addEventListener('input', () => {
        const wrap = fieldOf(input);
        if (wrap && wrap.classList.contains('has-error')) validate(input);
      });
    });

    function setStatus(text, kind) {
      if (!status) return;
      status.textContent = text;
      status.classList.remove('is-ok', 'is-bad');
      if (kind) status.classList.add(kind);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let firstBad = null;
      inputs.forEach((input) => {
        if (!validate(input) && !firstBad) firstBad = input;
      });

      if (firstBad) {
        setStatus('Please fix the highlighted fields and try again.', 'is-bad');
        firstBad.focus();
        return;
      }

      /* ------------------------------------------------------------------
         NO BACKEND CONNECTED YET.
         The form validates, but nothing is sent anywhere. To make it live,
         see README.md → "Making the contact form send". Then replace the
         block below with your real fetch() call, e.g.:

         submit.classList.add('is-busy');
         fetch('https://formspree.io/f/YOUR_ID', {
           method: 'POST',
           headers: { Accept: 'application/json' },
           body: new FormData(form)
         })
           .then((r) => { if (!r.ok) throw new Error(); form.reset();
             setStatus('Thanks! Your message has been sent.', 'is-ok'); })
           .catch(() => setStatus('Something went wrong. Please email me instead.', 'is-bad'))
           .finally(() => submit.classList.remove('is-busy'));
      ------------------------------------------------------------------ */

      submit && submit.classList.add('is-busy');
      setStatus('Checking your details…', null);

      setTimeout(() => {
        submit && submit.classList.remove('is-busy');
        setStatus(
          'All fields look good — but no email service is connected yet, so nothing was sent. See README.md to hook one up.',
          'is-bad'
        );
      }, 700);
    });
  })();

  /* ── 13. PLACEHOLDER LINK GUARD ───────────────────────────────────────── */
  (function placeholders() {
    $$('[data-placeholder-link]').forEach((el) => {
      el.addEventListener('click', (e) => {
        const href = el.getAttribute('href');
        if (href && href !== '#') return;       // a real URL was added — let it through
        e.preventDefault();
        if (!el.dataset.warned) {
          el.dataset.warned = '1';
          console.info('[portfolio] This link is still a placeholder. Add the real URL in index.html.');
        }
      });
    });
  })();

})();

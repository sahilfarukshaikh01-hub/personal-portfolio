# Sahil Faruk Shaikh — Portfolio

A premium dark-themed personal portfolio built with **plain HTML, CSS and JavaScript** — no
frameworks, no build step, no `npm install`. Open `index.html` and it runs.

---

## 1. Run it

**Easiest:** double-click `index.html`.

**Better (recommended)** — run a tiny local server so paths and the 404 page behave exactly
like they will in production:

```bash
# Python 3 (already on most machines)
cd sahil-portfolio
python -m http.server 5500
# → open http://localhost:5500

# or Node
npx serve .

# or VS Code: install "Live Server", right-click index.html → Open with Live Server
```

---

## 2. Folder structure

```
sahil-portfolio/
├── index.html                  ← the whole site, one page
├── 404.html                    ← custom not-found page
├── README.md
└── assets/
    ├── css/
    │   └── style.css           ← design system + all styles (sectioned, commented)
    ├── js/
    │   └── main.js             ← all interactions (sectioned, commented)
    ├── img/
    │   ├── portrait.svg        ← hero portrait PLACEHOLDER
    │   ├── about.svg           ← about portrait PLACEHOLDER
    │   ├── project-portfolio.svg
    │   ├── project-real-estate.svg
    │   ├── project-agency.svg
    │   └── favicon.svg
    └── files/
        └── README.txt          ← drop your resume PDF here
```

---

## 3. What you MUST replace before publishing

Everything below is a deliberate placeholder. Search `index.html` for the comment tags in
brackets — they mark every spot.

| What | Where | Marker |
|---|---|---|
| **Your photos** (hero + about) | `assets/img/portrait.svg`, `assets/img/about.svg` | the images say "REPLACE WITH YOUR PHOTO" |
| **Project previews** (3) | `assets/img/project-*.svg` | the images say "PROJECT PREVIEW PLACEHOLDER" |
| **Email address** | `#contact` section | `<!-- CONTACT -->` |
| **LinkedIn / GitHub / Behance / Instagram URLs** | hero, contact, footer, mobile menu | `<!-- SOCIAL -->` and `data-placeholder-link` |
| **Resume PDF** | `assets/files/` | `<!-- RESUME -->` |
| **"View Project" / "View Case Study" links** | each `.project__actions` | `<!-- LINK -->` |
| **Testimonials** | `#testimonials` section | square brackets `[ … ]` |
| **Canonical / OG URL** | `<head>` | `https://example.com/` |

Any link still set to `#` is inert on purpose — clicking it logs a reminder to the browser
console instead of jumping to the top of the page.

### Swapping a placeholder image

The placeholders are SVGs so they stay sharp at any size. To use a real photo, either:

1. **Keep the filename** — save your image as `portrait.svg`… no. Instead:
2. **Change the path** — put `portrait.jpg` in `assets/img/` and update the `src`:

```html
<!-- index.html, hero -->
<img src="assets/img/portrait.jpg" alt="Portrait of Sahil Faruk Shaikh"
     width="640" height="800" fetchpriority="high" decoding="async">
```

Keep the `width`/`height` attributes close to your image's real aspect ratio — they stop the
page from jumping while the image loads. Export photos at roughly **2× the display size**
(hero portrait ≈ 900×1120px) and save as WebP or compressed JPEG.

### The testimonials section

It ships as **empty dashed template cards with a visible warning note** — no invented people,
no fake quotes. Two honest options:

- Fill the three cards with real feedback (name + their actual role), then delete the
  `.note` block above them.
- Or delete the whole `<section id="testimonials">` and its `Process`/`Experience`-style link
  from the footer. An absent section looks far better than a fake one.

---

## 4. Making the contact form send

Right now the form **validates fully in the browser but sends nothing** — and it says so
honestly on screen rather than pretending. Pick one of these to make it live.

### Option A — Formspree (no backend, ~2 minutes)

1. Sign up at [formspree.io](https://formspree.io), create a form, copy your endpoint ID.
2. In `assets/js/main.js`, find **section 12 → the commented block** and replace the
   placeholder `setTimeout(...)` block with:

```js
submit.classList.add('is-busy');
setStatus('Sending…', null);

fetch('https://formspree.io/f/YOUR_FORM_ID', {
  method: 'POST',
  headers: { Accept: 'application/json' },
  body: new FormData(form)
})
  .then((r) => {
    if (!r.ok) throw new Error('bad response');
    form.reset();
    setStatus('Thanks! Your message has been sent — I\'ll reply soon.', 'is-ok');
  })
  .catch(() => setStatus('Something went wrong. Please email me directly instead.', 'is-bad'))
  .finally(() => submit.classList.remove('is-busy'));
```

### Option B — EmailJS

Add their SDK in `index.html` before `main.js`, then call
`emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, form, PUBLIC_KEY)` in the same spot, with the same
`.then` / `.catch` / `.finally` shape as above.

### Option C — Netlify Forms (if hosting on Netlify)

Add `netlify` and a honeypot to the form tag and let Netlify handle it — no JS needed:

```html
<form class="contact__form" id="contactForm" name="contact" method="POST"
      data-netlify="true" netlify-honeypot="bot-field">
  <input type="hidden" name="bot-field">
  ...
```

Then remove the `e.preventDefault()` line in section 12 so the browser submits normally.

### Option D — mailto fallback (zero setup)

Swap the submit button for a plain link:

```html
<a class="btn btn--primary btn--block" href="mailto:your.email@example.com">Email Me</a>
```

---

## 5. Design system

Every value lives in CSS custom properties at the top of `style.css`. Change a token once and
the whole site follows.

| Token | Value | Used for |
|---|---|---|
| `--bg` | `#100D1C` | page background |
| `--bg-2` | `#1B1530` | raised surfaces |
| `--card` | `#211B35` | card base |
| `--accent` | `#8B5CF6` | primary violet |
| `--accent-2` | `#B18CFF` | highlights, icons, eyebrows |
| `--text` | `#FFFFFF` | headings, emphasis |
| `--muted` | `#B9B3C9` | body copy |
| `--border` | `rgba(255,255,255,.15)` | glass borders |
| `--grad` | violet gradient | buttons, gradient text |

Type: **Sora** for headings, **Plus Jakarta Sans** for body (both from Google Fonts).
All headings scale with `clamp()`, so there are no font-size jumps between breakpoints.

Spacing, radii, shadows and easing curves are tokenised the same way (`--r-md`, `--section-y`,
`--ease-out`, …).

### Want a different accent colour?

Change two lines:

```css
--accent:   #8B5CF6;   /* → e.g. #22D3EE for cyan */
--accent-2: #B18CFF;   /* → e.g. #67E8F9 */
```

---

## 6. Sections

1. **Preloader** — animated counter, self-destructs; has a 5-second safety net so it can never trap a visitor
2. **Floating glass nav** — sticky, hides on scroll-down, sliding active-section indicator, hamburger below 1024px
3. **Hero** — availability badge, gradient headline, two CTAs, location + status, 4 socials, orbiting portrait with floating UI chips
4. **Skills marquee** — infinite CSS scroll, pauses on hover
5. **About** — portrait with decorative orbit, 3 paragraphs, resume + connect CTAs, 3 info cards
6. **Specialties** — 6 glassmorphism skill cards with icons, descriptions and skill tags
7. **Selected Projects** — 3 large alternating cards with mouse-tilt, sheen sweep, role, tools, two CTAs
8. **Design Process** — 5-step connected timeline with numbered nodes
9. **Tools** — 7 technologies with icons
10. **My Journey** — honest vertical timeline (education + ongoing self-directed practice; no invented employment)
11. **Testimonials** — clearly-marked empty templates
12. **Contact** — glass panel, 4 contact rows, validated form with inline per-field errors
13. **Footer** — brand, tagline, nav, socials, dynamic copyright year
14. **404 page** — matching design

---

## 7. Features built in

- Smooth scrolling with correct offset for the floating nav
- Scroll-triggered reveal animations with per-element stagger (`data-reveal-delay`)
- Active nav state driven by `IntersectionObserver` on the visible section
- Custom two-part animated cursor on desktop, with contextual labels (`data-cursor="View"`); the native cursor is restored on touch devices
- Ambient drifting glow orbs, masked grid, and a lightweight canvas particle field that pauses when the tab is hidden
- Project-card 3D tilt following the mouse
- Infinite marquee, back-to-top button, mobile menu with Escape-to-close and focus return
- Form validation with ARIA (`aria-invalid`, `role="alert"` per field, `aria-live` status)
- SEO metadata, Open Graph, Twitter card, JSON-LD `Person` schema
- Accessibility: skip link, semantic landmarks, labelled icons, visible focus rings, `prefers-reduced-motion` honoured throughout
- Lazy-loaded below-the-fold images with intrinsic dimensions set
- Progressive enhancement: a `no-js` class makes all content visible if JavaScript fails
- Print stylesheet

---

## 8. Responsive breakpoints

| Width | Layout |
|---|---|
| 1440px+ | wider container (1320px) |
| 1200px | skills 2-up, tools 4-up |
| 1024px | single-column hero/about/projects, hamburger menu appears |
| 768px | skills 1-up, tools 3-up, info cards stack |
| 560px | full-width buttons, tools 2-up, tighter padding |
| 380px | decorative chips hidden to protect readability |

No horizontal overflow at any width (`overflow-x: hidden` on body plus fluid grids).

---

## 9. Deploying

**GitHub Pages**

```bash
cd sahil-portfolio
git init && git add . && git commit -m "Portfolio"
git branch -M main
git remote add origin https://github.com/YOUR_HANDLE/portfolio.git
git push -u origin main
# → repo Settings → Pages → Source: main / root
```

**Netlify / Vercel** — drag the folder onto their dashboard. Done. Both serve `404.html`
automatically for unknown routes.

### Before you ship

- [ ] Replace both portraits and all three project previews
- [ ] Add your real email and social URLs
- [ ] Drop your resume PDF into `assets/files/`
- [ ] Add real project links, or remove the buttons
- [ ] Fill or delete the testimonials section
- [ ] Connect the contact form (section 4 above)
- [ ] Update the canonical and `og:url` in `<head>`
- [ ] Test on a real phone, not just a resized browser window
- [ ] Run Lighthouse — it should score well out of the box

---

Built with HTML, CSS and JavaScript. *Designed with creativity. Built with purpose.*

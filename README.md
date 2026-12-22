# Sahil Faruk Shaikh — Portfolio

A premium dark-themed personal portfolio built with HTML, CSS, JavaScript, and a small Node.js
server for contact form email delivery.

---

## 1. Run it

Run the Node server so the contact form API is available:

```bash
npm install
Copy-Item .env.example .env
npm start
# open http://localhost:3000
```

Opening `index.html` directly or using a static-only server will not send mail. For local use,
run the Node server above. Netlify uses the included serverless function instead of `server.js`.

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
| **"View Project" links** | each `.project__actions` | `<!-- LINK -->` |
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

Copy `.env.example` to `.env` and set the SMTP settings. `.env` is ignored by Git; keep
credentials private. Set these variables locally and in your Node host's environment settings:

| Variable | Purpose |
|---|---|
| `PORT` | HTTP port (defaults to `3000`) |
| `SMTP_HOST` | SMTP server hostname from your provider |
| `SMTP_PORT` | SMTP port, commonly `587` or `465` |
| `SMTP_USER` | SMTP login username, often the mailbox address |
| `SMTP_PASS` | SMTP password or provider generated app password |
| `MAIL_TO` | Inbox that receives the contact messages |
| `MAIL_FROM` | Sender address accepted by the SMTP provider; defaults to `SMTP_USER` |

For Gmail, enable 2-Step Verification and use a Google App Password as `SMTP_PASS`. Use
your provider's SMTP host, port, and app-password instructions for other mail services.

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

**Netlify** — connect this project through Git or deploy it with Netlify CLI so the build can
include `netlify/functions/contact.js`. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`,
`MAIL_TO`, and optionally `MAIL_FROM` in the Netlify site's environment variables, then deploy
again. A drag-and-drop static deploy does not run the Express server or package this function.

### Before you ship

- [ ] Replace both portraits and all three project previews
- [ ] Add your real email and social URLs
- [ ] Drop your resume PDF into `assets/files/`
- [ ] Add real project links, or remove the buttons
- [ ] Fill or delete the testimonials section
- [ ] Configure the SMTP environment variables (section 4 above)
- [ ] Update the canonical and `og:url` in `<head>`
- [ ] Test on a real phone, not just a resized browser window
- [ ] Run Lighthouse — it should score well out of the box

---

Built with HTML, CSS and JavaScript. *Designed with creativity. Built with purpose.*

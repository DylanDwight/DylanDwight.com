# DylanDwight.com

Source code for [dylandwight.com](https://dylandwight.com) — the portfolio and services site of Dylan Dwight, web & digital designer: websites, brands & media for small businesses.

## Overview

A hand-built, dependency-free static site focused on clarity, accessibility, performance, and a maintainable design system.

- No build step, no framework, no bundler, no runtime third-party scripts
- Semantic HTML, one `h1` per page, landmark regions, visible skip link
- Design-token-driven CSS, dark theme only (the light theme and toggle were removed in Oct 2026 and are in git history)
- Native ES modules for the small amount of JavaScript (nav drawer, scroll reveal, case study progress)
- Works without JavaScript; respects `prefers-reduced-motion`
- Per-page metadata, Open Graph / Twitter cards, JSON-LD (`ProfessionalService`, `Person`, `WebSite`), `robots.txt`, `sitemap.xml`, branded 404

## Structure

```
index.html              Home
services/index.html     Services
about/index.html        About (hero photo + device graphic, ideology, background, training)
work/index.html         Work index (Sand Dollar, Shoreline Electric, Studio 54X; résumé link under the projects)
work/sand-dollar/index.html      Sand Dollar case study (HTML)
work/shoreline-electric/index.html   Shoreline Electric case study (HTML)
resume/dylan-dwight-resume.pdf   Résumé (linked from the phone menu and the bottom of the Work page)
contact/index.html      Contact / project inquiry
404.html                Not found (served automatically by Vercel)
robots.txt, sitemap.xml
favicon.ico, site.webmanifest   Root icon fallback and manifest (icons exported from assets/favicon.svg)

css/
  fonts.css             Self-hosted Inter Tight (headlines) + Inter (body), @font-face
  tokens.css            Colors, type scale, spacing, radii, shadows, fonts
  base.css              Reset, element defaults, focus styles, reduced motion, skip link
  components.css        Header, drawer, footer, buttons, cards, fact strip, process,
                        CTA panel, page hero, placeholder frames, reveal
  pages.css             Page-specific layouts (home, services, contact, 404)

js/
  app.js                Entry (type="module"); imports the modules below
  nav.js                Mobile drawer: hidden when closed, aria-expanded, focus trap, Escape
  case-study.js         Case study reading progress bar and table-of-contents scroll-spy
  contact-form.js       Contact page inquiry form: inline validation, background submit to a Google Sheet,
                        unsent answers saved in localStorage for 24 hours
  flow.js               Scroll flow: blocks fade up one after another, section titles rise word by word,
                        the Home About photo and featured screenshot drift, the blue contact band slides up
                        (off under reduced motion; no-JS safe; styles under "Flow" in components.css)
  about-rise.js         Home About statement: word rise and scroll-linked highlight (shares its word wrapper with flow.js)
  hero-intro.js         About hero: entrance, B&W-to-color photo, phone CTA bubble, desktop arrow to the nav button
  device-art.js         About hero: phone + laptop graphic, plays once ("and look amazing.")

assets/
  favicon.svg, favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png
  fonts/                Inter Tight + Inter woff2 (latin, latin-ext)
  img/about/            Portrait (Home) and background-removed cut-out + silhouette (About hero)
  work/                 Approved project screenshots
  icons/                SVG sources for the inline icons (see icons/README.md)
  og/                   1200×630 share images: one per page (og-home.png, og-work.png, …)
                        plus og-default.png for the 404. Regenerate with scripts/og/render.mjs
```

Paths are root-relative (`/css/...`, `/js/...`) so nested pages resolve correctly.

## Conventions

- An inline script in `<head>` adds `html.js` before first paint; progressive-enhancement styles key off it.
- Scroll flow: add `data-reveal` to a block, `data-reveal-group` to a list or grid whose children should come in one after another, and `data-rise="title"` to a section heading. Page-to-page cross-fades use CSS view transitions (the `@view-transition` rule in the same "Flow" block). To remove all of it, delete that CSS block and the `initFlow()` call in `js/app.js`.
- Landing intro (home page only): a two-second entrance that plays once per page load. Styles are under "Home: landing intro" in `css/pages.css`; the two small inline scripts in `index.html` (one in `<head>`, one right after the hero) switch it on and clean up after it. It never runs under `prefers-reduced-motion`, without JavaScript, or for links to a section such as `/#work`. To remove it, delete those two scripts (keep the `js` class line) and that CSS block.
- Text colors: `--color-text-subtle` is the quietest color allowed for words (WCAG AA). `--color-text-faint` is for decorative rules only.
- Icons are inlined SVGs; edit the source in `assets/icons/` and update the inline copies.
- Share images: edit copy and layout in `scripts/og/template.html`, then run `node scripts/og/render.mjs` (needs Playwright + Chromium). A new page gets a new key in both files and its own `og:image` / `twitter:image` tags.
- Case study images (Sand Dollar, Shoreline Electric) have their frame baked in by `scripts/frame-shots.py` (needs Pillow). Frame new screenshots with it so they match.

## Running locally

Any static server from the repository root works:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. (Directory URLs such as `/services/` resolve to `services/index.html`.)

## Deployment

Hosted on Vercel, connected to this repository. Pull requests get preview deployments; `main` is production. `.vercelignore` keeps `scripts/` and this README off the live site. `vercel.json` redirects the retired Sand Dollar PDF URL to the HTML case study.

## Tech

HTML, CSS, and vanilla JavaScript. Typefaces: Inter Tight (headlines) and Inter (body), self-hosted in `assets/fonts/`.

## License

Code is available under the MIT License. Written content, imagery, and branding are © Dylan Dwight and not covered by that license.

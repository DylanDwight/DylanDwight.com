// ============================================================
// hero-intro.js — About hero: staggered entrance without a jump
// The CSS keeps the hero hidden (html.js only, and never under
// reduced motion) until this adds .is-in. We wait for the
// headline font and the portrait to be ready so nothing resizes
// or pops in, but never longer than MAX_WAIT. .is-done follows
// once the entrance has finished. All motion lives in
// css/pages.css ("About hero: cut-out portrait + entrance").
// Resolves when the entrance starts (immediately on other pages).
// ============================================================

const MAX_WAIT = 700;      // ms: never hold the hero back longer than this
const ENTRANCE = 1300;     // ms: the longest entrance animation, with margin
const COLOR_FALLBACK = 4500; // ms: turn him to color even if the devices never check

// Arrow from his head up to the nav's "Start a project" button (only where
// that button is shown). Positioned in page coordinates from the live
// layout; hidden once the page is scrolled. Returns draw(), which plays
// the stroke-on (or just shows it, with reduced motion).
const SVG_NS = 'http://www.w3.org/2000/svg';
function navArrow(hero) {
  const btn = document.querySelector('.btn-nav-cta');
  const fig = hero.querySelector('.about-cutout');
  if (!btn || !fig) return () => {};

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'nav-arrow');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const line = document.createElementNS(SVG_NS, 'path');
  line.setAttribute('class', 'na-line');
  line.setAttribute('pathLength', '1');
  const head = document.createElementNS(SVG_NS, 'path');
  head.setAttribute('class', 'na-head');
  svg.append(line, head);
  document.body.append(svg);

  const place = () => {
    const shown = btn.offsetParent !== null && btn.getClientRects().length > 0;
    svg.style.display = shown ? '' : 'none';
    if (!shown) return;
    const b = btn.getBoundingClientRect();
    const f = fig.getBoundingClientRect();
    const sx = window.scrollX;
    const sy = window.scrollY;
    // Start just right of his head, end just under the button.
    const x1 = f.left + f.width * 0.72 + sx;
    const y1 = f.top + f.height * 0.2 + sy;
    const x2 = b.left + b.width * 0.42 + sx;
    // The header is sticky at the top, so its on-screen spot is the same at
    // any scroll; don't add scrollY here, or a page opened partway down
    // (e.g. /about/#background-heading) aims the arrow down the page.
    const y2 = b.bottom + 12;
    const c1x = x1 + Math.max(70, (x2 - x1) * 1.2);
    const c1y = y1 + 14;
    const c2x = x2 + 6;
    const c2y = y2 + Math.max(40, (y1 - y2) * 0.55);
    line.setAttribute('d', `M${x1},${y1} C${c1x},${c1y} ${c2x},${c2y} ${x2},${y2}`);
    // Arrowhead along the last tangent (c2 -> end).
    const a = Math.atan2(y2 - c2y, x2 - c2x);
    const L = 11;
    const w = 0.5;
    const p1 = [x2 - L * Math.cos(a - w), y2 - L * Math.sin(a - w)];
    const p2 = [x2 - L * Math.cos(a + w), y2 - L * Math.sin(a + w)];
    head.setAttribute('d', `M${p1[0]},${p1[1]} L${x2},${y2} L${p2[0]},${p2[1]}`);
    svg.setAttribute('width', String(document.documentElement.scrollWidth));
    svg.setAttribute('height', String(Math.ceil(y1 + 40)));
  };
  const onScroll = () => svg.classList.toggle('is-gone', window.scrollY > 24);

  place();
  onScroll();
  window.addEventListener('resize', place, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  document.fonts?.ready?.then(place);

  let drawn = false;
  return () => {
    if (drawn) return;
    drawn = true;
    place();
    svg.classList.add('is-drawn');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && window.scrollY <= 24) {
      setTimeout(() => btn.classList.add('is-nudged'), 650);
    }
  };
}

// He starts black and white; when the devices' check badge first lands he
// fades into color, then the phone bubble pops in (or, wider, the nav arrow draws). Added once.
function colorOnFirstCheck(hero, onColor) {
  const art = hero.querySelector('[data-device-art]');
  let done = false;
  let observer;
  const go = () => {
    if (done) return;
    done = true;
    observer?.disconnect();
    hero.classList.add('is-color');
    onColor?.();
  };
  if (art && 'MutationObserver' in window) {
    observer = new MutationObserver(() => {
      if (art.classList.contains('is-checked')) go();
    });
    observer.observe(art, { attributes: true, attributeFilter: ['class'] });
  }
  setTimeout(go, COLOR_FALLBACK);
}

// If a portrait file fails to download (a network blip, a deploy swapping
// mid-load), ask for it once more instead of leaving a broken image.
function retryPortrait(hero) {
  hero.querySelectorAll('.ac-figure img').forEach((img) => {
    let tried = false;
    const retry = () => {
      if (tried) return;
      tried = true;
      setTimeout(() => {
        const url = new URL(img.currentSrc || img.src, location.href);
        url.searchParams.set('retry', '1');
        img.removeAttribute('srcset');
        img.src = url.href;
      }, 800);
    };
    if (img.complete && img.naturalWidth === 0) retry();
    else img.addEventListener('error', retry, { once: true });
  });
}

export function initHeroIntro() {
  const hero = document.querySelector('[data-hero-intro]');
  if (!hero) return Promise.resolve();
  retryPortrait(hero);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    hero.classList.add('is-in', 'is-done', 'is-color');
    navArrow(hero)();
    return Promise.resolve();
  }

  const waits = [];
  if (document.fonts?.load) {
    waits.push(document.fonts.load('700 1em "Inter Tight"', 'Websites'));
  }
  hero.querySelectorAll('img.ac-photo, img.ac-line').forEach((img) => {
    waits.push(
      typeof img.decode === 'function'
        ? img.decode()
        : new Promise((done) => {
            if (img.complete) done();
            else ['load', 'error'].forEach((t) => img.addEventListener(t, done, { once: true }));
          })
    );
  });

  const ready = Promise.allSettled(waits);
  const timeout = new Promise((done) => setTimeout(done, MAX_WAIT));

  return Promise.race([ready, timeout]).then(
    () =>
      new Promise((done) => {
        // Start on a fresh frame so the first painted frame is frame 0 of
        // the entrance. (The timer covers background tabs, where rAF waits.)
        let started = false;
        const start = () => {
          if (started) return;
          started = true;
          hero.classList.add('is-in');
          setTimeout(() => hero.classList.add('is-done'), ENTRANCE);
          const drawArrow = navArrow(hero);
          // Arrow draws once "and look amazing." has had its moment.
          colorOnFirstCheck(hero, () => setTimeout(drawArrow, 2000));
          done();
        };
        requestAnimationFrame(start);
        setTimeout(start, 120);
      })
  );
}

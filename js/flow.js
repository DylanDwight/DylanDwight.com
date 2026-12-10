// ============================================================
// flow.js — scroll flow (one motion language for every page)
//
//   1. Reveal:  [data-reveal] elements and the children of
//               [data-reveal-group] fade up as they enter the
//               screen. Things that enter together come in one
//               after another.
//   2. Titles:  [data-rise="title"] headings rise word by word,
//               the same move as the home headline.
//   3. Drift:   the home About photo and the featured project
//               screenshot move a few pixels slower than the page.
//   4. Band:    the blue contact band slides up into place.
//
// Progressive enhancement only. The CSS hides nothing without
// html.js, nothing under prefers-reduced-motion, and shows
// everything again if this file never loads. Titles are only
// touched while they are off screen, so a headline never shifts
// in front of the visitor.
// ============================================================

import { wrapWords } from './about-rise.js';

const STAGGER = 80; // ms between things that enter together
const MAX_STEPS = 5;

export function initFlow() {
  const root = document.documentElement;
  const reveals = [...document.querySelectorAll('[data-reveal], [data-reveal-group] > *')]
    .filter((el) => !el.matches('[data-rise], .grid-texture'));
  const titles = [...document.querySelectorAll('[data-rise="title"]')];

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    root.classList.add('flow-ready');
    return;
  }

  const vh = () => window.innerHeight;

  // ---- Reveal + titles: everything still waiting to come in
  const pending = new Set(reveals);

  const show = (el, step, instant) => {
    if (!pending.delete(el)) return;
    ioFor(el).unobserve(el);
    const isTitle = el.hasAttribute('data-rise');
    if (instant) {
      el.classList.add(isTitle ? 'is-settled' : 'is-visible');
      if (isTitle) el.classList.add('is-risen');
    } else {
      const delay = Math.min(step, MAX_STEPS) * STAGGER;
      el.style.setProperty('--flow-delay', delay + 'ms');
      el.classList.add(isTitle ? 'is-risen' : 'is-visible', 'flow-move');
      // Hand the element back to its normal styles once it has landed
      const words = isTitle ? el.querySelectorAll('.rise-w').length : 0;
      setTimeout(() => {
        el.classList.remove('flow-move');
        el.style.removeProperty('--flow-delay');
        if (isTitle) el.classList.add('is-settled');
      }, delay + 1000 + words * 28);
    }
    const group = el.parentElement && el.parentElement.closest('[data-reveal-group]');
    if (group) group.classList.add('is-live');
  };

  const onEntries = (entries) => {
    let step = 0;
    entries.forEach((entry) => {
      if (entry.isIntersecting) show(entry.target, step++, false);
      // Already scrolled past (a jump or a restored scroll position): no replay
      else if (entry.boundingClientRect.bottom < 0) show(entry.target, 0, true);
    });
  };
  // Blocks start once a strip of them is on screen; titles wait until the
  // whole line has cleared the bottom edge, so the rise is actually seen.
  const blockIO = new IntersectionObserver(onEntries, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  const titleIO = new IntersectionObserver(onEntries, { threshold: 0.9, rootMargin: '0px 0px -8% 0px' });
  const ioFor = (el) => (el.hasAttribute('data-rise') ? titleIO : blockIO);
  reveals.forEach((el) => blockIO.observe(el));

  // ---- Titles: only headings that are still below the screen get their words
  // wrapped (so a headline never changes in front of the visitor). The
  // observer's first report says where each one is without forcing a layout.
  const scout = new IntersectionObserver((entries) => {
    const h = window.innerHeight;
    entries.forEach((entry) => {
      const el = entry.target;
      scout.unobserve(el);
      if (entry.boundingClientRect.top < h) return; // on screen or above: stays as it is
      wrapWords(el);
      el.classList.add('rise-armed');
      pending.add(el);
      titleIO.observe(el);
    });
  });
  titles.forEach((el) => scout.observe(el));
  root.classList.add('flow-ready');

  // ---- Drift + band: read on scroll, written as CSS variables
  const drifters = [...document.querySelectorAll('.about-home-photo img, .work-card--featured .work-shot-frame')];
  const band = document.querySelector('section[aria-labelledby="cta-heading"]');
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  let ticking = false;
  let settle = 0;

  const update = () => {
    ticking = false;
    const h = vh();
    // Read every position first, then write, so the browser lays out once per frame
    const rects = drifters.map((el) => el.getBoundingClientRect());
    const bandTop = band ? band.getBoundingClientRect().top : 0;
    drifters.forEach((el, i) => {
      const r = rects[i];
      if (r.bottom < -80 || r.top > h + 80) return;
      // +1 as it enters at the bottom of the screen, 0 at the middle, -1 as it leaves at the top
      const d = clamp((r.top + r.height / 2 - h / 2) / (h / 2 + r.height / 2), -1, 1);
      el.style.setProperty('--drift', d.toFixed(3));
    });
    if (band) {
      // 1 while the band is below the screen, 0 once its top edge is well into view
      const left = 1 - clamp((h - bandTop) / Math.min(h * 0.6, 520), 0, 1);
      if (left > 0) {
        band.style.setProperty('--band', (left * left).toFixed(3));
        band.setAttribute('data-band-moving', '');
      } else if (band.hasAttribute('data-band-moving')) {
        band.removeAttribute('data-band-moving');
        band.style.removeProperty('--band');
      }
    }
  };

  // Anything still waiting above the screen after a jump is shown without replay
  const sweep = () => {
    pending.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.height && r.bottom < 0) show(el, 0, true);
    });
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
    clearTimeout(settle);
    if (pending.size) settle = setTimeout(sweep, 160);
  };
  if (drifters.length || band || pending.size) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    ticking = true;
    requestAnimationFrame(update);
  }
}

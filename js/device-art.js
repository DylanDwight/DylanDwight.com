// ============================================================
// device-art.js — About hero: decorative phone + laptop graphic
// Steps the "site loads -> works -> looks amazing" sequence by
// toggling state classes (all motion lives in css/pages.css).
// Runs only while the graphic is on screen and the tab is
// visible; with reduced motion it does nothing and the CSS shows
// the calm final state.
// ============================================================

// [ms from cycle start, class, add?]
const STEPS = [
  [500, 'is-filled', true],    // skeleton bars, then the button
  [2400, 'is-checked', true],  // check badge lands ("works")
  [3200, 'is-bubble', true],   // "and look amazing." pops
  [4450, 'is-bubble', false],  // ...and leaves quickly
  [9300, 'is-filled', false],  // soft reset before the next loop
  [9300, 'is-checked', false],
];
const CYCLE = 10000;

export function initDeviceArt() {
  const el = document.querySelector('[data-device-art]');
  if (!el) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timers = [];
  let onScreen = false;   // any part visible: idle float may run
  let inView = false;     // mostly visible: the sequence may start
  let playing = false;

  const clear = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  const reset = () => el.classList.remove('is-filled', 'is-checked', 'is-bubble');

  const cycle = () => {
    clear();
    STEPS.forEach(([at, cls, add]) => {
      timers.push(setTimeout(() => el.classList.toggle(cls, add), at));
    });
    timers.push(setTimeout(cycle, CYCLE));
  };

  const update = () => {
    const active = onScreen && !document.hidden && !reduced.matches;
    el.classList.toggle('is-paused', !active);

    if (active && inView && !playing) {
      // Start from the top once it is properly in view.
      playing = true;
      reset();
      cycle();
    } else if (!active && playing) {
      // Out of view or tab hidden: stop, and rest in the finished state.
      playing = false;
      clear();
      el.classList.remove('is-bubble');
      el.classList.add('is-filled', 'is-checked');
    }
    if (reduced.matches) reset(); // CSS shows the calm final state itself
  };

  if (!('IntersectionObserver' in window)) {
    onScreen = inView = true;
    update();
  } else {
    new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      onScreen = entry.isIntersecting;
      inView = entry.intersectionRatio >= 0.6;
      update();
    }, { threshold: [0, 0.6] }).observe(el);
  }
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener?.('change', update);
}

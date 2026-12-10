// ============================================================
// device-art.js — About hero: decorative phone + laptop graphic
// Steps the "site loads -> works -> looks amazing" sequence by
// toggling state classes (all motion lives in css/pages.css).
// The sequence plays once when the graphic comes into view, then
// the graphic rests in its finished state with the idle float
// stopped, so nothing keeps moving on its own (WCAG 2.2.2). It
// plays once more each time it is scrolled back into view. With
// reduced motion it does nothing and the CSS shows the calm
// final state.
// ============================================================

// [ms from the start, class, add?]
const STEPS = [
  [500, 'is-filled', true],    // skeleton bars, then the button
  [2400, 'is-checked', true],  // check badge lands ("works")
  [3200, 'is-bubble', true],   // "and look amazing." pops
  [4450, 'is-bubble', false],  // ...and leaves quickly
];
const REST = 4700; // ms: everything has landed; stop the idle float too

export function initDeviceArt() {
  const el = document.querySelector('[data-device-art]');
  if (!el) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timers = [];
  let onScreen = false;   // any part visible: idle float may run
  let inView = false;     // mostly visible: the sequence may start
  let playing = false;
  let resting = false;    // sequence finished; holding the final state

  const clear = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  const reset = () => el.classList.remove('is-filled', 'is-checked', 'is-bubble');

  // Finished state: screens filled, check shown, no bubble, nothing moving.
  const rest = () => {
    clear();
    playing = false;
    resting = true;
    el.classList.remove('is-bubble');
    el.classList.add('is-filled', 'is-checked', 'is-paused');
  };

  const play = () => {
    clear();
    reset();
    playing = true;
    resting = false;
    STEPS.forEach(([at, cls, add]) => {
      timers.push(setTimeout(() => el.classList.toggle(cls, add), at));
    });
    timers.push(setTimeout(rest, REST));
  };

  const update = () => {
    const active = onScreen && !document.hidden && !reduced.matches;

    if (reduced.matches) {
      // CSS shows the calm final state itself
      clear();
      playing = false;
      resting = false;
      reset();
      el.classList.add('is-paused');
      return;
    }
    // Scrolled fully away: the next time it is in view it may play again.
    if (!onScreen && resting) resting = false;

    if (active && inView && !playing && !resting) {
      el.classList.remove('is-paused');
      play();
    } else if (!active && playing) {
      // Out of view or tab hidden mid-sequence: stop in the finished state.
      rest();
      if (!onScreen) resting = false;
    } else if (!playing) {
      el.classList.add('is-paused');
    }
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

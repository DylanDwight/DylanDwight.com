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

// He starts black and white; when the devices' check badge first lands he
// fades into color and the speech bubble pops in. Added once, never removed.
function colorOnFirstCheck(hero) {
  const art = hero.querySelector('[data-device-art]');
  let done = false;
  let observer;
  const go = () => {
    if (done) return;
    done = true;
    observer?.disconnect();
    hero.classList.add('is-color');
  };
  if (art && 'MutationObserver' in window) {
    observer = new MutationObserver(() => {
      if (art.classList.contains('is-checked')) go();
    });
    observer.observe(art, { attributes: true, attributeFilter: ['class'] });
  }
  setTimeout(go, COLOR_FALLBACK);
}

export function initHeroIntro() {
  const hero = document.querySelector('[data-hero-intro]');
  if (!hero) return Promise.resolve();

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    hero.classList.add('is-in', 'is-done', 'is-color');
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
          colorOnFirstCheck(hero);
          done();
        };
        requestAnimationFrame(start);
        setTimeout(start, 120);
      })
  );
}

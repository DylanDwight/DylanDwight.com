// ============================================================
// about-rise.js — word rise for [data-rise] text
// Each word slides up out of its own mask (the same move as the
// home hero headline) when the element scrolls into view.
// Progressive enhancement: nothing is hidden until this runs, and
// it does nothing under prefers-reduced-motion.
// ============================================================

export function initRise() {
  const els = document.querySelectorAll('[data-rise]');
  if (!els.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  els.forEach((el) => {
    let i = 0;
    const wrap = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType !== Node.TEXT_NODE) { wrap(child); return; }
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const mask = document.createElement('span');
          mask.className = 'rise-w';
          const word = document.createElement('span');
          word.style.setProperty('--i', i++);
          word.textContent = part;
          mask.appendChild(word);
          frag.appendChild(mask);
        });
        child.replaceWith(frag);
      });
    };
    wrap(el);
    el.classList.add('rise-armed');
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-risen');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.35 });
  els.forEach((el) => io.observe(el));
}

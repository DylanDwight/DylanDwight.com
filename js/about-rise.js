// ============================================================
// about-rise.js — word rise for [data-rise] text
// Each word slides up out of its own mask (the same move as the
// home hero headline) when the element scrolls into view.
// Words inside .about-statement-quiet start soft gray and light up
// one by one as the visitor scrolls, ending fully white.
// Progressive enhancement: nothing is hidden until this runs. Under
// prefers-reduced-motion the words simply show, fully lit.
// ============================================================

// Wraps every word of el in a mask (.rise-w) holding the word itself.
// Shared with flow.js, which uses it for section titles.
export function wrapWords(el) {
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
}

export function initRise() {
  // Section titles ([data-rise="title"]) belong to flow.js
  const els = document.querySelectorAll('[data-rise]:not([data-rise="title"])');
  if (!els.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-lit'));
    return;
  }

  els.forEach((el) => {
    wrapWords(el);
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

  // Scroll-linked highlight for the quieter words
  const groups = [...els].map((el) => ({ el, words: [...el.querySelectorAll('.about-statement-quiet .rise-w')] }))
    .filter((g) => g.words.length);
  if (!groups.length) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    groups.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      // 0 when the statement's top is 85% down the screen, 1 when it reaches 35%
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.5)));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('is-lit', i < n));
    });
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}

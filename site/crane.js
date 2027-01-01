// Used by both pages: motion helpers and the crane. Load this before script.js.
const $ = id => document.getElementById(id);

// Shared motion helpers: loops run only while their section is on screen
let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const motion = $('motion');
const setStill = v => { still = v; document.body.classList.toggle('still', v); motion.setAttribute('aria-pressed', v); };
motion.onclick = () => setStill(!still);
setStill(still);
const loop = (el, fn) => {
  let on = false, prev = 0, frame = 0;
  const run = now => { if (!on) return; fn(Math.min((now - prev) / 1000, .04), now / 1000); prev = now; frame = requestAnimationFrame(run); };
  // Several changes can arrive at once after a fast scroll: only the newest one counts
  new IntersectionObserver(list => { const seen = list.at(-1).isIntersecting; if (seen === on) return; on = seen; cancelAnimationFrame(frame); if (on) { prev = performance.now(); frame = requestAnimationFrame(run); } }).observe(el);
};
const press1 = (all, one) => all.forEach(b => b.setAttribute('aria-pressed', b === one));

// Crane: the trolley follows the pointer, and the load swings behind it
{
  const svg = $('crane'), set = (id, k, v) => $(id).setAttribute(k, v), picks = [...document.querySelectorAll('[data-load]')];
  let x = 270, v = 0, a = 0, w = 0, tx = 270, size = 1, next = null, touched = -9, now = 0;
  const show = k => svg.querySelectorAll('[data-item]').forEach(i => i.toggleAttribute('hidden', i.dataset.item !== k));
  picks.forEach(b => b.onclick = () => { press1(picks, b); next = b.dataset.load; if (still) { show(next); next = null; } });
  svg.addEventListener('pointermove', e => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    tx = Math.max(140, Math.min(400, p.x)); touched = now;
    if (!still) { const k = (p.x - 300) / 40; $('far-set').style.transform = `translateX(${-k}px)`; $('near-set').style.transform = `translateX(${-k * 2}px)`; }
  });
  // With data-cycle on the drawing, the load changes by itself until someone picks one
  let auto = 'cycle' in svg.dataset, turn = 0;
  picks.forEach(b => b.addEventListener('click', e => { if (e.isTrusted) auto = false; }));
  loop(svg, (d, t) => {
    if (auto && !still) { if (!turn) turn = t; if (t - turn > 5) { turn = t; picks[(picks.findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1) % picks.length].click(); } }
    now = t;
    if (still) { x = tx; a = v = w = 0; size = 1; }
    else {
      if (t - touched > 3) tx = 270 + Math.sin(t * .55) * 120;
      const acc = (tx - x) * 18 - v * 7;
      v += acc * d; x += v * d;
      w += (acc * .07 - a * 22 - w * 1.1) * d; a = Math.max(-26, Math.min(26, a + w * d));
      size += ((next ? 0 : 1) - size) * Math.min(1, d * 9);
      if (next && size < .06) { show(next); next = null; }
    }
    const len = 40 + 80 * size;
    set('trolley', 'transform', `translate(${x} 0)`);
    set('swing', 'transform', `translate(${x} 103) rotate(${a})`);
    set('cable', 'd', `M0 0V${len - 46}`);
    set('hook', 'transform', `translate(0 ${len})`);
    set('load', 'transform', `scale(${size})`);
    set('rope', 'd', `M537 24L${x} 78`);
    set('wraps', 'transform', `translate(${(x * .35 + size * 60) % 11} 0)`);
  });
}

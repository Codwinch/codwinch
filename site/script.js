{
// Theme colours for the canvas drawings, read from style.css
const C = {}, probe = document.createElement('i');
const readTheme = () => {
  document.body.append(probe);
  for (const k of ['k', 'l1', 'l2', 'l3', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'p1', 'p2', 'q1', 'q2']) { probe.style.color = `var(--${k})`; C[k] = getComputedStyle(probe).color; }
  C.w = '#fff'; probe.remove();
};
readTheme();
addEventListener('themechange', () => { readTheme(); draw(); });

// Menu
const menu = $('menu'), nav = $('nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
menu.onclick = () => setMenu(!nav.classList.contains('open'));
nav.onclick = e => { if (e.target.closest('a')) setMenu(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
$('year').textContent = new Date().getFullYear();

// Contact form: opens the visitor's own email app
const form = $('form'), email = form.dataset.email.trim();
if (email) {
  const a = document.createElement('a');
  a.href = 'mailto:' + email; a.textContent = email; $('mail').append(a);
} else {
  $('send').disabled = true;
  $('hint').textContent = 'Our contact address will be added here soon.';
}
form.onsubmit = e => {
  e.preventDefault();
  if (!email) return;
  const subject = `${$('topic').value}: enquiry from ${$('name').value}`;
  location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent($('note').value + '\n\n' + $('name').value)}`;
  $('hint').textContent = `If your email app didn't open, write to ${email}.`;
};

// Product tabs
{
  const tabs = [...$('tabs').children];
  const pick = (t, focus) => {
    tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $(b.getAttribute('aria-controls')).hidden = !on; });
    if (focus) t.focus();
  };
  tabs.forEach((b, i) => {
    b.onclick = () => pick(b);
    b.onkeydown = e => {
      const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n !== undefined) { e.preventDefault(); pick(tabs.at(n % tabs.length), true); }
    };
  });
}

// Product stages
{
  const text = [
    'We agree what the product should do, who it is for and how its parts fit together.',
    'We build in working pieces, with AI tools speeding up the routine parts, so there is something to try early.',
    'We check that everything does what it should, and fix whatever doesn\'t.',
    'We launch it where its people are: online, in a store or inside your organisation.',
    'We support it, improve it and keep it current for as long as it is in use.'];
  const steps = [...$('track').querySelectorAll('button')];
  steps.forEach((b, i) => b.onclick = () => { press1(steps, b); $('track').style.setProperty('--i', i); $('step').textContent = text[i]; });
}

// Cube studio: 27 pieces drawn flat, then solid, then flying apart
{
  const cv = $('cube'), g = cv.getContext('2d'), range = $('morph'), kinds = [...$('kinds').children];
  let m = 1, goal = 1, yaw = .7, pitch = .5, drag = null;
  const sync = () => press1(kinds, kinds[Math.round(goal)]);
  range.oninput = () => { goal = range.value / 100; sync(); };
  kinds.forEach(b => b.onclick = () => { range.value = b.dataset.v; goal = b.dataset.v / 100; sync(); });
  cv.onpointerdown = e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (drag) { yaw += (e.clientX - drag[0]) * .01; pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - drag[1]) * .01)); drag = [e.clientX, e.clientY]; } };
  cv.onpointerup = cv.onpointercancel = () => drag = null;
  const pieces = [], R = [-1, 0, 1];
  R.forEach(x => R.forEach(y => R.forEach(z => pieces.push({ p: [x, y, z], s: .8 + ((x * 7 + y * 13 + z * 5 + 50) % 10) / 12 }))));
  const faces = [[0, 1, 'b1'], [0, -1, 'b3'], [1, 1, 'b3'], [1, -1, 'w'], [2, 1, 'p1'], [2, -1, 'q2']];
  loop(cv, (d, t) => {
    const r = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
    m = still ? goal : m + (goal - m) * Math.min(1, d * 5);
    if (!still && !drag) yaw += d * .45;
    const solid = Math.min(m, 1), burst = Math.max(m - 1, 0), U = Math.min(W, H) * .17;
    const wrapped = ((yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    const A = wrapped * solid, B = pitch * solid, ca = Math.cos(A), sa = Math.sin(A), cb = Math.cos(B), sb = Math.sin(B);
    const turn = ([x, y, z]) => { const X = x * ca + z * sa, Z = z * ca - x * sa; return [X, y * cb - Z * sb, Z * cb + y * sb]; };
    const proj = ([x, y, z]) => { const k = 9 / (9 + z * solid); return [W / 2 + x * U * k, H / 2 - 6 + y * U * k]; };
    // grid paper fades out as the drawing becomes solid
    g.globalAlpha = 1 - solid; g.strokeStyle = C.b3; g.lineWidth = 1.5; g.beginPath();
    for (let i = -5; i <= 5; i++) { g.moveTo(W / 2 + i * U / 2 - U / 4, H * .06); g.lineTo(W / 2 + i * U / 2 - U / 4, H * .9); g.moveTo(W * .1, H / 2 - 6 + i * U / 2 - U / 4); g.lineTo(W * .9, H / 2 - 6 + i * U / 2 - U / 4); }
    g.stroke();
    g.globalAlpha = solid * (1 - burst) * .5; g.fillStyle = C.b1; g.beginPath(); g.ellipse(W / 2, H * .91, U * 2, U * .28, 0, 0, 7); g.fill();
    g.globalAlpha = 1; g.lineJoin = 'round'; g.lineWidth = 2.5; g.strokeStyle = C.l2;
    const beat = still ? 1 : 1 + Math.sin(t * 1.6) * .12, half = .5 - burst * .14;
    const list = [];
    for (const { p, s } of pieces) {
      const c = p.map(n => n * (1 + burst * s * .68 * beat)), depth = turn(c)[2];
      for (const [ax, sg, col] of faces) {
        const n = [0, 0, 0]; n[ax] = sg;
        if (!burst && p[ax] !== sg) continue;
        const mid = turn(c.map((q, i) => q + n[i] * half)), N = turn(n);
        if (N[0] * mid[0] + N[1] * mid[1] + N[2] * (mid[2] + 9) >= 0 && solid > .02) continue;
        if (solid <= .02 && N[2] > -.5) continue;
        const u = (ax + 1) % 3, w = (ax + 2) % 3;
        list.push({ depth, z: mid[2], col, pts: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const q = [...c]; q[ax] += sg * half; q[u] += i * half; q[w] += j * half; return proj(turn(q)); }) });
      }
    }
    list.sort((i, j) => j.depth - i.depth || j.z - i.z);
    for (const f of list) {
      g.beginPath(); f.pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
      g.fillStyle = C.w; g.fill(); g.globalAlpha = .15 + solid * .85; g.fillStyle = C[f.col]; g.fill(); g.globalAlpha = 1; g.stroke();
    }
    g.fillStyle = C.w; g.globalAlpha = burst;
    for (let i = 0; i < 22 && burst; i++) {
      const q = i * 2.4, k = (i * .137 + (still ? 0 : t * .22)) % 1, D = U * (1 + k * 2.6), s = (1 - k) * 9 + 2, X = W / 2 + Math.cos(q) * D * 1.15, Y = H / 2 + Math.sin(q) * D * .8;
      g.beginPath(); g.moveTo(X, Y - s); g.lineTo(X + s, Y); g.lineTo(X, Y + s); g.lineTo(X - s, Y); g.fill();
    }
    g.globalAlpha = 1;
  });
  sync();
}

// Research map
{
  const buttons = [...$('tech').children], parts = document.querySelectorAll('#hub [data-k]');
  const pick = k => { press1(buttons, buttons.find(b => b.dataset.k === k)); parts.forEach(p => p.classList.toggle('on', p.dataset.k === k)); };
  [...buttons, ...parts].forEach(b => b.addEventListener('click', () => pick(b.dataset.k)));
  pick('ai');
}

// AI section: each button forms a bead shape and says how AI can help with that kind of product
{
  const info = {
    app: ['An app can suggest, sort and answer, so people get things done in fewer taps.', 'Talk to us about an app', 'Software or IT services'],
    game: ['A game can respond to the way each person plays, so no two rounds feel the same.', 'Talk to us about a game', 'Games'],
    media: ['A film can move faster through its repetitive steps, leaving more time for the story.', 'Talk to us about a film', 'Digital media'],
    cloud: ['A cloud service can spot patterns in its data and flag problems early.', 'Talk to us about the cloud', 'Software or IT services']
  };
  document.querySelectorAll('[data-shape]').forEach(b => b.addEventListener('click', () => {
    [$('made').textContent, $('take').textContent, $('take').dataset.topic] = info[b.dataset.shape];
  }));
}

// Links with data-topic fill in the contact form's subject
document.querySelectorAll('[data-topic]').forEach(a => a.addEventListener('click', () => { $('topic').value = a.dataset.topic; }));

// Crate game, in a 480 x 520 space
const cv = $('game'), g = cv.getContext('2d'), W = 480, H = 520, BH = 44, GROUND = 490, HANG = 130;
const cols = [['b2', 'l3'], ['w', 'b4'], ['p2', 'p1'], ['q2', 'q1']];
let stack, cur, scrap, playing = false, cam = 0, t = 0, last = 0, best = 0;
try { best = +localStorage.getItem('codwinch-best') || 0; } catch {}

const reset = () => { stack = [{ x: 150, w: 180 }]; scrap = []; cam = 0; t = 0; hang(); };
const hang = () => { cur = { x: 0, w: stack.at(-1).w, y: HANG, falling: false, v: 0 }; swing(); };
const swing = () => { cur.x = W / 2 + Math.sin(t) * 165 - cur.w / 2; };
const topY = () => GROUND - stack.length * BH + cam;

function crate(x, y, w, i) {
  const [a, b] = cols[i % cols.length].map(k => C[k]);
  g.fillStyle = a; g.fillRect(x, y, w, BH);
  g.fillStyle = b; g.fillRect(x, y + BH - 9, w, 9); g.fillRect(x + w - Math.min(9, w), y, Math.min(9, w), BH);
  g.strokeStyle = C.l2; g.lineWidth = 3; g.strokeRect(x + 1.5, y + 1.5, Math.max(w - 3, 1), BH - 3);
  if (w > 50) { g.fillStyle = C.l2; g.fillRect(x + 14, y + 14, w * .3, 5); g.fillRect(x + 14, y + 24, w * .18, 5); }
}
function draw() {
  g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  g.fillStyle = C.b5; g.fillRect(0, 0, W, H);
  g.fillStyle = C.b6; g.beginPath(); g.arc(W / 2, 300, 190, 0, 7); g.fill();
  g.fillStyle = C.b4;
  for (const [x, h, w] of [[0, 150, 70], [84, 100, 60], [330, 120, 54], [396, 180, 84]]) g.fillRect(x, H - h + cam * .3, w, h + 9);
  g.fillStyle = C.l2; g.fillRect(0, GROUND + cam, W, H);
  stack.forEach((b, i) => crate(b.x, GROUND - (i + 1) * BH + cam, b.w, i));
  scrap.forEach(s => crate(s.x, s.y, s.w, s.i));
  g.fillStyle = C.l2; g.fillRect(0, 22, W, 12);
  if (cur) {
    const c = cur.x + cur.w / 2;
    if (!cur.falling) {
      g.strokeStyle = C.l2; g.lineWidth = 4; g.beginPath(); g.moveTo(c, 40); g.lineTo(c, HANG - 28);
      g.moveTo(cur.x + 4, HANG); g.lineTo(c, HANG - 28); g.lineTo(cur.x + cur.w - 4, HANG); g.stroke();
      g.fillStyle = C.b1; g.fillRect(c - 20, 16, 40, 24);
    }
    crate(cur.x, cur.y, cur.w, stack.length);
  }
}
function land() {
  const p = stack.at(-1), x = Math.max(p.x, cur.x), w = Math.min(p.x + p.w, cur.x + cur.w) - x, i = stack.length;
  if (w < 6) {
    scrap.push({ ...cur, i, v: 200 }); cur = null; playing = false;
    const n = stack.length - 1, record = n > best;
    if (record) { best = n; try { localStorage.setItem('codwinch-best', n); } catch {} }
    $('score').textContent = `You stacked ${n}. ${record && n ? 'A new best.' : `Your best is ${best}.`}`;
    $('drop').textContent = 'Play again';
    return;
  }
  const neat = Math.abs(cur.x - p.x) < 7;
  if (neat) { const f = $('fan'); f.classList.remove('cheer'); f.getBoundingClientRect(); f.classList.add('cheer'); }
  if (neat) stack.push({ x: p.x, w: p.w });          // near-perfect drops keep their width
  else {
    stack.push({ x, w });
    scrap.push({ x: cur.x < p.x ? cur.x : x + w, y: cur.y, w: cur.w - w, i, v: 60 });
  }
  $('score').textContent = `Stacked: ${stack.length - 1}${neat ? '. Perfect drop' : ''}`;
  hang();
}
function tick(now) {
  const d = Math.min((now - last) / 1000, .04); last = now;
  if (cur && !cur.falling) { t += d * (1.7 + Math.min(stack.length, 20) * .07); swing(); }
  else if (cur) { cur.v += 2400 * d; cur.y += cur.v * d; if (cur.y >= topY() - BH) { cur.y = topY() - BH; land(); } }
  scrap.forEach(s => { s.v += 1600 * d; s.y += s.v * d; }); scrap = scrap.filter(s => s.y < H + 60);
  cam += (Math.max(0, stack.length - 4) * BH - cam) * Math.min(1, d * 6);
  draw();
  if (playing || scrap.length) requestAnimationFrame(tick);
}
function press() {
  if (!playing) {
    const idle = !scrap.length;
    reset(); playing = true; $('drop').textContent = 'Drop crate'; $('score').textContent = 'Stacked: 0';
    last = performance.now(); if (idle) requestAnimationFrame(tick);
  } else if (!cur.falling) cur.falling = true;
}
$('drop').onclick = press;
cv.onclick = press;
const fit = new ResizeObserver(() => { const r = Math.min(devicePixelRatio || 1, 2); cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r; draw(); });
reset();
stack = [{ x: 150, w: 180 }, { x: 156, w: 174 }, { x: 156, w: 160 }, { x: 170, w: 146 }]; t = .7; hang();
fit.observe(cv);
}

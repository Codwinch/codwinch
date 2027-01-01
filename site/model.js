// The bead model: small balls that rearrange themselves into what you pick.
// Used in the AI section of the full website. Load it after crane.js.
const model = {};
{
const cv = $('model'), g = cv.getContext('2d'), picks = [...document.querySelectorAll('[data-shape]')];
const TONES = ['w', 'a1', 'p1', 'q1', 'l3', 'l1'];   // bead colours, by number
const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };

// Flat pictures in a 320 x 260 space: [path, colour, how far it stands out]. Later parts cover earlier ones.
const box = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const disc = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, 7); return p; };
const pics = {
  app: [[box(10, 14, 300, 232, 26), 0, 0], [box(10, 14, 300, 40, [26, 26, 0, 0]), 4, 4], [box(32, 74, 118, 100, 10), 1, 14], [box(172, 78, 112, 16, 4), 4, 8], [box(172, 110, 84, 16, 4), 4, 8], [box(172, 142, 100, 16, 4), 4, 8], [box(32, 196, 118, 28, 10), 5, 14], [box(172, 196, 112, 28, 10), 2, 10]],
  game: [[new Path2D('M95 42H225C290 42 322 160 306 214C294 254 250 240 218 190H102C70 240 26 254 14 214C-2 160 30 42 95 42Z'), 0, 0], [box(60, 100, 66, 22, 4), 5, 14], [box(82, 78, 22, 66, 4), 5, 14], [disc(228, 82, 13), 1, 16], [disc(256, 110, 13), 2, 16], [disc(200, 110, 13), 3, 16], [disc(228, 138, 13), 4, 16]],
  media: [[box(8, 28, 304, 204, 18), 0, 0], ...[0, 1, 2, 3, 4].flatMap(i => [[box(20, 44 + i * 37, 22, 20, 4), 4, 6], [box(278, 44 + i * 37, 22, 20, 4), 4, 6]]), [box(58, 46, 204, 168, 8), 3, 6], [new Path2D('M124 76L216 130L124 184Z'), 1, 22]],
  cloud: [[disc(84, 158, 62), 0, 0], [disc(150, 104, 78), 0, 8], [disc(232, 148, 68), 0, 0], [box(60, 150, 200, 70, 30), 0, 4], [box(147, 120, 26, 78, 4), 5, 20], [new Path2D('M104 138L160 78L216 138Z'), 5, 20]]
};
const test = document.createElement('canvas').getContext('2d'), GAP = 11.4, shapes = {};
for (const k in pics) {
  const list = [];
  for (let row = 0, y = 2; y < 262; y += GAP * .866, row++) for (let x = -4 + (row % 2) * GAP / 2; x < 326; x += GAP) {
    const hit = pics[k].findLast(([p]) => test.isPointInPath(p, x, y));
    if (!hit) continue;
    const edge = [[GAP, 0], [-GAP, 0], [GAP / 2, GAP * .87], [-GAP / 2, GAP * .87], [GAP / 2, -GAP * .87], [-GAP / 2, -GAP * .87]].some(([a, b]) => !pics[k].some(([p]) => test.isPointInPath(p, x + a, y + b)));
    list.push([x - 160, y - 130, -(edge ? 6 : 12) - hit[2], hit[1], 1]);
    if (edge) list.push([x - 160, y - 130, 6, 4, 1]); else if ((row + Math.round(x / GAP)) % 2) list.push([x - 160, y - 130, 14, 4, 1]);
  }
  shapes[k] = list;
}
{                                                      // resting form: a ball with a ripple through it
  shapes.orb = Array.from({ length: 1000 }, (_, q) => { const v = 1 - 2 * (q + .5) / 1000, a = q * 2.39996, s = Math.sqrt(1 - v * v), r = 128 + Math.sin(v * 9 + Math.cos(a) * 2) * 9; return [Math.cos(a) * s * r, v * r, Math.sin(a) * s * r, v > .55 ? 1 : v > .2 ? 0 : v > -.2 ? 2 : v > -.55 ? 0 : 3, 1]; });
}
const N = Math.max(...Object.values(shapes).map(s => s.length));
for (const k in shapes) { const s = shapes[k], n = s.length; s.sort((a, b) => a[0] + a[1] * .2 - b[0] - b[1] * .2); while (s.length < N) { const p = s[Math.floor(rnd(s.length) * n)]; s.push([...p.slice(0, 4), 0]); } }

// One shaded ball per colour, drawn once and reused
let balls = [], shade;
const readTheme = () => {
  const s = document.createElement('i'); document.body.append(s);
  const val = k => { if (k === 'w') return '#fff'; s.style.color = `var(--${k})`; return getComputedStyle(s).color; };
  shade = val('l1');
  balls = TONES.map(k => {
    const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 64;
    q.beginPath(); q.arc(32, 32, 31, 0, 7); q.clip(); q.fillStyle = val(k); q.fillRect(0, 0, 64, 64);
    let f = q.createRadialGradient(24, 18, 14, 28, 26, 42); f.addColorStop(0, 'transparent'); f.addColorStop(1, shade); q.globalAlpha = k === 'w' ? .38 : .36; q.fillStyle = f; q.fillRect(0, 0, 64, 64);
    f = q.createRadialGradient(22, 18, 0, 22, 18, 17); f.addColorStop(0, '#fff'); f.addColorStop(1, 'rgba(255,255,255,0)'); q.globalAlpha = .85; q.fillStyle = f; q.fillRect(0, 0, 64, 64);
    return c;
  });
  s.remove();
};
readTheme(); addEventListener('themechange', readTheme);

let now = 'orb', from = shapes.orb, to = shapes.orb, p = 1, yaw = -.5, pitch = .16, tx = 0, ty = 0, drag = null, spin = 0, tilt = 0;
const beads = shapes.orb.map(b => [...b]), order = beads.map((_, i) => i), depth = new Float32Array(N), X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N);
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
model.show = k => {
  picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.shape === k));
  if (k === now) return;
  from = beads.map(b => [...b]); to = shapes[k]; now = k; p = still ? 1 : 0;
};
picks.forEach(b => b.onclick = () => model.show(b.dataset.shape));
cv.onpointerdown = e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
cv.onpointermove = e => { if (drag) { spin += (e.clientX - drag[0]) * .008; tilt = Math.max(-.9, Math.min(.9, tilt + (e.clientY - drag[1]) * .006)); drag = [e.clientX, e.clientY]; } };
cv.onpointerup = cv.onpointercancel = () => drag = null;
addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });

let seen = 0;
loop(cv, (d, t) => {
  const r = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
  p = Math.min(1, p + Math.min(t - seen, .2) / 1.5); seen = t;   // real time, so slow machines finish just as soon
  if (!drag) { spin *= Math.exp(-d * .5); tilt *= Math.exp(-d * .5); }
  const aim = -.42 + (still ? 0 : Math.sin(t * .45) * .22) + tx * .5 + spin;
  yaw += (aim - yaw) * Math.min(1, d * 6); pitch += (.14 + ty * .35 + tilt - pitch) * Math.min(1, d * 6);
  if (still) { yaw = -.42 + spin; pitch = .14 + tilt; }
  const U = Math.min(W / 400, H / 380), cx = W * .5, cy = H * .45, ca = Math.cos(yaw), sa = Math.sin(yaw), cb = Math.cos(pitch), sb = Math.sin(pitch);

  g.globalAlpha = .28; g.fillStyle = shade; g.beginPath(); g.ellipse(cx, cy + 166 * U, 120 * U, 11 * U, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  for (let i = 0; i < N; i++) {
    const a = from[i], b = to[i], o = beads[i], f = ease(p * 1.7 - rnd(i) * .7), h = Math.sin(f * Math.PI), w = rnd(i + 9) * 6.28;
    for (let q = 0; q < 3; q++) o[q] = a[q] + (b[q] - a[q]) * f;
    o[0] += Math.cos(w + f * 3) * h * 46; o[1] += Math.sin(w + f * 3) * h * 46; o[2] += Math.cos(w * 2) * h * 70;
    o[3] = f < .5 ? a[3] : b[3]; o[4] = a[4] + (b[4] - a[4]) * f;
    const wave = still ? 0 : Math.sin(t * 1.6 - (o[0] + o[1]) * .024) * 3.2, z0 = o[2] + wave;
    const x = o[0] * ca + z0 * sa, z1 = z0 * ca - o[0] * sa, y = o[1] * cb - z1 * sb, z = z1 * cb + o[1] * sb, k = 760 / (760 + z);
    X[i] = cx + x * U * k; Y[i] = cy + y * U * k; Z[i] = 6.5 * U * k * o[4]; depth[i] = z;
  }
  order.sort((a, b) => depth[b] - depth[a]);
  for (const i of order) { const s = Z[i]; if (s > .2) g.drawImage(balls[beads[i][3]], X[i] - s, Y[i] - s, s * 2, s * 2); }
});
model.show('app');
}

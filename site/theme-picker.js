/* DEVELOPMENT ONLY. Temporary pastel colour picker.
   To remove: copy the chosen --hue and --soft into the top of style.css,
   delete this file, and delete its <script> line in index.html. */
{
const themes = [['Blue', 255], ['Periwinkle', 280], ['Lavender', 303], ['Orchid', 328], ['Rose', 355], ['Blush', 15], ['Peach', 48], ['Butter', 92], ['Pistachio', 125], ['Mint', 160], ['Aqua', 200], ['Sky', 232]];
const root = document.documentElement, KEY = 'codwinch-theme';
let hue = 255, soft = 1;
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && isFinite(s.hue) && isFinite(s.soft)) ({ hue, soft } = s); } catch {}
const first = [255, 1];

const box = document.createElement('aside');
box.id = 'picker'; box.setAttribute('aria-label', 'Colour theme, for development');
box.innerHTML = `<style>
footer.band{padding-bottom:5.5rem!important}
#picker{position:fixed;left:1rem;bottom:1rem;z-index:20;width:min(20rem,calc(100vw - 2rem));font-size:0.9375rem;line-height:1.4;pointer-events:none}
#picker>*{pointer-events:auto}
#picker .open{display:inline-flex;align-items:center;gap:0.625rem;min-height:3rem;padding:0 1.125rem 0 0.75rem;border:2px solid var(--l2);border-radius:1.5rem;background:#fff;font-weight:700}
#picker .open i{width:1.625rem;height:1.625rem;border-radius:50%;background:conic-gradient(from 0deg in oklch longer hue,oklch(.86 .08 0),oklch(.86 .08 360))}
#picker .panel{margin-bottom:0.625rem;padding:1.125rem;border:2px solid var(--l2);border-radius:1.5rem;background:#fff;max-height:calc(100vh - 6.875rem);overflow:auto}
#picker .sw{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0.5rem;margin:0.75rem 0 0.875rem}
#picker .sw button{display:grid;justify-items:center;gap:0.25rem;padding:0.375rem 0;border:2px solid transparent;border-radius:0.875rem;background:none;font-size:0.8125rem}
#picker .sw button[aria-pressed=true]{border-color:var(--k)}#picker .sw i{width:2.25rem;height:2.25rem;border-radius:50%}
#picker .panel input{margin:0 0 0.25rem}#picker #pk-hue::-webkit-slider-runnable-track{background:linear-gradient(90deg in oklch longer hue,oklch(.86 .08 0),oklch(.86 .08 360))}#picker #pk-hue::-moz-range-track{background:linear-gradient(90deg in oklch longer hue,oklch(.86 .08 0),oklch(.86 .08 360))}
#picker output{display:block;margin-top:0.375rem;font-weight:600}#picker .reset{min-height:2.75rem;margin-top:0.5rem;padding:0 1rem;border:0;border-radius:1.375rem;background:var(--b4);font-weight:700}
</style>
<div class="panel" id="pk-panel" hidden><b>Colour theme (development)</b>
<div class="sw">${themes.map(([n, h]) => `<button data-h="${h}"><i style="background:oklch(${.86 + .05 * Math.max(0, Math.cos((h - 95) * Math.PI / 180))} .075 ${h})"></i>${n}</button>`).join('')}</div>
<label for="pk-hue">Any pastel colour</label><input type="range" id="pk-hue" min="0" max="360">
<label for="pk-soft">Softer to fuller</label><input type="range" id="pk-soft" min="50" max="130">
<output></output><button class="reset">Back to blue</button></div>
<button class="open" aria-expanded="false" aria-controls="pk-panel"><i></i><span>Theme colour</span></button>`;
document.body.append(box);
const q = s => box.querySelector(s), sw = [...box.querySelectorAll('.sw button')];

const apply = () => {
  root.style.setProperty('--hue', hue); root.style.setProperty('--soft', soft);
  q('#pk-hue').value = hue; q('#pk-soft').value = soft * 100;
  sw.forEach(b => b.setAttribute('aria-pressed', +b.dataset.h === hue));
  const t = themes.find(t => t[1] === hue);
  q('output').textContent = `${t ? t[0] : 'Custom'}: hue ${hue}, softness ${soft}`;
  try { localStorage.setItem(KEY, JSON.stringify({ hue, soft })); } catch {}
  dispatchEvent(new Event('themechange'));
};
sw.forEach(b => b.onclick = () => { hue = +b.dataset.h; apply(); });
q('#pk-hue').oninput = e => { hue = +e.target.value; apply(); };
q('#pk-soft').oninput = e => { soft = e.target.value / 100; apply(); };
q('.reset').onclick = () => { [hue, soft] = first; apply(); };
q('.open').onclick = () => { const p = q('.panel'); p.hidden = !p.hidden; q('.open').setAttribute('aria-expanded', !p.hidden); q('.open span').textContent = p.hidden ? 'Theme colour' : 'Close'; };
apply();
}

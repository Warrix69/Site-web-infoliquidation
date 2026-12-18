import M from 'matter-js';
import { grand, suite, pret } from './arc.js';
// « 20 ans » géant et solide : les appareils tombent, s'empilent dessus et se lancent à la souris
const { Engine, Bodies, Body, Composite } = M, cv = document.getElementById('c'), x = cv.getContext('2d'), hero = document.getElementById('h'), reduit = matchMedia('(prefers-reduced-motion:reduce)').matches;
const DEF = [['ecran', 1.15], ['portable', 1.2], ['clavier', 1.15], ['disque-dur', .8], ['telephone', .72], ['routeur', .85], ['souris', .55]];
let W, H, f, base, eng, objs = [], pris = null, pt = { x: 0, y: 0 }, minut = []; const img = {};

async function charge() {
  await pret();
  await Promise.all(DEF.map(([n]) => new Promise(r => {
    const i = new Image; i.onload = () => { // contour simplifié lu dans l'alpha
      const c = document.createElement('canvas'); c.width = 60; c.height = Math.round(60 * i.height / i.width); const g = c.getContext('2d'); g.drawImage(i, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height).data, p = [];
      for (let Y = 0; Y < c.height; Y += 2) { let a = -1, b = -1; for (let X = 0; X < c.width; X++) if (d[(Y * c.width + X) * 4 + 3] > 120) { if (a < 0) a = X; b = X; } if (a >= 0) p.push({ x: a / 60, y: Y / 60 }, { x: b / 60, y: Y / 60 }); }
      img[n] = { i, hull: M.Vertices.hull(p) }; r();
    }; i.src = window.IMG[n];
  })));
}
function texte(g) { g.font = `900 ${f}px Titre`; g.letterSpacing = `${-f * .05}px`; const w = g.measureText('20 ans').width; g.fillText('20 ans', (W - w) / 2 - f * .025, base); }
function monde() {
  minut.forEach(clearTimeout); minut = []; W = hero.clientWidth; H = hero.clientHeight; const gr = grand({ part: .2 }), tel = gr.tel, sz = suite(tel ? { y: gr.y + 34, large: W * .8, max: 30, sens: 1, R: W * 1.5, lignes: ['INFORMATIQUE', 'ET ÉLECTRONIQUE'] } : { y: gr.y + H * .082, large: W * .6, max: H * .058, sens: 1, R: W * 1.85 }); document.getElementById('act').style.top = gr.y + (tel ? 34 + sz * 1.3 + 30 : H * .082 + 34) + 'px'; const d = Math.min(devicePixelRatio, 2); cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
  t0 = performance.now(); eng = Engine.create({ enableSleeping: true }); eng.gravity.y = 1.25; objs = []; const lettres = [];
  x.letterSpacing = '0px'; x.font = '900 1000px Titre'; const mw = x.measureText('20 ans').width - 300; f = Math.min(1000 * W * .95 / mw, H * .47); base = H - f * .02;
  // Lettres solides : on rastérise, puis chaque rangée pleine devient une boîte
  const o = document.createElement('canvas'), q = 5; o.width = Math.ceil(W / q); o.height = Math.ceil(H / q); const g = o.getContext('2d', { willReadFrequently: true }); g.scale(1 / q, 1 / q); texte(g);
  const a = g.getImageData(0, 0, o.width, o.height).data, pas = 3;
  for (let Y = 0; Y < o.height; Y += pas) { let s = -1; for (let X = 0; X <= o.width; X++) { const on = X < o.width && a[(Y * o.width + X) * 4 + 3] > 128; if (on && s < 0) s = X; if (!on && s >= 0) { lettres.push(Bodies.rectangle((s + X) / 2 * q, (Y + pas / 2) * q, (X - s) * q, pas * q, { isStatic: true, friction: .9 })); s = -1; } } }
  const mur = (X, Y, w, h) => Bodies.rectangle(X, Y, w, h, { isStatic: true, friction: 1 });
  Composite.add(eng.world, [...lettres, mur(W / 2, H + 50, W * 3, 100), mur(-50, H / 2 - 2000, 100, H + 5000), mur(W + 50, H / 2 - 2000, 100, H + 5000)]);
  const nb = tel ? 13 : 24, t = tel ? W * .2 : Math.min(W * .115, H * .2);
  for (let i = 0; i < nb; i++) { const go = () => ajoute(DEF[i % DEF.length], W * (.08 + .84 * ((i * .618) % 1)), -120 - (reduit ? i * 90 : 0), t); if (reduit) go(); else minut.push(setTimeout(go, 450 + i * 75)); }
  if (reduit) { for (let i = 0; i < 900; i++) Engine.update(eng, 16); dessine(); }
}
function ajoute([n, s], X, Y, t) {
  const w = t * s, o = img[n], v = o.hull.map(p => ({ x: p.x * w, y: p.y * w })), c = M.Vertices.centre(v);
  const b = Bodies.fromVertices(X, Y, [v], { restitution: .18, friction: .7, frictionAir: .008, density: .0012, sleepThreshold: 50 });
  Body.setAngle(b, (Math.random() - .5) * 1.1); Body.setAngularVelocity(b, (Math.random() - .5) * .08);
  b.d = { i: o.i, w, h: w * o.i.height / o.i.width, cx: c.x, cy: c.y }; objs.push(b); Composite.add(eng.world, b);
}
function dessine() {
  x.clearRect(0, 0, W, H); const e = reduit ? 1 : Math.min(1, (performance.now() - t0) / 700); x.fillStyle = '#fff'; x.save(); x.translate(0, f * Math.pow(1 - e, 4)); texte(x); x.restore();
  for (const b of objs) { const d = b.d; x.save(); x.translate(b.position.x, b.position.y); x.rotate(b.angle); x.drawImage(d.i, -d.cx, -d.cy, d.w, d.h); x.restore(); if (b.position.y > H + 300) Body.setPosition(b, { x: W / 2, y: -100 }); }
}
var t0; let der = 0;
function boucle(t) {
  const dt = Math.min(32, t - der || 16); der = t;
  if (pris) { Body.setVelocity(pris, { x: (pt.x - pris.position.x) * .22, y: (pt.y - pris.position.y) * .22 }); Body.setAngularVelocity(pris, pris.angularVelocity * .9); }
  Engine.update(eng, dt / 2); Engine.update(eng, dt / 2); dessine(); requestAnimationFrame(boucle);
}
const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
hero.addEventListener('pointermove', e => {
  const p = pos(e), vx = p.x - pt.x, vy = p.y - pt.y, v = Math.hypot(vx, vy); pt = p; if (pris || e.pointerType !== 'mouse' || v < 3) return; // la souris bouscule les appareils au passage
  for (const b of objs) if (Math.hypot(b.position.x - p.x, b.position.y - p.y) < b.d.w * .5) { M.Sleeping.set(b, false); const k = Math.min(1, 9 / v) * .6; Body.setVelocity(b, { x: b.velocity.x * .6 + vx * k, y: b.velocity.y * .6 + vy * k - 1.2 }); }
});
cv.addEventListener('pointerdown', e => { pt = pos(e); pris = M.Query.point(objs, pt).pop() || null; if (pris) { objs.forEach(b => M.Sleeping.set(b, false)); cv.setPointerCapture(e.pointerId); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => pris = null);
charge().then(() => {
  monde(); let lw = W, lh = H, tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { if (hero.clientWidth !== lw || Math.abs(hero.clientHeight - lh) > 120) { monde(); lw = W; lh = H; } }, 200); });
  if (!reduit) requestAnimationFrame(boucle);
});

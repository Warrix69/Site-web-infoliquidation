import * as T from 'three';
import { objet } from './objets.js';
import { monde, halo, derriere, cl, ss, mel, out, expo } from './monde.js';
import { grand, suite, pret } from './arc.js';
// Tracé du logo officiel : une flèche = un pli (queue) + une pointe, tournée 3 fois de 120°
const PLI = 'M71 97L117 20Q128 5 150 5Q172 10 190 55L147 139Z';
const TETE = 'M152 5L262 5Q275 6 283 22L299 55L326 40L285 127L193 107L222 92L192 40Q178 10 152 5Z';
const COUL = [['#8c8a0c', '#d0cc1e'], ['#1c7a2a', '#4fc93c'], ['#005a18', '#008a2c']];
const reduit = matchMedia('(prefers-reduced-motion:reduce)').matches, an = document.getElementById('an');
document.querySelector('.fige').innerHTML = COUL.map((c, k) => `<g transform="rotate(${k * 120} 193 188)"><path d="${PLI}" fill="${c[0]}"/><path d="${TETE}" fill="${c[1]}"/></g>`).join('');
let mo;
try { mo = monde(document.getElementById('c'), document.getElementById('fond'), document.getElementById('h')); }
catch (e) { document.body.classList.add('sans3d'); an.textContent = 20; }
pret().then(() => { if (mo) scene3d(); else { const p = cadre(), f = document.querySelector('.fige'); f.style.top = p.cy + 'px'; f.style.width = p.d + 'px'; } });

function cadre() { // place le titre puis le logo : il couvre un peu le bas des lettres
  const g = grand(), { W, H, tel } = g, haut = g.y - g.cap * (tel ? .16 : .2);
  const yS = tel ? H - 208 : H - H * .145, d = Math.min(yS - (tel ? 40 : H * .085) - haut, W * (tel ? .7 : .42));
  suite(tel ? { y: yS, large: W * .86, max: 34, sens: 1, R: W * 4, lignes: ['INFORMATIQUE', 'ET ÉLECTRONIQUE'] } : { y: yS, large: W * .58, max: H * .062 });
  return { d, cy: haut + d / 2 };
}
function forme(d, k) { // lit le tracé, le centre, le tourne et inverse l'axe Y
  const a = k * Math.PI * 2 / 3, ca = Math.cos(a), sa = Math.sin(a), s = new T.Shape();
  const P = (x, y) => { x -= 193; y -= 188; return [x * ca - y * sa, -(x * sa + y * ca)]; };
  for (const m of d.match(/[MLQZ][^MLQZ]*/g)) {
    const n = (m.slice(1).match(/[\d.]+/g) || []).map(Number);
    if (m[0] === 'M') s.moveTo(...P(...n)); else if (m[0] === 'L') s.lineTo(...P(...n));
    else if (m[0] === 'Q') s.quadraticCurveTo(...P(n[0], n[1]), ...P(n[2], n[3])); else s.closePath();
  }
  return s;
}
function circuits() { // pistes de circuit imprimé gravées dans les flèches
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024);
  let g = 7; const r = () => (g = (g * 16807) % 2147483647) / 2147483647; x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 4; x.lineJoin = 'round';
  for (let i = 0; i < 230; i++) {
    let X = Math.round(r() * 42) * 24, Y = Math.round(r() * 42) * 24, d = Math.floor(r() * 8); const X0 = X, Y0 = Y; x.beginPath(); x.moveTo(X, Y);
    for (let j = 0; j < 3; j++) { const l = (1 + Math.floor(r() * 4)) * 24, a = d * Math.PI / 4, q = d % 2 ? Math.SQRT2 : 1; X += Math.cos(a) * l * q; Y += Math.sin(a) * l * q; x.lineTo(X, Y); d += r() < .5 ? 1 : -1; }
    x.stroke(); for (const [p, q] of [[X0, Y0], [X, Y]]) { x.beginPath(); x.arc(p, q, 8, 0, 7); x.fill(); }
  }
  const t = new T.CanvasTexture(c); t.repeat.set(1 / 400, 1 / 400); t.offset.set(.5, .5); t.anisotropy = 8; return t;
}
function scene3d() {
  const hero = document.getElementById('h'), ombre = document.querySelector('.ombre'), { gl, sc, cam } = mo;
  const pivot = new T.Group(), roue = new T.Group(); pivot.add(roue); sc.add(pivot);
  const piste = circuits(), uT = { value: 0 }, uF = { value: 0 }, fl = [], blanc = new T.MeshPhysicalMaterial({ color: '#fff', roughness: .35, emissive: '#fff', emissiveIntensity: .25 });
  COUL.forEach((c, k) => {
    const g = new T.Group();
    // Liseré blanc en relief : détache le logo du fond vert
    for (const d of [PLI, TETE]) { const me = new T.Mesh(new T.ExtrudeGeometry(forme(d, k), { depth: 8, bevelSize: 8.5, bevelThickness: 5, bevelSegments: 5, curveSegments: 24 }), blanc); me.position.z = -32; g.add(me); }
    [[PLI, c[0], -15], [TETE, c[1], 0]].forEach(([d, col, z]) => {
      const geo = new T.ExtrudeGeometry(forme(d, k), { depth: 13, bevelSize: 2.2, bevelThickness: 2.6, bevelSegments: 4, curveSegments: 24 });
      const m = new T.MeshPhysicalMaterial({ color: col, roughness: .3, metalness: .25, clearcoat: 1, clearcoatRoughness: .08, bumpMap: piste, bumpScale: -1.6, emissive: '#d9ff9a', emissiveMap: piste, emissiveIntensity: 1 });
      m.onBeforeCompile = s => { // un courant lumineux parcourt les pistes dans le sens des flèches
        s.uniforms.uT = uT; s.uniforms.uF = uF;
        s.fragmentShader = 'uniform float uT,uF;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec2 q=vEmissiveMapUv-.5;float f=fract(atan(q.y,q.x)/6.28318*3.+uT);totalEmissiveRadiance*=.05+.95*smoothstep(.72,1.,f)+uF*.9;`);
      };
      const me = new T.Mesh(geo, m); me.position.z = z; g.add(me);
    });
    const a = Math.PI / 2 - k * Math.PI * 2 / 3; g.userData = { x: Math.cos(a), y: Math.sin(a) }; roue.add(g); fl.push(g);
  });
  // Ombre portée douce : décolle le logo du titre blanc
  { const o = document.createElement('canvas'); o.width = o.height = 512; const x = o.getContext('2d'); x.filter = 'blur(13px)'; x.fillStyle = x.strokeStyle = '#00380f'; x.lineWidth = 18;
    for (let k = 0; k < 3; k++) for (const d of [PLI, TETE]) { x.setTransform(1, 0, 0, 1, 256, 256); x.rotate(k * Math.PI * 2 / 3); x.translate(-193, -188); const q = new Path2D(d); x.fill(q); x.stroke(q); }
    const m = new T.Mesh(new T.PlaneGeometry(512, 512), new T.MeshBasicMaterial({ map: new T.CanvasTexture(o), transparent: true, opacity: 0, depthWrite: false })); m.position.set(0, -12, -48); m.renderOrder = -1; pivot.add(m); roue.userData.ombre = m; }
  // Appareils et matières en 3D. net : [appareil, matière, x, y, z, taille] ; flou : derrière le titre
  const tel0 = hero.clientWidth <= 900;
  const NETS = tel0 ? [['portable', 'cuivre', -.74, -.02, 60, .25], ['ecran', 'alu', .76, -.04, 60, .23]] : [['portable', 'alu', -.73, -.17, 40, .165], ['ecran', 'cuivre', .72, -.17, 40, .155], ['disque', 'cuivre', -.46, -.36, 90, .088], ['carte', 'puce', .47, -.37, 90, .095], ['memoire', 'puce', -.89, -.52, 0, .085], ['video', 'alu', .9, -.52, 0, .095]];
  const FLOUS = [['telephone', -.93, .5, .09], ['carte', -.62, .86, .13], ['cuivre', -.2, .42, .12], ['routeur', .3, .8, .14], ['disque', .66, .62, .12], ['clavier', .96, .22, .16], ['memoire', .33, .1, .1], ['ecran', -.36, -.1, .15], ['video', -.98, -.1, .14], ['puce', .62, -.62, .09], ['cuivre', .98, -.8, .13], ['portable', -.62, -.74, .13]].slice(0, tel0 ? 8 : 12);
  const its = [], hz = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const ajoute = (noms, x, y, z, s, fl) => { const g = new T.Group(), m = noms.map(objet); m.forEach((o, i) => { o.visible = !i; g.add(o); }); if (fl) derriere(g); sc.add(g); const i = its.length; its.push({ g, m, x, y, z, s, fl, i, v: 0, mode: '', d: 0, a0: hz(i, 1) * 6.28, ph: hz(i, 2) * 6.28, tour: 0 }); };
  NETS.forEach(([a, b, x, y, z, s]) => ajoute([a, b], x, y, z, s, false)); FLOUS.forEach(([a, x, y, s], i) => ajoute([a], x, y, -260 - hz(i, 5) * 500, s * (tel0 ? 2 : 1), true));
  const nets = its.filter(i => !i.fl);
  // Éclat, onde de choc et particules
  const eclat = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: halo(), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); eclat.position.z = -60; eclat.renderOrder = -2; sc.add(eclat);
  const onde = new T.Mesh(new T.RingGeometry(.93, 1, 96), new T.MeshBasicMaterial({ color: '#eafff0', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); onde.position.z = -50; onde.renderOrder = -2; sc.add(onde);
  const NP = 110, pg = new T.BufferGeometry(), pp = new Float32Array(NP * 3), pv = []; pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  const pts = new T.Points(pg, new T.PointsMaterial({ color: '#f0fff4', size: 6, map: eclat.material.map, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); pts.frustumCulled = false; sc.add(pts);
  let W, H, ech, cy, rot = 0, vr = 0, cible = 0, flash = 0, pAge = 9, force = 1, mx = 0, my = 0, tx = 0, ty = 0, drag = 0, dy = 0, t0, dernier = 0, bas = false, px, py, depl, kx = 0, ky = 0, kvx = 0, kvy = 0, pose = 0, proch = 5.2, rang = 0;
  const FIN = 1.65, POSE = [.95, 1.3, FIN];
  function choc(f) { flash = f; pAge = 0; force = f; for (let i = 0; i < NP; i++) { const a = Math.random() * 6.283, r = 120 + Math.random() * 420; pv[i] = [Math.cos(a) * r, Math.sin(a) * r, 40 + Math.random() * 380]; } }
  function passe() { cible -= Math.PI * 2 / 3; choc(.7); kvx -= 2; }
  function cycle(t) { const it = nets[rang++ % nets.length]; if (it && !it.mode) { it.mode = it.v ? 'part' : 'entre'; it.d = t; } }
  function taille() {
    mo.taille(); W = mo.W; H = mo.H; const p = cadre(); ech = p.d / 390; cy = H / 2 - p.cy; ombre.style.top = H / 2 - cy + ech * 196 + 'px'; document.querySelector('.rayons').style.top = p.cy + 'px'; pivot.position.y = cy; if (reduit) image(99000);
  }
  function image(ms) {
    if (!reduit) t0 ??= ms; const t = (ms - (t0 || 0)) / 1000, dt = Math.min(.04, t - dernier); dernier = t;
    // Les trois flèches tombent une à une du premier plan et se verrouillent ; la troisième déclenche l'éclat
    fl.forEach((g, k) => { const p = cl((t - POSE[k] + .55) / .55), e = Math.pow(p, 2.6), u = g.userData, q = 1 - e; g.visible = p > 0; g.position.set(u.x * q * 620, u.y * q * 620, q * 1500 / ech); g.rotation.set(q * 1.5, q * (2.2 - k), q * -1.2); if (p >= 1 && pose === k) { pose++; if (!reduit) { kvx += u.y * -5; kvy += u.x * 5; k === 2 ? choc(1.6) : flash = .5; } } });
    an.textContent = Math.round(20 * out((t - 1.2) / 1.6));
    vr += ((cible - rot) * 34 - vr * 8.5) * dt; rot += vr * dt; roue.rotation.z = rot;
    kvx += (-kx * 120 - kvx * 9) * dt; kx += kvx * dt; kvy += (-ky * 120 - kvy * 9) * dt; ky += kvy * dt;
    tx += (mx - tx) * .06; ty += (my - ty) * .06; if (!bas) { drag *= .94; dy *= .94; } flash *= Math.pow(.03, dt);
    const vie = ss(t, 2.4, 4); pivot.rotation.set(ty * .28 + dy + kx + Math.sin(t * .6) * .07 * vie, tx * .42 + drag + ky + Math.sin(t * .45) * .26 * vie, 0); pivot.scale.setScalar(ech * (1 + flash * .05));
    const om = roue.userData.ombre; om.rotation.z = rot; om.material.opacity = .62 * ss(t, FIN, FIN + .4); uT.value = t * .42; uF.value = flash * .8;
    if (!reduit && t > proch) { proch = t + 3; cycle(t); }
    its.forEach(it => {
      const { i, fl: f } = it, pr = f ? 1 + (cam.position.z ? -it.z / cam.position.z : 0) : 1 - it.z / cam.position.z, X = it.x * W / 2 * pr, Y = it.y * H / 2 * pr, par = f ? -14 : 26, k = it.s * W / 1.7 * pr;
      const rx = X + tx * par + Math.sin(t * .5 + it.ph) * 9, ry = Y - ty * par + Math.cos(t * .62 + it.ph) * 11; let x = rx, y = ry, z = it.z, s = 1, spin = 0, vu = true;
      if (t < FIN + (i % 6) * .04) { // aspirés en spirale vers le centre
        const p = cl((t - (i % 9) * .05) / 1.25), e = Math.pow(p, 2.1), r = (1 - e) * Math.hypot(W, H) * .66, a = it.a0 + e * 3.6; x = Math.cos(a) * r; y = cy + Math.sin(a) * r * .75; z = mel(f ? -300 : 260, -40, e); s = 1.15 - e * 1.05; spin = e * 7; vu = p > 0 && p < 1;
      } else { const e = expo((t - FIN - (i % 6) * .04) / 1.7); x = mel(0, rx, e); y = mel(cy, ry, e); z = mel(-40, it.z, e); s = .1 + .9 * e; spin = (1 - e) * -5; }
      if (it.mode) {
        const D = { entre: 1.15, sort: 1.35, part: .9, arrive: 1.4 }[it.mode], p = cl((t - it.d) / D), c = it.mode === 'entre' || it.mode === 'sort', e = it.mode === 'entre' ? p * p * (2.2 * p - 1.2) : it.mode === 'part' ? p * p * p : 1 - expo(p);
        if (c) { const u = cl(e); x = mel(rx, 0, e); y = mel(ry, cy, e) + Math.sin(Math.PI * u) * H * .1; z = mel(it.z, -25, u) + Math.sin(Math.PI * u) * 160; s = 1 - .93 * u; } else x = rx + Math.sign(it.x) * e * W * .45;
        spin = (it.mode === 'sort' ? -1 : 1) * e * 5;
        if (p >= 1) { if (it.mode === 'entre') { passe(); it.v = 1; it.mode = 'sort'; } else if (it.mode === 'part') { it.v = 0; it.mode = 'arrive'; } else it.mode = ''; it.d = t; it.m.forEach((m, j) => m.visible = j === it.v); }
      }
      it.g.visible = vu; it.g.position.set(x, y, z); it.g.scale.setScalar(k * s); const o = it.m[it.v] || it.m[0]; o.rotation.set(Math.sin(t * .4 + it.ph) * .16 + spin * .4 - ty * .1, Math.sin(t * .33 + it.ph * 2) * .34 + spin + tx * .15, Math.sin(t * .27 + it.ph) * .08); o.userData.vent?.forEach(v => v.rotation.z = -t * 9);
    });
    pAge += dt; eclat.position.y = onde.position.y = cy; eclat.material.opacity = cl(flash) * .9; eclat.scale.setScalar(ech * (500 + force * 500)); const q = cl(pAge / (force > 1 ? 1.1 : .8)); onde.scale.setScalar(ech * 190 + out(q) * (force > 1 ? W * .6 : ech * 170)); onde.material.opacity = (1 - q) * (1 - q) * (force > 1 ? .75 : .35);
    if (pAge < 1.6) { const e = out(pAge / 1.6); for (let i = 0; i < NP; i++) { const v = pv[i] || [0, 0, 0]; pp[i * 3] = v[0] * e * ech * (1 + force * .8); pp[i * 3 + 1] = cy + v[1] * e * ech * (1 + force * .5) - pAge * pAge * 40; pp[i * 3 + 2] = v[2] * e; } pg.attributes.position.needsUpdate = true; pts.material.size = 9 + force * 5; pts.material.opacity = 1 - ss(pAge, .3, 1.6); } else pts.material.opacity = 0;
    mo.rendre();
  }
  const cv = gl.domElement;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; } if (bas) { const a = e.clientX - px, b = e.clientY - py; drag += a * .008; dy += b * .004; depl += Math.abs(a) + Math.abs(b); px = e.clientX; py = e.clientY; } });
  cv.addEventListener('pointerdown', e => { bas = true; depl = 0; px = e.clientX; py = e.clientY; });
  addEventListener('pointerup', () => { if (bas && depl < 6 && !reduit && dernier > 3) { passe(); cycle(dernier); proch = dernier + 3; } bas = false; }); addEventListener('pointercancel', () => bas = false);
  if (reduit) pose = 3; new ResizeObserver(taille).observe(hero); taille(); if (!reduit) gl.setAnimationLoop(image);
}

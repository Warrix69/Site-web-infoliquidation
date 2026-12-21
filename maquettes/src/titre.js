import { MOTS } from './langue.js';
import { grand, suite, pret } from './arc.js';
// Mise en page de la maquette du camion : titre courbé en haut, camion centré, sous-titre droit et bouton en bas, vignettes de chaque côté
const Q = new URLSearchParams(location.search), DEF = Q.has('v') ? {} : { v: '3', ans: 'haut', fond: 'final', c: 'fonce', titre: 'droit' }, P = { get: k => Q.get(k) ?? DEF[k] ?? null }, hero = document.querySelector('.hero'), droit = P.get('titre') === 'droit';
hero.dataset.lance = '1'; // repère posé tout de suite : le site ne relance pas le script une deuxième fois
hero.dataset.v = P.get('v') || 'a'; hero.dataset.c = P.get('c') || 'vert'; if (P.get('taille')) hero.dataset.t = P.get('taille'); if (P.get('fixe')) hero.dataset.fixe = '1'; if (P.get('flash')) hero.dataset.flash = P.get('flash');
const petit = P.get('camion') === 'petit', haut = P.get('bande') === 'haut', ansHaut = P.get('ans') === 'haut'; hero.dataset.f = P.get('fond') || 'vert'; hero.dataset.bas = Q.get('bas') || 'chiffres'; if (ansHaut) hero.dataset.ah = '1';
// chiffres en bandes 0-9 qui roulent, comme le compteur du site
document.querySelectorAll('.choix .chiffre').forEach(c => { c.textContent = c.dataset.n; c.classList.add('fixe'); }); // bandeau du bas : chiffres simples, en fondu
document.querySelectorAll('.chiffre:not(.fixe)').forEach(c => { const ds = String(c.dataset.n).split(''); c.innerHTML = ds.map((d, i) => { const last = i === ds.length - 1, to = last ? +d + 10 : +d; return `<span class="d" style="--to:${-to}em;--dl:${.45 + i * .12}s"><b>${d}</b><span>${Array.from({ length: last ? 20 : 10 }, (_, k) => `<i>${k % 10}</i>`).join('')}</span></span>`; }).join(''); });
const F = [...document.querySelectorAll('.fiche')], fv = ['1', '2', '3'].includes(hero.dataset.v), van = document.getElementById('van');
if (ansHaut) { const ve = document.createElement('div'); ve.className = 'vedette'; ve.id = 'vedette'; ve.append(F[0]); hero.insertBefore(ve, van); }
if (hero.dataset.v === '3') { if (hero.dataset.fixe && !ansHaut) document.getElementById('cartes').prepend(F[0]); const sans20 = hero.dataset.fixe || ansHaut, reste = sans20 ? F.slice(1) : F, pi = document.getElementById('piste'); if (ansHaut) pi.append(...reste.map(x => x.cloneNode(true))); for (let k = 0; k < (sans20 ? 2 : 1); k++) pi.append(...reste.map(x => { const c = x.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; return c; })); }
const V = [...document.querySelectorAll('.vitre')], px = v => v + 'px', css = (k, v) => hero.style.setProperty(k, px(v));
function place() { if (!hero.isConnected) return;
  const W = hero.clientWidth, H = hero.clientHeight, tel = W <= 900;
  if (tel) {
    const g = grand({ part: .18, R: droit ? 1e7 : undefined }), vw = W * 1.02, vh = vw * 497 / 1200, veT = document.getElementById('vedette'), haut = veT ? g.y + g.cap * .5 + 10 : g.y + g.cap * .1, dec = veT ? veT.offsetHeight + (hero.dataset.f === 'final' ? -22 : 16) : 0; css('--bt', haut); css('--v', vw);
    const s = suite({ y: haut + dec + vh + 40, large: W * .86, max: 32, sens: 1, R: 1e7, lignes: MOTS.suiteTel }); css('--trou', s * 1.7 + (hero.dataset.f === 'final' ? 44 : 30)); // un peu plus d'air entre le sous-titre et le bouton
    return;
  }
  const g = grand({ large: .64, part: hero.dataset.f === 'final' ? (H < 760 ? .08 : .092) : ansHaut ? .105 : .14, dy: -H * .012, R: droit ? 1e7 : undefined }), bh = hero.dataset.f === 'final' ? (H < 760 ? 44 + 30 : 50 + Math.max(46, H * .065)) : (hero.dataset.t === 'petit' || ansHaut ? 88 : 104) + 16, pt = H - Math.max(22, H * .035) - (hero.dataset.f === 'final' ? (H < 760 ? 100 : 112) : ansHaut ? 66 : 104) - (hero.dataset.v === '3' && !haut ? bh + 8 : 0), s = Math.min(H * .05, W * .034), base = pt - (hero.dataset.f === 'final' ? (H < 760 ? 26 : 34) : 16);
  suite({ y: base, large: W * .6, max: s, sens: 1, R: 1e7 }); css('--pt', pt + (hero.dataset.f === 'final' ? (H < 760 ? 6 : 14) : 0));
  const ve = document.getElementById('vedette'); const at = g.y + g.cap * .45 + Math.max(8, H * .012); if (ve) css('--at', at);
  const fin = hero.dataset.f === 'final', vt = ve ? at + ve.offsetHeight * (fin ? .74 : 1) + (fin ? -H * .012 : Math.max(10, H * .014)) : g.y + g.cap * (droit ? .02 : .06), bande = base - s * .69 - (hero.dataset.f === 'final' ? (H < 760 ? 18 : Math.max(34, H * .05)) : Math.max(14, H * .022)) - (hero.dataset.v === '3' && haut ? bh : 0), vb = bande - (haut && hero.dataset.v === '3' ? 10 : Math.max(18, H * .03) - Math.max(14, H * .022)), vw = Math.min((vb - vt) * 1200 / 497, W * (petit ? .4 : fv ? .5 : .56)), vh = vw * 497 / 1200, top = vb - vh;
  css('--v', vw); css('--vt', top); van.style.left = '';
  // vignettes de verre : deux à gauche, deux à droite du camion
  const m = Math.max(24, W * .025), lv = Math.min(300, (W - vw) / 2 - m - 14); css('--vw', lv);
  css('--m3', Math.max(24, W * .025)); css('--bb', H < 760 ? 18 : Math.max(26, H * .042)); if (hero.dataset.v === '3') { if (haut) { hero.style.setProperty('--bt3', px(bande)); hero.style.setProperty('--db', 'auto'); } else { hero.style.setProperty('--bt3', 'auto'); css('--db', Math.max(18, H * .03)); } }
  if (fv) { // fiches
    const fw = Math.min(345, (W - vw) / 2 - m - 10); css('--fw', fw);
    if (hero.dataset.v === '1') [[0, 'left', .1], [2, 'left', .56], [1, 'right', .1], [3, 'right', .56]].forEach(([i, c, f]) => { F[i].style.left = F[i].style.right = ''; F[i].style[c] = px(m); F[i].style.top = px(top + vh * f); F[i].style.setProperty('--de', c === 'left' ? '-40px' : '40px'); });
    if (hero.dataset.v === '2') { const fw2 = 345, y0 = g.y + 14, y1 = base - s * .8 - 14, hh = (y1 - y0) / 4; css('--fw', fw2); F.forEach((x, i) => { x.style.left = px(m); x.style.right = ''; x.style.top = px(y0 + i * hh + (hh - 96) / 2); }); const libre = W - (m + fw2 + 30), v2 = Math.min(vw, libre - m); css('--v', v2); css('--vt', vb - v2 * 497 / 1200); van.style.left = px(m + fw2 + 30 + libre / 2); }
    return;
  }
  const v = hero.dataset.v, pos = v === 'c' ? [[1, 'left', .3], [3, 'right', .3]] : v === 'b' ? [[1, 'right', .2], [3, 'right', .6]] : [[0, 'left', .16], [2, 'left', .58], [1, 'right', .2], [3, 'right', .6]];
  const sc = document.getElementById('sceau'), sw = Math.min(210, Math.max(150, lv * .75)); css('--sw', sw); sc.style.left = px(m + (lv - sw) / 2); sc.style.top = px(top + vh * .5 - sw / 2);
  pos.forEach(([i, c, f]) => { V[i].style.left = V[i].style.right = ''; V[i].style[c] = px(m); V[i].style.top = px(top + vh * f); V[i].style.display = lv < 190 ? 'none' : ''; });
}
let lw = 0; pret().then(() => { place(); hero.dataset.place = '1'; lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw || innerWidth > 900) { lw = innerWidth; place(); } }); });

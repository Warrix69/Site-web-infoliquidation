// Camion : arrivée centrée avec flou de vitesse, freinage, porte qui coulisse, puis dix appareils 3D s'y engouffrent.
const cl = x => Math.max(0, Math.min(1, x)), mel = (a, b, t) => a + (b - a) * t, out = x => 1 - Math.pow(1 - cl(x), 4);
let D; // partie 3D, chargée seulement si l'appareil l'affiche (2-camion-3d.js)
const K = ['ecran', 'portable', 'disque', 'telephone', 'routeur', 'clavier', 'carte', 'memoire', 'video', 'portable'];
const PQ = new URLSearchParams(location.search), MODE = PQ.get('charge') || 'pieces', FLASH = MODE === 'flash', PIECES = MODE === 'pieces', $ = i => document.getElementById(i), R = matchMedia('(prefers-reduced-motion:reduce)').matches, hero = document.querySelector('.hero'), van = $('van'); let n = 0, mo;
for (const [cx, cy, haut] of [[170.7, 416.7, 0], [975, 416.7, 46.7]]) { // roues découpées dans la photo (centres en pixels, image 1200 × 497)
  const d = document.createElement('div'), r = 52; d.style.clipPath = `inset(${haut}% 0 0 0)`; d.className = 'roue'; d.style.left = (cx - r) / 12 + '%'; d.style.top = (cy - r) / 4.97 + '%';
  const i = new Image; i.src = $('im').src; i.alt = ''; i.style.left = -(170.7 - r) / (2 * r) * 100 + '%'; i.style.top = -(cy - r) / (2 * r) * 100 + '%'; const t = document.createElement('div'); t.className = 'tourne'; t.append(i); d.append(t); van.append(d);
}
const tours = [...document.querySelectorAll('.tourne')], V = [...document.querySelectorAll('.vitre')];
let FI = null; const gerbe = x => { const c = x.querySelector('.chiffre'); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, d = document.createElement('i'); d.className = 'gerbe'; c.append(d); d.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * 46}px,${Math.sin(a) * 46}px) scale(.4)`, opacity: 0 }], { duration: 750, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }).onfinish = () => d.remove(); } };
document.addEventListener('click', e => { const x = e.target.closest('.fiche'); if (!x || R) return; x.querySelectorAll('.d>span').forEach((r, i) => { r.style.animation = 'none'; r.offsetWidth; r.style.animation = ''; r.style.setProperty('--dl', i * .12 + 's'); }); gerbe(x); });
const maj = () => { $('vide').style.setProperty('--vide', Math.max(0, 1 - n * .1)); $('vide').style.setProperty('--lueur', n >= 10 ? 0 : n ? .6 : 0); };
const secousse = (f = 1) => $('caisse').animate([{ transform: 'none' }, { transform: `translateY(${.8 * f}%) rotate(${.22 * f}deg)` }, { transform: `translateY(${-.3 * f}%)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.32,.72,0,1)' });
// charge la 3D à part (au plus 1,5 s) ; sans elle, la page reste complète
const charger3d = () => new Promise(ok => {
  if (window.ILR3D) return ok(true);
  const sc = document.createElement('script'), fin = v => { clearTimeout(minu); ok(v); }, minu = setTimeout(() => fin(false), 15000);
  sc.src = __SITE__ ? '/landing/camion-3d.js' : '2-camion-3d.js'; sc.onload = () => fin(!!window.ILR3D); sc.onerror = () => fin(false); document.head.append(sc);
}).then(v => { if (!v) return false; try { D = window.ILR3D({ $, hero, MODE }); mo = D.mo; fonds.push(...D.fonds); traits.push(...D.traits); reveille(); return true; } catch (e) { return false; } });
let DEJA = false, LEGER = false; // le camion arrive à chaque chargement de la page (demande du client, 2026-12-18)
let SAUT = DEJA ? 9 : 0; // visite répétée : le camion est déjà stationné et chargé
let pouss = DEJA, eclat = DEJA; if (PIECES && !R && !DEJA) hero.dataset.charge = 'pieces'; else if (PIECES) { n = 10; $('vide').classList.add('net'); }
if (DEJA) { $('lampe').style.opacity = .5; $('porte').style.transform = 'none'; }
function eclair() { // porte grande ouverte : la lumière intérieure s'allume (néon qui grésille), un reflet balaie le chargement, la lumière se répand au sol
  const ez = 'cubic-bezier(.16,1,.3,1)';
  // porte grande ouverte : l'éclairage intérieur s'allume doucement, en blanc, comme un plafonnier
  $('lampe').animate([{ opacity: 0 }, { opacity: .55, offset: .25 }, { opacity: .4, offset: .4 }, { opacity: .6, offset: .55 }, { opacity: .5 }], { duration: 900, easing: ez, fill: 'forwards' });
}
const vols = [], fonds = [], traits = []; let mx = 0, tx = 0, t0, dern = 0, etape = 0, fini = false;
// performance : mesures et sélections gardées en mémoire au lieu d'être refaites à chaque image
let RAY = 0, FLOU = '', NA = -1, CI, ANS, dort = false;
/* Boucle d'animation. Sans 3D, elle s'endort une fois tout posé et immobile (zéro travail en arrière-plan),
   et se réveille au mouvement de la souris ou au redimensionnement. */
const FIN = 6;
// version légère : pas d'ombre animée sur les appareils qui tombent (un filtre animé se redessine à chaque image)
const sf = k => LEGER ? k.map(({ filter, ...r }) => r) : k;
// Héros sorti de l'écran (on a défilé plus bas) : la boucle s'endort aussi, 3D comprise, pour laisser toute la place aux animations du reste de la page.
let VU = true;
function boucle() { dort = false; requestAnimationFrame(function b(m) { image(m); if (!hero.isConnected) return; if ((!VU || !mo) && dern > FIN && !vols.length && (!VU || Math.abs(mx - tx) < .002)) { dort = true; return; } requestAnimationFrame(b); }); }
function reveille() { if (dort && VU && hero.isConnected) boucle(); }
if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { VU = e.isIntersecting; reveille(); }).observe(hero);
function poussiere() { for (const [x, k] of [[14.2, 0], [81.2, 1]]) for (let j = 0; j < 7; j++) { const d = document.createElement('i'); d.className = 'nuage'; d.style.left = x + '%'; van.append(d); const dx = 30 + j * 22 + k * 10, dy = -12 - (j % 3) * 14, sc = 1.4 + j * .35; d.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: .75 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${sc})`, opacity: 0 }], { duration: 900 + j * 120, delay: j * 30, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }).onfinish = () => d.remove(); } }
function porte() { const h = hero.getBoundingClientRect(), v = $('vide').getBoundingClientRect(); return [v.left - h.left + v.width / 2 - mo.W / 2, mo.H / 2 - (v.top - h.top + v.height * (.78 - Math.min(n + vols.length, 9) * .055)), v.width]; }
function lance(k, t, i) {
  if (!mo || R) { n++; maj(); return; }
  const o = D.objet(k); mo.sc.add(o); const { W, H } = mo, c = i % 2 ? -1 : 1, p = porte(), bx = new D.T.Box3().setFromObject(o).getSize(new D.T.Vector3()), u = 1 / Math.max(bx.x, bx.y, bx.z * .6);
  // départ sous l'écran, de biais ; courbe basse et douce jusqu'à l'ouverture ; taille finale réglée sur la largeur de la porte
  const a = [p[0] + c * W * (.3 + (i * .37 % 1) * .14), p[1] - H * .62, 160], q = [p[0] + c * W * .07, p[1] + p[2] * .35, 60];
  vols.push({ o, t, a, p, q, u, D: .62, deb: p[2] * 1.25, fin: p[2] * (k === 'portable' || k === 'clavier' ? .62 : .5), c, r: (i * .61 % 1) - .5 });
}
const PI = [...document.querySelectorAll('.piece')], P0 = 1.2 + .3, PPAS = .045; let posees = 0, arrivees = 0;
function pose(el) { // l'appareil arrive de l'avant, plus gros (plus près de nous), recule dans le camion, se soulève un peu et se dépose à sa place
  const dx = (+el.dataset.cx - 50) * .12, ombre = 'drop-shadow(0 16px 14px rgba(0,0,0,.5)) brightness(1.12)';
  el.animate(sf([{ transform: `translate(${dx}%,22%) scale(1.16)`, opacity: 0, filter: ombre }, { opacity: 1, offset: .3 }, { transform: 'translate(0,-1.4%) scale(1.004)', filter: 'drop-shadow(0 6px 6px rgba(0,0,0,.35)) brightness(1.04)', offset: .78 }, { transform: 'none', opacity: 1, filter: 'drop-shadow(0 0 0 rgba(0,0,0,0)) brightness(1)' }]), { duration: 320, easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'forwards' })
    .onfinish = () => { if (arrivees % 3 === 0) secousse(.28); if (++arrivees === PI.length) { $('vide').classList.add('net'); n = 10; maj(); requestAnimationFrame(() => $('charge').style.visibility = 'hidden'); } };
}
const ARR = 1.1, STOP = .95, OUVRE = 1.2, frein = p => 1 - Math.pow(1 - cl(p), 3.4), D0 = OUVRE + .3, PAS = .09;
const FL = []; let flA, flFin = false; // mesure de fluidité (4 premières secondes de l'animation), lisible dans hero.dataset.fluide
function image(ms) { if (!hero.isConnected) return; // page quittée (navigation interne du site) : on arrête
  if (!flFin && dern > 0 && !DEJA) { if (flA !== undefined) FL.push(ms - flA); flA = ms; if (dern > 4) { flFin = true; const a = [...FL].sort((x, y) => x - y), q = p => a[Math.floor(a.length * p)].toFixed(1); hero.dataset.fluide = `${a.length} images, médiane ${q(.5)} ms, p95 ${q(.95)} ms, max ${a[a.length - 1].toFixed(0)} ms, >25 ms : ${a.filter(x => x > 25).length}`; } }
  t0 ??= ms; const t = (ms - t0) / 1000 - .1 + SAUT; dern = t; const W = hero.clientWidth, H = hero.clientHeight, e = R ? 1 : frein(t / ARR), q = 1 - e, v = R ? 0 : Math.pow(1 - cl(t / ARR), 2.4); tx += (mx - tx) * .06;
  van.style.transform = q > .0005 ? `translateX(calc(${q * 110}vw + ${q * 60}%))` : `translateX(${tx * -6}px)`; // + 60 % de sa largeur : jamais visible avant de partir, même sur cellulaire const ray = RAY ||= van.offsetWidth * 52 / 1200 || 1; tours.forEach(r => r.style.transform = `rotate(${(q * 1.1 * innerWidth / ray * 57.2958).toFixed(2)}deg)`);
  const f = v * 26, fs = f.toFixed(1); if (fs !== FLOU) { FLOU = fs; $('flou').setAttribute('stdDeviation', `${fs} 0`); van.style.filter = f > .4 && !LEGER ? 'url(#vite)' : 'none'; }
  if (!R) {
    if (!pouss && t > STOP - .05) { pouss = true; poussiere(); }
    const b = t - STOP, pi = b > 0 ? Math.exp(-b * 4.6) * Math.sin(b * 12) : 0; if (b > 0 && b < 1.2) $('caisse').style.transform = `rotate(${-pi * 1.1}deg) translateY(${Math.abs(pi) * .7}%)`; else if (b >= 1.2 && etape < 1) { etape = 1; $('caisse').style.transform = ''; }
    $('phare').style.opacity = t < STOP ? .95 : t < STOP + .1 ? .2 : t < STOP + .25 ? 1 : t < STOP + .35 ? .25 : mel(1, .3, cl((t - STOP - .35) / .8));
    const o = cl((t - OUVRE) / .55), eo = o < .5 ? 4 * o * o * o : 1 - Math.pow(-2 * o + 2, 3) / 2; $('porte').style.transform = `translateX(${-87 * (1 - eo)}%)`;
    if (MODE === 'vol') for (; etape >= 1 && etape < 11 && t > D0 + (etape - 1) * PAS; etape++) lance(K[etape - 1], t, etape - 1);
    if (FLASH && !eclat && t > OUVRE + .52) { eclat = true; eclair(); }
    if (PIECES) {
      if (!eclat && t > OUVRE + .28) { eclat = true; $('lumiere').animate([{ opacity: 0 }, { opacity: .55, offset: .25 }, { opacity: .35, offset: .4 }, { opacity: .6, offset: .55 }, { opacity: .5 }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }); }
      for (; posees < PI.length && t > P0 + posees * PPAS; posees++) pose(PI[posees]);
    }
    if (!fini && n >= 10) { fini = true; if (!DEJA) secousse(1.8); $('cta').classList.add('appel'); }
    // les vignettes de verre et le pied entrent quand le camion s'arrête
    FI ??= [...document.querySelectorAll('.fiche')]; FI.forEach((x, i) => { const d = STOP + .1 + (i % 4) * .12; if (t > d && !x.classList.contains('vue')) { x.classList.add('vue'); setTimeout(() => x.classList.add('pose'), 1800); } });
    (CI ??= [...document.querySelectorAll('.choix .item')]).forEach((x, i) => t > STOP + .5 + (i % 4) * .12 && x.classList.add('vue'));
    V.forEach((x, i) => { if (t > STOP + .15 + i * .09 && !x.classList.contains('vue')) x.classList.add('vue'); });
    [['slogan', 1.55], ['cta', .15], ['tel', .28], ['f20', 1.75], ['f0', 1.85]].forEach(([id, d]) => t > d && $(id).classList.add('montre'));
    if (t > STOP + .3) $('sceau').classList.add('vue'); if (t > OUVRE + .9) $('collant').classList.add('colle');
    const na = Math.round(20 * out((t - STOP) / 1.4)); if (na !== NA) { NA = na; (ANS ??= [...document.querySelectorAll('[data-ans]')]).forEach(b => b.textContent = na); }
    if (V[0]) { const p = `translate(${tx * 10}px,${(mx * 0)}px)`; document.getElementById('infos').style.transform = W > 900 ? p : ''; }
  }
  if (!mo) return;
  fonds.forEach((o, i) => { const u = o.userData, z = 1 - u.z / mo.cam.position.z, l = W * z * 1.3; let x = ((u.x + 1) / 2 * l + t * 7) % l; /* l'arrière-plan dérive doucement, sans réagir à l'arrivée du camion */ if (x < 0) x += l; o.position.set(x - l / 2 - tx * 14, u.y * H / 2 * z + Math.sin(t * .6 + i) * 10, u.z); o.scale.setScalar(u.s * Math.max(W, 700) / 1.7 * z); o.rotation.set(Math.sin(t * .4 + i) * .25, t * .12 + i, 0); });
  traits.forEach((m, i) => { const s = .5 + (i * .37) % 1; m.material.opacity = 0; /* pas de traits de vitesse dans l'arrière-plan */ let x = (i * 397 + t * 2600 * s) % (W * 1.8); m.position.set(x - W * .9, ((i * .618) % 1 - .5) * H * 1.05, -40); m.scale.set(W * .38 * v * s + 1, 2 + (i % 3) * 1.6, 1); });
  for (let i = vols.length; i--;) {
    const w = vols[i], p = cl((t - w.t) / w.D), e = 1 - Math.pow(1 - p, 3), c = 1 - e, b = j => c * c * w.a[j] + 2 * c * e * w.q[j] + e * e * w.p[j];
    const dedans = cl((p - .8) / .2), s = mel(w.deb, w.fin, out(cl(p / .8))) * (1 - dedans * .28);
    w.o.position.set(b(0), b(1) - dedans * w.p[2] * .08, c * c * w.a[2] + 2 * c * e * w.q[2] - dedans * 40); w.o.scale.setScalar(s * w.u);
    w.o.rotation.set(.35 * c + w.r * .2 * c, w.c * .95 * c, w.c * .12 * c + w.r * .1 * c);
    if (p >= 1) { mo.sc.remove(w.o); vols.splice(i, 1); n++; maj(); secousse(.45); }
  }
  mo.rendre();
}
if (FLASH) { n = 10; $('vide').classList.add('net'); }
maj();
new ResizeObserver(() => { if (mo) mo.taille(); if (R) image(9000); }).observe(hero);
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; reveille(); } });
addEventListener('resize', () => { RAY = 0; reveille(); });
// Test de puissance (une demi-seconde, pendant que la page s'affiche) :
//  - appareil capable : animation complète (camion, chargement, objets 3D, flou de vitesse)
//  - appareil moyen : même animation, sans objets 3D en arrière-plan ni flou de vitesse
//  - appareil trop lent, économie de données ou 2G : page affichée directement, camion stationné et chargé
const sans3d = () => { mo = null; for (const id of ['c', 'fond']) $(id).style.display = 'none'; };
function statique() {
  DEJA = true; SAUT = 9; pouss = eclat = fini = true; n = 10; maj(); delete hero.dataset.charge; $('vide').classList.add('net'); $('lampe').style.opacity = .5; $('porte').style.transform = 'none'; sans3d();
  t0 = undefined; let k = 0; requestAnimationFrame(function b(m) { image(m); if (++k < 90) requestAnimationFrame(b); });
}
function lancer() {
  $('cta').classList.add('montre'); $('tel').classList.add('montre'); // le bouton n'attend jamais le test
  hero.dataset.perf = 'test';
  if (DEJA) { hero.dataset.perf = 'deja'; return boucle(); }
  const force = PQ.get('perf'); // pour les essais : ?perf=complet|leger|statique
  if (force === 'statique') { hero.dataset.perf = force; return statique(); }
  if (force === 'complet' || force === 'leger') { const fin = v => { LEGER = !v; if (LEGER) sans3d(); hero.dataset.perf = LEGER ? 'leger' : 'complet'; boucle(); }; return force === 'leger' ? fin(false) : charger3d().then(fin); }
  const N = navigator, cx = N.connection || {};
  if (cx.saveData || /2g/.test(cx.effectiveType || '')) { hero.dataset.perf = 'statique'; return statique(); }
  // carte graphique absente (rendu logiciel) : la 3D gèlerait l'écran, on passe directement à la version légère
  // (test fait sur une petite toile jetable : la librairie 3D n'est pas encore chargée)
  let logiciel = false, webgl = false, integre = false; try { const g = document.createElement('canvas').getContext('webgl'); if (g) { webgl = true; const x = g.getExtension('WEBGL_debug_renderer_info'); const rg = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; logiciel = /swiftshader|llvmpipe|software|basic render/i.test(rg); integre = /intel|radeon\(tm\) graphics|radeon graphics|vega \d|mali|adreno/i.test(rg); g.getExtension('WEBGL_lose_context')?.loseContext(); } } catch (e) { }
  // cellulaire : jamais d'objets 3D (même rendu qu'avant), donc rien à télécharger
  // carte graphique intégrée (portables Intel, AMD intégrée) : camion et animations sans objets 3D, toujours fluide
  LEGER = !webgl || logiciel || integre || hero.clientWidth <= 900 || (N.hardwareConcurrency || 8) <= 4 || (N.deviceMemory || 8) <= 4;
  const go = () => { hero.dataset.perf = LEGER ? 'leger' : 'complet'; t0 = undefined; boucle(); };
  // mesure : on ignore les premières images (préparation), puis on chronomètre jusqu'à 20 images (au plus 0,6 s)
  const sonder = (fin) => { const dts = []; let av, d0, s0, rech = 0; requestAnimationFrame(function sonde(m) {
    s0 ??= m;
    t0 = m; image(m); // rend la première image (camion encore hors écran) : mesure réaliste
    if (rech < 3 && m - s0 < 250) { rech++; av = m; return requestAnimationFrame(sonde); } // au plus 0,25 s de préparation
    d0 ??= m; dts.push(m - av); av = m;
    if (dts.length < 20 && m - d0 < 450) return requestAnimationFrame(sonde); // au plus 0,45 s de mesure
    dts.sort((a, b) => a - b); const med = dts[dts.length >> 1] ?? 99, p90 = dts[Math.floor(dts.length * .9)] ?? 99;
    hero.dataset.mesure = (hero.dataset.mesure ? hero.dataset.mesure + ' | ' : '') + (LEGER ? 'sans 3D : ' : 'avec 3D : ') + dts.length + ' images, médiane ' + med.toFixed(1) + ' ms, p90 ' + p90.toFixed(1) + ' ms';
    fin(dts.length >= 8 && med <= 21 && p90 <= 50, dts.length >= 6 && med <= 34); }); };
  // le camion part tout de suite (sans 3D) ; la 3D se télécharge pendant ce temps et apparaît en fondu dès qu'elle est prête,
  // puis on surveille la fluidité : si l'appareil peine, elle est retirée sans que le camion soit touché
  const peut3d = !LEGER; LEGER = true; sans3d();
  sonder((bon, passable) => {
    // appareil qui peine pendant le test : le camion arrive quand même (sans 3D) ; jamais de camion déjà stationné au chargement
    if (!passable) { LEGER = true; go(); return; }
    go(); if (!peut3d || !hero.isConnected) return;
    charger3d().then(v => {
      if (!v || !hero.isConnected) return;
      const c = $('c'), op = c.style.opacity || '.85'; c.style.display = ''; c.style.opacity = '0'; c.style.transition = 'opacity .9s ease';
      LEGER = false; hero.dataset.perf = 'complet'; requestAnimationFrame(() => requestAnimationFrame(() => { c.style.opacity = op; }));
      const dts = []; let av; requestAnimationFrame(function veille(m) { if (av !== undefined) dts.push(m - av); av = m; if (dts.length < 40) return requestAnimationFrame(veille);
        dts.sort((a, b) => a - b); const med = dts[20], p90 = dts[36]; hero.dataset.mesure = (hero.dataset.mesure || '') + ' | avec 3D : médiane ' + med.toFixed(1) + ' ms, p90 ' + p90.toFixed(1) + ' ms';
        if (med > 21 || p90 > 50) { c.style.opacity = '0'; setTimeout(() => { LEGER = true; sans3d(); hero.dataset.perf = 'leger'; }, 900); } });
    });
  });
}
// Départ : on attend que la photo du camion soit prête et que la page ait fini de se charger (au plus 2,5 s),
// sinon le camion roulerait pendant que le navigateur est occupé (saccades) ou arriverait sans image.
function quandPret(go) {
  let parti = false; const part = () => { if (parti || !hero.isConnected) return; parti = true; clearTimeout(lim); requestAnimationFrame(() => requestAnimationFrame(go)); };
  const lim = setTimeout(part, 2500);
  const img = $('im'), photo = img.complete && img.naturalWidth ? Promise.resolve() : (img.decode ? img.decode().catch(() => { }) : new Promise(ok => { img.onload = img.onerror = ok; }));
  const page = document.readyState === 'complete' ? Promise.resolve() : new Promise(ok => addEventListener('load', ok, { once: true }));
  Promise.all([photo, page]).then(() => ('requestIdleCallback' in window) ? requestIdleCallback(part, { timeout: 300 }) : setTimeout(part, 50));
}
if (R) { n = 10; maj(); $('porte').style.transform = 'none'; van.style.transform = 'none'; t0 = 0; image(9000); } else { $('cta').classList.add('montre'); $('tel').classList.add('montre'); quandPret(lancer); }
// Mesure des clics : chaque clic important est envoyé dans window.dataLayer (format Google Tag Manager / Google Analytics 4).
// Aucun outil n'est branché pour l'instant : sur le vrai site, il suffira d'ajouter GA4 (avec le consentement de la Loi 25).
const suivre = (nom, d) => { const e = { event: nom, ...d, langue: document.documentElement.lang }; (window.dataLayer ||= []).push(e); if (typeof window.gtag === 'function') window.gtag('event', nom, d); if (PQ.has('stats')) console.info('[stats]', e); };
if (!window.__ilrStats) { window.__ilrStats = 1; document.addEventListener('click', e => {
  const a = e.target.closest('a,button'); if (!a) return;
  const ou = a.closest('#haut .ligne') ? 'barre_du_haut' : a.closest('nav.mobile') ? 'menu_cellulaire' : a.closest('#haut, header') ? 'entete' : 'accueil';
  if (a.matches('a[href^="tel:"]')) suivre('clic_telephone', { endroit: ou });
  else if (a.matches('#cta, .mini, .mcta, a[href*="formulaire-de-ramassage"], a[href*="pick-up-form"]')) suivre('clic_ramassage', { endroit: a.id === 'cta' ? 'bouton_principal' : ou });
  else if (a.matches('.avis')) suivre('clic_avis_google', { endroit: ou });
  else if (a.closest('.langues')) suivre('changement_langue', { vers: a.textContent.trim().toLowerCase() });
}, { capture: true }); }

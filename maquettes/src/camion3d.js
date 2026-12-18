// Partie 3D du camion (objets flous de l'arrière-plan), chargée à part : seuls les ordinateurs qui l'affichent la téléchargent.
import * as T from 'three';
import { objet } from './objets.js';
import { monde, derriere } from './monde.js';
window.ILR3D = ({ $, hero, MODE }) => {
  const mo = monde($('c'), $('fond'), hero);
  if (MODE !== 'vol') { // rien ne vole devant le camion : une seule couche, floue, derrière tout, à demi-résolution
    const { gl, cam, sc } = mo, c = $('c'), f = $('fond'), op = getComputedStyle(f).opacity;
    f.style.display = 'none'; Object.assign(c.style, { zIndex: 0, filter: 'blur(5px)', opacity: op });
    mo.taille = function () { const W = this.W = hero.clientWidth, H = this.H = hero.clientHeight; gl.setPixelRatio(.5); gl.setSize(W, H, false); cam.aspect = W / H; cam.position.z = H / 2 / Math.tan(Math.PI / 12); cam.updateProjectionMatrix(); };
    mo.rendre = () => { cam.layers.set(1); gl.render(sc, cam); };
  }
  mo.taille();
  const fonds = [], traits = [], tel = hero.clientWidth <= 900;
  [['ecran', -.9, .55, .13], ['memoire', -.62, -.05, .1], ['carte', -.3, .86, .12], ['portable', .12, .6, .13], ['memoire', .42, .9, .1], ['disque', .6, .28, .12], ['video', .86, .62, .14], ['puce', .28, -.1, .08], ['routeur', .8, -.25, .13], ['clavier', .5, -.75, .12]].slice(0, tel ? 0 : 10).forEach(([k, x, y, s], i) => { const o = derriere(objet(k)); o.userData = { x, y, s, z: -260 - (i * 137) % 480 }; mo.sc.add(o); fonds.push(o); });
  for (let i = 0; i < 30; i++) { const m = derriere(new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: '#eafff0', transparent: true, depthWrite: false, toneMapped: false }))); mo.sc.add(m); traits.push(m); }
  return { mo, fonds, traits, objet, T: { Box3: T.Box3, Vector3: T.Vector3 } };
};

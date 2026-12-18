// Titre courbé en deux plans : « RECYCLAGE » géant derrière l'objet (h1), la suite devant (.suite).
// Chaque lettre est posée sur un arc de cercle.
import { MOTS } from './langue.js';
const c = document.createElement('canvas').getContext('2d'), LS = -.035;
const mesure = (t, s) => { c.font = `900 ${s}px Titre`; return c.measureText(t).width + t.length * LS * s; };
const CAP = .69; // hauteur des capitales
function pose(el, t, s, cx, y, R, sens, n0, vite) { // sens 1 : arche, -1 : sourire
  let x = -mesure(t, s) / 2, h = '';
  [...t].forEach((l, i) => {
    const av = mesure(t.slice(0, i + 1), s) - mesure(t.slice(0, i), s), a = (x + av / 2) / R; x += av;
    h += `<b style="font-size:${s}px;transform:translate(${cx + R * Math.sin(a)}px,${y + sens * (R - R * Math.cos(a))}px) translate(-50%,-${CAP * 100}%) rotate(${sens * a}rad)"><i style="--i:${n0 + i}${vite ? ';animation:none;opacity:1;transform:none' : ''}">${l}</i></b>`;
  });
  el.insertAdjacentHTML('beforeend', h);
}
export function grand({ dy = 0, large = .93, part = .235, R } = {}) { // renvoie la ligne de base et la hauteur des lettres au centre
  const hero = document.querySelector('.hero'), el = document.querySelector('h1 .geant'), W = hero.clientWidth, H = hero.clientHeight, tel = W <= 900, vite = el.childElementCount > 0;
  const s = Math.min(W * (tel ? .95 : large) / mesure(MOTS.grand, 1), H * part), y = (tel ? 112 + 18 : 112 + H * .03) + s * CAP + dy; el.innerHTML = '';
  pose(el, MOTS.grand, s, W / 2, y, R || W * (tel ? 1.5 : 1.85), 1, 0, vite); return { y, cap: s * CAP, s, W, H, tel };
}
export function suite({ cx, y, large, max = 60, sens = -1, R, lignes }) { // y : ligne de base au centre de la première ligne
  const el = document.querySelector('h1 .suite'), W = document.querySelector('.hero').clientWidth, vite = el.childElementCount > 0, T = lignes || MOTS.suite;
  const s = Math.min(max, large / Math.max(...T.map(t => mesure(t, 1)))); el.innerHTML = '';
  T.forEach((t, k) => pose(el, t, s, cx ?? W / 2, y + k * s * .98, R || W * 1.6, sens, 16 + k * 12, vite)); return s;
}
export const pret = () => Promise.all([document.fonts.load('900 100px Titre'), document.fonts.load('800 100px Poppins')]);

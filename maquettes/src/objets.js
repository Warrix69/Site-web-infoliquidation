// Appareils et matières modélisés en 3D (aucune photo). Chaque objet tient dans une boîte d'environ 1,6 unité.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const toile = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const P = o => new T.MeshPhysicalMaterial(o);
let M;
function mats() {
  let g = 11; const r = () => (g = (g * 16807) % 2147483647) / 2147483647;
  const carte = toile(512, 512, (x, w) => {
    x.fillStyle = '#0a5a2a'; x.fillRect(0, 0, w, w); x.lineWidth = 2.5; x.lineJoin = 'round';
    for (let i = 0; i < 190; i++) {
      let X = Math.round(r() * 42) * 12, Y = Math.round(r() * 42) * 12, d = Math.floor(r() * 8); x.strokeStyle = r() < .3 ? '#3fbf68' : '#16803c'; x.beginPath(); x.moveTo(X, Y); const a0 = [X, Y];
      for (let j = 0; j < 3; j++) { const l = (1 + Math.floor(r() * 5)) * 12, a = d * Math.PI / 4; X += Math.cos(a) * l; Y += Math.sin(a) * l; x.lineTo(X, Y); d += r() < .5 ? 1 : -1; }
      x.stroke(); x.fillStyle = '#d8b65a'; for (const [p, q] of [a0, [X, Y]]) { x.beginPath(); x.arc(p, q, 3.4, 0, 7); x.fill(); }
    }
  });
  const ecran = toile(640, 400, (x, w, h) => { // fond d'écran vert, vagues de lumière
    const f = x.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#003d18'); f.addColorStop(.5, '#00a83c'); f.addColorStop(1, '#00f060'); x.fillStyle = f; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, h * (.42 + k * .1) + Math.sin(i / (90 + k * 14) + k * 1.1) * (46 - k * 4)); x.lineTo(w, h); x.fillStyle = `rgba(${k % 2 ? '190,255,205' : '0,70,28'},.17)`; x.fill(); }
  });
  M = {
    alu: P({ color: '#dfe4e2', metalness: 1, roughness: .27 }), aluF: P({ color: '#8d9492', metalness: 1, roughness: .4 }), chrome: P({ color: '#f5f8f6', metalness: 1, roughness: .045 }),
    noir: P({ color: '#16191a', metalness: .45, roughness: .38, clearcoat: .35, clearcoatRoughness: .3 }), touche: P({ color: '#1d2122', roughness: .5 }), verre: P({ color: '#050706', roughness: .06, clearcoat: 1 }),
    cuivre: P({ color: '#f08a4b', metalness: 1, roughness: .2 }), or: P({ color: '#ffcf5c', metalness: 1, roughness: .22 }),
    carte: P({ map: carte, roughness: .38, clearcoat: .6, clearcoatRoughness: .25 }), vert: P({ color: '#0b6b33', roughness: .38, clearcoat: .6 }), puce: P({ color: '#111414', roughness: .42, clearcoat: .25 }),
    blanc: P({ color: '#f2f5f3', roughness: .4 }), led: new T.MeshBasicMaterial({ color: '#35ff7a' }), ecran: new T.MeshBasicMaterial({ map: ecran, toneMapped: false }), lentille: P({ color: '#0a1a2a', roughness: .03, clearcoat: 1, metalness: .4 })
  };
}
const bo = (g, w, h, d, r, m, x = 0, y = 0, z = 0) => { const e = new T.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m); e.position.set(x, y, z); g.add(e); return e; };
const cy = (g, r, h, m, x, y, z, s = 48) => { const e = new T.Mesh(new T.CylinderGeometry(r, r, h, s), m); e.rotation.x = Math.PI / 2; e.position.set(x, y, z); g.add(e); return e; };
const pl = (g, w, h, m, x, y, z) => { const e = new T.Mesh(new T.PlaneGeometry(w, h), m); e.position.set(x, y, z); g.add(e); return e; };
const serie = (g, geo, m, pos) => { const e = new T.InstancedMesh(geo, m, pos.length), k = new T.Matrix4(); pos.forEach((p, i) => { k.makeScale(p[3] || 1, p[4] || 1, 1); k.setPosition(p[0], p[1], p[2]); e.setMatrixAt(i, k); }); e.frustumCulled = false; g.add(e); return e; };
const touches = (g, w, h, cols, rangs, z) => { const p = [], a = w / cols, b = h / rangs; for (let j = 0; j < rangs; j++) for (let i = 0; i < cols; i++) { if (j === 0 && i > 3 && i < cols - 4) { if (i === 4) p.push([0, -h / 2 + b / 2, z, cols - 8, 1]); continue; } p.push([-w / 2 + a * (i + .5), -h / 2 + b * (j + .5), z]); } return serie(g, new RoundedBoxGeometry(a * .84, b * .82, .035, 2, .012), M.touche, p); };

export const MODELES = {
  portable(g) { // ouvert, vu de trois quarts
    const s = new T.Group(); bo(s, 1.6, 1.08, .06, .03, M.alu); const k = new T.Group(); k.position.y = .16; s.add(k); bo(k, 1.42, .56, .01, .004, M.noir, 0, 0, .029); touches(k, 1.38, .52, 14, 5, .04);
    bo(s, .52, .3, .01, .004, M.aluF, 0, -.33, .028); const c = new T.Group(); c.position.set(0, .54, .03); c.rotation.x = 1.22; s.add(c);
    bo(c, 1.6, 1.06, .035, .016, M.alu, 0, .53, 0); pl(c, 1.54, 1, M.verre, 0, .53, .019); pl(c, 1.47, .92, M.ecran, 0, .54, .021); s.rotation.x = -1.12; s.position.y = -.36; g.add(s); g.userData.pose = [.06, -.5, .05];
  },
  ecran(g) { bo(g, 1.72, 1.02, .07, .03, M.noir, 0, .2, 0); pl(g, 1.64, .93, M.ecran, 0, .21, .037); bo(g, .2, .5, .05, .02, M.alu, 0, -.4, -.06); bo(g, .66, .035, .42, .015, M.alu, 0, -.64, 0); g.userData.pose = [.08, .48, -.03]; },
  disque(g) { // boîtier ouvert : plateau miroir et bras de lecture
    bo(g, 1.06, 1.5, .2, .05, M.alu); bo(g, .97, 1.4, .02, .009, M.puce, 0, 0, .097); cy(g, .455, .02, M.chrome, 0, .2, .122, 96); cy(g, .13, .035, M.aluF, 0, .2, .13); cy(g, .085, .05, M.chrome, 0, .2, .132);
    for (let i = 0; i < 6; i++) cy(g, .014, .06, M.puce, Math.cos(i * 1.047) * .1, .2 + Math.sin(i * 1.047) * .1, .13, 10);
    const a = new T.Group(); a.position.set(.3, -.46, .15); a.rotation.z = .42; g.add(a); cy(a, .1, .07, M.alu, 0, 0, 0); cy(a, .05, .09, M.chrome, 0, 0, 0); const b = new T.Shape(); b.moveTo(-.075, 0); b.lineTo(-.018, .72); b.lineTo(.018, .72); b.lineTo(.075, 0); a.add(new T.Mesh(new T.ExtrudeGeometry(b, { depth: .018, bevelSize: .004, bevelThickness: .004 }), M.alu)); bo(a, .05, .07, .02, .006, M.puce, 0, .73, .01);
    bo(g, .42, .34, .06, .02, M.aluF, -.2, -.5, .11); bo(g, .3, .22, .02, .01, M.cuivre, -.2, -.5, .145); for (const [x, y] of [[-.46, .68], [.46, .68], [-.46, -.68], [.46, -.68], [.46, 0], [-.46, -.1]]) cy(g, .032, .03, M.chrome, x, y, .1, 20); g.userData.pose = [-.5, .42, .2];
  },
  memoire(g) { // barrette de mémoire
    bo(g, 1.9, .46, .035, .012, M.vert); for (let i = 0; i < 8; i++) bo(g, .165, .24, .05, .012, M.puce, -.78 + i * .205 + (i > 3 ? .12 : 0), .03, .03); for (let i = 0; i < 8; i++) bo(g, .165, .24, .05, .012, M.puce, -.78 + i * .205 + (i > 3 ? .12 : 0), .03, -.03);
    const p = []; for (let i = 0; i < 52; i++) if (i < 24 || i > 26) p.push([-.92 + i * .0361, -.185, 0]); serie(g, new T.BoxGeometry(.025, .075, .04), M.or, p); serie(g, new T.BoxGeometry(.03, .016, .05), M.or, Array.from({ length: 24 }, (_, i) => [-.86 + i * .075, .185, 0])); g.userData.pose = [-.25, .5, .32];
  },
  puce(g) { // processeur
    bo(g, 1.2, 1.2, .06, .02, M.vert); bo(g, .9, .9, .07, .03, M.alu, 0, 0, .06); bo(g, .74, .74, .04, .02, M.alu, 0, 0, .1); const p = []; for (let i = 0; i < 18; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = -.5 + i / 17; p.push([a ? a * .54 : q, b ? b * .54 : q, .033]); } serie(g, new T.BoxGeometry(.03, .03, .02), M.or, p);
    const q = []; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) q.push([-.52 + i * .0693, -.52 + j * .0693, -.05]); serie(g, new T.BoxGeometry(.03, .03, .05), M.or, q); g.userData.pose = [-.6, .55, .25];
  },
  cuivre(g) { // bobine de fil
    const N = 2200, tours = 21, v = []; for (let i = 0; i <= N; i++) { const t = i / N, a = t * tours * Math.PI * 2, n = Math.floor(t * tours), k = (n * .618) % 1 * 6.283 + a * .07, e = .13 * Math.sqrt((n * .37) % 1 + .12); v.push(new T.Vector3(Math.cos(a) * (.62 + Math.cos(k) * e), Math.sin(a) * (.62 + Math.cos(k) * e), Math.sin(k) * e * 1.25)); }
    g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(v), 2000, .026, 8), M.cuivre)); for (const a of [.5, 2.6, 4.7]) { const t = new T.Mesh(new T.TorusGeometry(.17, .022, 8, 32), M.cuivre); t.scale.set(1, 1.12, 1); t.position.set(Math.cos(a) * .62, Math.sin(a) * .62, 0); t.rotation.set(Math.PI / 2, 0, 0); t.rotation.order = 'ZXY'; t.rotation.z = a; g.add(t); } g.userData.pose = [-.95, .12, .25];
  },
  telephone(g) { // dos en verre
    bo(g, .78, 1.6, .09, .04, M.alu); bo(g, .755, 1.575, .1, .045, M.verre); bo(g, .36, .4, .03, .014, M.noir, -.17, .54, .058); for (const [x, y] of [[-.25, .63], [-.25, .45], [-.09, .54]]) { cy(g, .072, .03, M.chrome, x, y, .078, 32); cy(g, .058, .034, M.lentille, x, y, .08, 32); } cy(g, .022, .02, M.blanc, -.07, .67, .07, 16); g.userData.pose = [-.2, -.55, .22];
  },
  carte(g) { // carte mère
    bo(g, 1.5, 1.5, .035, .012, M.carte); bo(g, .44, .44, .05, .02, M.alu, -.12, .24, .035); bo(g, .32, .32, .05, .02, M.chrome, -.12, .24, .055); const f = []; for (let i = 0; i < 10; i++) f.push([-.6 + i * .026, .3, .1]); serie(g, new T.BoxGeometry(.012, .5, .16), M.alu, f); for (let i = 0; i < 4; i++) bo(g, .05, .8, .07, .015, i % 2 ? M.noir : M.blanc, .34 + i * .085, .25, .045);
    for (let i = 0; i < 3; i++) bo(g, .9, .05, .07, .015, M.noir, -.22, -.24 - i * .17, .045); bo(g, .3, .3, .07, .02, M.alu, .42, -.46, .05); for (let i = 0; i < 9; i++) { cy(g, .035, .1, M.chrome, -.42 + i * .085, .6, .06, 20); } for (let i = 0; i < 4; i++) bo(g, .14, .16, .16, .015, M.alu, -.68 + (i % 2) * .0, .62 - i * .2, .09); for (let i = 0; i < 12; i++) bo(g, .07, .05, .03, .008, M.puce, -.6 + (i * .37) % 1.2, -.08 - (i % 3) * .02, .03); g.userData.pose = [-.55, .5, .12];
  },
  video(g) { // carte graphique à deux ventilateurs
    bo(g, 1.9, .86, .24, .06, M.noir); bo(g, 1.8, .1, .02, .009, M.led, 0, .0, -.2); bo(g, 1.84, .8, .03, .012, M.vert, 0, 0, -.14); bo(g, .05, 1, .34, .02, M.alu, -.97, 0, 0);
    for (const x of [-.45, .47]) { cy(g, .37, .03, M.puce, x, 0, .115); const t = new T.Mesh(new T.TorusGeometry(.365, .018, 12, 64), M.alu); t.position.set(x, 0, .13); g.add(t); const v = new T.Group(); v.position.set(x, 0, .14); g.add(v); (g.userData.vent ||= []).push(v); for (let i = 0; i < 9; i++) { const p = new T.Mesh(new RoundedBoxGeometry(.11, .26, .012, 2, .005), M.touche), a = i * Math.PI * 2 / 9; p.position.set(Math.cos(a) * .21, Math.sin(a) * .21, 0); p.rotation.set(0, 0, a - Math.PI / 2 + .35); p.rotateY(.5); v.add(p); } cy(v, .09, .05, M.alu, 0, 0, .01); }
    const p = []; for (let i = 0; i < 30; i++) p.push([-.3 + i * .026, -.46, -.14]); serie(g, new T.BoxGeometry(.018, .09, .035), M.or, p); g.userData.pose = [-.28, .5, .16];
  },
  routeur(g) { // commutateur réseau
    bo(g, 1.8, .36, .95, .04, M.noir); const a = [], b = []; for (let i = 0; i < 10; i++) for (const y of [.07, -.08]) { a.push([-.6 + i * .135, y, .476]); b.push([-.64 + i * .135, y + .055, .49]); } serie(g, new T.BoxGeometry(.105, .09, .02), M.alu, a.map(p => [p[0], p[1], .47])); serie(g, new T.BoxGeometry(.082, .066, .03), M.verre, a); serie(g, new T.BoxGeometry(.02, .012, .01), M.led, b); bo(g, .1, .1, .02, .009, M.led, -.8, 0, .474).scale.set(.4, .4, 1); g.userData.pose = [.42, .5, -.05];
  },
  clavier(g) { bo(g, 1.95, .68, .07, .03, M.alu); touches(g, 1.86, .6, 17, 5, .05); g.userData.pose = [-.75, .3, .12]; },
  alu(g) { // lingots d'aluminium
    const s = new T.Shape(); s.moveTo(-.22, 0); s.lineTo(.22, 0); s.lineTo(.16, .2); s.lineTo(-.16, .2); s.closePath(); const geo = new T.ExtrudeGeometry(s, { depth: 1.2, bevelSize: .025, bevelThickness: .03, bevelSegments: 4 }); geo.translate(0, 0, -.6); for (const [x, y] of [[-.27, -.28], [.27, -.28], [0, -.02]]) { const e = new T.Mesh(geo, M.alu); e.position.set(x, y, 0); g.add(e); } g.userData.pose = [.42, .75, 0];
  }
};
export function objet(nom) { if (!M) mats(); const p = new T.Group(), g = new T.Group(); MODELES[nom](g); g.rotation.set(...g.userData.pose); p.add(g); p.userData.vent = g.userData.vent; return p; }
// Studio : pièce verte, grandes boîtes à lumière blanches. Les métaux reflètent donc la couleur du site.
export function studio(gl) {
  const s = new T.Scene(), m = (c, i) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide });
  const d = toile(8, 256, (x, w, h) => { const f = x.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#ffffff'); f.addColorStop(.36, '#c4d9cc'); f.addColorStop(.52, '#4f8a66'); f.addColorStop(.62, '#0f5a2b'); f.addColorStop(1, '#04802f'); x.fillStyle = f; x.fillRect(0, 0, w, h); });
  s.add(new T.Mesh(new T.SphereGeometry(20, 32, 32), new T.MeshBasicMaterial({ map: d, side: T.BackSide })));
  const p = (w, h, x, y, z, c, i) => { const e = new T.Mesh(new T.PlaneGeometry(w, h), m(c, i)); e.position.set(x, y, z); e.lookAt(0, 0, 0); s.add(e); };
  p(12, 7, -3, 12, 5, '#ffffff', 7); p(3, 13, -13, 2, 5, '#ffffff', 8); p(2, 12, 13, 1, 4, '#eafff0', 9); p(9, 3, 4, 3, 15, '#ffffff', 2.4); p(16, 6, 0, -12, 2, '#00ff66', 1.6); p(10, 8, 0, 2, -14, '#7dffa6', 1.5); p(6, 5, 4, 10, -8, '#ffffff', 5);
  const e = new T.PMREMGenerator(gl); return e.fromScene(s, .015).texture;
}

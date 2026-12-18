// Rendu commun : une couche nette devant le titre, une couche floue (profondeur de champ) derrière.
import * as T from 'three';
import { studio } from './objets.js';
export const cl = x => Math.max(0, Math.min(1, x)), ss = T.MathUtils.smoothstep, mel = T.MathUtils.lerp;
export const out = x => 1 - Math.pow(1 - cl(x), 4), expo = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * cl(x));
export const halo = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(220,255,230,.55)'); g.addColorStop(1, 'rgba(120,255,160,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); };
export const derriere = o => (o.traverse(e => e.layers.set(1)), o);
export function monde(toile, fond, hero) {
  const gl = new T.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, powerPreference: 'high-performance' }), sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 10, 9000), f2 = fond.getContext('2d'), E = .45;
  const pr = Math.min(devicePixelRatio, 1.75); gl.setPixelRatio(pr); gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.02; sc.environment = studio(gl); sc.environmentIntensity = .9;
  const l = new T.DirectionalLight('#fff', 1.6); l.position.set(-300, 500, 700); l.layers.enableAll(); sc.add(l);
  const copie = (ctx, w, h, W, H) => { const c = gl.domElement; ctx.clearRect(0, 0, W, H); ctx.drawImage(c, 0, c.height - h * pr, w * pr, h * pr, 0, 0, W, H); };
  return {
    gl, sc, cam, W: 0, H: 0,
    taille() { const W = this.W = hero.clientWidth, H = this.H = hero.clientHeight; gl.setSize(W, H, false); cam.aspect = W / H; cam.position.z = H / 2 / Math.tan(Math.PI / 12); cam.updateProjectionMatrix(); fond.width = W * E; fond.height = H * E; },
    rendre() { const { W, H } = this; cam.layers.set(1); gl.setViewport(0, 0, W * E, H * E); gl.render(sc, cam); copie(f2, W * E, H * E, fond.width, fond.height); cam.layers.set(0); gl.setViewport(0, 0, W, H); gl.render(sc, cam); },
    vignette(o, cv) { const s = new T.Scene(), c = new T.PerspectiveCamera(22, cv.width / cv.height, .1, 50); c.position.z = 3.7; s.environment = sc.environment; const l = new T.DirectionalLight('#fff', 2.4); l.position.set(-1, 2, 3); s.add(o, l); const w = cv.width / pr, h = cv.height / pr; gl.setViewport(0, 0, w, h); gl.render(s, c); copie(cv.getContext('2d'), w, h, cv.width, cv.height); s.remove(o); }
  };
}

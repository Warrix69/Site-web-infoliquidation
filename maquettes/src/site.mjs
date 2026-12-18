// node maquettes/src/site.mjs : exporte le landing du camion (maquettes/src/camion.html) vers le vrai site Next.js.
//  - src/components/home/camion/hero-html.ts : le HTML du héros, en français et en anglais (sans l'en-tête : le site a le sien)
//  - src/components/home/camion/camion.css    : le CSS, limité à .hero pour ne rien changer au reste du site
//  - public/landing/ : le script, la partie 3D (chargée seulement par les ordinateurs qui l'affichent), les images et la police du titre
import { readFileSync as r, writeFileSync as w, mkdirSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildSync } from 'esbuild';
import postcss from 'postcss';
const D = dirname(fileURLToPath(import.meta.url)), ROOT = join(D, '..', '..'), PUB = join(ROOT, 'public', 'landing'), CMP = join(ROOT, 'src', 'components', 'home', 'camion');
for (const d of [PUB, join(PUB, 'img'), join(PUB, 'fonts'), CMP]) mkdirSync(d, { recursive: true });
const V = Date.now().toString(36); // version : force le rechargement du script après chaque mise à jour
const src = r(join(D, 'camion.html'), 'utf8'), T = JSON.parse(r(join(D, 'traductions.json'), 'utf8'));

// 1. CSS : base.css + styles de la page, tout ramené sous .hero
let css = [...src.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n')
  .replace('{{css}}', r(join(D, 'base.css'), 'utf8')).replace(/\{\{poppins\}\}/g, '')
  .replace(/\{\{font:(\w+)\}\}/g, (_, f) => { copyFileSync(join(D, 'fonts', f + '.woff2'), join(PUB, 'fonts', f + '.woff2')); return `/landing/fonts/${f}.woff2`; })
  .replace(/\{\{img:([\w-]+)\}\}/g, (_, n) => { copyFileSync(join(D, 'img', n + '.webp'), join(PUB, 'img', n + '.webp')); return `/landing/img/${n}.webp`; })
  .replace(/Poppins/g, 'var(--font-space-grotesk),Poppins'); // le site charge déjà Poppins (next/font)
const portee = sel => sel.split(',').map(s => { s = s.trim(); if (/^(html|body|:root)$/.test(s)) return '.hero'; if (/^(html|body)\s/.test(s)) return s.replace(/^(html|body)\s+/, '.hero '); return s.startsWith('.hero') ? s : '.hero ' + s; }).join(',');
const root = postcss.parse(css);
root.walkRules(rule => { if (rule.parent?.type === 'atrule' && /keyframes/.test(rule.parent.name)) return; rule.selector = portee(rule.selector); });
// le reset du site (Tailwind) limite la largeur des images : la maquette en a besoin (roues découpées dans la photo)
w(join(CMP, 'camion.css'), '/* Généré par maquettes/src/site.mjs : ne pas modifier ici, modifier la maquette puis relancer. */\n' + root.toString() + '\n.hero img,.hero svg,.hero canvas{max-width:none}.hero img{height:auto}\n');

// 2. HTML du héros (sans en-tête), traduit
let main = src.slice(src.indexOf('<main class="hero">'), src.indexOf('</main>') + 7).replace('{{entete}}', '')
  .replace(/\{\{img:([\w-]+)\}\}/g, (_, n) => { copyFileSync(join(D, 'img', n + '.webp'), join(PUB, 'img', n + '.webp')); return `/landing/img/${n}.webp`; })
  .replace(/\{\{dix\}\}/g, '<i></i>'.repeat(10));
if (/\{\{/.test(main)) throw new Error('gabarit non remplacé : ' + main.match(/\{\{[^}]*\}\}/)[0]);
main = main.replace('<main class="hero">', '<section class="hero" aria-label="Info Liquidation Recycle">').replace(/<\/main>$/, '</section>');
const en = main.replace(/>([^<>]+)</g, (m, t) => { const k = t.trim(); return T[k] ? '>' + t.replace(k, T[k]) + '<' : m; })
  .replace(/(aria-label|alt|title)="([^"]+)"/g, (m, a, v) => T[v] ? `${a}="${T[v]}"` : m);
const cta = { fr: '/formulaire-de-ramassage', en: '/en/pick-up-form' };
const html = { fr: main, en }; for (const l of ['fr', 'en']) html[l] = html[l].replace('id="cta" href="#"', `id="cta" href="${cta[l]}"`) + `<script src="/landing/camion.js?v=${V}"></script>`;
w(join(CMP, 'hero-html.ts'), `// Généré par maquettes/src/site.mjs : ne pas modifier ici, modifier la maquette puis relancer.\nexport const HERO_SCRIPT = "/landing/camion.js?v=${V}";\nexport const HERO_HTML: Record<"fr" | "en", string> = ${JSON.stringify(html)};\n`);

// 3. Scripts
const js = (entree, nom) => { const t = buildSync({ entryPoints: [join(D, entree)], bundle: true, minify: true, write: false, format: 'iife', legalComments: 'none', charset: 'utf8', define: { __SITE__: 'true' } }).outputFiles[0].text; w(join(PUB, nom), t); console.log(nom, Math.round(t.length / 1024) + ' Ko'); };
w(join(D, '_site-entree.js'), "import './titre.js';\nimport './camion.js';\n");
js('_site-entree.js', 'camion.js'); js('camion3d.js', 'camion-3d.js');
console.log('héros', Math.round(main.length / 1024) + ' Ko, css', Math.round(root.toString().length / 1024) + ' Ko');

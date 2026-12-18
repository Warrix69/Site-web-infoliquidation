import T from './traductions.json';
// Version anglaise : ?lang=en, ou le bouton FR/EN de l'en-tête (le choix est gardé pour les visites suivantes).
// Les textes viennent des traductions officielles du site (src/messages/en.json) quand elles existent.
const Q = new URLSearchParams(location.search);
let L = Q.get('lang'); if (__SITE__) L = document.documentElement.lang.startsWith('en') ? 'en' : 'fr'; else try { if (L) localStorage.setItem('ilr-langue', L); else L = localStorage.getItem('ilr-langue'); } catch (e) { }
export const EN = L === 'en';
export const MOTS = EN ? { grand: 'RECYCLING', suite: ['COMPUTER & ELECTRONICS'], suiteTel: ['COMPUTER', '& ELECTRONICS'] } : { grand: 'RECYCLAGE', suite: ['INFORMATIQUE ET ÉLECTRONIQUE'], suiteTel: ['INFORMATIQUE', 'ET ÉLECTRONIQUE'] };

if (EN && !__SITE__) { // sur le vrai site, le texte arrive déjà traduit
  document.documentElement.lang = 'en-CA'; document.title = 'Mockup 2: the truck | Info Liquidation Recycle';
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const v = n.nodeValue, t = v.trim(); if (T[t]) n.nodeValue = v.replace(t, T[t]); }
  document.querySelectorAll('[aria-label],[alt],[title]').forEach(e => ['aria-label', 'alt', 'title'].forEach(a => { const v = e.getAttribute(a); if (v && T[v]) e.setAttribute(a, T[v]); }));
}
// bouton FR / EN de l'en-tête
if (!__SITE__) document.querySelectorAll('.langues button').forEach(b => {
  const l = b.textContent.trim().toLowerCase(); if (l === (EN ? 'en' : 'fr')) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  b.addEventListener('click', () => { if (l === (EN ? 'en' : 'fr')) return; try { localStorage.setItem('ilr-langue', l); } catch (e) { } const u = new URL(location.href); u.searchParams.set('lang', l); setTimeout(() => location.assign(u), 60); });
});

import "./camion.css";
import { HERO_HTML } from "./hero-html";
import { CamionRelance } from "./CamionRelance";

/**
 * Héros de l'accueil : le camion qui arrive et se charge (landing validé par le client le 2026-12-18).
 * Le HTML, le CSS et le script sont générés depuis la maquette par `node maquettes/src/site.mjs`.
 * Au premier chargement, le script part dès que le héros est lu (avant l'affichage, comme dans la maquette) ;
 * en navigation interne, CamionRelance le relance.
 */
export function CamionHero({ locale }: { locale: "fr" | "en" }) {
  return (
    <>
      <link rel="preload" href="/landing/fonts/titre.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <link rel="preload" href="/landing/img/camion-base.webp" as="image" fetchPriority="high" />
      <div className="contents" dangerouslySetInnerHTML={{ __html: HERO_HTML[locale] }} />
      <CamionRelance />
    </>
  );
}

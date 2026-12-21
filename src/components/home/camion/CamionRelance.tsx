"use client";

import { useEffect } from "react";
import { HERO_SCRIPT } from "./hero-html";

/** En navigation interne (sans rechargement), le script du héros n'est pas exécuté par le navigateur : on le relance. */
export function CamionRelance() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>("section.hero");
    if (!hero || hero.dataset.lance || hero.dataset.perf) return; // déjà lancé au chargement de la page
    const s = document.createElement("script");
    s.src = HERO_SCRIPT;
    document.body.append(s);
    return () => s.remove();
  }, []);
  return null;
}

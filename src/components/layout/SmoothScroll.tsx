"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * Défilement lissé (Lenis) pour la souris et le pavé tactile d'ordinateur.
 * Le tactile garde le défilement natif ; désactivé en mouvement réduit.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1
    });
    window.__lenis = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, []);

  // Changement de page : Lenis gardait l'ancienne position (on arrivait en bas de la nouvelle page).
  // On repart en haut, sauf si le lien vise une ancre (#section).
  useEffect(() => {
    if (window.location.hash) return;
    window.__lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  // Lien vers la page où l'on est déjà (logo, « Accueil ») : remonter tout en haut
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== window.location.origin) return;
      if (a.hash || a.pathname.replace(/\/$/, "") !== window.location.pathname.replace(/\/$/, "")) return;
      if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1 });
      else window.scrollTo({ top: 0, behavior: "smooth" });
    };
    // phase de capture : le lien de Next annule l'événement avant qu'il arrive au document
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}

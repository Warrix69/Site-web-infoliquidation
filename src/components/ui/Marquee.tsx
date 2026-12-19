"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type MarqueeProps = {
  children: ReactNode;
  label?: string;
  className?: string;
  /** Défile vers la droite au lieu de la gauche. */
  reverse?: boolean;
};

const BASE_SPEED = 38; // px/s

/**
 * Ruban infini qui défile seul, à vitesse constante (il ne réagit plus au défilement de la page).
 * Se met en pause au survol ; en mouvement réduit, il devient une rangée
 * qu'on fait défiler soi-même.
 */
export function Marquee({ children, label, className, reverse = false }: MarqueeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const halfRef = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const half = halfRef.current;
    if (!root || !track || !half) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      return;
    }

    let x = 0;
    const dir = reverse ? 1 : -1;
    let lastT = performance.now();
    let raf = 0;
    let visible = false;
    let hover = false;

    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - lastT) / 1000);
      lastT = t;
      const width = half.offsetWidth + 16;
      const speed = hover ? 0 : BASE_SPEED;
      x += dir * speed * dt;
      if (width > 0) {
        if (x <= -width) x += width;
        if (x > 0) x -= width;
      }
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      raf = visible ? requestAnimationFrame(loop) : 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        lastT = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(root);
    const enter = () => (hover = true);
    const leave = () => (hover = false);
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("focusin", enter);
    root.addEventListener("focusout", leave);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("focusin", enter);
      root.removeEventListener("focusout", leave);
    };
  }, [reverse]);

  return (
    <div
      ref={rootRef}
      className={`relative ${still ? "overflow-x-auto" : "overflow-hidden"} ${className ?? ""}`}
      role="marquee"
      aria-label={label}
    >
      <div ref={trackRef} className="flex w-max items-center gap-4 will-change-transform">
        <div ref={halfRef} className="flex items-center gap-4">
          {children}
        </div>
        {!still && (
          <div className="flex items-center gap-4" aria-hidden="true" inert>
            {children}
          </div>
        )}
      </div>
    </div>
  );
}

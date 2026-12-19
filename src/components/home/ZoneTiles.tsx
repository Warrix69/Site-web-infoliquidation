"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { MapPin } from "lucide-react";

export type ZoneTile = { name: string; note: string; cities: string[] };

/**
 * Les 4 zones desservies : les cases apparaissent l'une après l'autre au rythme du défilement ;
 * au survol (ou toujours, sur cellulaire), chaque case montre quelques villes sur une ligne.
 */
export function ZoneTiles({ tiles }: { tiles: ZoneTile[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "end 0.6"] });
  return (
    <ul ref={ref} className="grid grid-cols-2 gap-3 sm:gap-4">
      {tiles.map((z, i) => (
        <Tile key={z.name} z={z} i={i} progress={scrollYProgress} still={!!reduce} />
      ))}
    </ul>
  );
}

function Tile({ z, i, progress, still }: { z: ZoneTile; i: number; progress: MotionValue<number>; still: boolean }) {
  const start = i * 0.18;
  const range = [start, start + 0.45];
  const opacity = useTransform(progress, range, [0, 1]);
  const y = useTransform(progress, range, [36, 0]);
  const scale = useTransform(progress, range, [0.94, 1]);
  return (
    <motion.li
      style={still ? undefined : { opacity, y, scale }}
      className="group relative flex min-h-36 flex-col justify-between overflow-hidden rounded-2xl bg-paper p-5 text-ink transition-[background-color,color] duration-300 hover:bg-ink hover:text-paper sm:min-h-40"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sand text-emerald transition-colors duration-300 group-hover:bg-lime group-hover:text-ink">
          <MapPin className="h-4 w-4" aria-hidden="true" />
        </span>
        {z.note && (
          <span className="rounded-full bg-emerald/10 px-2.5 py-1 text-xs font-semibold text-emerald group-hover:bg-lime/15 group-hover:text-lime">
            {z.note}
          </span>
        )}
      </div>
      <div className="min-w-0">
        <p className="font-display text-lg font-bold leading-tight sm:text-xl">{z.name}</p>
        {z.cities.length > 0 && (
          <p className="mt-1 truncate text-xs text-moss transition-opacity duration-300 group-hover:text-paper/70 lg:opacity-0 lg:group-hover:opacity-100">
            {z.cities.slice(0, 3).join(", ")}
          </p>
        )}
      </div>
    </motion.li>
  );
}

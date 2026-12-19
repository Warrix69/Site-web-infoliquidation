"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MapPin } from "lucide-react";

export type ZoneTile = { name: string; note: string; cities: string[] };

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Les 4 zones desservies : les cases arrivent l'une après l'autre ; au survol (ou toujours, sur cellulaire),
 * chaque case montre ses villes.
 */
export function ZoneTiles({ tiles }: { tiles: ZoneTile[] }) {
  const reduce = useReducedMotion();
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4">
      {tiles.map((z, i) => (
        <motion.li
          key={z.name}
          initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: EASE, delay: i * 0.1 }}
          className="group relative flex min-h-36 flex-col justify-between overflow-hidden rounded-2xl bg-paper p-5 text-ink transition-[background-color,color,transform] duration-300 hover:-translate-y-1 hover:bg-ink hover:text-paper sm:min-h-40"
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
          <div>
            <p className="font-display text-lg font-bold leading-tight sm:text-xl">{z.name}</p>
            {z.cities.length > 0 && (
              <p className="mt-1 text-xs leading-snug text-moss transition-[opacity,max-height] duration-500 group-hover:text-paper/70 lg:max-h-0 lg:opacity-0 lg:group-hover:max-h-16 lg:group-hover:opacity-100">
                {z.cities.join(", ")}
              </p>
            )}
          </div>
        </motion.li>
      ))}
    </ul>
  );
}

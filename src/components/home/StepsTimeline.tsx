"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring
} from "framer-motion";
import { ArrowRight, CalendarCheck, Check, ClipboardList, Truck } from "lucide-react";
import { Link } from "@/i18n/navigation";

export type StepItem = { title: string; line: string };
export type StepsMock = {
  rows: string[];
  items: string;
  minimum: string;
  reply: string;
  confirmed: string;
  date: string;
  free: string;
  within: string;
};
export type StepsHeading = { eyebrow: string; title: string; subtitle: string };

const ICONS = [ClipboardList, CalendarCheck, Truck];
const EASE = [0.16, 1, 0.3, 1] as const;
/** Exemple repris de la description d'origine : 45 ordinateurs, 30 disques durs, 6 imprimantes. */
const EXAMPLE = [45, 30, 6];

/**
 * « Comment ça marche » : la section s'épingle et le défilement fait avancer les étapes une à une,
 * avec une barre de progression. Un clic sur une étape y amène directement.
 */
export function StepsTimeline({
  heading,
  items,
  mock,
  cta
}: {
  heading: StepsHeading;
  items: StepItem[];
  mock: StepsMock;
  cta: string;
}) {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  const n = items.length;

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (reduce) return;
    const next = Math.min(n - 1, Math.max(0, Math.floor(v * n)));
    setActive((a) => (a === next ? a : next));
  });

  const select = (i: number) => {
    setActive(i);
    const track = trackRef.current;
    if (reduce || !track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const travel = track.offsetHeight - window.innerHeight;
    const target = top + ((i + 0.5) / n) * travel;
    if (window.__lenis) window.__lenis.scrollTo(target, { duration: 1.1 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  };

  return (
    <div ref={trackRef} className="relative h-[280vh] motion-reduce:h-auto lg:h-[300vh] motion-reduce:lg:h-auto">
      {/* Épinglée sous l'en-tête replié ; sur mobile, l'aperçu prend la hauteur qui reste (jamais coupé en bas) */}
      <div className="sticky top-0 flex h-[100svh] flex-col pb-4 pt-[5.5rem] motion-reduce:relative motion-reduce:h-auto motion-reduce:py-16 lg:pb-8 lg:pt-24">
        <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col justify-center px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-emerald short:hidden">{heading.eyebrow}</p>
            <h2 className="mt-1 font-display text-[clamp(1.8rem,3.6vw,2.75rem)] font-bold leading-tight tracking-[-0.02em] text-ink short:mt-0 sm:mt-2">
              {heading.title}
            </h2>
            <p className="mt-2 hidden text-base leading-relaxed text-moss sm:block lg-short:hidden">{heading.subtitle}</p>
          </div>

          <div className="mt-4 grid items-center gap-6 sm:mt-6 lg:mt-8 lg:grid-cols-12 lg:gap-12">
            {/* Étapes + progression */}
            <div className="relative lg:col-span-5">
              {/* La ligne de progression est limitée à la liste (elle ne touche plus le bouton) */}
              <div className="relative">
              <div aria-hidden="true" className="absolute bottom-6 left-[32.5px] top-6 w-[3px] overflow-hidden rounded-full bg-ink/10 motion-reduce:hidden sm:left-[34.5px]">
                <motion.div className="h-full w-full origin-top rounded-full bg-lime" style={{ scaleY: progress }} />
              </div>
              <ol className="relative space-y-1.5 sm:space-y-2.5">
                {items.map((step, i) => {
                  const Icon = ICONS[i] ?? Check;
                  const on = i === active;
                  const done = i < active;
                  return (
                    <li key={step.title}>
                      <button
                        type="button"
                        onClick={() => select(i)}
                        aria-current={on ? "step" : undefined}
                        className={`relative flex w-full items-start gap-4 rounded-2xl px-3.5 py-2.5 text-left transition-[background-color,box-shadow,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:p-4 ${
                          on ? "bg-ink text-paper shadow-[0_20px_40px_-24px_rgba(10,10,10,0.6)]" : "text-ink hover:bg-sand"
                        }`}
                      >
                        <span
                          className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-500 ${
                            on ? "bg-lime text-ink" : done ? "bg-ink text-lime" : "bg-paper text-ink ring-1 ring-ink/10"
                          }`}
                        >
                          {done ? <Check className="h-5 w-5" aria-hidden="true" /> : <Icon className="h-5 w-5" aria-hidden="true" />}
                        </span>
                        <span>
                          <span className="block font-display text-base font-bold leading-snug sm:text-lg">{step.title}</span>
                          <span
                            className={`mt-0.5 text-sm leading-snug transition-colors tiny:hidden sm:leading-relaxed ${
                              on ? "block text-paper/75" : "hidden text-moss sm:block"
                            }`}
                          >
                            {step.line}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              </div>
              <Link
                href="/formulaire-de-ramassage"
                className="group mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-accent px-6 py-3 font-display text-sm font-semibold text-ink transition-[filter] hover:brightness-95 sm:mt-5 sm:py-3.5 sm:text-base"
              >
                {cta}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>

            {/* Aperçu de l'étape active */}
            <div className="hidden lg:col-span-7 lg:block">
              <StepPreview active={active} mock={mock} reduce={!!reduce} className="h-[min(52svh,440px)]" />
            </div>
          </div>
          <StepPreview
            active={active}
            mock={mock}
            reduce={!!reduce}
            className="mt-4 min-h-[140px] flex-[0_1_230px] tiny:min-h-[120px] sm:mt-5 sm:flex-[0_1_300px] lg:hidden"
          />
        </div>
      </div>
    </div>
  );
}

/** Scène de l'étape active ; conteneur « stage » : son contenu rapetisse quand elle manque de hauteur. */
function StepPreview({
  active,
  mock,
  reduce,
  className = ""
}: {
  active: number;
  mock: StepsMock;
  reduce: boolean;
  className?: string;
}) {
  const enter = reduce ? { duration: 0 } : { duration: 0.6, ease: EASE };
  return (
    <div
      data-stage
      className={`relative flex items-center justify-center overflow-hidden rounded-[2rem] bg-sand p-4 [container:stage/size] sm:p-5 lg:p-10 ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: enter }}
          exit={{ opacity: 0, y: -16, filter: "blur(6px)", transition: reduce ? { duration: 0 } : { duration: 0.3 } }}
          className="flex h-full w-full items-center justify-center"
        >
          {active === 0 && <FormFill mock={mock} reduce={reduce} />}

          {active === 1 && <DateConfirm mock={mock} reduce={reduce} />}

          {active === 2 && <VanArrival mock={mock} reduce={reduce} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

const CARD =
  "w-full max-w-sm scale-[0.78] rounded-2xl bg-paper p-5 shadow-[0_24px_50px_-28px_rgba(10,10,10,0.4)] stage-md:scale-[0.64] stage-sm:scale-[0.52] stage-xs:scale-[0.42] sm:scale-100 sm:p-6";

/** Compte de 0 à `to` (easing out) à partir de `delay` secondes. */
function useCount(to: number, delay: number, reduce: boolean, ms = 420) {
  const [v, setV] = useState(reduce ? to : 0);
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const timer = window.setTimeout(() => {
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / ms);
        setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay * 1000);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [to, delay, reduce, ms]);
  return v;
}

const ROW_GAP = 0.32; // secondes entre deux lignes du formulaire

/** Étape 1 : le formulaire se remplit ligne par ligne, le total monte, puis le minimum est atteint. */
function FormFill({ mock, reduce }: { mock: StepsMock; reduce: boolean }) {
  const c0 = useCount(EXAMPLE[0], 0.15, reduce);
  const c1 = useCount(EXAMPLE[1], 0.15 + ROW_GAP, reduce);
  const c2 = useCount(EXAMPLE[2], 0.15 + ROW_GAP * 2, reduce);
  const counts = [c0, c1, c2];
  const total = c0 + c1 + c2;
  return (
    <div className={CARD}>
      <ul className="space-y-3">
        {mock.rows.map((row, i) => (
          <motion.li
            key={row}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE, delay: i * ROW_GAP }}
            className="flex items-center justify-between gap-4 border-b border-line pb-3 text-sm font-medium sm:text-base"
          >
            {row}
            <span
              className={`min-w-12 rounded-lg px-3 py-1 text-center font-display font-bold tabular-nums transition-colors duration-300 ${
                counts[i] > 0 ? "bg-emerald/15" : "bg-sand"
              }`}
            >
              {counts[i]}
            </span>
          </motion.li>
        ))}
      </ul>
      <p className="mt-4 font-display text-2xl font-bold tabular-nums">
        {total} <span className="text-sm font-medium text-moss">{mock.items}</span>
      </p>
      <motion.p
        initial={reduce ? false : { opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 18, delay: reduce ? 0 : 0.15 + ROW_GAP * 2 + 0.5 }}
        className="mt-3 inline-flex origin-left items-center gap-2 rounded-full bg-emerald/10 px-3 py-1.5 text-xs font-semibold text-emerald sm:text-sm"
      >
        <Check className="h-4 w-4" aria-hidden="true" />
        {mock.minimum}
      </motion.p>
    </div>
  );
}

/** Jours visités par la sélection avant de se poser sur le 11 (index 10). */
const PATH = [1, 2, 3, 9, 10];
const HOP = 0.2; // secondes par case

/** Étape 2 : la sélection se promène dans le calendrier, se pose sur le 11, puis la confirmation arrive. */
function DateConfirm({ mock, reduce }: { mock: StepsMock; reduce: boolean }) {
  const layoutId = useId(); // deux aperçus (ordinateur / cellulaire) : chacun sa sélection
  const [step, setStep] = useState(reduce ? PATH.length : 0);
  useEffect(() => {
    if (reduce) return;
    const timers = PATH.map((_, i) => window.setTimeout(() => setStep(i + 1), 150 + i * HOP * 1000));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reduce]);
  const day = step === 0 ? -1 : PATH[step - 1];
  const landed = step === PATH.length;
  return (
    <div className={`${CARD} relative`}>
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-moss">{mock.date}</p>
      <div className="mt-4 grid grid-cols-7 gap-1.5" aria-hidden="true">
        {Array.from({ length: 21 }, (_, d) => (
          <span
            key={d}
            className={`relative flex aspect-square items-center justify-center rounded-lg text-xs font-semibold sm:text-sm ${
              d % 7 > 4 ? "text-ink/30" : "bg-sand text-ink/70"
            }`}
          >
            {d === day && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 520, damping: 34 }}
                className="absolute inset-0 rounded-lg bg-ink"
              />
            )}
            <motion.span
              className={`relative ${d === day ? "text-paper" : ""}`}
              animate={landed && d === day ? { scale: [1, 1.25, 1] } : { scale: 1 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              {d + 1}
            </motion.span>
          </span>
        ))}
      </div>
      <motion.div
        initial={false}
        animate={landed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        transition={{ duration: 0.45, ease: EASE, delay: landed && !reduce ? 0.2 : 0 }}
        className="mt-4 flex items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-paper"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
          <Check className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="leading-tight">
          <span className="block text-sm font-semibold">{mock.confirmed}</span>
          <span className="text-xs text-paper/60">{mock.reply}</span>
        </span>
      </motion.div>
    </div>
  );
}

/* Repères mesurés sur camionnette-logo.webp (1200 × 497), en fraction de la largeur / hauteur de l'image. */
const REAR_TIRE = { x: 0.812, y: 0.995 };
const WHEELS = [
  { left: "7.8%", top: "67%", size: "13%" },
  { left: "75%", top: "70.5%", size: "12.4%" }
];
/** Arrivée : vitesse constante, puis freinage appuyé jusqu'à l'arrêt (en secondes). */
const DELAY = 0.1;
const CRUISE = 0.5;
const BRAKE = 0.75;
const PITCH = 1.4; // plongée du nez au freinage, en degrés

type Puff = { x: number; y: number; vx: number; vy: number; r: number; grow: number; age: number; life: number; a: number; rot: number; spr: number };

/** Petites volutes de fumée, pré-rendues une fois (plusieurs bulles douces superposées). */
function makeSprites() {
  return Array.from({ length: 3 }, () => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    if (!g) return c;
    for (let i = 0; i < 7; i++) {
      const x = 64 + (Math.random() - 0.5) * 36;
      const y = 64 + (Math.random() - 0.5) * 36;
      const r = 26 + Math.random() * 26;
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, "rgba(150,150,154,0.62)");
      grad.addColorStop(0.55, "rgba(170,170,174,0.26)");
      grad.addColorStop(1, "rgba(190,190,194,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
    }
    return c;
  });
}

/**
 * Étape 3 : la camionnette entre en trombe par la droite, freine fort (fumée sur les pneus arrière,
 * roues floues, le nez plonge), puis se pose avec un léger rebond de suspension.
 */
function VanArrival({ reduce }: { mock: StepsMock; reduce: boolean }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const vanRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const blurRef = useRef<SVGFEGaussianBlurElement>(null);
  const wheelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const filterId = `van-blur-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  useEffect(() => {
    const box = boxRef.current;
    const van = vanRef.current;
    const body = bodyRef.current;
    const canvas = canvasRef.current;
    const stage = box?.closest<HTMLElement>("[data-stage]");
    const ctx = canvas?.getContext("2d");
    if (reduce || !box || !van || !body || !canvas || !stage || !ctx) return;
    // l'aperçu existe en double (mobile et bureau) : la copie masquée reste garée, sans animation
    if (!stage.offsetWidth) {
      van.style.transform = "none";
      return;
    }

    const sprites = makeSprites();
    const puffs: Puff[] = [];
    let dpr = 1, offX = 0, offY = 0, startX = 0, w = 0, h = 0;

    const measure = () => {
      const s = stage.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = b.width;
      h = b.height;
      // le canevas couvre toute la scène (+ une marge), repère local = boîte de la camionnette
      offX = s.left - b.left;
      offY = s.top - b.top - 40;
      canvas.style.left = `${offX}px`;
      canvas.style.top = `${offY}px`;
      canvas.style.width = `${s.width}px`;
      canvas.style.height = `${s.height + 80}px`;
      canvas.width = Math.round(s.width * dpr);
      canvas.height = Math.round((s.height + 80) * dpr);
      startX = s.right - b.left + 12;
    };
    measure();

    const v0 = startX / (CRUISE + BRAKE / 2);
    const stopAt = CRUISE + BRAKE;
    const state = (t: number) => {
      if (t <= 0) return { x: startX, v: v0 };
      if (t < CRUISE) return { x: startX - v0 * t, v: v0 };
      if (t < stopAt) {
        const u = t - CRUISE;
        return { x: startX - v0 * CRUISE - v0 * u + (v0 * u * u) / (2 * BRAKE), v: v0 * (1 - u / BRAKE) };
      }
      return { x: 0, v: 0 };
    };

    const spawn = (x: number, y: number, speed: number, burst = false) => {
      puffs.push({
        x: x + Math.random() * w * 0.05,
        y: y - Math.random() * w * 0.03,
        vx: (burst ? (Math.random() - 0.3) * 90 : 40 + Math.random() * 90) + speed * 0.12,
        vy: -(12 + Math.random() * (burst ? 30 : 55)),
        r: w * (0.03 + Math.random() * 0.03),
        grow: w * (0.08 + Math.random() * 0.1),
        age: 0,
        life: 1.5 + Math.random() * 1.2,
        a: burst ? 0.6 : 0.4 + Math.random() * 0.3,
        rot: Math.random() * Math.PI * 2,
        spr: (Math.random() * sprites.length) | 0
      });
    };

    let raf = 0, t0 = 0, last = 0, acc = 0, burstDone = false;
    const frame = (now: number) => {
      if (!t0) t0 = last = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - t0) / 1000 - DELAY;
      const { x, v } = state(t);
      const k = v / v0;

      // caisse : plongée au freinage, rebond amorti à l'arrêt, vibrations de la route en roulant
      let rot = 0;
      if (t > CRUISE && t < stopAt) rot = -PITCH * Math.min(1, (t - CRUISE) / 0.18);
      else if (t >= stopAt) {
        const s = t - stopAt;
        rot = -PITCH * Math.exp(-4.5 * s) * Math.cos(9 * s);
      }
      const shake = k * (Math.sin(t * 57) * 0.6 + Math.sin(t * 23) * 0.4);
      van.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      body.style.transform = `translateY(${shake.toFixed(2)}px) rotate(${rot.toFixed(3)}deg)`;
      blurRef.current?.setAttribute("stdDeviation", `${(k * 5).toFixed(2)} 0`);
      body.style.filter = k > 0.04 ? `url(#${filterId})` : "none";
      for (const el of wheelRefs.current) if (el) el.style.opacity = Math.min(1, k * 1.6).toFixed(3);

      // fumée des pneus arrière : légère en roulant, épaisse au freinage, bouffée finale à l'arrêt
      const tx = x + REAR_TIRE.x * w;
      const ty = REAR_TIRE.y * h;
      if (t > 0 && t < stopAt) {
        acc += dt * (t > CRUISE ? 95 : 22);
        while (acc >= 1) { spawn(tx, ty, v); acc -= 1; }
      } else if (t >= stopAt && !burstDone) {
        burstDone = true;
        for (let i = 0; i < 16; i++) spawn(tx, ty, 0, true);
      }

      ctx.setTransform(dpr, 0, 0, dpr, -offX * dpr, -offY * dpr);
      ctx.clearRect(offX, offY, canvas.width / dpr, canvas.height / dpr);
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.age += dt;
        if (p.age >= p.life) { puffs.splice(i, 1); continue; }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 1 - 1.6 * dt;
        p.vy = p.vy * (1 - 1.1 * dt) - 10 * dt;
        p.r += p.grow * dt * (1 - p.age / p.life);
        p.rot += dt * 0.4;
        const life = p.age / p.life;
        ctx.globalAlpha = p.a * Math.min(1, p.age / 0.1) * (1 - life) ** 1.6;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.drawImage(sprites[p.spr], -p.r, -p.r, p.r * 2, p.r * 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      if (t < stopAt + 1.5 || puffs.length) raf = requestAnimationFrame(frame);
      else body.style.transform = "none";
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [reduce, filterId]);

  return (
    // Largeur bornée par la hauteur de la scène (205cqh ≈ 85 % de sa hauteur utile) : roues jamais coupées
    <div ref={boxRef} className="relative w-[min(100%,205cqh)] max-w-[560px]">
      {/* Route */}
      <span aria-hidden="true" className="absolute bottom-[1%] left-0 right-0 h-px bg-ink/15" />
      <svg aria-hidden="true" className="absolute h-0 w-0">
        <filter id={filterId} x="-10%" y="0" width="120%" height="100%">
          <feGaussianBlur ref={blurRef} stdDeviation="0 0" />
        </filter>
      </svg>
      <div ref={vanRef} className="relative will-change-transform" style={reduce ? undefined : { transform: "translate3d(200vw,0,0)" }}>
        <span aria-hidden="true" className="absolute bottom-[-2%] left-[4%] h-[9%] w-[92%] rounded-[50%] bg-ink/30 blur-md" />
        <div ref={bodyRef} className="relative origin-[50%_88%]">
          <Image
            src="/images/objets/camionnette-logo.webp"
            alt=""
            width={1200}
            height={497}
            sizes="(max-width: 1024px) 90vw, 40vw"
            className="h-auto w-full drop-shadow-[0_18px_22px_rgba(10,10,10,0.25)]"
          />
          {/* Roues floues tant que la camionnette roule */}
          {WHEELS.map((wh, i) => (
            <span
              key={wh.left}
              ref={(el) => { wheelRefs.current[i] = el; }}
              aria-hidden="true"
              className="absolute aspect-square rounded-full opacity-0 backdrop-blur-[3px]"
              style={{ left: wh.left, top: wh.top, width: wh.size }}
            />
          ))}
        </div>
      </div>
      {!reduce && <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute z-10" />}
    </div>
  );
}

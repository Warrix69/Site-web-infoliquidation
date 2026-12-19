import type { Metadata } from "next";
import Image from "next/image";
import { BatteryCharging, Disc3, Laptop, MapPin, Monitor, Printer, Smartphone } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CitiesMarquee } from "@/components/home/CitiesMarquee";
import { ClosingBin } from "@/components/home/ClosingBin";
import { Magnetic } from "@/components/motion/Magnetic";
import { BinSection, type BinLabels } from "@/components/home/BinSection";
import { DataDestruction, type DestructionLabels } from "@/components/home/DataDestruction";
import { FlowSection, type FlowLabels } from "@/components/home/FlowSection";
import { CamionHero } from "@/components/home/camion/CamionHero";
import { StepsTimeline, type StepItem, type StepsMock } from "@/components/home/StepsTimeline";
import { Reveal } from "@/components/motion/Reveal";
import { ServicesList } from "@/components/home/ServicesList";
import { PrimaryButtonLink } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";


/** Icône de chaque équipement de la bande noire, dans l'ordre de home.equipment.items. */
const EQUIPMENT_ICONS = [Laptop, Monitor, Printer, Disc3, Smartphone, BatteryCharging];

type Params = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, ns: "home", href: "/" });
}


export default async function HomePage({ params }: Params) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("home");
  const tAll = await getTranslations();

  const binLabels = t.raw("hero.bin") as BinLabels;
  const flowLabels = t.raw("flow") as FlowLabels;
  const destructionLabels = t.raw("destruction") as DestructionLabels;


  const equipment = t.raw("equipment") as { title: string; items: string[]; outro: string };
  const steps = t.raw("steps.short") as StepItem[];
  const stepsMock = t.raw("steps.mock") as StepsMock;
  const regions = t.raw("zones.regions") as string[];

  return (
    <>
      {/* Héros : le camion qui arrive et se charge (landing 2026-12-18) */}
      <CamionHero locale={locale === "en" ? "en" : "fr"} />

      {/* Bande noire : le matériel accepté (le vert du héros glisse vers le noir) */}
      <section
        data-theme="dark"
        className="relative overflow-hidden text-mist"
        style={{
          background: "linear-gradient(180deg,#00862f 0%,var(--color-forest) var(--fondu),var(--color-forest) 100%)",
          ["--fondu" as string]: "clamp(90px, 11vw, 160px)"
        }}
      >
        <div
          className="mx-auto w-full max-w-6xl px-5 sm:px-8"
          style={{ paddingTop: "calc(var(--fondu) + 4px)", paddingBottom: "clamp(56px, 7vw, 88px)" }}
        >
          <h2 className="font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-paper sm:text-3xl">
            {equipment.title}
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {equipment.items.map((item, i) => {
              const Icon = EQUIPMENT_ICONS[i] ?? Laptop;
              return (
                <li
                  key={item}
                  className="flex flex-col items-start gap-3 rounded-2xl bg-white/[0.06] p-4 transition-colors duration-300 hover:bg-white/[0.1]"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-lime/15 text-lime">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold leading-snug text-paper">{item}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-sm text-moss sm:text-base">{equipment.outro}</p>
        </div>
      </section>

      {/* Comment ça marche : 3 étapes interactives */}
      <section className="relative bg-paper">
        <StepsTimeline
          heading={{ eyebrow: t("steps.eyebrow"), title: t("steps.title"), subtitle: t("steps.subtitle") }}
          items={steps}
          mock={stepsMock}
          cta={t("steps.cta")}
        />
      </section>

      {/* Le bac bleu se remplit : minimum 10 items */}
      <BinSection labels={binLabels} cta={t("hero.ctaPrimary")} />

      {/* Zones desservies : sans animation au défilement (les villes défilent déjà d'elles-mêmes) */}
      <section className="relative overflow-hidden bg-sand py-16 sm:py-24">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-emerald">{t("zones.eyebrow")}</p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-ink sm:text-4xl lg:text-[2.75rem]">
              {t("zones.title")}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-moss sm:text-lg">{t("zones.desc")}</p>
            <Link
              href="/contact"
              className="mt-6 inline-flex items-start gap-2 text-sm font-semibold text-ink underline decoration-emerald/50 underline-offset-4 transition-colors hover:text-emerald"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
              {t("zones.addressNote")}
            </Link>
          </div>
          <div className="lg:col-span-7">
            <ul className="grid grid-cols-2 gap-3 sm:gap-4">
              {regions.map((region, i) => (
                <li
                  key={region}
                  className={`flex h-28 flex-col justify-between rounded-2xl p-5 transition-transform duration-300 hover:-translate-y-1 sm:h-32 ${
                    i === 0 ? "bg-ink text-paper" : "bg-paper text-ink"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full ${
                      i === 0 ? "bg-lime text-ink" : "bg-sand text-emerald"
                    }`}
                  >
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-display text-lg font-bold leading-tight sm:text-xl">{region}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-12">
          <CitiesMarquee locale={locale} label={t("zones.marqueeLabel")} />
        </div>
      </section>

      {/* Destruction des données : le disque dur se dissout */}
      <DataDestruction labels={destructionLabels} />

      {/* Services : liste simple (fond blanc entre deux sections noires) */}
      <section className="relative bg-paper py-16 sm:py-24">
        <ServicesList
          heading={{
            eyebrow: t("servicesSection.eyebrow"),
            title: t("servicesSection.title"),
            subtitle: t("servicesSection.subtitle")
          }}
        />
      </section>

      {/* Rien n'est perdu : ramasser, détruire, recycler */}
      <FlowSection labels={flowLabels} />

      {/* 11. CTA final plein écran — fond noir */}
      <section
        data-theme="green"
        className="relative isolate flex min-h-[80vh] items-center overflow-hidden py-20 sm:py-24"
        style={{ backgroundColor: "var(--color-vivid-deep)" }}
      >
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <Reveal className="order-2 text-center lg:order-1 lg:col-span-7 lg:text-left">
            <h2 className="font-display text-[clamp(2.2rem,5.4vw,4rem)] font-bold leading-[1.08] text-mist">
              {t("finalCta.title")}
              <br />
              <span className="text-paper">{t("finalCta.subtitle")}</span>
            </h2>
            <div className="mt-10 flex flex-col items-center gap-5 sm:flex-row lg:items-center">
              <Magnetic strength={0.25}>
                <PrimaryButtonLink href="/formulaire-de-ramassage" className="px-10 py-5 text-lg sm:whitespace-nowrap">
                  {t("finalCta.button")}
                </PrimaryButtonLink>
              </Magnetic>
              <a
                href={SITE.phoneHref}
                className="font-display text-base font-semibold text-mist transition-colors hover:text-emerald sm:whitespace-nowrap"
              >
                {tAll("common.orCallUs")} {SITE.phoneDisplay}
              </a>
            </div>
          </Reveal>
          <div className="order-1 lg:order-2 lg:col-span-5">
            <ClosingBin />
          </div>
        </div>
      </section>
    </>
  );
}

import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SERVICES } from "@/lib/site";

export type ServicesListHeading = { eyebrow: string; title: string; subtitle: string };

/** Services de l'accueil, version simple : le titre à gauche, la liste des services à droite (une ligne par service). */
export async function ServicesList({ heading }: { heading: ServicesListHeading }) {
  const t = await getTranslations("services");
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-5">
        <p className="text-sm font-semibold text-emerald">{heading.eyebrow}</p>
        <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
          {heading.title}
        </h2>
        <p className="mt-4 max-w-md text-base leading-relaxed text-moss">{heading.subtitle}</p>
      </div>
      <ul className="divide-y divide-line border-y border-line lg:col-span-7">
        {SERVICES.map(({ key, route }) => (
          <li key={key}>
            <Link href={route} className="group flex items-center justify-between gap-6 py-5">
              <span>
                <span className="block font-display text-lg font-semibold text-ink transition-colors group-hover:text-emerald">
                  {t(`${key}.title`)}
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-moss">{t(`${key}.desc`)}</span>
              </span>
              <ArrowRight
                className="h-5 w-5 shrink-0 text-ink/40 transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-emerald"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

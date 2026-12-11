import CategoryIcon from "@/components/CategoryIcon";
import PopularSearches from "@/components/PopularSearches";
import ServiceGrid from "@/components/ServiceGrid";
import SearchForm from "@/components/site/SearchForm";
import {
  getCategoriesWithCounts,
  getRecentServices,
  type ServiceCardData,
} from "@/lib/services";
import { SITE_URL } from "@/lib/site";
import { formatNumber, formatPrice } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = {
  alternates: {
    canonical: `${SITE_URL}/`,
  },
};

// Rebuild the home every 5 minutes so new ads appear without a redeploy.
export const revalidate = 300;

export default async function HomePage() {
  const [categories, recent, featured] = await Promise.all([
    getCategoriesWithCounts(),
    getRecentServices(8),
    getRecentServices(3, { withImages: true }),
  ]);
  const totalAds = categories.reduce((sum, category) => sum + category.total, 0);

  return (
    <main>
      <section className="relative overflow-hidden border-b">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-primary/20 blur-[120px]"
        />
        <div className="container-page relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-whatsapp" />
              {formatNumber(totalAds)} anuncios en todo Uruguay
            </p>
            <h1 className="text-[2.6rem] font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">
              Encontrá a quien te lo{" "}
              <span className="relative whitespace-nowrap text-primary">
                resuelve
                <Squiggle />
              </span>
              .
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              Fleteros, masajistas, electricistas, profes y cientos de
              servicios más. Escribiles directo por WhatsApp, sin comisiones.
            </p>

            <Suspense>
              <SearchForm size="lg" className="mt-8 max-w-xl" />
            </Suspense>

            <div className="mt-5">
              <PopularSearches />
            </div>
          </div>

          <FeaturedStack services={featured} />
        </div>
      </section>

      <section id="categorias" className="container-page scroll-mt-20 pt-16">
        <SectionTitle
          eyebrow="Explorá"
          title="¿Qué estás buscando?"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categoria/${category.slug}`}
              className="group relative flex flex-col justify-between gap-6 rounded-2xl border bg-card p-4 transition hover:border-primary/50 hover:bg-accent sm:p-5"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                  <CategoryIcon icon={category.icon} className="h-5 w-5" />
                </span>
                <ArrowUpRight
                  className="h-4 w-4 text-muted-foreground opacity-0 transition group-hover:opacity-100"
                  aria-hidden="true"
                />
              </div>
              <div>
                <h3 className="font-semibold leading-tight">{category.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {category.total === 1
                    ? "1 anuncio"
                    : `${formatNumber(category.total)} anuncios`}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {recent.length > 0 && (
        <section className="container-page pt-20">
          <SectionTitle eyebrow="Lo nuevo" title="Recién publicados" />
          <ServiceGrid services={recent} showCategory />
        </section>
      )}

      <section className="container-page pt-20">
        <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-card p-8 sm:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-primary/15 blur-[100px]"
          />
          <div className="relative grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div>
              <h2 className="text-3xl font-extrabold sm:text-4xl">
                ¿Ofrecés un servicio?
              </h2>
              <p className="mt-3 text-muted-foreground">
                Publicá gratis y que te escriban directo. Sin registro, sin
                comisiones.
              </p>
              <Link
                href="/publicar"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:brightness-110"
              >
                Publicar mi anuncio
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ol className="grid gap-4 sm:grid-cols-3">
              {[
                ["Contá qué hacés", "Elegí la categoría y describí tu servicio."],
                ["Subí fotos", "Tus trabajos venden más que cualquier texto."],
                ["Recibí mensajes", "Los clientes te escriben a tu WhatsApp."],
              ].map(([title, text], index) => (
                <li key={title} className="rounded-2xl border bg-background/60 p-5">
                  <span className="font-display text-3xl font-extrabold text-primary">
                    {index + 1}
                  </span>
                  <h3 className="mt-2 font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </main>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-8">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">{title}</h2>
    </div>
  );
}

function Squiggle() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 24"
      preserveAspectRatio="none"
      className="absolute -bottom-2 left-0 h-3 w-full text-primary/70 sm:-bottom-3 sm:h-4"
    >
      <path
        d="M2 18C40 6 70 6 100 14s62 10 100 0 70-10 98-2"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const STACK_STYLES = [
  "left-0 top-6 -rotate-6",
  "right-0 top-0 rotate-3 z-10",
  "left-1/2 bottom-0 -translate-x-1/2 -rotate-1 z-20",
];

/** Real, recent ads with photos: shows the site is alive at a glance. */
function FeaturedStack({ services }: { services: ServiceCardData[] }) {
  if (services.length < 3) return null;

  return (
    <div className="relative mx-auto hidden h-[30rem] w-full max-w-md lg:block">
      {services.map((service, index) => (
        <Link
          key={service.id}
          href={`/servicio/${service.id}`}
          className={`absolute w-60 overflow-hidden rounded-2xl border bg-card shadow-2xl shadow-black/60 transition duration-300 hover:z-30 hover:rotate-0 hover:scale-105 ${STACK_STYLES[index]}`}
        >
          <div className="relative aspect-[4/3]">
            <Image
              src={service.imagen!}
              alt={service.titulo}
              fill
              sizes="240px"
              className="object-cover"
            />
          </div>
          <div className="p-3">
            <p className="line-clamp-1 text-sm font-semibold">{service.titulo}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {service.category.name} · {formatPrice(service.precio, service.moneda)}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

import Breadcrumbs from "@/components/Breadcrumbs";
import CategoryIcon from "@/components/CategoryIcon";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import ServiceGallery from "@/components/service-gallery";
import ServiceGrid from "@/components/ServiceGrid";
import ShareButton from "@/components/ShareButton";
import { getContactOptions } from "@/lib/contact";
import prisma from "@/lib/prisma";
import { serviceCardSelect, toServiceCard } from "@/lib/services";
import { SITE_URL } from "@/lib/site";
import {
  cn,
  formatDate,
  formatLocation,
  formatPrice,
  formatRelative,
  jsonLd,
} from "@/lib/utils";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

// Ads are rendered on first visit and cached for an hour instead of being
// generated at build time, so new ads show up without a redeploy.
export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ id: string }> };

const getServicio = cache(async (id: string) => {
  const servicio = await prisma.service.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!servicio) notFound();
  return servicio;
});

async function getRelated(categoryId: string, excludeId: string) {
  const rows = await prisma.service.findMany({
    where: { categoryId, NOT: { id: excludeId } },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: 4,
    select: serviceCardSelect,
  });
  return rows.map(toServiceCard);
}

function describe(servicio: Awaited<ReturnType<typeof getServicio>>) {
  return (
    servicio.descripcion?.slice(0, 160) ||
    `${servicio.titulo} en ${formatLocation(servicio.ciudad, servicio.departamento)}.`
  );
}

export async function generateMetadata({ params }: Params) {
  const servicio = await getServicio((await params).id);
  const title = `${servicio.titulo} | Urulico`;
  return {
    title,
    description: describe(servicio),
    openGraph: {
      title,
      description: describe(servicio),
      images: servicio.imagenes[0] ? [servicio.imagenes[0]] : ["/preview.png"],
    },
    alternates: { canonical: `${SITE_URL}/servicio/${servicio.id}` },
  };
}

export default async function ServicePage({ params }: Params) {
  const servicio = await getServicio((await params).id);
  const related = await getRelated(servicio.categoryId, servicio.id);
  const contact = getContactOptions(servicio);
  const location = formatLocation(servicio.ciudad, servicio.departamento);
  const categoryHref = `/categoria/${servicio.category.slug}`;

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
            "@context": "https://schema.org",
            "@type": "Service",
            name: servicio.titulo,
            description: servicio.descripcion,
            areaServed: location,
            provider: {
              "@type": "LocalBusiness",
              name: servicio.proveedor,
              ...(contact.phone && { telephone: contact.phone }),
              address: {
                "@type": "PostalAddress",
                addressLocality: servicio.ciudad ?? undefined,
                addressRegion: servicio.departamento ?? undefined,
                addressCountry: "UY",
              },
            },
            ...(servicio.imagenes[0] && { image: servicio.imagenes }),
            ...(servicio.precio != null && {
              offers: {
                "@type": "Offer",
                price: servicio.precio,
                priceCurrency: servicio.moneda ?? "UYU",
              },
            }),
          })}
      />

      <div className="container-page py-6 sm:py-8">
        <Breadcrumbs
          items={[
            { label: servicio.category.name, href: categoryHref },
            { label: servicio.titulo },
          ]}
        />

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
          <div className="lg:col-start-1 lg:row-start-1">
            <ServiceGallery
              images={servicio.imagenes}
              title={servicio.titulo}
              icon={servicio.category.icon}
            />
          </div>

          <aside className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="space-y-5 lg:sticky lg:top-24">
              <div className="space-y-4 rounded-3xl border bg-card p-6">
                <Link
                  href={categoryHref}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary transition hover:bg-primary/20"
                >
                  <CategoryIcon icon={servicio.category.icon} className="h-3.5 w-3.5" />
                  {servicio.category.name}
                </Link>
                <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">
                  {servicio.titulo}
                </h1>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    {location}
                  </span>
                  <time
                    dateTime={servicio.createdAt.toISOString()}
                    title={formatDate(servicio.createdAt)}
                    className="inline-flex items-center gap-1.5"
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    Publicado {formatRelative(servicio.createdAt)}
                  </time>
                </div>
                <p
                  className={cn(
                    "font-display text-3xl font-extrabold",
                    servicio.precio == null && "text-xl text-muted-foreground"
                  )}
                >
                  {servicio.precio == null
                    ? "Precio a consultar"
                    : formatPrice(servicio.precio, servicio.moneda)}
                </p>

                <div className="flex items-center gap-3 border-t pt-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary font-display text-lg font-bold">
                    {servicio.proveedor.trim().charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p className="font-semibold">{servicio.proveedor}</p>
                    <p className="text-xs text-muted-foreground">Anunciante</p>
                  </div>
                </div>

                <ContactButtons contact={contact} />

                {contact.phone && (
                  <p className="text-center text-sm text-muted-foreground">
                    Tel: <span className="select-all text-foreground">{contact.phone}</span>
                  </p>
                )}
                <div className="flex justify-center">
                  <ShareButton title={servicio.titulo} />
                </div>
              </div>

              <div className="flex gap-3 rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">
                <ShieldCheck className="h-5 w-5 shrink-0 text-whatsapp" aria-hidden="true" />
                <p>
                  Coordiná y pagá en persona. Desconfiá de quien pida señas o
                  adelantos por transferencia antes de conocerse.
                </p>
              </div>
            </div>
          </aside>

          <section className="lg:col-start-1 lg:row-start-2">
            <h2 className="text-xl font-bold">Sobre este servicio</h2>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-foreground/85">
              {servicio.descripcion || "El anunciante no agregó una descripción."}
            </p>
          </section>
        </div>

        {related.length > 0 && (
          <section className="mt-20">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                Más en {servicio.category.name}
              </h2>
              <Link
                href={categoryHref}
                className="shrink-0 text-sm font-semibold text-primary hover:underline"
              >
                Ver todos →
              </Link>
            </div>
            <ServiceGrid services={related} />
          </section>
        )}
      </div>

      <MobileContactBar contact={contact} />
    </main>
  );
}

type Contact = ReturnType<typeof getContactOptions>;

function ContactButtons({ contact }: { contact: Contact }) {
  return (
    <div className="grid gap-2">
      {contact.whatsapp && (
        <a
          href={contact.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-whatsapp font-semibold text-black transition hover:brightness-110"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Escribir por WhatsApp
        </a>
      )}
      <div className="grid grid-cols-2 gap-2">
        {contact.call && (
          <a
            href={contact.call}
            className={cn(
              "inline-flex h-11 items-center justify-center gap-2 rounded-full border text-sm font-medium transition hover:border-primary/60",
              !contact.email && "col-span-2"
            )}
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Llamar
          </a>
        )}
        {contact.email && (
          <a
            href={`mailto:${contact.email}`}
            className={cn(
              "inline-flex h-11 items-center justify-center gap-2 rounded-full border text-sm font-medium transition hover:border-primary/60",
              !contact.call && "col-span-2"
            )}
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Email
          </a>
        )}
      </div>
    </div>
  );
}

/** Keeps the main action one tap away while reading the ad on a phone. */
function MobileContactBar({ contact }: { contact: Contact }) {
  if (!contact.whatsapp && !contact.call && !contact.email) return null;

  return (
    <div
      data-mobile-contact-bar
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/90 p-3 backdrop-blur-xl lg:hidden"
    >
      <div className="mx-auto flex max-w-lg gap-2">
        {contact.call && (contact.whatsapp || contact.email) && (
          <a
            href={contact.call}
            aria-label="Llamar"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border"
          >
            <Phone className="h-5 w-5" />
          </a>
        )}
        {contact.whatsapp ? (
          <a
            href={contact.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-whatsapp font-semibold text-black"
          >
            <WhatsAppIcon className="h-5 w-5" />
            WhatsApp
          </a>
        ) : contact.email ? (
          <a
            href={`mailto:${contact.email}`}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground"
          >
            <Mail className="h-5 w-5" aria-hidden="true" />
            Enviar email
          </a>
        ) : (
          <a
            href={contact.call!}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground"
          >
            Llamar ahora
          </a>
        )}
      </div>
    </div>
  );
}

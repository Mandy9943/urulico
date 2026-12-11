import AdPlaceholder from "@/components/AdPlaceholder";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import { getContactOptions } from "@/lib/contact";
import type { ServiceCardData } from "@/lib/services";
import {
  cn,
  formatLocation,
  formatPrice,
  formatRelative,
} from "@/lib/utils";
import { Mail, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface Props {
  service: ServiceCardData;
  showCategory?: boolean;
  priority?: boolean;
}

export default function ServiceCard({
  service,
  showCategory = false,
  priority = false,
}: Props) {
  const contact = getContactOptions(service);
  const href = `/servicio/${service.id}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition duration-300 focus-within:ring-2 focus-within:ring-primary hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_12px_40px_-12px] hover:shadow-primary/25">
      <div className="relative aspect-[4/3] overflow-hidden">
        {service.imagen ? (
          <Image
            src={service.imagen}
            alt={service.titulo}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <AdPlaceholder title={service.titulo} icon={service.category.icon} />
        )}
        {showCategory && (
          <span className="absolute left-3 top-3 rounded-full bg-background/80 px-2.5 py-1 text-xs font-medium backdrop-blur">
            {service.category.name}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 text-[1.05rem] font-semibold leading-snug">
          <Link
            href={href}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {service.titulo}
          </Link>
        </h3>
        {service.descripcion && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {service.descripcion}
          </p>
        )}
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {formatLocation(service.ciudad, service.departamento)}
          </span>
          <span aria-hidden="true">·</span>
          <time
            dateTime={new Date(service.createdAt).toISOString()}
            className="shrink-0"
          >
            {formatRelative(service.createdAt)}
          </time>
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <span
            className={cn(
              "font-display text-lg font-bold",
              service.precio == null && "text-base text-muted-foreground"
            )}
          >
            {formatPrice(service.precio, service.moneda)}
          </span>
          {contact.whatsapp ? (
            <a
              href={contact.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-whatsapp px-3.5 py-2 text-sm font-semibold text-black transition hover:brightness-110"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </a>
          ) : contact.email ? (
            <a
              href={`mailto:${contact.email}`}
              className="relative z-10 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition hover:border-primary/60"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

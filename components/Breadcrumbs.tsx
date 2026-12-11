import { SITE_URL } from "@/lib/site";
import { jsonLd } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export interface Crumb {
  label: string;
  href?: string;
}

/** Visible breadcrumbs plus the matching schema.org markup for Google. */
export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ label: "Inicio", href: "/" }, ...items];
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      ...(crumb.href && { item: `${SITE_URL}${crumb.href}` }),
    })),
  };

  return (
    <nav aria-label="Ruta de navegación" className="text-sm text-muted-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <ol className="flex flex-wrap items-center gap-1">
        {all.map((crumb, index) => (
          <li key={index} className="flex items-center gap-1">
            {index > 0 && <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
            {crumb.href ? (
              <Link href={crumb.href} className="transition hover:text-foreground">
                {crumb.label}
              </Link>
            ) : (
              <span className="line-clamp-1 text-foreground/80">{crumb.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

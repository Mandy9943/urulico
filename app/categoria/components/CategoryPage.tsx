import Breadcrumbs from "@/components/Breadcrumbs";
import CategoryFilters from "@/components/CategoryFilters";
import CategoryIcon from "@/components/CategoryIcon";
import EmptyState from "@/components/EmptyState";
import Pagination from "@/components/Pagination";
import ServiceGrid from "@/components/ServiceGrid";
import {
  getCategoriesWithCounts,
  getCategoryServices,
  type CategoryFilters as Filters,
} from "@/lib/services";
import { cn, formatNumber } from "@/lib/utils";
import type { Category } from "@prisma/client";
import { X } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

interface Props {
  category: Category;
  filters: Filters;
}

const FILTER_LABELS: Record<string, (value: string) => string> = {
  departamento: (value) => value,
  ciudad: (value) => value,
  moneda: (value) => (value === "USD" ? "En dólares" : "En pesos"),
  precioMin: (value) => `Desde ${formatNumber(Number(value))}`,
  precioMax: (value) => `Hasta ${formatNumber(Number(value))}`,
};

export default async function CategoryPage({ category, filters }: Props) {
  const categories = await getCategoriesWithCounts();
  const basePath = `/categoria/${category.slug}`;
  const total = categories.find((c) => c.id === category.id)?.total ?? 0;
  // Current category first so it's visible in the horizontal scroller on phones.
  const orderedCategories = [
    ...categories.filter((c) => c.id === category.id),
    ...categories.filter((c) => c.id !== category.id),
  ];

  return (
    <main>
      <section className="border-b">
        <div className="container-page space-y-6 py-8 sm:py-10">
          <Breadcrumbs items={[{ label: category.name }]} />

          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CategoryIcon icon={category.icon} className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-3xl font-extrabold sm:text-4xl">{category.name}</h1>
              <p className="mt-1 text-muted-foreground">
                {formatNumber(total)} anuncios en todo Uruguay
              </p>
            </div>
          </div>

          <nav
            aria-label="Otras categorías"
            className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {orderedCategories.map((item) => (
              <Link
                key={item.id}
                href={`/categoria/${item.slug}`}
                aria-current={item.id === category.id ? "page" : undefined}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition",
                  item.id === category.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "hover:border-primary/60 hover:text-primary"
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <Suspense>
            <CategoryFilters basePath={basePath} />
          </Suspense>
        </div>
      </section>

      <div className="container-page py-8">
        <ActiveFilters basePath={basePath} filters={filters} />
        <Suspense key={JSON.stringify(filters)} fallback={<GridSkeleton />}>
          <Results category={category} filters={filters} basePath={basePath} />
        </Suspense>
      </div>
    </main>
  );
}

async function Results({
  category,
  filters,
  basePath,
}: Props & { basePath: string }) {
  const { services, page, total, totalPages } = await getCategoryServices(
    category.id,
    filters
  );
  if (page > 1 && page > totalPages) notFound();

  if (services.length === 0) {
    const hasFilters = Object.keys(FILTER_LABELS).some(
      (key) => filters[key as keyof Filters]
    );
    return hasFilters ? (
      <EmptyState
        title="Nada con esos filtros"
        description="Probá con otra zona o un rango de precios más amplio."
        action={{ label: "Quitar filtros", href: basePath }}
      />
    ) : (
      <EmptyState
        title={`Todavía no hay anuncios en ${category.name}`}
        description="Sé el primero en publicar en esta categoría: es gratis y te ven desde todo el país."
        action={{ label: "Publicar gratis", href: "/publicar" }}
      />
    );
  }

  return (
    <>
      <p className="mb-5 text-sm text-muted-foreground">
        {formatNumber(total)} resultados
        {totalPages > 1 && ` · página ${page} de ${totalPages}`}
      </p>
      <ServiceGrid services={services} />
      <Pagination
        basePath={basePath}
        currentPage={page}
        totalPages={totalPages}
        params={{ ...filters }}
      />
    </>
  );
}

function ActiveFilters({
  basePath,
  filters,
}: {
  basePath: string;
  filters: Filters;
}) {
  const active = Object.entries(FILTER_LABELS).flatMap(([key, label]) => {
    const value = filters[key as keyof Filters];
    return value ? [{ key, text: label(value) }] : [];
  });
  if (active.length === 0) return null;

  const hrefWithout = (removed: string) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      const dropped = key === removed || key === "page";
      // A city only makes sense inside its department.
      const orphanCity = removed === "departamento" && key === "ciudad";
      if (value && !dropped && !orphanCity) params.set(key, value);
    }
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <div className="mb-5 flex flex-wrap items-center gap-2">
      {active.map(({ key, text }) => (
        <Link
          key={key}
          href={hrefWithout(key)}
          className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-sm transition hover:bg-accent"
        >
          <span className="sr-only">Quitar filtro:</span>
          {text}
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      ))}
      <Link href={basePath} className="text-sm text-primary hover:underline">
        Limpiar todo
      </Link>
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border bg-card">
          <div className="aspect-[4/3] animate-pulse bg-secondary" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-3/4 animate-pulse rounded bg-secondary" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-secondary" />
          </div>
        </div>
      ))}
    </div>
  );
}

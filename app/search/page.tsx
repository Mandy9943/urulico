import CategoryIcon from "@/components/CategoryIcon";
import EmptyState from "@/components/EmptyState";
import Pagination from "@/components/Pagination";
import PopularSearches from "@/components/PopularSearches";
import ServiceGrid from "@/components/ServiceGrid";
import SearchForm from "@/components/site/SearchForm";
import { searchCategories, searchServices } from "@/lib/services";
import { formatNumber } from "@/lib/utils";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export const metadata: Metadata = {
  title: "Buscar servicios | Urulico",
  robots: { index: false, follow: true },
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "", page } = await searchParams;
  const query = q.trim();

  if (!query) {
    return (
      <main className="container-page max-w-2xl py-16 sm:py-24">
        <h1 className="text-4xl font-extrabold">¿Qué servicio necesitás?</h1>
        <Suspense>
          <SearchForm size="lg" autoFocus className="mt-8" />
        </Suspense>
        <div className="mt-5">
          <PopularSearches label="Probá con:" />
        </div>
      </main>
    );
  }

  const [{ services, page: currentPage, total, totalPages }, categories] =
    await Promise.all([searchServices(query, page), searchCategories(query)]);

  return (
    <main className="container-page py-8 sm:py-10">
      <p className="text-sm text-muted-foreground">
        {formatNumber(total)} {total === 1 ? "resultado" : "resultados"} para
      </p>
      <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">«{query}»</h1>

      {categories.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categoria/${category.slug}`}
              className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium transition hover:border-primary/60"
            >
              <CategoryIcon icon={category.icon} className="h-4 w-4 text-primary" />
              Ver todo en {category.name}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8">
        {services.length > 0 ? (
          <>
            <ServiceGrid services={services} showCategory />
            <Pagination
              basePath="/search"
              currentPage={currentPage}
              totalPages={totalPages}
              params={{ q: query }}
            />
          </>
        ) : (
          <div className="space-y-6">
            <EmptyState
              title="No encontramos nada con esa búsqueda"
              description="Probá con menos palabras o con otra forma de decirlo: «flete» en vez de «mudanza chica», por ejemplo."
              action={{ label: "Ver categorías", href: "/#categorias" }}
            />
            <PopularSearches label="O probá con:" />
          </div>
        )}
      </div>
    </main>
  );
}

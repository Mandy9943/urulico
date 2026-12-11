import ServiceCard from "@/app/(Home)/components/ServiceCard";
import Pagination from "@/components/Pagination";
import ServiceHeader from "@/components/service-header";
import { Button } from "@/components/ui/button";
import { searchCategories, searchServices } from "@/lib/services";
import { iconMap } from "@/utils/const";
import { Home, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import React from "react";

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

  const [{ services, page: currentPage, totalPages }, categories] =
    await Promise.all([searchServices(query, page), searchCategories(query)]);

  const noResults = query && services.length === 0 && categories.length === 0;

  return (
    <main className="min-h-screen bg-black text-white">
      <ServiceHeader initialQuery={query} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold mb-8">
          {query ? `Resultados para: "${query}"` : "Buscá un servicio"}
        </h1>

        {categories.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xl font-semibold mb-4">Categorías</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {categories.map((category) => {
                const Icon = iconMap[category.icon];
                return (
                  <Link
                    key={category.id}
                    href={`/categoria/${category.slug}`}
                    className="bg-gray-900/50 rounded-xl border border-gray-800 p-4 hover:border-violet-500 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {Icon && <Icon className="w-6 h-6" />}
                      <span className="font-medium">{category.name}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {services.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-4">Servicios</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {services.map((service) => (
                <ServiceCard key={service.id} {...service} />
              ))}
            </div>
            <Pagination
              basePath="/search"
              currentPage={currentPage}
              totalPages={totalPages}
              params={{ q: query }}
            />
          </section>
        )}

        {noResults && (
          <div className="text-center py-24">
            <div className="max-w-md mx-auto">
              <Search className="w-12 h-12 text-gray-600 mx-auto mb-6" />
              <h2 className="text-xl font-semibold mb-3">
                No se encontraron resultados
              </h2>
              <p className="text-gray-400 mb-8">
                No encontramos servicios ni categorías para &quot;{query}&quot;.
                Probá con otras palabras.
              </p>
              <Button asChild variant="outline">
                <Link href="/">
                  <Home className="w-4 h-4 mr-2" />
                  Volver al inicio
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

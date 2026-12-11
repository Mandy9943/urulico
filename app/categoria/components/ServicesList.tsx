import ServiceCard from "@/app/(Home)/components/ServiceCard";
import Pagination from "@/components/Pagination";
import { getCategoryServices, type CategoryFilters } from "@/lib/services";
import type { Category } from "@prisma/client";
import { notFound } from "next/navigation";

interface Props {
  category: Category;
  filters: CategoryFilters;
}

export default async function ServicesList({ category, filters }: Props) {
  const { services, page, totalPages } = await getCategoryServices(
    category.id,
    filters
  );
  if (page > 1 && page > totalPages) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {services.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-white">
            No se encontraron servicios
          </h3>
          <p className="mt-2 text-sm text-gray-300">
            Probá ajustar los filtros o hacer una nueva búsqueda.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {services.map((service) => (
              <ServiceCard key={service.id} {...service} />
            ))}
          </div>

          <Pagination
            basePath={`/categoria/${category.slug}`}
            currentPage={page}
            totalPages={totalPages}
            params={{ ...filters }}
          />
        </>
      )}
    </div>
  );
}

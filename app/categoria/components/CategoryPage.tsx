import ServiceHeader from "@/components/service-header";
import type { CategoryFilters } from "@/lib/services";
import type { Category } from "@prisma/client";
import { Suspense } from "react";
import CategoryHeader from "./CategoryHeader";
import ServicesList from "./ServicesList";

interface Props {
  category: Category;
  filters: CategoryFilters;
}

export default function CategoryPage({ category, filters }: Props) {
  return (
    <main className="min-h-screen bg-black text-white">
      <ServiceHeader />
      <CategoryHeader name={category.name} />

      <Suspense
        key={JSON.stringify(filters)}
        fallback={
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="animate-pulse h-72 bg-gray-800 rounded-md" />
              ))}
            </div>
          </div>
        }
      >
        <ServicesList category={category} filters={filters} />
      </Suspense>
    </main>
  );
}

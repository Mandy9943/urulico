import PopularSearches from "@/components/PopularSearches";
import SearchForm from "@/components/site/SearchForm";
import Link from "next/link";
import { Suspense } from "react";

export default function NotFound() {
  return (
    <main className="container-page max-w-2xl py-20 sm:py-28">
      <p className="font-display text-7xl font-extrabold text-primary">404</p>
      <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">
        Este anuncio ya no está
      </h1>
      <p className="mt-3 text-muted-foreground">
        Puede que lo hayan borrado o que el enlace esté mal. Buscá lo que
        necesitabas, seguro hay alguien más que lo ofrece.
      </p>
      <Suspense>
        <SearchForm size="lg" className="mt-8" />
      </Suspense>
      <div className="mt-5">
        <PopularSearches />
      </div>
      <Link href="/" className="mt-10 inline-block text-sm font-semibold text-primary hover:underline">
        ← Volver al inicio
      </Link>
    </main>
  );
}

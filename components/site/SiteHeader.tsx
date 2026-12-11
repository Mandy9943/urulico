"use client";

import SearchForm from "@/components/site/SearchForm";
import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

// The home has its own big search box and the publish form doesn't need one.
const PAGES_WITHOUT_SEARCH = ["/", "/publicar"];

export default function SiteHeader() {
  const pathname = usePathname();
  const showSearch = !PAGES_WITHOUT_SEARCH.includes(pathname);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="container-page flex h-16 items-center gap-4">
        <Link href="/" className="shrink-0" aria-label="Urulico, ir al inicio">
          <Image
            src="/logo.png"
            alt="Urulico"
            width={110}
            height={27}
            priority
            className="h-6 w-auto sm:h-7"
          />
        </Link>

        {showSearch && (
          <div className="hidden flex-1 md:block md:max-w-xl">
            <Suspense>
              <SearchForm />
            </Suspense>
          </div>
        )}

        <nav className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link
            href="/#categorias"
            className="hidden rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition hover:text-foreground sm:block"
          >
            Categorías
          </Link>
          <Link
            href="/publicar"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Publicar
            <span className="hidden sm:inline">gratis</span>
          </Link>
        </nav>
      </div>

      {showSearch && (
        <div className="container-page pb-3 md:hidden">
          <Suspense>
            <SearchForm />
          </Suspense>
        </div>
      )}
    </header>
  );
}

import { getCategoriesWithCounts } from "@/lib/services";
import Image from "next/image";
import Link from "next/link";

export default async function SiteFooter() {
  const categories = await getCategoriesWithCounts();

  return (
    <footer className="mt-24 border-t bg-card/40">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.2fr_2fr]">
        <div className="max-w-sm space-y-4">
          <Image
            src="/logo.png"
            alt="Urulico"
            width={120}
            height={30}
            className="h-7 w-auto"
          />
          <p className="text-sm leading-relaxed text-muted-foreground">
            Clasificados de servicios de todo Uruguay. Encontrá quién te lo
            resuelve y hablale directo, sin intermediarios ni comisiones.
          </p>
          <Link
            href="/publicar"
            className="inline-block text-sm font-semibold text-primary hover:underline"
          >
            Publicá tu servicio gratis →
          </Link>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Categorías
          </h2>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/categoria/${category.slug}`}
                  className="text-foreground/80 transition hover:text-primary"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t">
        <p className="container-page py-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Urulico · Hecho en Uruguay
        </p>
      </div>
    </footer>
  );
}

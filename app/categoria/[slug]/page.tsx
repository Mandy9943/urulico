import { getCategoryBySlug, type CategoryFilters } from "@/lib/services";
import { SITE_URL } from "@/lib/site";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryPage from "../components/CategoryPage";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<CategoryFilters>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategoryBySlug((await params).slug);
  if (!category) return {};

  const title = `${category.name} en Uruguay | Urulico`;
  const description = `Anuncios de ${category.name.toLowerCase()} en Montevideo y todo Uruguay. Contactá directo por WhatsApp, sin intermediarios.`;
  const url = `${SITE_URL}/categoria/${category.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "Urulico",
      locale: "es_UY",
      type: "website",
      images: ["/logo-512.png"],
    },
  };
}

export default async function Page({ params, searchParams }: Props) {
  const category = await getCategoryBySlug((await params).slug);
  if (!category) notFound();

  return <CategoryPage category={category} filters={await searchParams} />;
}

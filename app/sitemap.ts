import prisma from "@/lib/prisma";
import { SITE_URL } from "@/lib/site";
import type { MetadataRoute } from "next";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, services] = await Promise.all([
    prisma.category.findMany({ select: { slug: true, updatedAt: true } }),
    // A sitemap lists every URL by design; at a few thousand ads this stays
    // well under the 50k-URL limit of a single sitemap file.
    prisma.service.findMany({
      select: { id: true, updatedAt: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/publicar`, changeFrequency: "monthly", priority: 0.5 },
    ...categories.map((category) => ({
      url: `${SITE_URL}/categoria/${category.slug}`,
      lastModified: category.updatedAt,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...services.map((service) => ({
      url: `${SITE_URL}/servicio/${service.id}`,
      lastModified: service.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}

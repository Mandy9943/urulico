import { Prisma } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import prisma from "@/lib/prisma";
import { SERVICES_PER_PAGE } from "@/lib/site";

export const serviceCardSelect = {
  id: true,
  titulo: true,
  descripcion: true,
  precio: true,
  moneda: true,
  departamento: true,
  ciudad: true,
  telefonoPrincipal: true,
  whatsapp: true,
  email: true,
  contactoPor: true,
  imagenes: true,
  createdAt: true,
  category: { select: { name: true, slug: true, icon: true } },
} satisfies Prisma.ServiceSelect;

type ServiceCardRow = Prisma.ServiceGetPayload<{
  select: typeof serviceCardSelect;
}>;

export type ServiceCardData = Omit<ServiceCardRow, "imagenes"> & {
  imagen: string | null;
  tieneImagenes: boolean;
};

export function toServiceCard({ imagenes, ...service }: ServiceCardRow) {
  return {
    ...service,
    imagen: imagenes[0] ?? null,
    tieneImagenes: imagenes.length > 0,
  } satisfies ServiceCardData;
}

// Newest first, with id as tiebreaker so pages never repeat or skip rows.
const newestFirst: Prisma.ServiceOrderByWithRelationInput[] = [
  { createdAt: "desc" },
  { id: "asc" },
];

export interface CategoryFilters {
  page?: string;
  departamento?: string;
  ciudad?: string;
  moneda?: string;
  precioMin?: string;
  precioMax?: string;
}

const MAX_PAGE = 1000;

function parsePage(page?: string) {
  const parsed = Math.floor(Number(page));
  if (!Number.isSafeInteger(parsed) || parsed < 1) return 1;
  return Math.min(parsed, MAX_PAGE);
}

function parsePrice(value?: string) {
  if (!value) return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

export async function getCategoryServices(
  categoryId: string,
  filters: CategoryFilters
) {
  const precioMin = parsePrice(filters.precioMin);
  const precioMax = parsePrice(filters.precioMax);
  const hasPriceFilter = precioMin !== undefined || precioMax !== undefined;

  const where: Prisma.ServiceWhereInput = {
    categoryId,
    ...(filters.departamento && { departamento: filters.departamento }),
    ...(filters.ciudad && { ciudad: filters.ciudad }),
    ...(filters.moneda && { moneda: filters.moneda }),
    ...(hasPriceFilter && { precio: { gte: precioMin, lte: precioMax } }),
  };

  const page = parsePage(filters.page);
  const [rows, total] = await Promise.all([
    prisma.service.findMany({
      where,
      orderBy: newestFirst,
      skip: (page - 1) * SERVICES_PER_PAGE,
      take: SERVICES_PER_PAGE,
      select: serviceCardSelect,
    }),
    prisma.service.count({ where }),
  ]);

  return {
    services: rows.map(toServiceCard),
    page,
    total,
    totalPages: Math.ceil(total / SERVICES_PER_PAGE),
  };
}

const ACCENT_CLASSES: Record<string, string> = {
  a: "[aáàä]",
  e: "[eéèë]",
  i: "[iíìï]",
  o: "[oóòö]",
  u: "[uúùü]",
  n: "[nñ]",
};

/**
 * Builds a case- and accent-insensitive Postgres regex for one search word,
 * so "tantrico" also matches "Tántrico" without needing the unaccent extension.
 */
function accentInsensitivePattern(word: string) {
  const normalized = word
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  return [...normalized]
    .map((char) => ACCENT_CLASSES[char] ?? char.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("");
}

// Postgres rejects NUL bytes in text parameters.
function cleanQuery(query: string) {
  return query.replace(/\0/g, "").trim().slice(0, 200);
}

export async function searchServices(query: string, pageParam?: string) {
  const words = cleanQuery(query)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6)
    .map((word) => word.slice(0, 40));
  if (words.length === 0) {
    return { services: [], page: 1, total: 0, totalPages: 0 };
  }

  // Every word must appear in some searchable field of the ad or its category.
  const conditions = words.map((word) => {
    const pattern = accentInsensitivePattern(word);
    return Prisma.sql`(s.titulo ~* ${pattern} OR s.descripcion ~* ${pattern}
      OR s.ciudad ~* ${pattern} OR s.departamento ~* ${pattern}
      OR s.proveedor ~* ${pattern} OR c.name ~* ${pattern})`;
  });
  const whereSql = Prisma.join(conditions, " AND ");

  const page = parsePage(pageParam);
  const [idRows, countRows] = await Promise.all([
    prisma.$queryRaw<{ id: string }[]>`
      SELECT s.id FROM "Service" s
      JOIN "Category" c ON c.id = s."categoryId"
      WHERE ${whereSql}
      ORDER BY s."createdAt" DESC, s.id ASC
      LIMIT ${SERVICES_PER_PAGE} OFFSET ${(page - 1) * SERVICES_PER_PAGE}`,
    prisma.$queryRaw<{ total: bigint }[]>`
      SELECT count(*) AS total FROM "Service" s
      JOIN "Category" c ON c.id = s."categoryId"
      WHERE ${whereSql}`,
  ]);

  const ids = idRows.map((row) => row.id);
  const rows = await prisma.service.findMany({
    where: { id: { in: ids } },
    select: serviceCardSelect,
  });
  const byId = new Map(rows.map((row) => [row.id, row]));
  const services = ids
    .map((id) => byId.get(id))
    .filter((row): row is ServiceCardRow => row !== undefined)
    .map(toServiceCard);

  const total = Number(countRows[0]?.total ?? 0);
  return {
    services,
    page,
    total,
    totalPages: Math.ceil(total / SERVICES_PER_PAGE),
  };
}

// Cached per request: metadata and the page both need the category.
export const getCategoryBySlug = cache((slug: string) =>
  prisma.category.findUnique({ where: { slug } })
);

export async function searchCategories(query: string) {
  const term = cleanQuery(query);
  if (!term) return [];
  return prisma.category.findMany({
    where: { name: { contains: term, mode: "insensitive" } },
    orderBy: { name: "asc" },
  });
}

export async function getRecentServices(
  limit: number,
  { withImages = false } = {}
) {
  const rows = await prisma.service.findMany({
    where: withImages ? { imagenes: { isEmpty: false } } : undefined,
    orderBy: newestFirst,
    take: limit,
    select: serviceCardSelect,
  });
  return rows.map(toServiceCard);
}

// Used by the home, the footer and the category pages: cached for 5 minutes
// so every page view doesn't re-run the count.
export const getCategoriesWithCounts = unstable_cache(
  async () => {
    const [categories, counts] = await Promise.all([
      prisma.category.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true, slug: true, icon: true },
      }),
      prisma.service.groupBy({ by: ["categoryId"], _count: { _all: true } }),
    ]);
    const countById = new Map(
      counts.map((row) => [row.categoryId, row._count._all])
    );
    return categories.map((category) => ({
      ...category,
      total: countById.get(category.id) ?? 0,
    }));
  },
  ["categories-with-counts"],
  { revalidate: 300 }
);

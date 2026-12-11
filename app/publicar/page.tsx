import prisma from "@/lib/prisma";
import type { Metadata } from "next";
import PublicarClientSide from "./client";

export const metadata: Metadata = {
  title: "Publicá tu servicio gratis | Urulico",
  description:
    "Publicá tu anuncio de servicios gratis y sin registro. Te contactan directo por WhatsApp desde todo Uruguay.",
};

async function getCategories() {
  const categories = await prisma.category.findMany({
    orderBy: {
      name: "asc",
    },
  });
  return categories;
}

export default async function PublicarPage() {
  const categories = await getCategories();

  return <PublicarClientSide categories={categories} />;
}

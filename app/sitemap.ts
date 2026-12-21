
import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const BASE_URL = "https://gaziantepgunlukiralikev.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const apartments = await prisma.apartment.findMany({
    where: {
      status: "PUBLISHED",
    },
    select: {
      slug: true,
      updatedAt: true,
    },
  });

  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...apartments.map((apartment) => ({
      url: `${BASE_URL}/daire/${apartment.slug}`,
      lastModified: apartment.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}

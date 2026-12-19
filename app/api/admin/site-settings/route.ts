import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { message: "Yetkisiz erişim." },
      { status: 401 }
    );
  }

  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "main" },
    });

    return NextResponse.json(settings ?? {});
  } catch (error) {
    console.error("Site ayarları alınamadı:", error);
    return NextResponse.json(
      { message: "Site ayarları alınamadı." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { message: "Yetkisiz erişim." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const stringFields = [
      "title",
      "slogan",
      "phone",
      "whatsapp",
      "email",
      "address",
      "mapUrl",
      "instagram",
      "seoTitle",
      "seoDescription",
      "seoKeywords",
      "aboutTitle",
      "aboutContent",
      "logoUrl",
      "heroImageUrl",
      "heroTitle",
      "heroSubtitle",
    ] as const;

    const data: Record<string, string | null> = {};
    if ("map" in body && !("mapUrl" in body)) {
  data.mapUrl =
    typeof body.map === "string" ? body.map.trim() : null;
}

    for (const field of stringFields) {
      if (field in body) {
        data[field] =
          typeof body[field] === "string" ? body[field].trim() : null;
      }
    }

    const settings = await prisma.siteSettings.upsert({
      where: { id: "main" },
      create: {
        id: "main",
        ...data,
      },
      update: data,
    });

    return NextResponse.json({
      message: "Site ayarları kaydedildi.",
      settings,
    });
  } catch (error) {
    console.error("Site ayarları kaydetme hatası:", error);
    return NextResponse.json(
      { message: "Site ayarları kaydedilemedi." },
      { status: 500 }
    );
  }
}
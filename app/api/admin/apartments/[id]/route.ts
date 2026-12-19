
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import type { ApartmentImage } from "@prisma/client";

type Context = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: NextRequest, context: Context) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { message: "Yetkisiz erişim." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const guests = Number(body.guests);
    const dailyPrice = Number(body.dailyPrice);
    const hourlyPrice =
      body.hourlyPrice === "" || body.hourlyPrice == null
        ? null
        : Number(body.hourlyPrice);

    if (
      !name ||
      !Number.isInteger(guests) ||
      guests < 1 ||
      !Number.isInteger(dailyPrice) ||
      dailyPrice < 0 ||
      (hourlyPrice !== null &&
        (!Number.isInteger(hourlyPrice) || hourlyPrice < 0))
    ) {
      return NextResponse.json(
        { message: "Daire bilgilerini kontrol edin." },
        { status: 400 }
      );
    }

    const slug =
      typeof body.slug === "string" && body.slug.trim()
        ? body.slug.trim()
        : name
            .toLocaleLowerCase("tr-TR")
            .replace(/ı/g, "i")
            .replace(/ğ/g, "g")
            .replace(/ü/g, "u")
            .replace(/ş/g, "s")
            .replace(/ö/g, "o")
            .replace(/ç/g, "c")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

    const apartment = await prisma.apartment.update({
      where: { id },
      data: {
        name,
        slug,
        location:
          typeof body.location === "string" && body.location.trim()
            ? body.location.trim()
            : "Gaziantep",
        guests,
        beds:
          Number.isInteger(Number(body.beds)) && Number(body.beds) > 0
            ? Number(body.beds)
            : 1,
        dailyPrice,
        hourlyPrice,
        description:
          typeof body.description === "string" ? body.description : "",
        features: Array.isArray(body.features)
          ? body.features.filter((item: unknown) => typeof item === "string")
          : [],
        status: body.status === "Taslak" ? "DRAFT" : "PUBLISHED",
      },
    });

    return NextResponse.json(apartment);
  } catch (error) {
    console.error("Daire güncelleme hatası:", error);

    return NextResponse.json(
      { message: "Daire güncellenemedi. Kayıt bulunamadı veya adres zaten kullanılıyor." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: Context
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { message: "Yetkisiz erişim." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;

    await prisma.apartment.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Daire silme hatası:", error);

    return NextResponse.json(
      { message: "Daire silinemedi veya bulunamadı." },
      { status: 400 }
    );
  }
}

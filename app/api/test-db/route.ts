
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const count = await prisma.apartment.count();

    return Response.json({
      success: true,
      message: "Veritabanı bağlantısı başarılı!",
      apartmentCount: count,
    });
  } catch {
    return Response.json(
      {
        success: false,
        message: "Veritabanı bağlantısı başarısız.",
      },
      { status: 500 }
    );
  }
}

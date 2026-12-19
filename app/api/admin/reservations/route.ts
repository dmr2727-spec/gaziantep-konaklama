
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const statusMap = {
  Yeni: "NEW",
  Aranacak: "TO_CALL",
  Onaylandı: "CONFIRMED",
  İptal: "CANCELLED",
} as const;

function formatDate(date: Date | null) {
  if (!date) return "—";

  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function formatReservation(reservation: {
  id: string;
  fullName: string;
  phone: string;
  apartmentName: string;
  type: "DAILY" | "HOURLY";
  checkIn: Date | null;
  checkOut: Date | null;
  hourlyDate: Date | null;
  hourlyTime: string | null;
  duration: number | null;
  guestCount: number;
  status: string;
  createdAt: Date;
}) {
  const isDaily = reservation.type === "DAILY";

  const date = isDaily
    ? formatDate(reservation.checkIn)
    : formatDate(reservation.hourlyDate);

  const detail = isDaily
    ? `${formatDate(reservation.checkIn)} – ${formatDate(reservation.checkOut)} · ${reservation.guestCount} kişi`
    : `${reservation.hourlyTime ?? "—"} · ${reservation.duration ?? "—"} saat · ${reservation.guestCount} kişi`;

  const status =
    reservation.status === "NEW"
      ? "Yeni"
      : reservation.status === "TO_CALL"
        ? "Aranacak"
        : reservation.status === "CONFIRMED"
          ? "Onaylandı"
          : "İptal";

  return {
    id: reservation.id,
    name: reservation.fullName,
    phone: reservation.phone,
    apartment: reservation.apartmentName,
    type: isDaily ? "Günlük" : "Saatlik",
    date,
    detail,
    status,
    createdAt: reservation.createdAt,
  };
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { message: "Yetkisiz erişim." },
      { status: 401 }
    );
  }

  try {
    const reservations = await prisma.reservation.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(
      reservations.map(formatReservation)
    );
  } catch (error) {
    console.error("Rezervasyon listesi hatası:", error);

    return NextResponse.json(
      { message: "Rezervasyonlar alınamadı." },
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

    const id =
      typeof body.id === "string" ? body.id : "";

    const requestedStatus = body.status as keyof typeof statusMap;

    if (!id || !Object.prototype.hasOwnProperty.call(statusMap, requestedStatus)) {
      return NextResponse.json(
        { message: "Geçersiz rezervasyon veya durum bilgisi." },
        { status: 400 }
      );
    }

    const reservation = await prisma.reservation.update({
      where: { id },
      data: {
        status: statusMap[requestedStatus],
      },
    });

    return NextResponse.json({
      success: true,
      id: reservation.id,
      status: requestedStatus,
    });
  } catch (error) {
    console.error("Rezervasyon güncelleme hatası:", error);

    return NextResponse.json(
      { message: "Rezervasyon durumu güncellenemedi." },
      { status: 500 }
    );
  }
}

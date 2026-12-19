
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  sendSmsNotification,
  sendWhatsAppNotification,
} from '@/lib/notifications';

export const runtime = 'nodejs';

function parseDate(value: unknown): Date | null {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const slug =
      typeof body.slug === 'string' ? body.slug.trim() : '';

    const fullName =
      typeof body.fullName === 'string' ? body.fullName.trim() : '';

    const phone =
      typeof body.phone === 'string' ? body.phone.trim() : '';

    const guestCount = Number(body.guestCount);
    const type = body.type;

    if (
      !slug ||
      !fullName ||
      fullName.length > 120 ||
      !phone ||
      phone.replace(/\D/g, '').length < 10 ||
      phone.length > 30 ||
      !Number.isInteger(guestCount) ||
      guestCount < 1 ||
      guestCount > 20 ||
      !['DAILY', 'HOURLY'].includes(type)
    ) {
      return NextResponse.json(
        { message: 'Lütfen rezervasyon bilgilerini kontrol edin.' },
        { status: 400 }
      );
    }

    const apartment = await prisma.apartment.findFirst({
      where: {
        slug,
        status: 'PUBLISHED',
      },
      select: {
        id: true,
        name: true,
        guests: true,
      },
    });

    if (!apartment) {
      return NextResponse.json(
        { message: 'Seçilen daire bulunamadı veya yayında değil.' },
        { status: 404 }
      );
    }

    if (guestCount > apartment.guests) {
      return NextResponse.json(
        { message: 'Seçilen dairenin kişi kapasitesi aşıldı.' },
        { status: 400 }
      );
    }

    const checkIn =
      type === 'DAILY' ? parseDate(body.checkIn) : null;

    const checkOut =
      type === 'DAILY' ? parseDate(body.checkOut) : null;

    const hourlyDate =
      type === 'HOURLY' ? parseDate(body.hourlyDate) : null;

    const hourlyTime =
      typeof body.hourlyTime === 'string'
        ? body.hourlyTime
        : null;

    const duration =
      type === 'HOURLY' ? Number(body.duration) : null;

    if (
      type === 'DAILY' &&
      (!checkIn || !checkOut || checkOut <= checkIn)
    ) {
      return NextResponse.json(
        { message: 'Giriş ve çıkış tarihlerini kontrol edin.' },
        { status: 400 }
      );
    }

    if (
      type === 'HOURLY' &&
      (!hourlyDate ||
        !hourlyTime ||
        !/^([01]\d|2[0-3]):00$/.test(hourlyTime) ||
        !Number.isInteger(duration) ||
        duration! < 1 ||
        duration! > 24)
    ) {
      return NextResponse.json(
        { message: 'Saatlik konaklama bilgilerini kontrol edin.' },
        { status: 400 }
      );
    }

    const note =
      typeof body.note === 'string'
        ? body.note.trim().slice(0, 1000)
        : null;

    // Önce rezervasyonu veritabanına kaydet.
    const reservation = await prisma.reservation.create({
      data: {
        apartmentId: apartment.id,
        apartmentName: apartment.name,
        fullName,
        phone,
        type,
        checkIn,
        checkOut,
        hourlyDate,
        hourlyTime,
        duration,
        guestCount,
        note,
      },
    });

    // Bildirimler rezervasyon kaydından bağımsız gönderilir.
    const settings = await prisma.siteSettings.findUnique({
      where: { id: 'main' },
      select: {
        phone: true,
        whatsapp: true,
      },
    });

    const notificationData = {
      apartmentName: apartment.name,
      fullName,
      customerPhone: phone,
      type,
      checkIn,
      checkOut,
      hourlyDate,
      hourlyTime,
      duration,
      guestCount,
      note,
    };

    const notifications = await Promise.allSettled([
      settings?.whatsapp
        ? sendWhatsAppNotification(
            settings.whatsapp,
            notificationData
          )
        : Promise.reject(new Error('WhatsApp numarası kayıtlı değil.')),

      settings?.phone
        ? sendSmsNotification(
            settings.phone,
            notificationData
          )
        : Promise.reject(new Error('Telefon numarası kayıtlı değil.')),
    ]);

    const notificationStatus = {
      whatsapp: notifications[0].status === 'fulfilled',
      sms: notifications[1].status === 'fulfilled',
    };

    if (!notificationStatus.whatsapp) {
      console.error('WhatsApp bildirimi gönderilemedi.');
    }

    if (!notificationStatus.sms) {
      console.error('SMS bildirimi gönderilemedi.');
    }

    return NextResponse.json(
      {
        message: 'Rezervasyon talebiniz alındı.',
        reservationId: reservation.id,
        notifications: notificationStatus,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Rezervasyon kayıt hatası:', error);

    return NextResponse.json(
      { message: 'Rezervasyon kaydedilemedi. Lütfen tekrar deneyin.' },
      { status: 500 }
    );
  }
}

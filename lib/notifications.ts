
function normalizeNumber(value: string) {
  let digits = value.replace(/\D/g, '');

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  if (digits.startsWith('0')) {
    digits = `90${digits.slice(1)}`;
  } else if (!digits.startsWith('90')) {
    digits = `90${digits}`;
  }

  return digits;
}

function formatDate(value: Date | null) {
  if (!value) return '-';

  return new Intl.DateTimeFormat('tr-TR', {
    dateStyle: 'short',
    timeZone: 'Europe/Istanbul',
  }).format(value);
}

type ReservationNotification = {
  apartmentName: string;
  fullName: string;
  customerPhone: string;
  type: 'DAILY' | 'HOURLY';
  checkIn: Date | null;
  checkOut: Date | null;
  hourlyDate: Date | null;
  hourlyTime: string | null;
  duration: number | null;
  guestCount: number;
  note: string | null;
};

function getReservationDetails(r: ReservationNotification) {
  const date =
    r.type === 'DAILY'
      ? `${formatDate(r.checkIn)} - ${formatDate(r.checkOut)}`
      : formatDate(r.hourlyDate);

  const time =
    r.type === 'DAILY'
      ? 'Günlük konaklama'
      : `${r.hourlyTime || '-'} / ${r.duration || '-'} saat`;

  return {
    date,
    time,
    type: r.type === 'DAILY' ? 'Günlük' : 'Saatlik',
  };
}

export async function sendWhatsAppNotification(
  recipient: string,
  reservation: ReservationNotification
) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME;
  const version = process.env.WHATSAPP_API_VERSION || 'v27.0';

  if (!token || !phoneNumberId || !templateName) {
    throw new Error('WhatsApp API ayarları eksik.');
  }

  const details = getReservationDetails(reservation);
  const number = normalizeNumber(recipient);

  const parameters = [
    reservation.apartmentName,
    details.type,
    reservation.fullName,
    reservation.customerPhone,
    String(reservation.guestCount),
    details.date,
    details.time,
    reservation.note || '-',
  ];

  const response = await fetch(
    `https://graph.facebook.com/${version}/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: number,
        type: 'template',
        template: {
          name: templateName,
          language: {
            code: process.env.WHATSAPP_TEMPLATE_LANGUAGE || 'tr',
          },
          components: [
            {
              type: 'body',
              parameters: parameters.map((value) => ({
                type: 'text',
                text: value,
              })),
            },
          ],
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`WhatsApp gönderilemedi: ${error}`);
  }

  return true;
}

// Netgsm token önbelleği
let netgsmToken: string | null = null;
let netgsmTokenExpiresAt = 0;
let netgsmTokenPromise: Promise<string> | null = null;

async function getNetgsmToken(): Promise<string> {
  if (netgsmToken && Date.now() < netgsmTokenExpiresAt) {
    return netgsmToken;
  }

  if (netgsmTokenPromise) {
    return netgsmTokenPromise;
  }

  const tokenRequest: Promise<string> = (async () => {
    const apiKey = process.env.NETGSM_API_KEY;

    if (!apiKey) {
      throw new Error('Netgsm API anahtarı eksik.');
    }

    const response = await fetch(
      'https://ext-api.netgsm.com.tr/auth/v3/token/refresh',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refresh_token: apiKey,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.access_token) {
      throw new Error('Netgsm erişim tokenı alınamadı.');
    }

    const accessToken = String(data.access_token);

    netgsmToken = accessToken;
    netgsmTokenExpiresAt =
      Date.now() + Math.max(60, Number(data.expires_in) - 300) * 1000;

    return accessToken;
  })();

  netgsmTokenPromise = tokenRequest;

  try {
    return await tokenRequest;
  } finally {
    netgsmTokenPromise = null;
  }
}

export async function sendSmsNotification(
  recipient: string,
  reservation: ReservationNotification
) {
  const sender = process.env.NETGSM_SENDER;

  if (!sender) {
    throw new Error('Netgsm gönderici başlığı eksik.');
  }

  const token = await getNetgsmToken();
  const details = getReservationDetails(reservation);

  const message =
    `DEMIR KONAKLAMA - YENI REZERVASYON\n` +
    `Daire: ${reservation.apartmentName}\n` +
    `Tur: ${details.type}\n` +
    `Ad Soyad: ${reservation.fullName}\n` +
    `Telefon: ${reservation.customerPhone}\n` +
    `Kisi: ${reservation.guestCount}\n` +
    `Tarih: ${details.date}\n` +
    `Saat/Sure: ${details.time}\n` +
    `Not: ${reservation.note || '-'}`;

  const response = await fetch(
    'https://ext-api.netgsm.com.tr/sms/v3/send',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender,
        messages: [
          {
            recipient: `+${normalizeNumber(recipient)}`,
            text: message,
          },
        ],
        encoding: 'TURKISH',
        iysFilter: 'NONE',
        appName: 'Demir Konaklama',
      }),
    }
  );

  const data = await response.json();

  if (!response.ok || data.accepted < 1) {
    throw new Error(
      `SMS gönderilemedi: ${JSON.stringify(data)}`
    );
  }

  return true;
}

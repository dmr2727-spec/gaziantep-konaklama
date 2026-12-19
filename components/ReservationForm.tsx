
'use client';

import { useMemo, useState } from 'react';
import { CalendarDays, Clock3, Users, Send } from 'lucide-react';
import type { Apartment } from '@/lib/apartments';

export default function ReservationForm({
  apartments,
  selectedSlug,
}: {
  apartments: Apartment[];
  selectedSlug?: string;
}) {
  const [kind, setKind] = useState<'daily' | 'hourly'>('daily');
  const [slug, setSlug] = useState(
    selectedSlug || apartments[0]?.slug || ''
  );

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState('2');

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('2');
  const [note, setNote] = useState('');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const chosen = useMemo(
    () => apartments.find((a) => a.slug === slug),
    [apartments, slug]
  );

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setSuccess('');
    setError('');

    if (!chosen) {
      setError('Lütfen bir daire seçin.');
      setLoading(false);
      return;
    }

    if (kind === 'daily' && checkOut <= checkIn) {
      setError('Çıkış tarihi giriş tarihinden sonra olmalıdır.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          slug,
          type: kind === 'daily' ? 'DAILY' : 'HOURLY',
          fullName: name,
          phone,
          guestCount: Number(guests),
          checkIn: kind === 'daily' ? checkIn : null,
          checkOut: kind === 'daily' ? checkOut : null,
          hourlyDate: kind === 'hourly' ? date : null,
          hourlyTime: kind === 'hourly' ? time : null,
          duration: kind === 'hourly' ? Number(duration) : null,
          note,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Rezervasyon gönderilemedi.');
      }

      setSuccess(
        'Rezervasyon talebiniz başarıyla alındı. En kısa sürede sizinle iletişime geçeceğiz.'
      );

      setName('');
      setPhone('');
      setNote('');
      setCheckIn('');
      setCheckOut('');
      setDate('');
      setTime('');
      setDuration('2');
      setGuests('2');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Bir hata oluştu. Lütfen tekrar deneyin.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="reservation-form" onSubmit={submit}>
      <div className="form-heading">
        <span className="eyebrow">REZERVASYON TALEBİ</span>
        <h3>Konaklamanızı planlayın</h3>
        <p>
          Bilgilerinizi bırakın, uygunluk için sizinle iletişime geçelim.
        </p>
      </div>

      <div className="booking-switch">
        <button
          type="button"
          className={kind === 'daily' ? 'active' : ''}
          onClick={() => setKind('daily')}
        >
          Günlük konaklama
        </button>

        <button
          type="button"
          className={kind === 'hourly' ? 'active' : ''}
          onClick={() => setKind('hourly')}
        >
          Saatlik konaklama
        </button>
      </div>

      <label>
        Daire seçimi
        <select
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          required
        >
          {apartments.map((a) => (
            <option key={a.slug} value={a.slug}>
              {a.name}
            </option>
          ))}
        </select>
      </label>

      {kind === 'daily' ? (
        <div className="form-grid">
          <label>
            <CalendarDays /> Giriş tarihi
            <input
              required
              type="date"
              value={checkIn}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setCheckIn(e.target.value)}
            />
          </label>

          <label>
            <CalendarDays /> Çıkış tarihi
            <input
              required
              type="date"
              value={checkOut}
              min={checkIn || new Date().toISOString().slice(0, 10)}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </label>
        </div>
      ) : (
        <>
          <label>
            <CalendarDays /> Konaklama tarihi
            <input
              required
              type="date"
              value={date}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>

          <div className="form-grid">
            <label>
              <Clock3 /> Giriş saati
              <select
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
              >
                <option value="">Saat seçin</option>
                {Array.from(
                  { length: 24 },
                  (_, i) => `${String(i).padStart(2, '0')}:00`
                ).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <Clock3 /> Kalış süresi
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              >
                {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((h) => (
                  <option key={h} value={h}>
                    {h} saat
                  </option>
                ))}
              </select>
            </label>
          </div>
        </>
      )}

      <div className="form-grid">
        <label>
          <Users /> Kişi sayısı
          <select
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
          >
            {Array.from(
              { length: chosen?.guests || 6 },
              (_, i) => i + 1
            ).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <label>
          Ad Soyad
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Adınız ve soyadınız"
          />
        </label>
      </div>

      <label>
        Telefon numarası
        <input
          required
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="05XX XXX XX XX"
        />
      </label>

      <label>
        Notunuz (isteğe bağlı)
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Varsa eklemek istedikleriniz..."
        />
      </label>

      {success && (
        <div
          role="status"
          style={{
            padding: 12,
            borderRadius: 8,
            background: '#dcfce7',
            color: '#166534',
          }}
        >
          {success}
        </div>
      )}

      {error && (
        <div
          role="alert"
          style={{
            padding: 12,
            borderRadius: 8,
            background: '#fee2e2',
            color: '#991b1b',
          }}
        >
          {error}
        </div>
      )}

      <button
        className="btn btn-primary submit-btn"
        type="submit"
        disabled={loading || apartments.length === 0}
      >
        <Send size={17} />
        {loading ? 'Gönderiliyor...' : 'Rezervasyon talebi gönder'}
      </button>

      <small className="form-note">
        Talebiniz kesin rezervasyon değildir. Uygunluk ve fiyat bilgisi
        işletme tarafından teyit edilir.
      </small>
    </form>
  );
}

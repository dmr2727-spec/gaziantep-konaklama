
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Clock3,
  ShieldCheck,
  MapPin,
  Wifi,
  CarFront,
  Sparkles,
  MessageCircle,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import type { Apartment } from '@/lib/apartments';
import ReservationForm from '@/components/ReservationForm';
export const dynamic = "force-dynamic";

const defaultHome =
  'Günlük veya saatlik konaklama seçenekleriyle kendinize uygun daireyi keşfedin.';

const defaultAbout =
  'Gaziantep’te konaklama ihtiyacınız için pratik ve konforlu seçenekler sunuyoruz. İhtiyacınıza uygun daireyi seçin, talebinizi iletin; detayları birlikte netleştirelim.';

const defaultFaq =
  'Rezervasyon talebiniz işletmemiz tarafından telefonla teyit edilir.';

export default async function Home() {
  const [dbApartments, settings, pageRecords] = await Promise.all([
    prisma.apartment.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [
        { sortOrder: 'asc' },
        { createdAt: 'desc' },
      ],
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    }),

    prisma.siteSettings.findUnique({
      where: { id: 'main' },
      select: {
        title: true,
        slogan: true,
        phone: true,
        whatsapp: true,
        address: true,
        mapUrl: true,
        aboutTitle: true,
      },
    }),

    prisma.sitePage.findMany({
      where: {
        slug: { in: ['home', 'about', 'faq'] },
      },
    }),
  ]);

  const pageContent = (slug: string, fallback: string) =>
    pageRecords.find((page) => page.slug === slug)?.content || fallback;

  const homeText = pageContent('home', defaultHome);
  const aboutText = pageContent('about', defaultAbout);
  const faqText = pageContent('faq', defaultFaq);

  const brandTitle = settings?.title?.trim() || 'Demir Konaklama';
  const heroTitle =
    settings?.slogan?.trim() || "Gaziantep'te Konforlu Konaklama";
  const aboutTitle = settings?.aboutTitle?.trim() || 'Hakkımızda';

  const phone = settings?.phone?.trim() || '';
  const phoneHref = phone
    ? `tel:${phone.replace(/[^\d+]/g, '')}`
    : undefined;

  const whatsapp = settings?.whatsapp?.replace(/\D/g, '') || '';
  const whatsappNumber = whatsapp
    ? whatsapp.startsWith('0')
      ? `90${whatsapp.slice(1)}`
      : whatsapp.startsWith('90')
        ? whatsapp
        : `90${whatsapp}`
    : '';

  const whatsappMessage =
    'Merhaba, Demir Konaklama web sitenizden aldım numaranızı. Konaklama seçenekleriniz ve müsaitlik durumu hakkında bilgi almak istiyorum.';

  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`
    : undefined;

  const apartments: Apartment[] = dbApartments.map((a) => ({
    slug: a.slug,
    name: a.name,
    location: a.location,
    guests: a.guests,
    beds: a.beds,
    dailyPrice: a.dailyPrice,
    hourlyPrice: a.hourlyPrice ?? 0,
    description: a.description,
    features: a.features,
    image:
      a.images[0]?.url ||
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=85&w=1200&auto=format&fit=crop',
  }));

  return (
    <main>
      <section className="hero">
        <div className="hero-shade" />

        <div className="container hero-content">
          <span className="eyebrow light">
            {brandTitle.toLocaleUpperCase('tr-TR')}
          </span>

          <h1>
            {heroTitle}
          </h1>

          <p>{homeText}</p>

          <div className="hero-actions">
            <a className="btn btn-gold" href="#daireler">
              Daireleri keşfet <ArrowRight size={17} />
            </a>

            {phoneHref && (
              <a className="btn btn-outline" href={phoneHref}>
                Hemen bizi arayın
              </a>
            )}
          </div>

          <div className="hero-points">
            <span><Check /> Özenle hazırlanan daireler</span>
            <span><Check /> Esnek konaklama seçenekleri</span>
            <span><Check /> Güvenli ve konforlu konaklama</span>
            <span><Check /> Modern ve yeni eşyalar</span>
            <span><Check /> Kolay rezervasyon ve hızlı iletişim</span>

          </div>
        </div>

        <div className="hero-label">
          {brandTitle.toLocaleUpperCase('tr-TR')} <span>•</span> GAZİANTEP
        </div>
      </section>

      <section className="trust-strip">
        <div className="container trust-grid">
          <div>
            <ShieldCheck />
            <span>
              <b>Güvenli iletişim</b>
              <small>Doğrudan işletme ile görüşün</small>
            </span>
          </div>

          <div>
            <Clock3 />
            <span>
              <b>Saatlik & günlük</b>
              <small>İhtiyacınıza uygun seçenek</small>
            </span>
          </div>

          <div>
            <Sparkles />
            <span>
              <b>Özenli konfor</b>
              <small>Temiz ve kullanışlı alanlar</small>
            </span>
          </div>
        </div>
      </section>

      <section className="section container" id="daireler">
        <div className="section-top">
          <div>
            <span className="eyebrow">KONAKLAMA SEÇENEKLERİ</span>
            <h2>Size uygun daireyi bulun</h2>
            <p>
              Farklı ihtiyaçlara göre hazırlanmış konaklama alanlarımızı
              inceleyin.
            </p>
          </div>

          <span className="section-count">
            {String(apartments.length).padStart(2, '0')} DAİRE
          </span>
        </div>

        <div className="apartment-grid">
          {apartments.map((a, i) => (
            <article className="apartment-card" key={a.slug}>
              <Link
                href={`/daire/${encodeURIComponent(a.slug)}`}
                className="apartment-photo"
              >
                <Image
                  src={a.image}
                  alt={a.name}
                  fill
                  sizes="(max-width: 700px) 100vw, 33vw"
                  priority={i === 0}
                />

                <span className="photo-tag">{brandTitle.toLocaleUpperCase('tr-TR')}</span>
              </Link>

              <div className="apartment-info">
                <div className="location">
                  <MapPin size={14} />
                  {a.location}
                </div>

                <h3>{a.name}</h3>
                <p>{a.description}</p>

                <div className="apartment-meta">
                  <span><UsersIcon /> {a.guests} kişi</span>
                  <span><Wifi size={15} /> Wi-Fi</span>
                  <span><CarFront size={15} /> Otopark</span>
                </div>

                <div className="price-row">
                  <div>
                    <small>Günlük başlangıç</small>
                    <b>
                      {a.dailyPrice.toLocaleString('tr-TR')} ₺{' '}
                      <small>/ gün</small>
                    </b>
                  </div>

                  <Link
                    href={`/daire/${encodeURIComponent(a.slug)}`}
                    className="round-arrow"
                    aria-label={`${a.name} detay`}
                  >
                    <ArrowRight />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {apartments.length === 0 && (
          <p className="admin-muted">
            Şu anda yayında daire bulunmuyor.
          </p>
        )}
      </section>

      <section className="booking-section" id="rezervasyon">
        <div className="container booking-layout">
          <div className="booking-copy">
            <span className="eyebrow light">İLK ADIMI ATIN</span>

            <h2>
              Konaklamanızı
              <br />
              <em>kolayca planlayın.</em>
            </h2>

            <p>
              Günlük veya saatlik talebinizi oluşturun. Ekibimiz uygunluk ve
              güncel fiyat bilgisi için sizinle iletişime geçsin.
            </p>

            <div className="booking-benefit">
              <Check /> Üyelik veya hesap oluşturma gerekmez
            </div>

            <div className="booking-benefit">
              <Check /> Rezervasyon işletme onayıyla kesinleşir
            </div>

            <div className="booking-contact">
              <span>Telefonla rezervasyon</span>

              {phoneHref ? (
                <a href={phoneHref}>{phone}</a>
              ) : (
                <small>Telefon numarası henüz eklenmedi.</small>
              )}
            </div>
          </div>

          <ReservationForm apartments={apartments} />
        </div>
      </section>

      <section className="about-section container" id="hakkimizda">
        <div className="about-mark">D.</div>

        <div>
          <span className="eyebrow">{brandTitle.toLocaleUpperCase('tr-TR')}</span>
          <h2>{aboutTitle}</h2>
          <p style={{ whiteSpace: 'pre-line' }}>{aboutText}</p>

          <a className="text-link" href="#iletisim">
            Bize ulaşın <ArrowRight size={16} />
          </a>
        </div>
      </section>

      <section className="section container" id="sss">
        <div className="section-top">
          <div>
            <span className="eyebrow">MERAK EDİLENLER</span>
            <h2>Sıkça sorulan sorular</h2>
          </div>
        </div>

        <div className="admin-panel-card">
          <p style={{ whiteSpace: 'pre-line' }}>{faqText}</p>
        </div>
      </section>

      <footer id="iletisim">
        <div className="container footer-inner">
          <div className="brand footer-brand">
            <span className="brand-mark">D</span>
            <span>
              {brandTitle.toLocaleUpperCase('tr-TR')}
              <small>GAZİANTEP</small>
            </span>
          </div>

          <div>
            <b>İletişim</b>
            {phoneHref ? (
              <a href={phoneHref}>{phone}</a>
            ) : (
              <small>Telefon numarası henüz eklenmedi.</small>
            )}
            {whatsappHref && (
              <a href={whatsappHref} target="_blank" rel="noreferrer">
                <MessageCircle size={15} /> WhatsApp
              </a>
            )}
          </div>

          <div>
            <b>Konum</b>
            {settings?.address ? (
              <span>{settings.address}</span>
            ) : (
              <span>Gaziantep, Türkiye</span>
            )}
            {settings?.mapUrl && (
              <a href={settings.mapUrl} target="_blank" rel="noreferrer">
                Haritada görüntüle
              </a>
            )}
          </div>

          <div className="copyright">
            © {new Date().getFullYear()} {brandTitle}. Tüm hakları saklıdır.
          </div>
        </div>
      </footer>
    </main>
  );
}

function UsersIcon() {
  return <span className="mini-users">♙</span>;
}

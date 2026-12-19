
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, Users, ArrowLeft, Check } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import ReservationForm from '@/components/ReservationForm';

export default async function ApartmentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const a = await prisma.apartment.findFirst({
    where: {
      slug: decodeURIComponent(slug),
      
    },
    include: {
      images: {
        orderBy: {
          sortOrder: 'asc',
        },
      },
    },
  });

  if (!a) {
    notFound();
  }

  const apartment = {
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
  };

  const images =
    a.images.length > 0
      ? a.images.map((image) => image.url)
      : [apartment.image];

  return (
    <main className="detail-page">
      <div className="container">
        <Link href="/#daireler" className="back-link">
          <ArrowLeft size={16} /> Dairelere dön
        </Link>

        <div className="detail-layout">
          <div>
            <div className="detail-image">
              <Image
                src={apartment.image}
                alt={apartment.name}
                fill
                sizes="(max-width: 800px) 100vw, 65vw"
                priority
              />
            </div>

            {images.length > 1 && (
              <div className="feature-grid">
                {images.slice(1).map((url, index) => (
                  <div
                    key={`${url}-${index}`}
                    style={{
                      position: 'relative',
                      height: 160,
                      overflow: 'hidden',
                      borderRadius: 8,
                    }}
                  >
                    <Image
                      src={url}
                      alt={`${apartment.name} - ${index + 2}`}
                      fill
                      sizes="(max-width: 800px) 50vw, 30vw"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="detail-title">
              <div className="location">
                <MapPin size={15} />
                {apartment.location}
              </div>

              <h1>{apartment.name}</h1>
              <p>{apartment.description}</p>
            </div>

            <div className="features">
              <h3>Daire özellikleri</h3>

              <div className="feature-grid">
                {apartment.features.map((feature) => (
                  <span key={feature}>
                    <Check size={16} />
                    {feature}
                  </span>
                ))}
              </div>

              <div className="capacity">
                <Users />
                En fazla {apartment.guests} kişi · {apartment.beds} yatak
              </div>
            </div>
          </div>

          <aside className="detail-booking">
            <div className="detail-price">
              <small>Günlük başlangıç fiyatı</small>
              <b>
                {apartment.dailyPrice.toLocaleString('tr-TR')} ₺
              </b>
              <span>
                Saatlik fiyat: {apartment.hourlyPrice.toLocaleString('tr-TR')} ₺ / saat
              </span>
            </div>

            <ReservationForm
              apartments={[apartment]}
              selectedSlug={apartment.slug}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}

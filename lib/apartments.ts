export type Apartment = {
  slug: string; name: string; location: string; guests: number; beds: number;
  dailyPrice: number; hourlyPrice: number; description: string; features: string[]; image: string;
};
export const apartments: Apartment[] = [
  { slug: 'merkez-suit', name: 'Merkez Suit', location: 'Şahinbey / Gaziantep', guests: 2, beds: 1, dailyPrice: 1800, hourlyPrice: 450, description: 'Şehrin merkezinde, modern detaylarla hazırlanmış konforlu bir konaklama alanı.', features: ['Ücretsiz Wi-Fi', 'Klima', 'Akıllı TV', 'Mutfak', 'Otopark'], image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=85&w=1200&auto=format&fit=crop' },
  { slug: 'premium-residence', name: 'Premium Residence', location: 'Şehitkamil / Gaziantep', guests: 4, beds: 2, dailyPrice: 2400, hourlyPrice: 550, description: 'Geniş yaşam alanı ve zarif dekorasyonuyla keyifli bir konaklama deneyimi.', features: ['Ücretsiz Wi-Fi', 'Klima', 'Balkon', 'Tam donanımlı mutfak', 'Otopark'], image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=85&w=1200&auto=format&fit=crop' },
  { slug: 'aile-konutu', name: 'Aile Konutu', location: 'İbrahimli / Gaziantep', guests: 5, beds: 3, dailyPrice: 2900, hourlyPrice: 650, description: 'Aile ve arkadaş grupları için ferah, aydınlık ve kullanışlı daire.', features: ['Ücretsiz Wi-Fi', 'Klima', '3 yatak', 'Mutfak', 'Güvenli giriş'], image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=85&w=1200&auto=format&fit=crop' }
];

# Demir Konaklama — başlangıç şablonu

Gaziantep için Next.js 15 + TypeScript tabanlı, mobil uyumlu konaklama sitesi arayüzü.

## Gereksinimler
- Node.js 20.9 veya üzeri (tercihen Node 22 LTS)
- VS Code

## Kurulum
1. ZIP dosyasını çıkarın ve klasörü VS Code ile açın.
2. VS Code terminalini açın.
3. Şu komutları sırayla çalıştırın:

```bash
npm install
npm run dev
```

4. Tarayıcıda http://localhost:3000 adresini açın.

## İlk düzenlenecek dosyalar
- `lib/apartments.ts`: Daire adları, açıklamaları, fiyatları, kişi kapasiteleri ve fotoğrafları.
- `components/Header.tsx`: Üst menü ve telefon bağlantısı.
- `app/page.tsx`: Ana sayfa metinleri ve bölümleri.
- `app/globals.css`: Renkler, yazı tipleri ve tasarım.
- `components/ReservationForm.tsx`: Günlük/saatlik rezervasyon formu.

## Demo hakkında önemli notlar
- Daireler, fiyatlar ve fotoğraflar örnektir; gerçek bilgilerle değiştirilmelidir.
- `+905XXXXXXXXX` telefon alanları yer tutucudur. Yayına almadan önce gerçek işletme numarasıyla değiştirin.
- Rezervasyon formu şu anda demo modundadır; gönderimde tarayıcı uyarısı gösterir. Henüz veritabanına kayıt yapmaz ve WhatsApp'a göndermez.
- Yönetim paneli, yönetici girişi, PostgreSQL/Prisma, rezervasyon kayıtları ve WhatsApp bildirimi sonraki geliştirme aşamasında eklenecektir.
- Müsaitlik takvimi müşteriye gösterilmez; talepler işletme tarafından kontrol edilerek onaylanır.

## Sonraki geliştirme aşaması
PostgreSQL + Prisma veritabanı, güvenli yönetici girişi, daire/fotoğraf/fiyat yönetimi, rezervasyon talepleri ekranı ve WhatsApp bildirimi kurulacaktır.

## Yönetim paneli önizlemesi

Geliştirme sunucusunu çalıştırdıktan sonra `http://localhost:3000/admin` adresini aç.

Bu ilk yönetim paneli sürümünde şunlar bulunur:
- Genel bakış ve örnek rezervasyon özeti
- Daire ekleme, düzenleme ve silme arayüzü
- Günlük/saatlik rezervasyon talepleri ve durum seçimi
- Ana sayfa, Hakkımızda ve SSS metin alanları
- Telefon, WhatsApp, adres, harita ve sosyal medya alanları
- Marka adı, ana sayfa sloganı ve SEO alanları
- Google Analytics / Ads entegrasyonu için hazırlık ekranı

**Önemli:** Bu aşama yönetim panelinin çalışan arayüz önizlemesidir. Veriler şimdilik yalnızca bu tarayıcının `localStorage` alanında tutulur. Gerçek müşterilerden rezervasyon almak, paneli parola ile korumak ve içerikleri canlı siteye yansıtmak için sonraki aşamada PostgreSQL/Prisma veritabanı, güvenli yönetici oturumu ve API bağlantısı kurulmalıdır. Örnek rezervasyonlar gerçek müşteri kayıtları değildir.

'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  FileText,
  Image as ImageIcon,
  Phone,
  Palette,
  Search,
  BarChart3,
  Menu,
  X,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Clock3,
  Users,
  Eye,
  Save,
  ExternalLink,
  MessageCircle,
  ChevronRight,
  LogOut,
  CircleHelp,
} from 'lucide-react';
import ApartmentImageManager from './ApartmentImageManager';

type Tab =
  | 'overview'
  | 'apartments'
  | 'reservations'
  | 'pages'
  | 'contact'
  | 'appearance'
  | 'seo'
  | 'analytics';

type Apartment = {
  id: string;
  name: string;
  slug: string;
  location: string;
  guests: number;
  beds: number;
  dailyPrice: string;
  hourlyPrice: string;
  description: string;
  features: string[];
  status: string;
};

type Reservation = {
  id: string;
  name: string;
  phone: string;
  apartment: string;
  type: 'Günlük' | 'Saatlik';
  date: string;
  detail: string;
  status: string;
  createdAt?: string;
};

type PageContents = {
  home: string;
  about: string;
  faq: string;
};

const menu: {
  id: Tab;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
  { id: 'apartments', label: 'Daire Yönetimi', icon: Building2 },
  { id: 'reservations', label: 'Rezervasyonlar', icon: CalendarDays },
  { id: 'pages', label: 'Sayfa ve İçerikler', icon: FileText },
  { id: 'contact', label: 'İletişim Bilgileri', icon: Phone },
  { id: 'appearance', label: 'Görünüm ve Görseller', icon: Palette },
  { id: 'seo', label: 'SEO Ayarları', icon: Search },
  { id: 'analytics', label: 'İstatistikler', icon: BarChart3 },
];

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [editing, setEditing] = useState<Apartment | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState<'logo' | 'hero' | null>(null);

  const [site, setSite] = useState({
    logoUrl: '',
    heroImageUrl: '',
    phone: '0 (___) ___ __ __',
    whatsapp: '90__________',
    address: 'Gaziantep',
    map: '',
    title: 'Demir Konaklama',
    slogan: "Gaziantep'te Konforlu Konaklama",
    aboutTitle: 'Hakkımızda',
    instagram: '',
    email: '',
    seoTitle: 'Demir Konaklama | Gaziantep',
    seoDescription: 'Gaziantep günlük ve saatlik konaklama seçenekleri.',
  });

  const [pages, setPages] = useState<PageContents>({
    home: 'Gaziantep’te konforlu konaklama deneyimi.',
    about:
      'Demir Konaklama olarak misafirlerimize temiz, konforlu ve güvenilir daireler sunuyoruz.',
    faq: 'Rezervasyon talebiniz işletmemiz tarafından telefonla teyit edilir.',
  });

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Çıkış yapılamadı.');
      }

      window.location.href = '/admin/login';
    } catch {
      alert('Çıkış sırasında bir hata oluştu.');
    }
  };

  // Yönetim paneli verilerini veritabanından yükle.
  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      setLoading(true);

      const results = await Promise.allSettled([
        fetch('/api/admin/apartments'),
        fetch('/api/admin/site-settings'),
        fetch('/api/admin/reservations'),
        fetch('/api/admin/pages'),
      ]);

      if (cancelled) return;

      // Daireler
      if (results[0].status === 'fulfilled') {
        try {
          const response = results[0].value;

          if (!response.ok) {
            throw new Error('Daireler alınamadı.');
          }

          const data = await response.json();

          if (!cancelled && Array.isArray(data)) {
            setApartments(
              data.map((apartment: any) => ({
                ...apartment,
                dailyPrice: String(apartment.dailyPrice ?? ''),
                hourlyPrice:
                  apartment.hourlyPrice == null
                    ? ''
                    : String(apartment.hourlyPrice),
                status:
                  apartment.status === 'DRAFT' ||
                  apartment.status === 'Taslak'
                    ? 'Taslak'
                    : 'Yayında',
              }))
            );
          }
        } catch (error) {
          console.error('Daire listesi hatası:', error);
        }
      } else {
        console.error('Daire listesi yüklenemedi:', results[0].reason);
      }

      // Site ayarları
      if (results[1].status === 'fulfilled') {
        try {
          const response = results[1].value;

          if (!response.ok) {
            throw new Error('Site ayarları alınamadı.');
          }

          const data = await response.json();

          if (!cancelled) {
            setSite((current) => ({
              ...current,
              ...data,
              map: data.mapUrl ?? data.map ?? current.map,
            }));
          }
        } catch (error) {
          console.error('Site ayarları yüklenemedi:', error);
        }
      } else {
        console.error('Site ayarları yüklenemedi:', results[1].reason);
      }

      // Rezervasyonlar
      if (results[2].status === 'fulfilled') {
        try {
          const response = results[2].value;

          if (!response.ok) {
            throw new Error('Rezervasyonlar alınamadı.');
          }

          const data = await response.json();

          if (!cancelled) {
            setReservations(Array.isArray(data) ? data : []);
          }
        } catch (error) {
          console.error('Rezervasyonlar yüklenemedi:', error);
        }
      } else {
        console.error('Rezervasyonlar yüklenemedi:', results[2].reason);
      }

      // Ana sayfa metinleri
      if (results[3].status === 'fulfilled') {
        try {
          const response = results[3].value;

          if (!response.ok) {
            throw new Error('Sayfa içerikleri alınamadı.');
          }

          const data = await response.json();
          const content = data.pages ?? data;

          if (!cancelled && content) {
            setPages((current) => ({
              ...current,
              ...content,
            }));
          }
        } catch (error) {
          console.error('Sayfa içerikleri yüklenemedi:', error);
        }
      } else {
        console.error('Sayfa içerikleri yüklenemedi:', results[3].reason);
      }

      if (!cancelled) {
        setLoading(false);
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);
  const uploadSiteImage = async (
  file: File,
  imageType: 'logo' | 'hero'
) => {
  if (!file.type.startsWith('image/')) {
    alert('Lütfen bir görsel dosyası seç.');
    return;
  }

  if (file.size > 8 * 1024 * 1024) {
    alert('Görsel en fazla 8 MB olabilir.');
    return;
  }

  setUploadingImage(imageType);

  try {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('imageType', imageType);

    const response = await fetch('/api/admin/site-settings/images', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Görsel yüklenemedi.');
    }

    const imageUrl =
      imageType === 'logo'
        ? data.settings.logoUrl
        : data.settings.heroImageUrl;

    setSite((current) => ({
      ...current,
      [imageType === 'logo' ? 'logoUrl' : 'heroImageUrl']: imageUrl,
    }));

    alert(data.message || 'Görsel başarıyla yüklendi.');
  } catch (error) {
    alert(
      error instanceof Error ? error.message : 'Görsel yüklenemedi.'
    );
  } finally {
    setUploadingImage(null);
  }
};

const deleteSiteImage = async (imageType: 'logo' | 'hero') => {
  const label = imageType === 'logo' ? 'logoyu' : 'kapak görselini';

  if (!confirm(`${label} silmek istediğine emin misin?`)) return;

  try {
    const response = await fetch('/api/admin/site-settings/images', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ imageType }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Görsel silinemedi.');
    }

    setSite((current) => ({
      ...current,
      [imageType === 'logo' ? 'logoUrl' : 'heroImageUrl']: '',
    }));

    alert(data.message || 'Görsel silindi.');
  } catch (error) {
    alert(
      error instanceof Error ? error.message : 'Görsel silinemedi.'
    );
  }
};
  const saveSiteSettings = async () => {
    try {
      const response = await fetch('/api/admin/site-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: site.title,
          slogan: site.slogan,
          phone: site.phone,
          whatsapp: site.whatsapp,
          email: site.email,
          address: site.address,
          mapUrl: site.map,
          instagram: site.instagram,
          aboutTitle: site.aboutTitle,
          seoTitle: site.seoTitle,
          seoDescription: site.seoDescription,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Ayarlar kaydedilemedi.');
      }

      setSaved(true);
      window.setTimeout(() => setSaved(false), 2200);

      alert('Site ayarları başarıyla kaydedildi.');
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Site ayarları kaydedilemedi.'
      );
    }
  };

  // Sayfa içeriklerini veritabanına kaydet.
  const savePages = async () => {
    try {
      const response = await fetch('/api/admin/pages', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pages }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Sayfa içerikleri kaydedilemedi.'
        );
      }

      const content = data.pages ?? data;

      if (content) {
        setPages((current) => ({
          ...current,
          ...content,
        }));
      }

      setSaved(true);
      window.setTimeout(() => setSaved(false), 2200);

      alert('Sayfa içerikleri başarıyla kaydedildi.');
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Sayfa içerikleri kaydedilemedi.'
      );
    }
  };

  const counts = useMemo(
    () => ({
      new: reservations.filter((r) => r.status === 'Yeni').length,
      pending: reservations.filter((r) => r.status === 'Aranacak').length,
      approved: reservations.filter((r) => r.status === 'Onaylandı').length,
    }),
    [reservations]
  );

  const updateReservation = async (id: string, status: string) => {
    try {
      const response = await fetch('/api/admin/reservations', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Rezervasyon durumu güncellenemedi.'
        );
      }

      setReservations((current) =>
        current.map((reservation) =>
          reservation.id === id
            ? { ...reservation, status: data.status ?? status }
            : reservation
        )
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Rezervasyon güncellenemedi.'
      );
    }
  };

  const openApartment = (apartment?: Apartment) => {
    setEditing(
      apartment ?? {
        id: '',
        name: '',
        slug: '',
        location: 'Gaziantep',
        guests: 2,
        beds: 1,
        dailyPrice: '',
        hourlyPrice: '',
        description: '',
        features: [],
        status: 'Yayında',
      }
    );

    setShowForm(true);
  };

  const saveApartment = async () => {
    if (!editing?.name.trim()) {
      alert('Daire adı zorunludur.');
      return;
    }

    try {
      const isEditing = Boolean(editing.id);

      const response = await fetch(
        isEditing
          ? `/api/admin/apartments/${editing.id}`
          : '/api/admin/apartments',
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: editing.name,
            slug: editing.slug,
            location: editing.location,
            guests: editing.guests,
            beds: editing.beds,
            dailyPrice: editing.dailyPrice,
            hourlyPrice: editing.hourlyPrice,
            description: editing.description,
            features: editing.features,
            status: editing.status,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Daire kaydedilemedi.');
      }

      const savedApartment: Apartment = {
        ...data,
        dailyPrice: String(data.dailyPrice ?? ''),
        hourlyPrice:
          data.hourlyPrice == null ? '' : String(data.hourlyPrice),
        status:
          data.status === 'DRAFT' || data.status === 'Taslak'
            ? 'Taslak'
            : 'Yayında',
      };

      setApartments((current) =>
        isEditing
          ? current.map((apartment) =>
              apartment.id === savedApartment.id
                ? savedApartment
                : apartment
            )
          : [savedApartment, ...current]
      );

      setShowForm(false);
      setEditing(null);

      alert(isEditing ? 'Daire güncellendi.' : 'Yeni daire eklendi.');
    } catch (error) {
      alert(
        error instanceof Error ? error.message : 'Bir hata oluştu.'
      );
    }
  };

  const removeApartment = async (id: string) => {
    if (!confirm('Bu daireyi silmek istiyor musun?')) return;

    try {
      const response = await fetch(`/api/admin/apartments/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Daire silinemedi.');
        return;
      }

      setApartments((current) =>
        current.filter((apartment) => apartment.id !== id)
      );

      alert('Daire başarıyla silindi.');
    } catch (error) {
      console.error('Daire silme hatası:', error);
      alert('Sunucuya ulaşılamadı. Daire silinemedi.');
    }
  };

  const active = menu.find((m) => m.id === tab)?.label ?? 'Genel Bakış';

  const Sidebar = () => (
    <aside className={`admin-sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="admin-brand">
        <div className="admin-brand-mark">D</div>
        <div>
          <b>DEMİR KONAKLAMA</b>
          <small>YÖNETİM PANELİ</small>
        </div>
        <button
          className="admin-close"
          onClick={() => setMobileOpen(false)}
        >
          <X size={18} />
        </button>
      </div>

      <div className="admin-menu-label">YÖNETİM</div>

      {menu.map((m) => {
        const Icon = m.icon;

        return (
          <button
            key={m.id}
            className={`admin-nav-item ${tab === m.id ? 'selected' : ''}`}
            onClick={() => {
              setTab(m.id);
              setMobileOpen(false);
            }}
          >
            <Icon size={17} />
            <span>{m.label}</span>
            {tab === m.id && <ChevronRight size={15} />}
          </button>
        );
      })}

      <div className="admin-sidebar-bottom">
        <a href="/" target="_blank" rel="noreferrer">
          <ExternalLink size={16} /> Siteyi görüntüle
        </a>

        <div className="admin-user">
          <div className="admin-avatar">D</div>
          <div>
            <b>Site Yöneticisi</b>
            <small>Yönetici hesabı</small>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Çıkış yap"
            title="Çıkış yap"
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'inherit',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="admin-shell">
      <Sidebar />

      {mobileOpen && (
        <button
          className="admin-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-label="Menüyü kapat"
        />
      )}

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-top-left">
            <button
              className="admin-mobile-menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>

            <div>
              <div className="admin-breadcrumb">
                Yönetim Paneli <ChevronRight size={13} /> <b>{active}</b>
              </div>
              <h1>{active}</h1>
            </div>
          </div>

          <div className="admin-top-actions">
            <span className="admin-live">
              <i /> {loading ? 'Veriler yükleniyor' : 'Bağlantı aktif'}
            </span>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="admin-view-site"
            >
              <Eye size={16} /> Siteyi gör
            </a>
            <div className="admin-avatar">D</div>
          </div>
        </header>

        <div className="admin-content">
          {tab === 'overview' && (
            <>
              <div className="admin-welcome">
                <div>
                  <span className="admin-eyebrow">DEMİR KONAKLAMA</span>
                  <h2>Hoş geldin 👋</h2>
                  <p>
                    İşletmenin web sitesini ve rezervasyon taleplerini
                    buradan yönetebilirsin.
                  </p>
                </div>

                <button
                  className="admin-primary"
                  onClick={() => {
                    setTab('apartments');
                    openApartment();
                  }}
                >
                  <Plus size={16} /> Yeni daire ekle
                </button>
              </div>

              <div className="admin-stat-grid">
                <Stat
                  icon={<Building2 />}
                  label="Toplam daire"
                  value={String(apartments.length)}
                  note="Sistemde kayıtlı"
                />
                <Stat
                  icon={<CalendarDays />}
                  label="Rezervasyon talebi"
                  value={String(reservations.length)}
                  note="Veritabanındaki kayıtlar"
                />
                <Stat
                  icon={<Clock3 />}
                  label="Yeni / aranacak"
                  value={String(counts.new + counts.pending)}
                  note="İşlem bekliyor"
                />
                <Stat
                  icon={<CheckCircle2 />}
                  label="Onaylanan"
                  value={String(counts.approved)}
                  note="Onaylanmış rezervasyonlar"
                />
              </div>

              <div className="admin-two-col">
                <section className="admin-panel-card">
                  <div className="admin-card-heading">
                    <div>
                      <h3>Son rezervasyon talepleri</h3>
                      <p>Gelen talepleri buradan takip et.</p>
                    </div>
                    <button
                      className="admin-text-btn"
                      onClick={() => setTab('reservations')}
                    >
                      Tümünü gör <ChevronRight size={14} />
                    </button>
                  </div>

                  <ReservationTable
                    rows={reservations.slice(0, 4)}
                    onStatus={updateReservation}
                  />
                </section>

                <section className="admin-panel-card">
                  <div className="admin-card-heading">
                    <div>
                      <h3>Hızlı işlemler</h3>
                      <p>Sık kullandığın yönetim alanları.</p>
                    </div>
                  </div>

                  <div className="admin-quick-grid">
                    <Quick
                      icon={<Building2 />}
                      label="Daire ekle"
                      onClick={() => {
                        setTab('apartments');
                        openApartment();
                      }}
                    />
                    <Quick
                      icon={<FileText />}
                      label="Sayfaları düzenle"
                      onClick={() => setTab('pages')}
                    />
                    <Quick
                      icon={<Phone />}
                      label="Telefonu değiştir"
                      onClick={() => setTab('contact')}
                    />
                    <Quick
                      icon={<Palette />}
                      label="Görünümü düzenle"
                      onClick={() => setTab('appearance')}
                    />
                  </div>

                  <div className="admin-tip">
                    <CircleHelp size={17} />
                    <span>
                      İletişim, görünüm ve SEO ayarları ile sayfa içerikleri
                      veritabanına kaydedilir.
                    </span>
                  </div>
                </section>
              </div>
            </>
          )}

          {tab === 'apartments' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading">
                <div>
                  <h3>Daireler</h3>
                  <p>
                    Daire bilgilerini, fiyatları ve yayın durumunu yönet.
                  </p>
                </div>
                <button
                  className="admin-primary"
                  onClick={() => openApartment()}
                >
                  <Plus size={16} /> Yeni daire
                </button>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Daire adı</th>
                      <th>Kapasite</th>
                      <th>Günlük fiyat</th>
                      <th>Saatlik fiyat</th>
                      <th>Durum</th>
                      <th>İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {apartments.length === 0 ? (
                      <tr>
                        <td colSpan={6}>
                          {loading ? 'Daireler yükleniyor...' : 'Henüz daire eklenmemiş.'}
                        </td>
                      </tr>
                    ) : (
                      apartments.map((a) => (
                        <tr key={a.id}>
                          <td>
                            <b>{a.name}</b>
                            <small>/{a.slug}</small>
                          </td>
                          <td>{a.guests} kişi</td>
                          <td>
                            {a.dailyPrice
                              ? `${Number(a.dailyPrice).toLocaleString('tr-TR')} ₺`
                              : '—'}
                          </td>
                          <td>
                            {a.hourlyPrice && a.hourlyPrice !== '—'
                              ? `${Number(a.hourlyPrice).toLocaleString('tr-TR')} ₺`
                              : '—'}
                          </td>
                          <td>
                            <Status value={a.status} />
                          </td>
                          <td>
                            <div className="admin-row-actions">
                              <button
                                onClick={() => openApartment(a)}
                                aria-label="Düzenle"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                onClick={() => removeApartment(a.id)}
                                aria-label="Sil"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === 'reservations' && (
            <section className="admin-panel-card">
              <div className="admin-card-heading">
                <div>
                  <h3>Rezervasyon talepleri</h3>
                  <p>
                    Günlük ve saatlik talepleri takip et. İşletme onayı
                    olmadan kesin rezervasyon oluşmaz.
                  </p>
                </div>
                <span className="admin-count-pill">
                  {reservations.length} talep
                </span>
              </div>

              <ReservationTable
                rows={reservations}
                onStatus={updateReservation}
              />
            </section>
          )}

          {tab === 'pages' && (
            <div className="admin-settings-layout">
              <section className="admin-panel-card">
                <div className="admin-card-heading">
                  <div>
                    <h3>Sayfa içerikleri</h3>
                    <p>
                      Ana sayfa, Hakkımızda ve SSS metinlerini düzenle.
                    </p>
                  </div>
                </div>

                <Field label="Ana sayfa kısa açıklaması">
                  <textarea
                    value={pages.home}
                    onChange={(e) =>
                      setPages((v) => ({ ...v, home: e.target.value }))
                    }
                  />
                </Field>

                <Field label="Hakkımızda başlığı">
                  <input
                    value={site.aboutTitle}
                    onChange={(e) =>
                      setSite((v) => ({
                        ...v,
                        aboutTitle: e.target.value,
                      }))
                    }
                  />
                </Field>

                <Field label="Hakkımızda metni">
                  <textarea
                    rows={6}
                    value={pages.about}
                    onChange={(e) =>
                      setPages((v) => ({ ...v, about: e.target.value }))
                    }
                  />
                </Field>

                <Field label="Sıkça sorulan sorular / rezervasyon açıklaması">
                  <textarea
                    rows={4}
                    value={pages.faq}
                    onChange={(e) =>
                      setPages((v) => ({ ...v, faq: e.target.value }))
                    }
                  />
                </Field>

                <SaveBar onSave={savePages} saved={saved} />
              </section>

              <section className="admin-panel-card">
                <h3>Yayınlama bilgisi</h3>
                <p className="admin-muted">
                  Bu metinler veritabanına kaydedilir. Ana sayfada
                  görüntülenmesi için ana sayfa kodunun da bu içerikleri
                  okuması gerekir.
                </p>
                {['Ana sayfa', 'Hakkımızda', 'Sıkça Sorulan Sorular'].map(
                  (x) => (
                    <div className="admin-info-line" key={x}>
                      <FileText size={18} />
                      <span>{x}</span>
                      <Status value="Yayında" />
                    </div>
                  )
                )}
              </section>
            </div>
          )}

          {tab === 'contact' && (
            <section className="admin-panel-card admin-form-card">
              <div className="admin-card-heading">
                <div>
                  <h3>İletişim bilgileri</h3>
                  <p>
                    Sitedeki telefon, WhatsApp ve adres bilgilerini düzenle.
                  </p>
                </div>
              </div>

              <div className="admin-form-grid">
                <Field label="Telefon numarası">
                  <input
                    value={site.phone}
                    onChange={(e) =>
                      setSite((v) => ({ ...v, phone: e.target.value }))
                    }
                    placeholder="0 (___) ___ __ __"
                  />
                </Field>

                <Field label="WhatsApp numarası (ülke koduyla)">
                  <input
                    value={site.whatsapp}
                    onChange={(e) =>
                      setSite((v) => ({ ...v, whatsapp: e.target.value }))
                    }
                    placeholder="905XXXXXXXXX"
                  />
                </Field>

                <Field label="E-posta">
                  <input
                    value={site.email}
                    onChange={(e) =>
                      setSite((v) => ({ ...v, email: e.target.value }))
                    }
                  />
                </Field>

                <Field label="Instagram bağlantısı">
                  <input
                    value={site.instagram}
                    onChange={(e) =>
                      setSite((v) => ({ ...v, instagram: e.target.value }))
                    }
                  />
                </Field>

                <Field label="İşletme adresi">
                  <input
                    value={site.address}
                    onChange={(e) =>
                      setSite((v) => ({ ...v, address: e.target.value }))
                    }
                  />
                </Field>

                <Field label="Google Maps bağlantısı">
                  <input
                    value={site.map}
                    onChange={(e) =>
                      setSite((v) => ({ ...v, map: e.target.value }))
                    }
                  />
                </Field>
              </div>

              <SaveBar onSave={saveSiteSettings} saved={saved} />
            </section>
          )}

          {tab === 'appearance' && (
            <div className="admin-settings-layout">
              <section className="admin-panel-card">
                <div className="admin-card-heading">
                  <div>
                    <h3>Genel görünüm</h3>
                    <p>Marka adını ve ana sayfa metinlerini düzenle.</p>
                  </div>
                </div>

                <Field label="Site / marka adı">
                  <input
                    value={site.title}
                    onChange={(e) =>
                      setSite((v) => ({ ...v, title: e.target.value }))
                    }
                  />
                </Field>

                <Field label="Ana sayfa başlığı">
                  <input
                    value={site.slogan}
                    onChange={(e) =>
                      setSite((v) => ({ ...v, slogan: e.target.value }))
                    }
                  />
                </Field>

                <div className="admin-image-upload-grid">
  <div className="admin-image-upload-card">
    <h4>Site logosu</h4>
    <p>Header bölümünde kullanılacak logo.</p>

    {site.logoUrl ? (
      <div className="admin-image-preview">
        <img src={site.logoUrl} alt="Site logosu" />
      </div>
    ) : (
      <div className="admin-image-empty">
        <ImageIcon size={28} />
        <span>Henüz logo yüklenmedi.</span>
      </div>
    )}

    <label className="admin-primary admin-file-label">
      <ImageIcon size={15} />
      {uploadingImage === 'logo' ? 'Yükleniyor...' : 'Logo seç ve yükle'}
      <input
        type="file"
        accept="image/*"
        disabled={uploadingImage !== null}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) uploadSiteImage(file, 'logo');
          e.currentTarget.value = '';
        }}
        hidden
      />
    </label>

    {site.logoUrl && (
      <button
        type="button"
        className="admin-image-delete"
        onClick={() => deleteSiteImage('logo')}
        disabled={uploadingImage !== null}
      >
        <Trash2 size={15} /> Logoyu sil
      </button>
    )}
  </div>

  <div className="admin-image-upload-card">
    <h4>Ana sayfa kapak görseli</h4>
    <p>Ana sayfanın üst bölümünde kullanılacak görsel.</p>

    {site.heroImageUrl ? (
      <div className="admin-image-preview hero">
        <img src={site.heroImageUrl} alt="Ana sayfa kapak görseli" />
      </div>
    ) : (
      <div className="admin-image-empty hero">
        <ImageIcon size={28} />
        <span>Henüz kapak görseli yüklenmedi.</span>
      </div>
    )}

    <label className="admin-primary admin-file-label">
      <ImageIcon size={15} />
      {uploadingImage === 'hero' ? 'Yükleniyor...' : 'Kapak görseli seç'}
      <input
        type="file"
        accept="image/*"
        disabled={uploadingImage !== null}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) uploadSiteImage(file, 'hero');
          e.currentTarget.value = '';
        }}
        hidden
      />
    </label>

    {site.heroImageUrl && (
      <button
        type="button"
        className="admin-image-delete"
        onClick={() => deleteSiteImage('hero')}
        disabled={uploadingImage !== null}
      >
        <Trash2 size={15} /> Kapak görselini sil
      </button>
    )}
  </div>
</div>

                <SaveBar onSave={saveSiteSettings} saved={saved} />
              </section>

              <section className="admin-panel-card">
                <h3>Renk paleti</h3>
                <p className="admin-muted">
                  Mevcut tasarımın lacivert, altın ve beyaz renkleri korunuyor.
                </p>
                <div className="admin-swatches">
                  <span style={{ background: '#101d2b' }} />
                  <span style={{ background: '#c8a56a' }} />
                  <span style={{ background: '#f7f6f2' }} />
                  <span
                    style={{
                      background: '#fff',
                      border: '1px solid #ddd',
                    }}
                  />
                </div>
                <p className="admin-muted">
                  Canlı renk değiştirme kontrolü henüz eklenmedi.
                </p>
              </section>
            </div>
          )}

          {tab === 'seo' && (
            <section className="admin-panel-card admin-form-card">
              <div className="admin-card-heading">
                <div>
                  <h3>SEO ayarları</h3>
                  <p>
                    Google arama sonuçlarında kullanılacak temel bilgileri
                    düzenle.
                  </p>
                </div>
              </div>

              <Field label="Ana sayfa SEO başlığı">
                <input
                  value={site.seoTitle}
                  onChange={(e) =>
                    setSite((v) => ({ ...v, seoTitle: e.target.value }))
                  }
                />
              </Field>

              <Field label="Meta açıklaması">
                <textarea
                  rows={4}
                  value={site.seoDescription}
                  onChange={(e) =>
                    setSite((v) => ({
                      ...v,
                      seoDescription: e.target.value,
                    }))
                  }
                />
              </Field>

              <SaveBar onSave={saveSiteSettings} saved={saved} />
            </section>
          )}

          {tab === 'analytics' && (
            <>
              <div className="admin-stat-grid">
                <Stat
                  icon={<Users />}
                  label="Site ziyaretçisi"
                  value="—"
                  note="Analytics bağlantısı bekleniyor"
                />
                <Stat
                  icon={<Phone />}
                  label="Telefon tıklaması"
                  value="—"
                  note="Dönüşüm takibi kurulacak"
                />
                <Stat
                  icon={<MessageCircle />}
                  label="WhatsApp tıklaması"
                  value="—"
                  note="Dönüşüm takibi kurulacak"
                />
                <Stat
                  icon={<CalendarDays />}
                  label="Form gönderimi"
                  value="—"
                  note="Raporlama bağlantısı bekleniyor"
                />
              </div>

              <section className="admin-panel-card">
                <h3>Google Analytics ve Ads</h3>
                <p className="admin-muted">
                  Google Analytics 4, Google Tag Manager ve Google Ads
                  dönüşüm ölçümü henüz bağlanmadı. Ölçüm kimlikleri
                  eklendiğinde reklam trafiği, telefon/WhatsApp tıklamaları
                  ve rezervasyon formu gönderimleri burada raporlanacak.
                </p>
              </section>
            </>
          )}
        </div>

        <footer className="admin-footer">
          Demir Konaklama Yönetim Paneli <span>·</span> İlk sürüm
        </footer>
      </main>

      {showForm && editing && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setShowForm(false)}
        >
          <div
            className="admin-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-head">
              <div>
                <h3>
                  {apartments.some((a) => a.id === editing.id)
                    ? 'Daireyi düzenle'
                    : 'Yeni daire ekle'}
                </h3>
                <p>Daire bilgilerini gir.</p>
              </div>
              <button onClick={() => setShowForm(false)}>
                <X size={18} />
              </button>
            </div>

            <Field label="Daire adı">
              <input
                value={editing.name}
                onChange={(e) =>
                  setEditing((v) =>
                    v
                      ? {
                          ...v,
                          name: e.target.value,
                          slug: e.target.value
                            .toLocaleLowerCase('tr')
                            .replaceAll(' ', '-'),
                        }
                      : v
                  )
                }
                placeholder="Örn. Deluxe 1+1 Daire"
              />
            </Field>

            <div className="admin-form-grid">
              <Field label="Konum">
                <input
                  value={editing.location}
                  onChange={(e) =>
                    setEditing((v) =>
                      v ? { ...v, location: e.target.value } : v
                    )
                  }
                  placeholder="Gaziantep"
                />
              </Field>

              <Field label="Kişi kapasitesi">
                <input
                  type="number"
                  min="1"
                  value={editing.guests}
                  onChange={(e) =>
                    setEditing((v) =>
                      v ? { ...v, guests: Number(e.target.value) } : v
                    )
                  }
                />
              </Field>

              <Field label="Yatak sayısı">
                <input
                  type="number"
                  min="1"
                  value={editing.beds}
                  onChange={(e) =>
                    setEditing((v) =>
                      v ? { ...v, beds: Number(e.target.value) } : v
                    )
                  }
                />
              </Field>

              <Field label="Yayın durumu">
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing((v) =>
                      v ? { ...v, status: e.target.value } : v
                    )
                  }
                >
                  <option>Yayında</option>
                  <option>Taslak</option>
                </select>
              </Field>

              <Field label="Günlük fiyat (₺)">
                <input
                  type="number"
                  min="0"
                  value={editing.dailyPrice}
                  onChange={(e) =>
                    setEditing((v) =>
                      v ? { ...v, dailyPrice: e.target.value } : v
                    )
                  }
                />
              </Field>

              <Field label="Saatlik fiyat (₺)">
                <input
                  type="number"
                  min="0"
                  value={editing.hourlyPrice}
                  onChange={(e) =>
                    setEditing((v) =>
                      v ? { ...v, hourlyPrice: e.target.value } : v
                    )
                  }
                />
              </Field>
            </div>

            <Field label="Daire açıklaması">
              <textarea
                rows={4}
                value={editing.description}
                onChange={(e) =>
                  setEditing((v) =>
                    v ? { ...v, description: e.target.value } : v
                  )
                }
                placeholder="Dairenin özelliklerini ve konaklama bilgilerini yaz."
              />
            </Field>

            {editing.id ? (
              <ApartmentImageManager apartmentId={editing.id} />
            ) : (
              <p
                style={{
                  marginTop: 15,
                  color: '#777',
                  fontSize: 13,
                }}
              >
                Fotoğraf eklemek için önce daireyi kaydetmeniz gerekiyor.
                Ardından düzenleme penceresinden fotoğraf yükleyebilirsiniz.
              </p>
            )}

            <div className="admin-modal-actions">
              <button
                className="admin-secondary"
                onClick={() => setShowForm(false)}
              >
                Vazgeç
              </button>
              <button className="admin-primary" onClick={saveApartment}>
                <Save size={15} /> Kaydet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  note,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className="admin-stat">
      <div className="admin-stat-icon">{icon}</div>
      <span>{label}</span>
      <b>{value}</b>
      <small>{note}</small>
    </div>
  );
}

function Quick({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button className="admin-quick" onClick={onClick}>
      {icon}
      <b>{label}</b>
      <ChevronRight size={15} />
    </button>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function Status({ value }: { value: string }) {
  const cls =
    value === 'Onaylandı' || value === 'Yayında'
      ? 'green'
      : value === 'Yeni'
        ? 'blue'
        : value === 'Aranacak'
          ? 'amber'
          : 'gray';

  return <span className={`admin-status ${cls}`}>{value}</span>;
}

function SaveBar({
  onSave,
  saved,
}: {
  onSave: () => void;
  saved: boolean;
}) {
  return (
    <div className="admin-savebar">
      <span>
        {saved
          ? 'Değişiklikler kaydedildi.'
          : 'Değişikliklerini kaydetmeyi unutma.'}
      </span>
      <button className="admin-primary" onClick={onSave}>
        <Save size={15} />
        {saved ? 'Kaydedildi' : 'Değişiklikleri kaydet'}
      </button>
    </div>
  );
}

function ReservationTable({
  rows,
  onStatus,
}: {
  rows: Reservation[];
  onStatus: (id: string, status: string) => void;
}) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Müşteri</th>
            <th>Daire / Tür</th>
            <th>Tarih ve detay</th>
            <th>Durum</th>
            <th>Güncelle</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={5}>Henüz rezervasyon talebi bulunmuyor.</td>
            </tr>
          ) : (
            rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <b>{r.name}</b>
                  <small>{r.phone}</small>
                </td>
                <td>
                  <b>{r.apartment}</b>
                  <small>{r.type} konaklama</small>
                </td>
                <td>
                  <b>{r.date}</b>
                  <small>{r.detail}</small>
                </td>
                <td>
                  <Status value={r.status} />
                </td>
                <td>
                  <select
                    className="admin-status-select"
                    value={r.status}
                    onChange={(e) => onStatus(r.id, e.target.value)}
                  >
                    <option>Yeni</option>
                    <option>Aranacak</option>
                    <option>Onaylandı</option>
                    <option>İptal</option>
                  </select>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
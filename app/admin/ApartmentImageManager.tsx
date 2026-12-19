
"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Trash2, Upload, Loader2, X } from "lucide-react";

type ApartmentImage = {
  id: string;
  url: string;
  alt: string | null;
  publicId: string | null;
  sortOrder: number;
};

type PreviewImage = {
  file: File;
  url: string;
};

export default function ApartmentImageManager({
  apartmentId,
}: {
  apartmentId: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [images, setImages] = useState<ApartmentImage[]>([]);
  const [previews, setPreviews] = useState<PreviewImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Kayıtlı fotoğrafları getir
  async function loadImages() {
    setLoading(true);

    try {
      const response = await fetch(
        `/api/admin/apartments/${apartmentId}/images`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Fotoğraflar alınamadı.");
      }

      setImages(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Fotoğraflar alınamadı."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadImages();
  }, [apartmentId]);

  // Önizleme URL'lerini temizle
  useEffect(() => {
    return () => {
      previews.forEach((preview) => {
        URL.revokeObjectURL(preview.url);
      });
    };
  }, [previews]);

  // Bilgisayardan fotoğraf seç
  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFiles = Array.from(event.target.files || []);

    setError("");
    setSuccess("");

    if (selectedFiles.length === 0) return;

    if (selectedFiles.length > 8) {
      setError("Bir seferde en fazla 8 fotoğraf seçebilirsiniz.");
      event.target.value = "";
      return;
    }

    if (images.length + selectedFiles.length > 20) {
      setError("Bir daireye en fazla 20 fotoğraf ekleyebilirsiniz.");
      event.target.value = "";
      return;
    }

    if (selectedFiles.some((file) => !file.type.startsWith("image/"))) {
      setError("Yalnızca fotoğraf dosyaları seçebilirsiniz.");
      event.target.value = "";
      return;
    }

    if (selectedFiles.some((file) => file.size > 8 * 1024 * 1024)) {
      setError("Her fotoğraf en fazla 8 MB olabilir.");
      event.target.value = "";
      return;
    }

    const newPreviews = selectedFiles.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setPreviews((current) => {
      current.forEach((preview) => URL.revokeObjectURL(preview.url));
      return newPreviews;
    });

    event.target.value = "";

    console.log("Fotoğraf seçildi:", selectedFiles);
  }

  // Seçilen tek fotoğrafı önizlemeden kaldır
  function removePreview(index: number) {
    setPreviews((current) => {
      const selected = current[index];

      if (selected) {
        URL.revokeObjectURL(selected.url);
      }

      return current.filter((_, i) => i !== index);
    });
  }

  // Cloudinary'ye yükle
  async function uploadImages() {
    if (previews.length === 0) {
      setError("Önce fotoğraf seçmelisiniz.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();

      previews.forEach((preview) => {
        formData.append("images", preview.file);
      });

      const response = await fetch(
        `/api/admin/apartments/${apartmentId}/images`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Fotoğraflar yüklenemedi.");
      }

      setPreviews([]);
      setSuccess("Fotoğraflar başarıyla yüklendi.");

      await loadImages();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Fotoğraflar yüklenemedi."
      );
    } finally {
      setUploading(false);
    }
  }

  // Kayıtlı fotoğrafı sil
  async function deleteImage(imageId: string) {
    if (!confirm("Bu fotoğrafı silmek istiyor musunuz?")) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/admin/apartments/${apartmentId}/images`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ imageId }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Fotoğraf silinemedi.");
      }

      setImages((current) =>
        current.filter((image) => image.id !== imageId)
      );

      setSuccess("Fotoğraf silindi.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Fotoğraf silinemedi."
      );
    }
  }

  return (
    <section
      style={{
        marginTop: 22,
        padding: 18,
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        background: "#ffffff",
        color: "#172b40",
      }}
    >
      {/* Başlık */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>
            Daire fotoğrafları
          </h3>

          <p style={{ fontSize: 12, color: "#777", marginTop: 4 }}>
            {images.length}/20 fotoğraf kayıtlı
          </p>
        </div>

        <ImagePlus size={24} />
      </div>

      {/* Gizli dosya seçici */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
       onChange={(event) => {
  console.log("INPUT DEĞİŞTİ:", event.target.files);

  const selectedFiles = Array.from(event.target.files ?? []);

  console.log("SEÇİLEN DOSYALAR:", selectedFiles);

  if (selectedFiles.length > 0) {
    setPreviews(
      selectedFiles.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      }))
    );
  }
}}
        disabled={uploading || images.length >= 20}
        style={{ display: "none" }}
      />

      {/* Fotoğraf seçme butonu */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading || images.length >= 20}
        style={{
          width: "100%",
          minHeight: 130,
          padding: 20,
          border: "2px dashed #94a3b8",
          borderRadius: 10,
          background: "#f8fafc",
          color: "#172b40",
          cursor: "pointer",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        <ImagePlus size={32} />

        <strong>Bilgisayardan fotoğraf seç</strong>

        <span style={{ fontSize: 12, color: "#64748b" }}>
          En fazla 8 fotoğraf · Her biri en fazla 8 MB
        </span>
      </button>

      {/* Seçilen fotoğrafların önizlemesi */}
      {previews.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <strong>Seçilen fotoğraflar ({previews.length})</strong>

            <button
              type="button"
              onClick={() => setPreviews([])}
              style={{
                border: "none",
                background: "transparent",
                color: "#dc2626",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              Tümünü kaldır
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(105px, 1fr))",
              gap: 12,
            }}
          >
            {previews.map((preview, index) => (
              <div
                key={preview.url}
                style={{
                  position: "relative",
                  borderRadius: 9,
                  overflow: "hidden",
                  border: "1px solid #e5e7eb",
                }}
              >
                <img
                  src={preview.url}
                  alt={`Seçilen fotoğraf ${index + 1}`}
                  style={{
                    width: "100%",
                    height: 110,
                    objectFit: "cover",
                    display: "block",
                  }}
                />

                <button
                  type="button"
                  onClick={() => removePreview(index)}
                  title="Önizlemeden kaldır"
                  style={{
                    position: "absolute",
                    top: 5,
                    right: 5,
                    width: 27,
                    height: 27,
                    borderRadius: 50,
                    border: "none",
                    background: "#dc2626",
                    color: "white",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <X size={15} />
                </button>
              </div>
            ))}
          </div>

          {/* Yükleme butonu */}
          <button
            type="button"
            onClick={uploadImages}
            disabled={uploading}
            style={{
              width: "100%",
              marginTop: 16,
              padding: 13,
              borderRadius: 9,
              border: "none",
              background: "#172b40",
              color: "white",
              fontWeight: 700,
              cursor: uploading ? "wait" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 9,
            }}
          >
            {uploading ? (
              <Loader2 size={18} />
            ) : (
              <Upload size={18} />
            )}

            {uploading ? "Fotoğraflar yükleniyor..." : "Fotoğrafları yükle"}
          </button>
        </div>
      )}

      {/* Kayıtlı fotoğraflar */}
      <div style={{ marginTop: 22 }}>
        <strong>Kayıtlı fotoğraflar</strong>

        {loading && (
          <p style={{ fontSize: 13, marginTop: 12 }}>
            Fotoğraflar yükleniyor...
          </p>
        )}

        {!loading && images.length === 0 && (
          <p
            style={{
              fontSize: 13,
              color: "#94a3b8",
              marginTop: 12,
            }}
          >
            Henüz fotoğraf yüklenmemiş.
          </p>
        )}

        {images.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
              gap: 12,
              marginTop: 12,
            }}
          >
            {images.map((image) => (
              <div
                key={image.id}
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: 9,
                }}
              >
                <img
                  src={image.url}
                  alt={image.alt || "Daire fotoğrafı"}
                  style={{
                    width: "100%",
                    height: 110,
                    objectFit: "cover",
                    display: "block",
                  }}
                />

                <button
                  type="button"
                  onClick={() => deleteImage(image.id)}
                  title="Fotoğrafı sil"
                  style={{
                    position: "absolute",
                    top: 5,
                    right: 5,
                    width: 29,
                    height: 29,
                    borderRadius: 6,
                    border: "none",
                    background: "#dc2626",
                    color: "white",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hata ve başarı mesajları */}
      {error && (
        <p
          style={{
            marginTop: 14,
            padding: 10,
            background: "#fef2f2",
            color: "#dc2626",
            borderRadius: 7,
            fontSize: 13,
          }}
        >
          {error}
        </p>
      )}

      {success && (
        <p
          style={{
            marginTop: 14,
            padding: 10,
            background: "#f0fdf4",
            color: "#15803d",
            borderRadius: 7,
            fontSize: 13,
          }}
        >
          {success}
        </p>
      )}
    </section>
  );
}

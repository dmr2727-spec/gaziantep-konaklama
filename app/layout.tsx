
import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import { prisma } from "@/lib/prisma";
import { MessageCircle } from "lucide-react";


export async function generateMetadata(): Promise<Metadata> {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "main" },
    select: {
      title: true,
      seoTitle: true,
      seoDescription: true,
      seoKeywords: true,
    },
  });

  const title =
    settings?.seoTitle?.trim() ||
    "Demir Konaklama | Gaziantep Günlük Kiralık Daire";

  const description =
    settings?.seoDescription?.trim() ||
    "Gaziantep'te temiz, güvenli ve konforlu günlük kiralık daire seçenekleri. Demir Konaklama ile kolay rezervasyon.";

  return {
    title,
    description,
    keywords: settings?.seoKeywords
      ?.split(",")
      .map((keyword) => keyword.trim())
      .filter(Boolean),
    openGraph: {
      title,
      description,
      siteName: settings?.title || "Demir Konaklama",
      locale: "tr_TR",
      type: "website",
    },
  };
}


export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "main" },
    select: {
      phone: true,
      whatsapp: true,
    },
  });

  const whatsapp = settings?.whatsapp?.replace(/\D/g, "") || "";

  const whatsappNumber = whatsapp
    ? whatsapp.startsWith("0")
      ? `90${whatsapp.slice(1)}`
      : whatsapp.startsWith("90")
        ? whatsapp
        : `90${whatsapp}`
    : "";

  const message =
    "Merhaba, Demir Konaklama web sitenizden aldım numaranızı. Konaklama seçenekleriniz ve müsaitlik durumu hakkında bilgi almak istiyorum.";

  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
    : undefined;

  return (
    <html lang="tr">
      <body>
        <Header phone={settings?.phone ?? ""} />

        {children}

        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp ile iletişime geç"
            style={{
              position: "fixed",
              right: "24px",
              bottom: "24px",
              zIndex: 99999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              padding: "14px 20px",
              borderRadius: "50px",
              backgroundColor: "#25D366",
              color: "#ffffff",
              fontSize: "15px",
              fontWeight: 700,
              textDecoration: "none",
              boxShadow: "0 5px 20px rgba(0,0,0,0.22)",
            }}
          >
            <MessageCircle size={26} />
            <span>WhatsApp</span>
          </a>
        )}
      </body>
    </html>
  );
}


import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const pageTitles: Record<string, string> = {
  home: "Ana Sayfa",
  about: "Hakkımızda",
  faq: "Sıkça Sorulan Sorular",
};

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { message: "Yetkisiz erişim." },
      { status: 401 }
    );
  }

  try {
    const records = await prisma.sitePage.findMany({
      where: {
        slug: { in: Object.keys(pageTitles) },
      },
    });

    const pages = {
      home:
        records.find((page) => page.slug === "home")?.content ??
        "Gaziantep’te konforlu konaklama deneyimi.",
      about:
        records.find((page) => page.slug === "about")?.content ??
        "Demir Konaklama olarak misafirlerimize temiz, konforlu ve güvenilir daireler sunuyoruz.",
      faq:
        records.find((page) => page.slug === "faq")?.content ??
        "Rezervasyon talebiniz işletmemiz tarafından telefonla teyit edilir.",
    };

    return NextResponse.json(pages);
  } catch (error) {
    console.error("Sayfa içerikleri alınamadı:", error);

    return NextResponse.json(
      { message: "Sayfa içerikleri alınamadı." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { message: "Yetkisiz erişim." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const pages = body.pages ?? body;

    const slugs = Object.keys(pageTitles);

    for (const slug of slugs) {
      if (
        typeof pages[slug] !== "string" ||
        pages[slug].length > 20000
      ) {
        return NextResponse.json(
          { message: `${pageTitles[slug]} içeriği geçersiz.` },
          { status: 400 }
        );
      }
    }

    await prisma.$transaction(
      slugs.map((slug) =>
        prisma.sitePage.upsert({
          where: { slug },
          create: {
            slug,
            title: pageTitles[slug],
            content: pages[slug].trim(),
          },
          update: {
            title: pageTitles[slug],
            content: pages[slug].trim(),
          },
        })
      )
    );

    return NextResponse.json({
      message: "Sayfa içerikleri başarıyla kaydedildi.",
      pages: {
        home: pages.home.trim(),
        about: pages.about.trim(),
        faq: pages.faq.trim(),
      },
    });
  } catch (error) {
    console.error("Sayfa içerikleri kaydedilemedi:", error);

    return NextResponse.json(
      { message: "Sayfa içerikleri kaydedilemedi." },
      { status: 500 }
    );
  }
}

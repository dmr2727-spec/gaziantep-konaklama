
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import cloudinary from "@/lib/cloudinary";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 8 * 1024 * 1024;

type ImageType = "logo" | "hero";

function isImageType(value: unknown): value is ImageType {
  return value === "logo" || value === "hero";
}

function uploadToCloudinary(
  buffer: Buffer,
  imageType: ImageType
): Promise<{ secure_url: string; public_id: string }> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      cloudinary.uploader.upload_stream(
  {
    folder: "demir-konaklama/site",
    resource_type: "image",
  },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error("Görsel yüklenemedi."));
            return;
          }

          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        }
      )
      .end(buffer);
  });
}

// LOGO VEYA KAPAK GÖRSELİ YÜKLE
export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { message: "Yetkisiz erişim." },
      { status: 401 }
    );
  }

  let uploadedPublicId: string | null = null;

  try {
    const formData = await request.formData();
    const imageType = formData.get("imageType");
    const file = formData.get("image");

    if (!isImageType(imageType)) {
      return NextResponse.json(
        { message: "Görsel türü logo veya hero olmalıdır." },
        { status: 400 }
      );
    }

    if (!(file instanceof File) || !file.type.startsWith("image/")) {
      return NextResponse.json(
        { message: "Lütfen geçerli bir görsel seçin." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { message: "Görsel en fazla 8 MB olabilir." },
        { status: 400 }
      );
    }

    const current = await prisma.siteSettings.findUnique({
      where: { id: "main" },
    });

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadToCloudinary(buffer, imageType);

    uploadedPublicId = uploaded.public_id;

    const settings = await prisma.siteSettings.upsert({
      where: { id: "main" },
      create: {
        id: "main",
        ...(imageType === "logo"
          ? {
              logoUrl: uploaded.secure_url,
              logoPublicId: uploaded.public_id,
            }
          : {
              heroImageUrl: uploaded.secure_url,
              heroImagePublicId: uploaded.public_id,
            }),
      },
      update:
        imageType === "logo"
          ? {
              logoUrl: uploaded.secure_url,
              logoPublicId: uploaded.public_id,
            }
          : {
              heroImageUrl: uploaded.secure_url,
              heroImagePublicId: uploaded.public_id,
            },
    });

    const oldPublicId =
      imageType === "logo"
        ? current?.logoPublicId
        : current?.heroImagePublicId;

    if (oldPublicId && oldPublicId !== uploaded.public_id) {
      try {
        await cloudinary.uploader.destroy(oldPublicId);
      } catch (deleteError) {
        console.error("Eski görsel silinemedi:", deleteError);
      }
    }

    return NextResponse.json({
      success: true,
      message: imageType === "logo"
        ? "Logo başarıyla güncellendi."
        : "Kapak görseli başarıyla güncellendi.",
      settings,
    });
  } catch (error) {
    console.error("Site görseli yükleme hatası:", error);

    if (uploadedPublicId) {
      await cloudinary.uploader
        .destroy(uploadedPublicId)
        .catch(() => null);
    }

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Görsel yüklenemedi.",
      },
      { status: 500 }
    );
  }
}

// LOGO VEYA KAPAK GÖRSELİNİ SİL
export async function DELETE(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { message: "Yetkisiz erişim." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const imageType = body.imageType;

    if (!isImageType(imageType)) {
      return NextResponse.json(
        { message: "Görsel türü logo veya hero olmalıdır." },
        { status: 400 }
      );
    }

    const current = await prisma.siteSettings.findUnique({
      where: { id: "main" },
    });

    if (!current) {
      return NextResponse.json(
        { message: "Site ayarları bulunamadı." },
        { status: 404 }
      );
    }

    const publicId =
      imageType === "logo"
        ? current.logoPublicId
        : current.heroImagePublicId;

    await prisma.siteSettings.update({
      where: { id: "main" },
      data:
        imageType === "logo"
          ? { logoUrl: null, logoPublicId: null }
          : { heroImageUrl: null, heroImagePublicId: null },
    });

    if (publicId) {
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (deleteError) {
        console.error("Cloudinary görseli silinemedi:", deleteError);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Görsel silindi.",
    });
  } catch (error) {
    console.error("Site görseli silme hatası:", error);

    return NextResponse.json(
      { message: "Görsel silinemedi." },
      { status: 500 }
    );
  }
}

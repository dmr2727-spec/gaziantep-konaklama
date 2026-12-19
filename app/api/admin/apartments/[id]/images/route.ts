
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import cloudinary from "@/lib/cloudinary";

export const runtime = "nodejs";

type Context = {
  params: Promise<{ id: string }>;
};

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const MAX_FILES = 8;

function uploadToCloudinary(
  buffer: Buffer
): Promise<{ secure_url: string; public_id: string }> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "demir-konaklama/apartments",
          resource_type: "image",
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error("Fotoğraf yüklenemedi."));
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

// FOTOĞRAFLARI LİSTELE
export async function GET(
  _request: NextRequest,
  context: Context
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { message: "Yetkisiz erişim." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;

    const images = await prisma.apartmentImage.findMany({
      where: { apartmentId: id },
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json(images);
  } catch (error) {
    console.error("Fotoğrafları listeleme hatası:", error);

    return NextResponse.json(
      { message: "Fotoğraflar alınamadı." },
      { status: 500 }
    );
  }
}

// FOTOĞRAF YÜKLE
export async function POST(
  request: NextRequest,
  context: Context
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { message: "Yetkisiz erişim." },
      { status: 401 }
    );
  }

  const uploadedPublicIds: string[] = [];

  try {
    const { id } = await context.params;

    const apartment = await prisma.apartment.findUnique({
      where: { id },
    });

    if (!apartment) {
      return NextResponse.json(
        { message: "Daire bulunamadı." },
        { status: 404 }
      );
    }

    const formData = await request.formData();
    const files = formData.getAll("images");

    if (files.length === 0 || files.length > MAX_FILES) {
      return NextResponse.json(
        { message: "Bir seferde 1 ile 8 arasında fotoğraf seçin." },
        { status: 400 }
      );
    }

    const existingCount = await prisma.apartmentImage.count({
      where: { apartmentId: id },
    });

    if (existingCount + files.length > 20) {
      return NextResponse.json(
        { message: "Bir daireye en fazla 20 fotoğraf ekleyebilirsiniz." },
        { status: 400 }
      );
    }

    const createdImages: Awaited<
      ReturnType<typeof prisma.apartmentImage.create>
    >[] = [];

    for (const item of files) {
      if (!(item instanceof File) || !item.type.startsWith("image/")) {
        throw new Error("Yalnızca görsel dosyaları yükleyebilirsiniz.");
      }

      if (item.size > MAX_FILE_SIZE) {
        throw new Error("Her fotoğraf en fazla 8 MB olabilir.");
      }

      const buffer = Buffer.from(await item.arrayBuffer());
      const uploaded = await uploadToCloudinary(buffer);

      uploadedPublicIds.push(uploaded.public_id);

      const createdImage = await prisma.apartmentImage.create({
        data: {
          apartmentId: id,
          url: uploaded.secure_url,
          publicId: uploaded.public_id,
          alt: apartment.name,
          sortOrder: existingCount + createdImages.length,
        },
      });

      createdImages.push(createdImage);
    }

    return NextResponse.json({
      success: true,
      images: createdImages,
    });
  } catch (error) {
    console.error("Fotoğraf yükleme hatası:", error);

    await Promise.all(
      uploadedPublicIds.map((publicId) =>
        cloudinary.uploader.destroy(publicId).catch(() => null)
      )
    );

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Fotoğraflar yüklenemedi.",
      },
      { status: 400 }
    );
  }
}

// FOTOĞRAF SİL
export async function DELETE(
  request: NextRequest,
  context: Context
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { message: "Yetkisiz erişim." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const image = await prisma.apartmentImage.findFirst({
      where: {
        id: body.imageId,
        apartmentId: id,
      },
    });

    if (!image) {
      return NextResponse.json(
        { message: "Fotoğraf bulunamadı." },
        { status: 404 }
      );
    }

    if (image.publicId) {
      await cloudinary.uploader.destroy(image.publicId);
    }

    await prisma.apartmentImage.delete({
      where: { id: image.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Fotoğraf silme hatası:", error);

    return NextResponse.json(
      { message: "Fotoğraf silinemedi." },
      { status: 400 }
    );
  }
}

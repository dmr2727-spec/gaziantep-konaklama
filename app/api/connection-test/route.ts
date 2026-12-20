
import { NextResponse } from "next/server";
import net from "node:net";

export const runtime = "nodejs";

export async function GET(): Promise<Response> {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    return NextResponse.json({
      success: false,
      result: "DATABASE_URL bulunamadı",
    });
  }

  let hostname: string;
  let port: number;

  try {
    const url = new URL(databaseUrl);
    hostname = url.hostname;
    port = Number(url.port || 5432);
  } catch {
    return NextResponse.json({
      success: false,
      result: "DATABASE_URL biçimi geçersiz",
    });
  }

  return new Promise<Response>((resolve) => {
    const socket = net.createConnection({ host: hostname, port });

    socket.setTimeout(10000);

    socket.on("connect", () => {
      socket.destroy();
      resolve(
        NextResponse.json({
          success: true,
          result: "TCP bağlantısı başarılı",
        })
      );
    });

    socket.on("timeout", () => {
      socket.destroy();
      resolve(
        NextResponse.json({
          success: false,
          result: "Bağlantı zaman aşımına uğradı",
        })
      );
    });

    socket.on("error", (error: NodeJS.ErrnoException) => {
    resolve(
        NextResponse.json({
        success: false,
        result: "Bağlantı hatası",
        error: error.code ?? "Bilinmeyen hata",
        })
    );
    });
  });
}

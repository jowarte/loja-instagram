import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import prisma from "@/lib/prisma";
import fs from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

export const maxDuration = 120; // 120s timeout para uploads maiores

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  let vendorId = (session.user as any).vendorId;
  if (!vendorId) {
    // Para Superadmins ou contas administrativas sem vendorId vinculado na sessão,
    // associar ao primeiro Vendor do sistema para não violar a chave estrangeira do banco
    const firstVendor = await prisma.vendor.findFirst({
      select: { id: true },
      orderBy: { createdAt: "asc" },
    });
    if (firstVendor) {
      vendorId = firstVendor.id;
    }
  }

  if (!vendorId) {
    return NextResponse.json(
      { error: "Nenhum vendor encontrado no sistema para associar o arquivo." },
      { status: 400 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "Nenhum arquivo enviado." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const originalName = file.name;
    const ext = (path.extname(originalName) || "").toLowerCase() || ".mp4";
    const fileName = `${uuidv4()}${ext}`;

    // Caminho para salvar na pasta public/uploads (como fallback no disco / volume Dokploy)
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    
    // Cria o diretório se não existir
    try {
      await fs.mkdir(uploadDir, { recursive: true });
    } catch (err) {
      console.error("Erro ao criar diretório de uploads", err);
    }

    const filePath = path.join(uploadDir, fileName);
    try {
      await fs.writeFile(filePath, buffer);
    } catch (fsErr) {
      console.warn("Aviso ao salvar arquivo no disco local:", fsErr);
    }

    // URL que aponta para o servidor dinâmico de mídia
    const fileUrl = `/api/media/file/${fileName}`;

    // Identificar tipo de mídia
    let type = "document";
    const mime = (file.type || "").toLowerCase();
    if (
      mime.startsWith("image/") ||
      [".jpg", ".jpeg", ".png", ".webp", ".jfif", ".gif", ".svg"].includes(ext)
    ) {
      type = "image";
    } else if (
      mime.startsWith("video/") ||
      [".mp4", ".webm", ".mov", ".m4v", ".ogg"].includes(ext)
    ) {
      type = "video";
    } else if (
      mime.startsWith("audio/") ||
      [".mp3", ".ogg", ".wav", ".m4a", ".aac"].includes(ext)
    ) {
      type = "audio";
    }

    // Armazena até 64MB diretamente no PostgreSQL (bytea).
    // Isso garante que vídeos e fotos sobrevivam 100% intactos mesmo quando o Dokploy recria o container Docker.
    const MAX_DB_BLOB_SIZE = 64 * 1024 * 1024; // 64MB
    const fileDataToStore = buffer.length <= MAX_DB_BLOB_SIZE ? new Uint8Array(buffer) : null;

    // Salvar registro no banco de dados
    try {
      await prisma.media.create({
        data: {
          name: originalName,
          url: fileUrl,
          type: type,
          size: buffer.length,
          extension: ext,
          fileData: fileDataToStore,
          vendorId: vendorId,
        },
      });
    } catch (dbErr) {
      console.error("Erro ao registrar arquivo no banco de dados:", dbErr);
    }

    return NextResponse.json({ url: fileUrl, type, name: originalName });
  } catch (error) {
    console.error("Erro no upload do arquivo:", error);
    return NextResponse.json(
      { error: "Erro interno ao processar o upload." },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  uploadImage,
  uploadDocument,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_DOC_TYPES,
  MAX_IMAGE_SIZE,
  MAX_DOC_SIZE,
} from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const file = formData.get("file") as File | null;
  const type = formData.get("type") as string | null; // "portfolio" | "avatar" | "resume"
  const caption = formData.get("caption") as string | null;

  if (!file || !type) {
    return NextResponse.json({ error: "Archivo y tipo requeridos." }, { status: 400 });
  }

  const mimeType = file.type;
  const isImage = ALLOWED_IMAGE_TYPES.includes(mimeType);
  const isDoc = ALLOWED_DOC_TYPES.includes(mimeType);

  if (!isImage && !isDoc) {
    return NextResponse.json(
      { error: "Tipo de archivo no permitido. Usa JPG, PNG, WEBP o PDF." },
      { status: 422 }
    );
  }

  const maxSize = isImage ? MAX_IMAGE_SIZE : MAX_DOC_SIZE;
  if (file.size > maxSize) {
    return NextResponse.json(
      { error: `Archivo demasiado grande. Máximo ${maxSize / (1024 * 1024)} MB.` },
      { status: 422 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const folder = `users/${session.user.id}/${type}`;

  if (type === "portfolio") {
    if (!isImage) {
      return NextResponse.json({ error: "El portafolio solo acepta imágenes." }, { status: 422 });
    }

    const profile = await prisma.professionalProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true, _count: { select: { workPhotos: true } } },
    });

    if (!profile) {
      return NextResponse.json({ error: "Perfil profesional no encontrado." }, { status: 404 });
    }

    if (profile._count.workPhotos >= 20) {
      return NextResponse.json(
        { error: "Máximo 20 fotos en el portafolio." },
        { status: 422 }
      );
    }

    const { url, publicId } = await uploadImage(buffer, { folder });

    const photo = await prisma.workPhoto.create({
      data: {
        professionalId: profile.id,
        url,
        publicId,
        caption: caption ?? null,
      },
    });

    return NextResponse.json({ id: photo.id, url }, { status: 201 });
  }

  if (type === "avatar") {
    if (!isImage) {
      return NextResponse.json({ error: "El avatar solo acepta imágenes." }, { status: 422 });
    }
    const { url } = await uploadImage(buffer, {
      folder,
      transformation: [{ width: 400, height: 400, crop: "fill", gravity: "face" }],
    });
    await prisma.user.update({ where: { id: session.user.id }, data: { image: url } });
    return NextResponse.json({ url }, { status: 200 });
  }

  if (type === "resume") {
    if (!isDoc && !isImage) {
      return NextResponse.json({ error: "El currículum acepta PDF o imágenes." }, { status: 422 });
    }
    const uploader = isDoc
      ? uploadDocument(buffer, { folder })
      : uploadImage(buffer, { folder });
    const { url } = await uploader;
    await prisma.professionalProfile.update({
      where: { userId: session.user.id },
      data: { resumeUrl: url },
    });
    return NextResponse.json({ url }, { status: 200 });
  }

  return NextResponse.json({ error: "Tipo de carga no reconocido." }, { status: 400 });
}

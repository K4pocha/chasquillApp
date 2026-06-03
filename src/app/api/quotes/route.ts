import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { quoteSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = quoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 422 }
    );
  }

  const { professionalId, categoryId, description, address, scheduledAt } = parsed.data;

  // Validate the professional exists
  const professional = await prisma.user.findFirst({
    where: { id: professionalId, role: "PROFESSIONAL" },
    select: { id: true },
  });
  if (!professional) {
    return NextResponse.json({ error: "Profesional no encontrado." }, { status: 404 });
  }

  // Prevent quoting yourself
  if (session.user.id === professionalId) {
    return NextResponse.json({ error: "No puedes enviarte una solicitud a ti mismo." }, { status: 400 });
  }

  const quote = await prisma.quote.create({
    data: {
      clientId: session.user.id,
      professionalId,
      categoryId: categoryId ?? null,
      description,
      address: address ?? null,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
    },
    select: { id: true },
  });

  // Create notification for professional
  await prisma.notification.create({
    data: {
      userId: professionalId,
      title: "Nueva solicitud de presupuesto",
      body: description.slice(0, 120),
      link: `/dashboard/profesional/solicitudes/${quote.id}`,
    },
  });

  return NextResponse.json({ id: quote.id }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role") ?? "client";

  const quotes = await prisma.quote.findMany({
    where:
      role === "professional"
        ? { professionalId: session.user.id }
        : { clientId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      client: { select: { id: true, name: true, image: true } },
      professional: { select: { id: true, name: true, image: true } },
    },
  });

  return NextResponse.json(quotes);
}

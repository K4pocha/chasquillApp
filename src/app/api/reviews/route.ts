import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 422 }
    );
  }

  const { rating, comment, quoteId } = parsed.data;

  // Must come from a completed quote
  if (!quoteId) {
    return NextResponse.json({ error: "Se requiere una solicitud completada." }, { status: 400 });
  }

  const quote = await prisma.quote.findUnique({
    where: { id: quoteId },
    select: { clientId: true, professionalId: true, status: true },
  });

  if (!quote) {
    return NextResponse.json({ error: "Solicitud no encontrada." }, { status: 404 });
  }
  if (quote.clientId !== session.user.id) {
    return NextResponse.json({ error: "Sin permiso." }, { status: 403 });
  }
  if (quote.status !== "COMPLETED") {
    return NextResponse.json(
      { error: "Solo puedes reseñar solicitudes completadas." },
      { status: 400 }
    );
  }

  // Prevent duplicate reviews
  const existing = await prisma.review.findUnique({ where: { quoteId } });
  if (existing) {
    return NextResponse.json({ error: "Ya reseñaste esta solicitud." }, { status: 409 });
  }

  const review = await prisma.review.create({
    data: {
      clientId: session.user.id,
      professionalId: quote.professionalId,
      quoteId,
      rating,
      comment: comment ?? null,
    },
  });

  // Recalculate professional's average rating
  const agg = await prisma.review.aggregate({
    where: { professionalId: quote.professionalId },
    _avg: { rating: true },
    _count: { rating: true },
  });

  await prisma.professionalProfile.update({
    where: { userId: quote.professionalId },
    data: {
      ratingAvg: agg._avg.rating ?? 0,
      reviewCount: agg._count.rating,
    },
  });

  return NextResponse.json({ id: review.id }, { status: 201 });
}

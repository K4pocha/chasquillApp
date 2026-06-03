import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { professionalProfileSchema } from "@/lib/validations";

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = professionalProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 422 }
    );
  }

  const { bio, city, state, hourlyRate, experienceYears, isAvailable, categoryIds } = parsed.data;

  // Validate all categories exist
  const categories = await prisma.category.findMany({
    where: { id: { in: categoryIds } },
    select: { id: true },
  });
  if (categories.length !== categoryIds.length) {
    return NextResponse.json({ error: "Una o más categorías no existen." }, { status: 422 });
  }

  const profile = await prisma.professionalProfile.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      bio,
      city,
      state,
      hourlyRate,
      experienceYears,
      isAvailable: isAvailable ?? true,
    },
    update: {
      bio,
      city,
      state,
      hourlyRate,
      experienceYears,
      isAvailable,
    },
    select: { id: true },
  });

  // Replace categories
  await prisma.professionalCategory.deleteMany({ where: { professionalId: profile.id } });
  await prisma.professionalCategory.createMany({
    data: categoryIds.map((categoryId) => ({ professionalId: profile.id, categoryId })),
  });

  return NextResponse.json({ id: profile.id });
}

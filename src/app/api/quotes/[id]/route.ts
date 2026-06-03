import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { quoteResponseSchema } from "@/lib/validations";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = quoteResponseSchema.safeParse({ ...body, quoteId: id });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
      { status: 422 }
    );
  }

  const quote = await prisma.quote.findUnique({ where: { id } });
  if (!quote) {
    return NextResponse.json({ error: "Solicitud no encontrada." }, { status: 404 });
  }

  // Only the professional can accept/reject
  if (quote.professionalId !== session.user.id) {
    return NextResponse.json({ error: "Sin permiso." }, { status: 403 });
  }

  const updated = await prisma.quote.update({
    where: { id },
    data: {
      status: parsed.data.action,
      finalAmount: parsed.data.finalAmount ?? undefined,
    },
  });

  // Notify client
  await prisma.notification.create({
    data: {
      userId: quote.clientId,
      title:
        parsed.data.action === "ACCEPTED"
          ? "Tu solicitud fue aceptada 🎉"
          : "Tu solicitud fue rechazada",
      body:
        parsed.data.action === "ACCEPTED"
          ? `El profesional aceptó tu solicitud${parsed.data.finalAmount ? ` por ${parsed.data.finalAmount}` : ""}.`
          : "El profesional no pudo tomar tu solicitud en este momento.",
      link: `/dashboard/cliente/solicitudes/${id}`,
    },
  });

  return NextResponse.json(updated);
}

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatRelativeDate, getInitials, truncate } from "@/lib/utils";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Solicitudes — Panel profesional" };

const STATUS_LABELS: Record<string, { label: string; variant: "default" | "success" | "warning" | "danger" | "secondary" }> = {
  PENDING: { label: "Pendiente", variant: "warning" },
  ACCEPTED: { label: "Aceptada", variant: "default" },
  REJECTED: { label: "Rechazada", variant: "danger" },
  PAID: { label: "Pagada", variant: "success" },
  COMPLETED: { label: "Completada", variant: "success" },
  CANCELLED: { label: "Cancelada", variant: "secondary" },
};

export default async function ProfessionalQuotesPage() {
  const session = await auth();
  if (!session) redirect("/auth/login");

  const quotes = await prisma.quote.findMany({
    where: { professionalId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      client: { select: { id: true, name: true, image: true } },
    },
  });

  const grouped = {
    PENDING: quotes.filter((q) => q.status === "PENDING"),
    ACCEPTED: quotes.filter((q) => q.status === "ACCEPTED"),
    PAID: quotes.filter((q) => ["PAID", "COMPLETED"].includes(q.status)),
    OTHER: quotes.filter((q) => ["REJECTED", "CANCELLED"].includes(q.status)),
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Solicitudes de servicio</h1>

      {quotes.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-4xl mb-4">📬</p>
            <p className="text-gray-500">Aún no has recibido solicitudes.</p>
            <p className="text-sm text-gray-400 mt-1">
              Completa tu perfil para aparecer en más búsquedas.
            </p>
          </CardContent>
        </Card>
      ) : (
        Object.entries(grouped).map(([group, items]) =>
          items.length > 0 ? (
            <div key={group}>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                {group === "PENDING" && "⏳ Pendientes"}
                {group === "ACCEPTED" && "✅ Aceptadas"}
                {group === "PAID" && "💰 Pagadas / Completadas"}
                {group === "OTHER" && "🗃️ Otras"}
              </h2>
              <div className="space-y-3">
                {items.map((quote) => {
                  const { label, variant } = STATUS_LABELS[quote.status] ?? {
                    label: quote.status,
                    variant: "secondary",
                  };
                  return (
                    <Link
                      key={quote.id}
                      href={`/dashboard/profesional/solicitudes/${quote.id}`}
                    >
                      <Card className="hover:border-indigo-200 hover:shadow-sm transition-all">
                        <CardContent className="p-4 flex items-start gap-4">
                          <Avatar className="h-10 w-10 shrink-0">
                            <AvatarImage src={quote.client.image ?? undefined} />
                            <AvatarFallback className="text-sm">
                              {getInitials(quote.client.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-medium text-gray-900">{quote.client.name}</p>
                              <Badge variant={variant}>{label}</Badge>
                            </div>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                              {truncate(quote.description, 160)}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {formatRelativeDate(quote.createdAt)}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null
        )
      )}
    </div>
  );
}

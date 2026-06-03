import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatRelativeDate, getInitials, truncate } from "@/lib/utils";
import Link from "next/link";
import { MessageSquare, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Mi cuenta — Chasquilla" };

const STATUS_LABELS: Record<string, { label: string; variant: "default" | "success" | "warning" | "danger" | "secondary" }> = {
  PENDING: { label: "Pendiente", variant: "warning" },
  ACCEPTED: { label: "Aceptada", variant: "default" },
  REJECTED: { label: "Rechazada", variant: "danger" },
  PAID: { label: "Pagada", variant: "success" },
  COMPLETED: { label: "Completada", variant: "success" },
  CANCELLED: { label: "Cancelada", variant: "secondary" },
};

export default async function ClientDashboardPage() {
  const session = await auth();
  if (!session) redirect("/auth/login");

  const quotes = await prisma.quote.findMany({
    where: { clientId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      professional: {
        select: {
          id: true,
          name: true,
          image: true,
          professionalProfile: { select: { ratingAvg: true } },
        },
      },
    },
  });

  const pending = quotes.filter((q) => q.status === "PENDING").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Hola, {session.user.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">Aquí están todas tus solicitudes de servicio.</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: "Total solicitudes", value: quotes.length, icon: <MessageSquare className="h-5 w-5 text-indigo-500" />, color: "bg-indigo-50" },
          { label: "Pendientes de respuesta", value: pending, icon: "⏳", color: "bg-yellow-50" },
          { label: "Completadas", value: quotes.filter((q) => q.status === "COMPLETED").length, icon: "✅", color: "bg-green-50" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className={`h-10 w-10 rounded-lg ${stat.color} flex items-center justify-center mb-3 text-lg`}>
                {typeof stat.icon === "string" ? stat.icon : stat.icon}
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Solicitudes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center justify-between">
            Mis solicitudes
            <Button variant="outline" size="sm" asChild>
              <Link href="/profesionales">
                <Search className="h-4 w-4" />
                Buscar profesional
              </Link>
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {quotes.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-4">🔍</p>
              <p className="text-gray-500 mb-4">Aún no has enviado ninguna solicitud.</p>
              <Button asChild>
                <Link href="/profesionales">Buscar profesionales</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {quotes.map((quote) => {
                const { label, variant } =
                  STATUS_LABELS[quote.status] ?? { label: quote.status, variant: "secondary" };
                return (
                  <div key={quote.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarImage src={quote.professional.image ?? undefined} />
                      <AvatarFallback className="text-sm">
                        {getInitials(quote.professional.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          href={`/profesionales/${quote.professional.id}`}
                          className="font-medium text-gray-900 hover:text-indigo-600"
                        >
                          {quote.professional.name}
                        </Link>
                        <Badge variant={variant}>{label}</Badge>
                      </div>
                      <p className="text-sm text-gray-500 line-clamp-1 mt-0.5">
                        {truncate(quote.description, 120)}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatRelativeDate(quote.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

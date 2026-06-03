import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatRelativeDate } from "@/lib/utils";
import { Star, MessageSquare, DollarSign, Eye, AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Panel — Profesional" };

export default async function ProfessionalDashboardPage() {
  const session = await auth();
  if (!session || (session.user.role !== "PROFESSIONAL" && session.user.role !== "ADMIN")) {
    redirect("/auth/login");
  }

  const [profile, recentQuotes, stats] = await Promise.all([
    prisma.professionalProfile.findUnique({
      where: { userId: session.user.id },
      select: {
        verificationStatus: true,
        ratingAvg: true,
        reviewCount: true,
        isAvailable: true,
        bio: true,
        workPhotos: { select: { id: true }, take: 1 },
        categories: { select: { categoryId: true }, take: 1 },
      },
    }),
    prisma.quote.findMany({
      where: { professionalId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        description: true,
        status: true,
        finalAmount: true,
        currency: true,
        createdAt: true,
        client: { select: { name: true, image: true } },
      },
    }),
    prisma.quote.groupBy({
      by: ["status"],
      where: { professionalId: session.user.id },
      _count: true,
    }),
  ]);

  const statMap = Object.fromEntries(stats.map((s) => [s.status, s._count]));
  const paidQuotes = await prisma.quote.findMany({
    where: { professionalId: session.user.id, status: { in: ["PAID", "COMPLETED"] } },
    select: { finalAmount: true },
  });
  const totalEarnings = paidQuotes.reduce(
    (sum, q) => sum + Number(q.finalAmount ?? 0),
    0
  );

  const setupTasks = [
    { done: !!profile?.bio, label: "Agrega una biografía" },
    { done: (profile?.categories.length ?? 0) > 0, label: "Selecciona tus categorías" },
    { done: (profile?.workPhotos.length ?? 0) > 0, label: "Sube fotos de tus trabajos" },
  ];
  const allSetup = setupTasks.every((t) => t.done);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Hola, {session.user.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">Aquí tienes un resumen de tu actividad.</p>
      </div>

      {/* Profile completion */}
      {!allSetup && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-yellow-800">Completa tu perfil para recibir más solicitudes</p>
                <ul className="mt-2 space-y-1">
                  {setupTasks.map((task) => (
                    <li key={task.label} className="flex items-center gap-2 text-sm text-yellow-700">
                      {task.done ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : (
                        <div className="h-4 w-4 rounded-full border-2 border-yellow-400" />
                      )}
                      <span className={task.done ? "line-through text-yellow-500" : ""}>{task.label}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/dashboard/profesional/perfil" className="mt-2 inline-block text-sm text-yellow-800 font-medium underline">
                  Editar perfil →
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            label: "Solicitudes pendientes",
            value: statMap["PENDING"] ?? 0,
            icon: <MessageSquare className="h-5 w-5 text-orange-500" />,
            color: "bg-orange-50",
          },
          {
            label: "Trabajos completados",
            value: statMap["COMPLETED"] ?? 0,
            icon: <CheckCircle2 className="h-5 w-5 text-green-500" />,
            color: "bg-green-50",
          },
          {
            label: "Calificación",
            value: profile?.ratingAvg.toFixed(1) ?? "—",
            icon: <Star className="h-5 w-5 text-yellow-500" />,
            color: "bg-yellow-50",
          },
          {
            label: "Ganancias totales",
            value: formatCurrency(totalEarnings),
            icon: <DollarSign className="h-5 w-5 text-indigo-500" />,
            color: "bg-indigo-50",
          },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className={`h-10 w-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                {stat.icon}
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent quotes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center justify-between">
            Solicitudes recientes
            <Link href="/dashboard/profesional/solicitudes" className="text-sm text-indigo-600 font-normal hover:underline">
              Ver todas →
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentQuotes.length === 0 ? (
            <p className="text-sm text-gray-400">Aún no tienes solicitudes.</p>
          ) : (
            <div className="space-y-3">
              {recentQuotes.map((quote) => (
                <Link
                  key={quote.id}
                  href={`/dashboard/profesional/solicitudes/${quote.id}`}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {quote.client.name}
                    </p>
                    <p className="text-sm text-gray-500 line-clamp-1 mt-0.5">{quote.description}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatRelativeDate(quote.createdAt)}</p>
                  </div>
                  <QuoteStatusBadge status={quote.status} />
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function QuoteStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: "default" | "success" | "warning" | "danger" | "secondary" }> = {
    PENDING: { label: "Pendiente", variant: "warning" },
    ACCEPTED: { label: "Aceptada", variant: "default" },
    REJECTED: { label: "Rechazada", variant: "danger" },
    PAID: { label: "Pagada", variant: "success" },
    COMPLETED: { label: "Completada", variant: "success" },
    CANCELLED: { label: "Cancelada", variant: "secondary" },
  };
  const { label, variant } = map[status] ?? { label: status, variant: "secondary" };
  return <Badge variant={variant}>{label}</Badge>;
}

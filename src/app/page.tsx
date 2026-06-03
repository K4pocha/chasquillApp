import Link from "next/link";
import { Search, Star, Shield, Zap, ChevronRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CATEGORY_GROUPS } from "@/lib/categories";

export default function HomePage() {
  const featuredGroups = CATEGORY_GROUPS.slice(0, 6);

  return (
    <div className="flex flex-col">
      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 text-white overflow-hidden">
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 text-center">
          <Badge className="mb-4 bg-white/20 text-white border-white/30 text-sm px-4 py-1">
            🚀 El marketplace de servicios de Latinoamérica
          </Badge>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight">
            Encuentra al profesional<br />
            <span className="text-yellow-300">que necesitas hoy</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-indigo-100 max-w-2xl mx-auto">
            Plomeros, electricistas, fotógrafos, animadores infantiles y más.
            Lee reseñas reales y contrata con confianza.
          </p>

          {/* Search bar */}
          <form
            action="/profesionales"
            className="mt-10 flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                name="q"
                type="text"
                placeholder="¿Qué servicio necesitas? (ej. plomero, fotógrafo)"
                className="w-full rounded-xl pl-12 pr-4 py-4 text-gray-900 text-sm bg-white shadow-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
            <Button
              size="lg"
              type="submit"
              className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-xl px-8 shrink-0"
            >
              Buscar
            </Button>
          </form>

          {/* Popular searches */}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {["Plomero", "Electricista", "Fotógrafo", "DJ", "Animador infantil", "Mecánico"].map(
              (term) => (
                <Link
                  key={term}
                  href={`/profesionales?q=${encodeURIComponent(term)}`}
                  className="text-sm bg-white/10 hover:bg-white/20 text-white px-3 py-1 rounded-full transition-colors"
                >
                  {term}
                </Link>
              )
            )}
          </div>
        </div>
      </section>

      {/* ── Stats ─────────────────────────────────────────────────── */}
      <section className="bg-white border-b border-gray-100">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              { value: "10.000+", label: "Profesionales" },
              { value: "50.000+", label: "Servicios completados" },
              { value: "4.8★", label: "Calificación promedio" },
              { value: "100+", label: "Categorías" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl font-black text-indigo-600">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Explora por categoría</h2>
            <p className="text-gray-500 mt-1">Encuentra el profesional exacto que necesitas</p>
          </div>
          <Button variant="ghost" asChild className="hidden sm:flex">
            <Link href="/categorias">
              Ver todas <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {featuredGroups.map((group) => (
            <Link
              key={group.slug}
              href={`/categorias/${group.slug}`}
              className="group flex flex-col items-center gap-3 p-5 rounded-xl bg-white border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all"
            >
              <span className="text-3xl">{group.icon}</span>
              <span className="text-sm font-semibold text-gray-700 group-hover:text-indigo-600 text-center leading-tight">
                {group.name}
              </span>
              <span className="text-xs text-gray-400">{group.categories.length} servicios</span>
            </Link>
          ))}
        </div>

        <div className="mt-4 sm:hidden text-center">
          <Button variant="outline" asChild>
            <Link href="/categorias">Ver todas las categorías</Link>
          </Button>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────────── */}
      <section className="bg-white border-y border-gray-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">¿Cómo funciona?</h2>
            <p className="text-gray-500 mt-2">Contratar un profesional nunca fue tan fácil</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                icon: <Search className="h-6 w-6 text-indigo-600" />,
                title: "Busca y compara",
                description:
                  "Explora cientos de profesionales, lee reseñas reales y compara tarifas.",
              },
              {
                step: "2",
                icon: <Zap className="h-6 w-6 text-indigo-600" />,
                title: "Solicita un presupuesto",
                description:
                  "Describe lo que necesitas y el profesional te responderá con una propuesta.",
              },
              {
                step: "3",
                icon: <CheckCircle className="h-6 w-6 text-indigo-600" />,
                title: "Contrata con confianza",
                description:
                  "Paga de forma segura y califica al profesional cuando termine el trabajo.",
              },
            ].map((item) => (
              <div key={item.step} className="flex flex-col items-center text-center gap-4">
                <div className="relative">
                  <div className="h-16 w-16 rounded-2xl bg-indigo-50 flex items-center justify-center">
                    {item.icon}
                  </div>
                  <span className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900">{item.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trust + CTA for professionals ─────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Tu seguridad es nuestra prioridad
            </h2>
            <p className="mt-4 text-gray-500">
              Todos nuestros profesionales pasan por un proceso de verificación antes de aparecer en
              la plataforma.
            </p>
            <ul className="mt-6 space-y-4">
              {[
                {
                  icon: <Shield className="h-5 w-5 text-indigo-600" />,
                  text: "Identidad verificada con documento de identidad",
                },
                {
                  icon: <Star className="h-5 w-5 text-yellow-500" />,
                  text: "Reseñas 100% reales de clientes verificados",
                },
                {
                  icon: <CheckCircle className="h-5 w-5 text-green-600" />,
                  text: "Pagos seguros con protección al comprador",
                },
                {
                  icon: <Zap className="h-5 w-5 text-indigo-600" />,
                  text: "Soporte disponible ante cualquier inconveniente",
                },
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="mt-0.5 shrink-0">{item.icon}</div>
                  <span className="text-sm text-gray-600">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>

          <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-100">
            <CardContent className="p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-2">¿Eres profesional?</h3>
              <p className="text-gray-500 text-sm mb-6">
                Únete a miles de profesionales que ya hacen crecer su negocio con Chasquilla. Crea
                tu perfil gratis y empieza a recibir clientes hoy.
              </p>
              <ul className="space-y-2 mb-6">
                {[
                  "Perfil profesional con portafolio de trabajos",
                  "Recibe solicitudes de clientes directamente",
                  "Cobra de forma segura a través de la plataforma",
                  "Construye tu reputación con reseñas verificadas",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button className="w-full" asChild>
                <Link href="/auth/registro?role=PROFESSIONAL">
                  Registrarme como profesional — es gratis
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

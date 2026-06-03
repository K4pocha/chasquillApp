import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { CATEGORY_GROUPS } from "@/lib/categories";
import { ProfessionalCard } from "@/components/professional/professional-card";
import { SearchFilters } from "@/components/professional/search-filters";
import { Badge } from "@/components/ui/badge";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Explorar profesionales",
  description: "Encuentra plomeros, electricistas, fotógrafos y más profesionales cerca de ti.",
};

interface SearchParams {
  q?: string;
  categoria?: string;
  ciudad?: string;
  orden?: string;
  verificado?: string;
  pagina?: string;
}

async function getProfessionals(params: SearchParams) {
  const page = parseInt(params.pagina ?? "1");
  const pageSize = 12;

  const profileFilter = {
    ...(params.verificado === "true" ? { verificationStatus: "VERIFIED" as const } : {}),
    ...(params.ciudad ? { city: { contains: params.ciudad, mode: "insensitive" as const } } : {}),
    ...(params.categoria
      ? { categories: { some: { category: { slug: params.categoria } } } }
      : {}),
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = {
    professionalProfile: { isNot: null, ...profileFilter },
    ...(params.q
      ? {
          OR: [
            { name: { contains: params.q, mode: "insensitive" as const } },
            { professionalProfile: { bio: { contains: params.q, mode: "insensitive" as const } } },
          ],
        }
      : {}),
  };

  const orderBy =
    params.orden === "precio_asc"
      ? { professionalProfile: { hourlyRate: "asc" as const } }
      : params.orden === "precio_desc"
      ? { professionalProfile: { hourlyRate: "desc" as const } }
      : { professionalProfile: { ratingAvg: "desc" as const } };

  const [professionals, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        name: true,
        image: true,
        professionalProfile: {
          select: {
            id: true,
            bio: true,
            city: true,
            state: true,
            hourlyRate: true,
            currency: true,
            experienceYears: true,
            ratingAvg: true,
            reviewCount: true,
            verificationStatus: true,
            isAvailable: true,
            categories: {
              select: { category: { select: { name: true, slug: true, icon: true } } },
              take: 3,
            },
            workPhotos: { select: { url: true }, take: 1 },
          },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return { professionals, total, page, pageSize };
}

export default async function ProfessionalesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { professionals, total, page, pageSize } = await getProfessionals(params);
  const totalPages = Math.ceil(total / pageSize);

  const activeCategory = params.categoria
    ? CATEGORY_GROUPS.flatMap((g) => g.categories).find((c) => c.slug === params.categoria)
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {activeCategory ? `${activeCategory.icon} ${activeCategory.name}` : "Todos los profesionales"}
        </h1>
        <p className="text-gray-500 mt-1">
          {total} profesional{total !== 1 ? "es" : ""} encontrado{total !== 1 ? "s" : ""}
          {params.q ? ` para "${params.q}"` : ""}
          {params.ciudad ? ` en ${params.ciudad}` : ""}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar filters */}
        <aside className="lg:w-64 shrink-0">
          <SearchFilters
            categoryGroups={CATEGORY_GROUPS}
            currentParams={params as Record<string, string | undefined>}
          />
        </aside>

        {/* Results */}
        <div className="flex-1 min-w-0">
          {professionals.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">🔍</p>
              <h2 className="text-lg font-semibold text-gray-900">
                No encontramos profesionales
              </h2>
              <p className="text-gray-500 mt-2">
                Intenta con otros términos de búsqueda o amplía los filtros.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {professionals.map((user: any) => (
                  <ProfessionalCard key={user.id} user={user} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <a
                      key={p}
                      href={`?${new URLSearchParams({ ...params, pagina: String(p) })}`}
                      className={`h-9 w-9 rounded-lg flex items-center justify-center text-sm font-medium transition-colors ${
                        p === page
                          ? "bg-indigo-600 text-white"
                          : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {p}
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

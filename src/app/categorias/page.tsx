import Link from "next/link";
import { CATEGORY_GROUPS } from "@/lib/categories";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Categorías de servicios",
  description: "Explora todas las categorías de servicios profesionales disponibles en Chasquilla.",
};

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900">Todas las categorías</h1>
        <p className="text-gray-500 mt-2">
          {CATEGORY_GROUPS.reduce((sum, g) => sum + g.categories.length, 0)} tipos de servicios disponibles
        </p>
      </div>

      <div className="space-y-12">
        {CATEGORY_GROUPS.map((group) => (
          <section key={group.slug}>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-2xl">{group.icon}</span>
              <h2 className="text-xl font-bold text-gray-900">{group.name}</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {group.categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/profesionales?categoria=${cat.slug}`}
                  className="group flex flex-col items-center gap-2 p-4 rounded-xl bg-white border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all text-center"
                >
                  <span className="text-2xl">{cat.icon}</span>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-600 leading-tight">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

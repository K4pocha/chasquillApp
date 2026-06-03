"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { CategoryGroup } from "@/lib/categories";

interface SearchFiltersProps {
  categoryGroups: CategoryGroup[];
  currentParams: Record<string, string | undefined>;
}

export function SearchFilters({ categoryGroups, currentParams }: SearchFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState(currentParams.q ?? "");
  const [open, setOpen] = useState(false);

  function buildUrl(overrides: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    const merged = { ...currentParams, ...overrides };
    Object.entries(merged).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    params.delete("pagina");
    return `${pathname}?${params.toString()}`;
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(buildUrl({ q: q || undefined }));
  }

  function setFilter(key: string, value: string | undefined) {
    router.push(buildUrl({ [key]: value }));
  }

  const activeFilters = Object.entries(currentParams).filter(
    ([k, v]) => v && k !== "pagina"
  );

  return (
    <div className="space-y-6">
      {/* Search input */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar..."
            className="w-full rounded-lg border border-gray-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <Button type="submit" size="icon" variant="default">
          <Search className="h-4 w-4" />
        </Button>
      </form>

      {/* Active filters */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {activeFilters.map(([key, value]) => (
            <Badge
              key={key}
              variant="secondary"
              className="gap-1 cursor-pointer"
              onClick={() => setFilter(key, undefined)}
            >
              {value}
              <X className="h-3 w-3" />
            </Badge>
          ))}
          <Button
            variant="ghost"
            size="sm"
            className="h-6 text-xs text-red-600 hover:text-red-700"
            onClick={() => router.push(pathname)}
          >
            Limpiar todo
          </Button>
        </div>
      )}

      {/* Sort */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Ordenar por
        </p>
        <div className="space-y-1">
          {[
            { value: "rating", label: "Mejor calificación" },
            { value: "precio_asc", label: "Menor precio" },
            { value: "precio_desc", label: "Mayor precio" },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter("orden", opt.value)}
              className={`w-full text-left text-sm px-3 py-1.5 rounded-lg transition-colors ${
                (currentParams.orden ?? "rating") === opt.value
                  ? "bg-indigo-50 text-indigo-700 font-medium"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Verification */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Filtros
        </p>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={currentParams.verificado === "true"}
            onChange={(e) => setFilter("verificado", e.target.checked ? "true" : undefined)}
            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-sm text-gray-700">Solo verificados ✓</span>
        </label>
      </div>

      {/* Categories */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Categoría
        </p>
        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {categoryGroups.map((group) => (
            <div key={group.slug}>
              <p className="text-xs font-medium text-gray-400 mb-1">
                {group.icon} {group.name}
              </p>
              <div className="space-y-0.5 pl-2">
                {group.categories.map((cat) => (
                  <button
                    key={cat.slug}
                    onClick={() =>
                      setFilter(
                        "categoria",
                        currentParams.categoria === cat.slug ? undefined : cat.slug
                      )
                    }
                    className={`w-full text-left text-sm px-2 py-1 rounded transition-colors ${
                      currentParams.categoria === cat.slug
                        ? "bg-indigo-50 text-indigo-700 font-medium"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

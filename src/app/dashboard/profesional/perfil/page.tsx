"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CATEGORY_GROUPS } from "@/lib/categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { professionalProfileSchema, type ProfessionalProfileInput } from "@/lib/validations";
import { Check, X } from "lucide-react";

export default function EditProfilePage() {
  const [saved, setSaved] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfessionalProfileInput>({
    resolver: zodResolver(professionalProfileSchema),
    defaultValues: { categoryIds: [] },
  });

  // Keep form categoryIds in sync with selectedCategories
  useEffect(() => {
    setValue("categoryIds", selectedCategories);
  }, [selectedCategories, setValue]);

  function toggleCategory(id: string) {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  async function onSubmit(data: ProfessionalProfileInput) {
    setServerError(null);
    const res = await fetch("/api/professionals/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setServerError(body.error ?? "Error al guardar.");
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Mi perfil profesional</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Información básica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              label="Biografía profesional"
              placeholder="Cuéntanos sobre ti, tu experiencia y tus especialidades..."
              {...register("bio")}
              error={errors.bio?.message}
              rows={5}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Ciudad"
                placeholder="Santiago"
                {...register("city")}
                error={errors.city?.message}
              />
              <Input
                label="Región / Estado"
                placeholder="Región Metropolitana"
                {...register("state")}
                error={errors.state?.message}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Tarifa por hora (CLP)"
                type="number"
                placeholder="15000"
                {...register("hourlyRate", { valueAsNumber: true })}
                error={errors.hourlyRate?.message}
              />
              <Input
                label="Años de experiencia"
                type="number"
                min={0}
                max={60}
                placeholder="5"
                {...register("experienceYears", { valueAsNumber: true })}
                error={errors.experienceYears?.message}
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                {...register("isAvailable")}
                className="rounded border-gray-300 text-indigo-600"
              />
              <span className="text-sm text-gray-700">Estoy disponible para nuevos trabajos</span>
            </label>
          </CardContent>
        </Card>

        {/* Categories */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Mis servicios
              {selectedCategories.length > 0 && (
                <Badge variant="default" className="ml-2">
                  {selectedCategories.length} seleccionados
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {errors.categoryIds && (
              <p className="text-sm text-red-600 mb-4">{errors.categoryIds.message}</p>
            )}
            <div className="space-y-6">
              {CATEGORY_GROUPS.map((group) => (
                <div key={group.slug}>
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    {group.icon} {group.name}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {group.categories.map((cat) => {
                      const selected = selectedCategories.includes(cat.slug);
                      return (
                        <button
                          key={cat.slug}
                          type="button"
                          onClick={() => toggleCategory(cat.slug)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm transition-colors ${
                            selected
                              ? "bg-indigo-600 text-white"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5" />}
                          {cat.icon} {cat.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {serverError && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
            {serverError}
          </div>
        )}

        <div className="flex items-center gap-3">
          <Button type="submit" loading={isSubmitting}>
            Guardar cambios
          </Button>
          {saved && (
            <span className="flex items-center gap-1 text-sm text-green-600">
              <Check className="h-4 w-4" /> ¡Guardado!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

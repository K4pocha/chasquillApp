"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MessageSquare, Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import { quoteSchema, type QuoteInput } from "@/lib/validations";

interface RequestQuoteFormProps {
  professionalId: string;
  professionalName: string;
  categories: { name: string; slug: string; icon: string | null }[];
  isLoggedIn: boolean;
  hourlyRate: number | null;
  currency: string;
}

export function RequestQuoteForm({
  professionalId,
  professionalName,
  categories,
  isLoggedIn,
  hourlyRate,
  currency,
}: RequestQuoteFormProps) {
  const router = useRouter();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<QuoteInput>({
    resolver: zodResolver(quoteSchema),
    defaultValues: { professionalId },
  });

  async function onSubmit(data: QuoteInput) {
    if (!isLoggedIn) {
      router.push(`/auth/login?callbackUrl=/profesionales/${professionalId}`);
      return;
    }
    setError(null);
    const res = await fetch("/api/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? "Error al enviar la solicitud. Inténtalo de nuevo.");
      return;
    }
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <Card>
        <CardContent className="p-6 text-center space-y-3">
          <div className="text-4xl">🎉</div>
          <h3 className="font-semibold text-gray-900">¡Solicitud enviada!</h3>
          <p className="text-sm text-gray-500">
            {professionalName} recibirá tu solicitud y te responderá pronto.
          </p>
          <Button variant="outline" className="w-full" onClick={() => router.push("/dashboard/cliente/solicitudes")}>
            Ver mis solicitudes
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageSquare className="h-5 w-5 text-indigo-600" />
          Solicitar presupuesto
        </CardTitle>
        {hourlyRate && (
          <p className="text-sm text-gray-500">
            Tarifa referencial:{" "}
            <span className="font-semibold text-gray-900">
              {formatCurrency(hourlyRate, currency)}/hr
            </span>
          </p>
        )}
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input type="hidden" {...register("professionalId")} />

          {/* Category */}
          {categories.length > 0 && (
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Servicio</label>
              <select
                {...register("categoryId")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Selecciona un servicio (opcional)</option>
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <Textarea
            label="¿Qué necesitas?"
            placeholder="Describe el trabajo con el mayor detalle posible: tamaño, materiales, urgencia..."
            {...register("description")}
            error={errors.description?.message}
            rows={5}
          />

          <Input
            label="Dirección (opcional)"
            placeholder="Calle, número, ciudad"
            {...register("address")}
            error={errors.address?.message}
          />

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            loading={isSubmitting}
          >
            <Send className="h-4 w-4" />
            {isLoggedIn ? "Enviar solicitud" : "Iniciar sesión para solicitar"}
          </Button>

          <p className="text-xs text-gray-400 text-center">
            Sin costo hasta acordar el precio con el profesional.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}

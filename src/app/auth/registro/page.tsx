"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { registerSchema, type RegisterInput } from "@/lib/validations";

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = (searchParams.get("role") as "CLIENT" | "PROFESSIONAL") ?? "CLIENT";
  const [serverError, setServerError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: defaultRole },
  });

  const role = watch("role");

  async function onSubmit(data: RegisterInput) {
    setServerError(null);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setServerError(body.error ?? "Error al crear la cuenta.");
      return;
    }
    await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });
    router.push(role === "PROFESSIONAL" ? "/dashboard/profesional" : "/dashboard/cliente");
    router.refresh();
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    await signIn("google", {
      callbackUrl: role === "PROFESSIONAL" ? "/dashboard/profesional" : "/dashboard/cliente",
    });
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-4">
          <Link href="/" className="text-2xl font-black text-indigo-600 block mb-2">
            Chasquilla
          </Link>
          <CardTitle>Crea tu cuenta</CardTitle>
          <CardDescription>Es gratis. Sin tarjeta de crédito.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Role selector */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
            <label
              className={`flex flex-col items-center gap-1 p-3 rounded-lg cursor-pointer transition-colors ${
                role === "CLIENT" ? "bg-white shadow text-indigo-700" : "text-gray-500 hover:bg-white/50"
              }`}
            >
              <input type="radio" value="CLIENT" {...register("role")} className="sr-only" />
              <span className="text-xl">👤</span>
              <span className="text-xs font-semibold">Busco profesionales</span>
            </label>
            <label
              className={`flex flex-col items-center gap-1 p-3 rounded-lg cursor-pointer transition-colors ${
                role === "PROFESSIONAL" ? "bg-white shadow text-indigo-700" : "text-gray-500 hover:bg-white/50"
              }`}
            >
              <input type="radio" value="PROFESSIONAL" {...register("role")} className="sr-only" />
              <span className="text-xl">🔧</span>
              <span className="text-xs font-semibold">Soy profesional</span>
            </label>
          </div>

          {/* Google sign-up */}
          <Button
            variant="outline"
            className="w-full gap-3"
            onClick={handleGoogle}
            loading={googleLoading}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continuar con Google
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-3 text-xs text-gray-400">o con email</span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Nombre completo"
              placeholder="Juan Pérez"
              autoComplete="name"
              {...register("name")}
              error={errors.name?.message}
            />
            <Input
              label="Email"
              type="email"
              placeholder="tu@email.com"
              autoComplete="email"
              {...register("email")}
              error={errors.email?.message}
            />
            <Input
              label="Teléfono (opcional)"
              type="tel"
              placeholder="+56 9 1234 5678"
              autoComplete="tel"
              {...register("phone")}
              error={errors.phone?.message}
            />
            <Input
              label="Contraseña"
              type="password"
              placeholder="Mínimo 8 caracteres, una mayúscula y un número"
              autoComplete="new-password"
              {...register("password")}
              error={errors.password?.message}
            />
            <Input
              label="Confirmar contraseña"
              type="password"
              placeholder="Repite tu contraseña"
              autoComplete="new-password"
              {...register("confirmPassword")}
              error={errors.confirmPassword?.message}
            />

            {serverError && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
                {serverError}
              </div>
            )}

            <Button type="submit" className="w-full" loading={isSubmitting}>
              Crear cuenta
            </Button>
          </form>

          <p className="text-center text-xs text-gray-400">
            Al registrarte aceptas nuestros{" "}
            <Link href="/terminos" className="underline">Términos de uso</Link> y{" "}
            <Link href="/privacidad" className="underline">Política de privacidad</Link>.
          </p>
          <p className="text-center text-sm text-gray-500">
            ¿Ya tienes cuenta?{" "}
            <Link href="/auth/login" className="text-indigo-600 hover:underline font-medium">
              Iniciar sesión
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

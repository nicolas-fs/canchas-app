// src/components/auth/RegisterForm.tsx — Formulario de registro (Client Component)
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { schemaRegistro } from "@/lib/validations";
import { cn } from "@/lib/utils";

type FormData = z.infer<typeof schemaRegistro>;

export default function RegisterForm({
  rolInicial = "JUGADOR",
}: {
  rolInicial?: "JUGADOR" | "DUENO";
}) {
  const router = useRouter();
  const supabase = createClient();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [exitoso, setExitoso] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schemaRegistro),
    defaultValues: { rol: rolInicial },
  });

  const rolActual = watch("rol");

  const onSubmit = async (data: FormData) => {
    setErrorGeneral(null);

    // 1. Crear usuario en Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          nombre: data.nombre,
          rol: data.rol,
          telefono: data.telefono || null,
        },
      },
    });

    if (authError) {
      setErrorGeneral(
        authError.message.includes("already registered")
          ? "Ya existe una cuenta con ese email"
          : authError.message
      );
      return;
    }

    // 2. Crear perfil en nuestra base de datos
    if (authData.user) {
      const res = await fetch("/api/auth/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authId: authData.user.id,
          email: data.email,
          nombre: data.nombre,
          telefono: data.telefono || null,
          rol: data.rol,
        }),
      });

      if (!res.ok) {
        const json = await res.json();
        setErrorGeneral(json.error || "Error al crear el perfil");
        return;
      }
    }

    setExitoso(true);
    // Si hay sesión inmediata (email no requiere confirmación en dev)
    if (authData.session) {
      router.push(data.rol === "DUENO" ? "/dashboard" : "/buscar");
      router.refresh();
    }
  };

  if (exitoso && !watch("rol")) {
    return (
      <div className="text-center py-4">
        <p className="text-verde-600 font-semibold">¡Cuenta creada! 🎉</p>
        <p className="text-sm text-gray-500 mt-1">Revisá tu email para confirmar tu cuenta.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Selector de rol */}
      <div className="grid grid-cols-2 gap-2 mb-2">
        {(["JUGADOR", "DUENO"] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setValue("rol", r)}
            className={cn(
              "py-2 rounded-xl border-2 text-sm font-semibold transition-all",
              rolActual === r
                ? "border-verde-600 bg-verde-50 dark:bg-verde-950 text-verde-700 dark:text-verde-300"
                : "border-gray-200 dark:border-gray-700 text-gray-500 hover:border-gray-300"
            )}
          >
            {r === "JUGADOR" ? "⚽ Jugador" : "🏟️ Dueño de cancha"}
          </button>
        ))}
      </div>

      {/* Nombre */}
      <div>
        <label className="block text-sm font-medium mb-1">Nombre completo</label>
        <input
          type="text"
          placeholder="Juan Pérez"
          className={cn("input-field", errors.nombre && "border-red-500")}
          {...register("nombre")}
        />
        {errors.nombre && <p className="mt-1 text-xs text-red-500">{errors.nombre.message}</p>}
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium mb-1">Email</label>
        <input
          type="email"
          placeholder="tu@email.com"
          className={cn("input-field", errors.email && "border-red-500")}
          {...register("email")}
        />
        {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
      </div>

      {/* Teléfono */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Teléfono <span className="text-gray-400">(opcional)</span>
        </label>
        <input
          type="tel"
          placeholder="+54 11 1234-5678"
          className="input-field"
          {...register("telefono")}
        />
        {errors.telefono && <p className="mt-1 text-xs text-red-500">{errors.telefono.message}</p>}
      </div>

      {/* Contraseña */}
      <div>
        <label className="block text-sm font-medium mb-1">Contraseña</label>
        <input
          type="password"
          placeholder="Mínimo 8 caracteres"
          className={cn("input-field", errors.password && "border-red-500")}
          {...register("password")}
        />
        {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
      </div>

      {errorGeneral && (
        <p className="text-sm text-red-500 text-center">{errorGeneral}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full flex items-center justify-center gap-2 py-3"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
        Crear cuenta gratis
      </button>
    </form>
  );
}

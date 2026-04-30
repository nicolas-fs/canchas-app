// src/components/auth/LoginForm.tsx — Formulario de login (Client Component)
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { schemaLogin } from "@/lib/validations";
import { cn } from "@/lib/utils";

type FormData = z.infer<typeof schemaLogin>;

interface LoginFormProps {
  redirectTo?: string;
}

export default function LoginForm({ redirectTo }: LoginFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const [mostrarPass, setMostrarPass] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schemaLogin),
  });

  const onSubmit = async (data: FormData) => {
    setErrorGeneral(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      setErrorGeneral(
        error.message.includes("Invalid login")
          ? "Email o contraseña incorrectos"
          : "Error al iniciar sesión. Intentá de nuevo."
      );
      return;
    }

    router.push(redirectTo || "/buscar");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Email */}
      <div>
        <label className="block text-sm font-medium mb-1">Email</label>
        <input
          type="email"
          placeholder="tu@email.com"
          className={cn("input-field", errors.email && "border-red-500 focus:ring-red-500")}
          {...register("email")}
        />
        {errors.email && (
          <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
        )}
      </div>

      {/* Contraseña */}
      <div>
        <label className="block text-sm font-medium mb-1">Contraseña</label>
        <div className="relative">
          <input
            type={mostrarPass ? "text" : "password"}
            placeholder="••••••••"
            className={cn("input-field pr-10", errors.password && "border-red-500 focus:ring-red-500")}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setMostrarPass(!mostrarPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {mostrarPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
        )}
      </div>

      {/* Error general */}
      {errorGeneral && (
        <p className="text-sm text-red-500 text-center">{errorGeneral}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full flex items-center justify-center gap-2 py-3"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
        Iniciar sesión
      </button>
    </form>
  );
}

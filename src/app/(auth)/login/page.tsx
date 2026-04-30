// src/app/(auth)/login/page.tsx — Página de inicio de sesión
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = { title: "Iniciar sesión" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string; error?: string }>;
}) {
  // Si ya está autenticado, redirigir
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/buscar");

  const { redirectTo, error } = await searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <span className="text-3xl">⚽</span>
          <span className="text-2xl font-black text-verde-700 dark:text-verde-400">CanchaYa</span>
        </Link>

        <div className="card p-8">
          <h1 className="text-2xl font-bold mb-1 text-center">Bienvenido de vuelta</h1>
          <p className="text-gray-500 text-sm text-center mb-6">
            Ingresá con tu cuenta para continuar
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-sm">
              {error === "invalid_credentials"
                ? "Email o contraseña incorrectos"
                : "Ocurrió un error. Intentá de nuevo."}
            </div>
          )}

          <LoginForm redirectTo={redirectTo} />

          <p className="text-center text-sm text-gray-500 mt-6">
            ¿No tenés cuenta?{" "}
            <Link href="/register" className="text-verde-600 font-semibold hover:underline">
              Registrate gratis
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// src/app/(auth)/register/page.tsx — Página de registro
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata = { title: "Crear cuenta" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ rol?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/buscar");

  const { rol } = await searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <span className="text-3xl">⚽</span>
          <span className="text-2xl font-black text-verde-700 dark:text-verde-400">CanchaYa</span>
        </Link>

        <div className="card p-8">
          <h1 className="text-2xl font-bold mb-1 text-center">Crear cuenta gratis</h1>
          <p className="text-gray-500 text-sm text-center mb-6">
            Elegí tu tipo de cuenta y comenzá ahora
          </p>

          <RegisterForm rolInicial={rol === "DUENO" ? "DUENO" : "JUGADOR"} />

          <p className="text-center text-sm text-gray-500 mt-6">
            ¿Ya tenés cuenta?{" "}
            <Link href="/login" className="text-verde-600 font-semibold hover:underline">
              Iniciá sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

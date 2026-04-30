// src/app/(dashboard)/canchas/nueva/page.tsx — Crear nueva cancha
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import NavbarDashboard from "@/components/ui/NavbarDashboard";
import FormCancha from "@/components/canchas/FormCancha";

export const metadata = { title: "Registrar cancha" };

export default async function NuevaCanchaPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const perfil = await prisma.user.findUnique({ where: { authId: user.id } });
  if (!perfil || perfil.rol !== "DUENO") redirect("/buscar");

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <NavbarDashboard usuario={perfil} />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl font-black mb-2">Registrar cancha 🏟️</h1>
        <p className="text-gray-500 text-sm mb-6">
          Completá los datos de tu cancha para que los jugadores puedan encontrarla
        </p>
        <FormCancha />
      </main>
    </div>
  );
}

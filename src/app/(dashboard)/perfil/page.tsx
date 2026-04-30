// src/app/(dashboard)/perfil/page.tsx — Perfil de usuario
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import NavbarDashboard from "@/components/ui/NavbarDashboard";
import FormPerfil from "@/components/auth/FormPerfil";

export const metadata = { title: "Mi perfil" };

export default async function PerfilPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const perfil = await prisma.user.findUnique({
    where: { authId: user.id },
    include: {
      _count: { select: { reservas: true, canchas: true, reviews: true } },
    },
  });
  if (!perfil) redirect("/login");

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <NavbarDashboard usuario={perfil} />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl font-black mb-6">Mi perfil 👤</h1>

        {/* Stats rápidas */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: "Reservas", valor: perfil._count.reservas },
            ...(perfil.rol === "DUENO"
              ? [{ label: "Canchas", valor: perfil._count.canchas }]
              : [{ label: "Reseñas", valor: perfil._count.reviews }]),
            { label: "Rol", valor: perfil.rol === "DUENO" ? "🏟️ Dueño" : "⚽ Jugador" },
          ].map((s) => (
            <div key={s.label} className="card p-3 text-center">
              <p className="text-lg font-black">{s.valor}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Formulario de edición */}
        <div className="card p-6">
          <h2 className="font-bold mb-4">Editar información</h2>
          <FormPerfil
            perfilInicial={{
              nombre: perfil.nombre,
              telefono: perfil.telefono || "",
            }}
          />
        </div>

        {/* Info de cuenta */}
        <div className="card p-6 mt-4">
          <h2 className="font-bold mb-3">Cuenta</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Email</span>
              <span className="font-medium">{perfil.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Miembro desde</span>
              <span className="font-medium">
                {new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric" }).format(perfil.creadoEn)}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// src/app/(public)/buscar/page.tsx — Página de búsqueda de canchas (Server Component)
import { Suspense } from "react";
import type { Metadata } from "next";
import ListadoCanchas from "@/components/canchas/ListadoCanchas";
import FiltrosBusqueda from "@/components/canchas/FiltrosBusqueda";
import NavbarPublic from "@/components/ui/NavbarPublic";

export const metadata: Metadata = {
  title: "Buscar canchas",
  description: "Encontrá la cancha de fútbol perfecta para tu partido",
};

interface BuscarPageProps {
  searchParams: Promise<{
    ciudad?: string;
    fecha?: string;
    horaInicio?: string;
    horaFin?: string;
    precioMax?: string;
    superficie?: string;
    pagina?: string;
  }>;
}

export default async function BuscarPage({ searchParams }: BuscarPageProps) {
  const params = await searchParams;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <NavbarPublic />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <h1 className="text-2xl font-black mb-6">
          Encontrá tu cancha 🏟️
        </h1>

        {/* Filtros de búsqueda */}
        <FiltrosBusqueda filtrosActivos={params} />

        {/* Listado */}
        <Suspense
          fallback={
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card p-4 animate-pulse h-64" />
              ))}
            </div>
          }
        >
          <ListadoCanchas filtros={params} />
        </Suspense>
      </main>
    </div>
  );
}

// src/app/(public)/canchas/[id]/page.tsx — Detalle de cancha
import { notFound } from "next/navigation";
import Image from "next/image";
import { MapPin, Clock, Star, Users, Wifi } from "lucide-react";
import { formatearPrecio } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import ReservaWidget from "@/components/reservas/ReservaWidget";
import MapaCancha from "@/components/maps/MapaCancha";
import NavbarPublic from "@/components/ui/NavbarPublic";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function obtenerCancha(id: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_APP_URL}/api/canchas/${id}`,
    { cache: "no-store" }
  );
  if (!res.ok) return null;
  const json = await res.json();
  return json.data;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const cancha = await obtenerCancha(id);
  return {
    title: cancha ? `${cancha.nombre} — ${cancha.ciudad}` : "Cancha no encontrada",
  };
}

export default async function CanchaDetallePage({ params }: PageProps) {
  const { id } = await params;
  const cancha = await obtenerCancha(id);
  if (!cancha) notFound();

  // Obtener usuario actual para el widget de reserva
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <NavbarPublic />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Columna principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Galería */}
            <div className="card overflow-hidden">
              <div className="relative h-64 sm:h-80 bg-verde-100 dark:bg-verde-950">
                {cancha.fotosUrls[0] ? (
                  <Image
                    src={cancha.fotosUrls[0]}
                    alt={cancha.nombre}
                    fill
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-7xl">🏟️</div>
                )}
              </div>
              {cancha.fotosUrls.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto">
                  {cancha.fotosUrls.slice(1).map((url: string, i: number) => (
                    <div key={i} className="relative w-20 h-14 flex-shrink-0 rounded-lg overflow-hidden">
                      <Image src={url} alt={`Foto ${i + 2}`} fill className="object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Info principal */}
            <div className="card p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl font-black">{cancha.nombre}</h1>
                  <div className="flex items-center gap-1 text-gray-500 mt-1">
                    <MapPin className="w-4 h-4" />
                    <span>{cancha.direccion}, {cancha.ciudad}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-verde-600">
                    {formatearPrecio(cancha.precioPorHora, cancha.moneda)}
                  </p>
                  <p className="text-xs text-gray-500">por hora</p>
                </div>
              </div>

              {cancha.descripcion && (
                <p className="mt-4 text-gray-600 dark:text-gray-400">{cancha.descripcion}</p>
              )}

              {/* Detalles */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-verde-500" />
                  <span>{cancha.horarioApertura} – {cancha.horarioCierre}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="w-4 h-4 text-verde-500" />
                  <span>{cancha.capacidad} jugadores</span>
                </div>
                {cancha.calificacionPromedio && (
                  <div className="flex items-center gap-2 text-sm">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <span>{cancha.calificacionPromedio.toFixed(1)} ({cancha._count.reviews} reseñas)</span>
                  </div>
                )}
              </div>

              {/* Días disponibles */}
              <div className="mt-4">
                <p className="text-xs font-semibold text-gray-500 mb-2">Días disponibles</p>
                <div className="flex gap-1.5">
                  {DIAS.map((dia, i) => (
                    <span
                      key={dia}
                      className={`text-xs px-2 py-1 rounded-lg font-medium ${
                        cancha.diasDisponibles.includes(i)
                          ? "bg-verde-100 text-verde-700 dark:bg-verde-900 dark:text-verde-300"
                          : "bg-gray-100 text-gray-400 dark:bg-gray-800"
                      }`}
                    >
                      {dia}
                    </span>
                  ))}
                </div>
              </div>

              {/* Amenities */}
              {cancha.amenities.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-gray-500 mb-2">Servicios</p>
                  <div className="flex flex-wrap gap-2">
                    {cancha.amenities.map((a: string) => (
                      <span key={a} className="badge-verde">
                        ✓ {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Mapa */}
            <div className="card overflow-hidden">
              <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                <h2 className="font-bold">Ubicación</h2>
              </div>
              <MapaCancha lat={cancha.latitud} lng={cancha.longitud} nombre={cancha.nombre} />
            </div>

            {/* Reseñas */}
            {cancha.reviews && cancha.reviews.length > 0 && (
              <div className="card p-6">
                <h2 className="font-bold mb-4">
                  Reseñas ({cancha._count.reviews})
                </h2>
                <div className="space-y-4">
                  {cancha.reviews.map((review: any) => (
                    <div key={review.id} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-verde-100 dark:bg-verde-900 flex items-center justify-center text-sm font-bold text-verde-700 flex-shrink-0">
                        {review.autor.nombre[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{review.autor.nombre}</p>
                        <div className="flex">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < review.calificacion
                                  ? "text-yellow-400 fill-yellow-400"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        {review.comentario && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {review.comentario}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Widget de reserva */}
          <div className="lg:col-span-1">
            <div className="sticky top-6">
              <ReservaWidget
                cancha={cancha}
                usuarioAutenticado={!!user}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

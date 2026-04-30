// src/components/canchas/ListadoCanchas.tsx — Server Component que carga canchas
import Link from "next/link";
import Image from "next/image";
import { MapPin, Star, Clock, Users } from "lucide-react";
import { formatearPrecio } from "@/lib/utils";
import type { FiltroCanchas, Cancha } from "@/types";

interface ListadoCanchasProps {
  filtros: FiltroCanchas;
}

async function obtenerCanchas(filtros: FiltroCanchas) {
  const params = new URLSearchParams();
  Object.entries(filtros).forEach(([key, val]) => {
    if (val !== undefined && val !== "") params.set(key, String(val));
  });

  const url = `${process.env.NEXT_PUBLIC_APP_URL}/api/canchas?${params}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return { items: [], total: 0 };
  const json = await res.json();
  return json.data;
}

export default async function ListadoCanchas({ filtros }: ListadoCanchasProps) {
  const { items: canchas, total } = await obtenerCanchas(filtros);

  if (!canchas || canchas.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <span className="text-5xl block mb-4">🏟️</span>
        <p className="text-lg font-semibold">No encontramos canchas</p>
        <p className="text-sm mt-1">Probá con otros filtros o una ciudad diferente</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mt-4 mb-4">
        {total} cancha{total !== 1 ? "s" : ""} encontrada{total !== 1 ? "s" : ""}
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {canchas.map((cancha: Cancha & { calificacionPromedio?: number }) => (
          <CardCancha key={cancha.id} cancha={cancha} />
        ))}
      </div>
    </div>
  );
}

function CardCancha({
  cancha,
}: {
  cancha: Cancha & { calificacionPromedio?: number };
}) {
  return (
    <Link
      href={`/canchas/${cancha.id}`}
      className="card hover:shadow-md transition-shadow duration-200 overflow-hidden group"
    >
      {/* Imagen */}
      <div className="relative h-44 bg-verde-100 dark:bg-verde-950">
        {cancha.fotosUrls[0] ? (
          <Image
            src={cancha.fotosUrls[0]}
            alt={cancha.nombre}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-5xl">
            🏟️
          </div>
        )}
        {/* Badge superficie */}
        <span className="absolute top-2 left-2 badge-verde">
          {cancha.tipoSuperficie.replace("_", " ")}
        </span>
      </div>

      {/* Info */}
      <div className="p-4">
        <h2 className="font-bold text-base mb-1 line-clamp-1">{cancha.nombre}</h2>

        <div className="flex items-center gap-1 text-sm text-gray-500 mb-2">
          <MapPin className="w-3 h-3 flex-shrink-0" />
          <span className="line-clamp-1">{cancha.ciudad} — {cancha.direccion}</span>
        </div>

        <div className="flex items-center justify-between">
          {/* Rating */}
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="text-sm font-medium">
              {cancha.calificacionPromedio
                ? cancha.calificacionPromedio.toFixed(1)
                : "Nuevo"}
            </span>
          </div>

          {/* Horario */}
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            {cancha.horarioApertura} – {cancha.horarioCierre}
          </div>

          {/* Capacidad */}
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Users className="w-3 h-3" />
            {cancha.capacidad}v{cancha.capacidad / 2}
          </div>
        </div>

        {/* Precio */}
        <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <span className="text-xs text-gray-500">Por hora</span>
          <span className="text-lg font-black text-verde-600 dark:text-verde-400">
            {formatearPrecio(cancha.precioPorHora, cancha.moneda)}
          </span>
        </div>
      </div>
    </Link>
  );
}

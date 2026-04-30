// src/components/canchas/FiltrosBusqueda.tsx — Client Component para filtros
"use client";

import { useRouter, usePathname } from "next/navigation";
import { useCallback } from "react";
import { Search, SlidersHorizontal } from "lucide-react";

interface FiltrosProps {
  filtrosActivos: {
    ciudad?: string;
    fecha?: string;
    horaInicio?: string;
    horaFin?: string;
    precioMax?: string;
    superficie?: string;
  };
}

const SUPERFICIES = [
  { value: "", label: "Todas" },
  { value: "cesped_sintetico", label: "Césped sintético" },
  { value: "cesped_natural", label: "Césped natural" },
  { value: "cemento", label: "Cemento" },
  { value: "hormigon", label: "Hormigón" },
];

export default function FiltrosBusqueda({ filtrosActivos }: FiltrosProps) {
  const router = useRouter();
  const pathname = usePathname();

  const actualizarFiltro = useCallback(
    (clave: string, valor: string) => {
      const params = new URLSearchParams(
        Object.entries(filtrosActivos).filter(([, v]) => v !== undefined) as [string, string][]
      );
      if (valor) {
        params.set(clave, valor);
      } else {
        params.delete(clave);
      }
      params.delete("pagina"); // Reset paginación al filtrar
      router.push(`${pathname}?${params.toString()}`);
    },
    [filtrosActivos, pathname, router]
  );

  return (
    <div className="card p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Ciudad */}
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Ciudad o barrio..."
            defaultValue={filtrosActivos.ciudad}
            onChange={(e) => actualizarFiltro("ciudad", e.target.value)}
            className="input-field pl-9"
          />
        </div>

        {/* Fecha */}
        <div>
          <input
            type="date"
            defaultValue={filtrosActivos.fecha}
            min={new Date().toISOString().split("T")[0]}
            onChange={(e) => actualizarFiltro("fecha", e.target.value)}
            className="input-field"
          />
        </div>

        {/* Hora de inicio */}
        <div>
          <input
            type="time"
            defaultValue={filtrosActivos.horaInicio}
            onChange={(e) => actualizarFiltro("horaInicio", e.target.value)}
            className="input-field"
            placeholder="Desde"
          />
        </div>

        {/* Superficie */}
        <div>
          <select
            defaultValue={filtrosActivos.superficie || ""}
            onChange={(e) => actualizarFiltro("superficie", e.target.value)}
            className="input-field"
          >
            {SUPERFICIES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filtros activos */}
      {Object.values(filtrosActivos).some(Boolean) && (
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
          <SlidersHorizontal className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs text-gray-500">Filtros activos:</span>
          {Object.entries(filtrosActivos).map(([k, v]) =>
            v ? (
              <button
                key={k}
                onClick={() => actualizarFiltro(k, "")}
                className="badge-verde cursor-pointer hover:opacity-80 flex items-center gap-1"
              >
                {v} ×
              </button>
            ) : null
          )}
        </div>
      )}
    </div>
  );
}

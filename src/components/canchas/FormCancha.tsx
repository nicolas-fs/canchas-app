// src/components/canchas/FormCancha.tsx — Formulario completo para crear/editar cancha
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Upload, X, MapPin } from "lucide-react";
import { schemaCancha } from "@/lib/validations";
import { cn } from "@/lib/utils";
import type { Cancha } from "@/types";

type FormData = z.infer<typeof schemaCancha>;

const SUPERFICIES = [
  { value: "cesped_sintetico", label: "🟢 Césped sintético" },
  { value: "cesped_natural", label: "🌿 Césped natural" },
  { value: "cemento", label: "⬜ Cemento" },
  { value: "hormigon", label: "🪨 Hormigón" },
  { value: "piso_flotante", label: "🟫 Piso flotante" },
];

const AMENITIES_OPCIONES = [
  "vestuarios", "estacionamiento", "iluminacion", "pelota",
  "techada", "bar_cafeteria", "wifi", "tribuna",
];

const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

interface FormCanchaProps {
  canchaInicial?: Partial<Cancha>;
  canchaId?: string;
}

export default function FormCancha({ canchaInicial, canchaId }: FormCanchaProps) {
  const router = useRouter();
  const [archivos, setArchivos] = useState<File[]>([]);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paso, setPaso] = useState(1); // 1=info, 2=horarios, 3=fotos

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schemaCancha),
    defaultValues: {
      nombre: canchaInicial?.nombre || "",
      descripcion: canchaInicial?.descripcion || "",
      direccion: canchaInicial?.direccion || "",
      ciudad: canchaInicial?.ciudad || "",
      latitud: canchaInicial?.latitud || -34.6037,
      longitud: canchaInicial?.longitud || -58.3816,
      precioPorHora: canchaInicial?.precioPorHora || 0,
      capacidad: canchaInicial?.capacidad || 10,
      tipoSuperficie: (canchaInicial?.tipoSuperficie as any) || "cesped_sintetico",
      amenities: canchaInicial?.amenities || [],
      horarioApertura: canchaInicial?.horarioApertura || "08:00",
      horarioCierre: canchaInicial?.horarioCierre || "23:00",
      diasDisponibles: canchaInicial?.diasDisponibles || [1, 2, 3, 4, 5, 6],
    },
  });

  const amenitiesActivos = watch("amenities");
  const diasActivos = watch("diasDisponibles");

  const toggleAmenity = (item: string) => {
    const actual = amenitiesActivos || [];
    setValue(
      "amenities",
      actual.includes(item) ? actual.filter((a) => a !== item) : [...actual, item]
    );
  };

  const toggleDia = (dia: number) => {
    const actual = diasActivos || [];
    setValue(
      "diasDisponibles",
      actual.includes(dia) ? actual.filter((d) => d !== dia) : [...actual, dia]
    );
  };

  const onSubmit = async (data: FormData) => {
    setError(null);

    // 1. Crear/actualizar cancha
    const url = canchaId ? `/api/canchas/${canchaId}` : "/api/canchas";
    const method = canchaId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Error al guardar la cancha");
      return;
    }

    const idCancha = json.data.id;

    // 2. Subir fotos si hay
    if (archivos.length > 0) {
      setSubiendo(true);
      for (const archivo of archivos) {
        const fd = new FormData();
        fd.append("archivo", archivo);
        fd.append("canchaId", idCancha);
        await fetch("/api/upload", { method: "POST", body: fd });
      }
      setSubiendo(false);
    }

    router.push("/dashboard");
    router.refresh();
  };

  const manejarArchivos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setArchivos((prev) => [...prev, ...files].slice(0, 5)); // máx 5 fotos
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Indicador de pasos */}
      <div className="flex items-center gap-2">
        {["Información", "Horarios", "Fotos"].map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => setPaso(i + 1)}
            className={cn(
              "flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors",
              paso === i + 1
                ? "bg-verde-600 text-white"
                : "text-gray-400 hover:text-gray-600"
            )}
          >
            <span className={cn(
              "w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold",
              paso > i + 1 ? "bg-verde-100 text-verde-700" : ""
            )}>
              {paso > i + 1 ? "✓" : i + 1}
            </span>
            {label}
          </button>
        ))}
      </div>

      {/* PASO 1: Información básica */}
      {paso === 1 && (
        <div className="card p-6 space-y-4">
          <h2 className="font-bold text-lg">Información básica</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Nombre de la cancha *</label>
              <input
                type="text"
                placeholder="Ej: Cancha El Potrero"
                className={cn("input-field", errors.nombre && "border-red-500")}
                {...register("nombre")}
              />
              {errors.nombre && <p className="mt-1 text-xs text-red-500">{errors.nombre.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Descripción</label>
              <textarea
                rows={3}
                placeholder="Describí tu cancha, qué la hace especial..."
                className="input-field resize-none"
                {...register("descripcion")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Ciudad *</label>
              <input
                type="text"
                placeholder="Buenos Aires"
                className={cn("input-field", errors.ciudad && "border-red-500")}
                {...register("ciudad")}
              />
              {errors.ciudad && <p className="mt-1 text-xs text-red-500">{errors.ciudad.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Precio por hora (ARS) *</label>
              <input
                type="number"
                placeholder="8000"
                className={cn("input-field", errors.precioPorHora && "border-red-500")}
                {...register("precioPorHora", { valueAsNumber: true })}
              />
              {errors.precioPorHora && <p className="mt-1 text-xs text-red-500">{errors.precioPorHora.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">
                <MapPin className="w-3.5 h-3.5 inline mr-1" />
                Dirección completa *
              </label>
              <input
                type="text"
                placeholder="Av. San Martín 1234, Palermo"
                className={cn("input-field", errors.direccion && "border-red-500")}
                {...register("direccion")}
              />
              {errors.direccion && <p className="mt-1 text-xs text-red-500">{errors.direccion.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Latitud</label>
              <input
                type="number"
                step="0.000001"
                className="input-field"
                {...register("latitud", { valueAsNumber: true })}
              />
              <p className="text-xs text-gray-400 mt-1">Buscá en Google Maps y copiá las coordenadas</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Longitud</label>
              <input
                type="number"
                step="0.000001"
                className="input-field"
                {...register("longitud", { valueAsNumber: true })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Capacidad (jugadores) *</label>
              <select className="input-field" {...register("capacidad", { valueAsNumber: true })}>
                {[6, 8, 10, 12, 14, 16, 18, 22].map((n) => (
                  <option key={n} value={n}>{n} jugadores ({n/2}v{n/2})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Superficie *</label>
              <select
                className={cn("input-field", errors.tipoSuperficie && "border-red-500")}
                {...register("tipoSuperficie")}
              >
                {SUPERFICIES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Amenities */}
          <div>
            <label className="block text-sm font-medium mb-2">Servicios disponibles</label>
            <div className="flex flex-wrap gap-2">
              {AMENITIES_OPCIONES.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAmenity(a)}
                  className={cn(
                    "px-3 py-1.5 rounded-xl text-sm font-medium transition-colors border",
                    amenitiesActivos?.includes(a)
                      ? "bg-verde-600 text-white border-verde-600"
                      : "border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-verde-400"
                  )}
                >
                  {a.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={() => setPaso(2)} className="btn-primary">
              Siguiente: Horarios →
            </button>
          </div>
        </div>
      )}

      {/* PASO 2: Horarios */}
      {paso === 2 && (
        <div className="card p-6 space-y-5">
          <h2 className="font-bold text-lg">Horarios de atención</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Apertura *</label>
              <input type="time" className="input-field" {...register("horarioApertura")} />
              {errors.horarioApertura && <p className="mt-1 text-xs text-red-500">{errors.horarioApertura.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Cierre *</label>
              <input type="time" className="input-field" {...register("horarioCierre")} />
              {errors.horarioCierre && <p className="mt-1 text-xs text-red-500">{errors.horarioCierre.message}</p>}
            </div>
          </div>

          {/* Días */}
          <div>
            <label className="block text-sm font-medium mb-2">Días disponibles *</label>
            {errors.diasDisponibles && (
              <p className="mb-2 text-xs text-red-500">{errors.diasDisponibles.message}</p>
            )}
            <div className="flex gap-2 flex-wrap">
              {DIAS.map((dia, i) => (
                <button
                  key={dia}
                  type="button"
                  onClick={() => toggleDia(i)}
                  className={cn(
                    "w-12 h-12 rounded-xl font-semibold text-sm transition-colors border",
                    diasActivos?.includes(i)
                      ? "bg-verde-600 text-white border-verde-600"
                      : "border-gray-300 dark:border-gray-700 text-gray-500 hover:border-verde-400"
                  )}
                >
                  {dia}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between">
            <button type="button" onClick={() => setPaso(1)} className="btn-secondary">
              ← Anterior
            </button>
            <button type="button" onClick={() => setPaso(3)} className="btn-primary">
              Siguiente: Fotos →
            </button>
          </div>
        </div>
      )}

      {/* PASO 3: Fotos */}
      {paso === 3 && (
        <div className="card p-6 space-y-5">
          <h2 className="font-bold text-lg">Fotos de la cancha</h2>
          <p className="text-sm text-gray-500">
            Subí hasta 5 fotos. La primera será la imagen principal. (JPG, PNG, WebP — máx 5 MB c/u)
          </p>

          {/* Upload area */}
          <label className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl p-8 flex flex-col items-center gap-3 cursor-pointer hover:border-verde-400 transition-colors">
            <Upload className="w-8 h-8 text-gray-400" />
            <span className="text-sm text-gray-500">Hacé clic o arrastrá fotos acá</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={manejarArchivos}
              className="hidden"
            />
          </label>

          {/* Preview */}
          {archivos.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {archivos.map((f, i) => (
                <div key={i} className="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
                  <img
                    src={URL.createObjectURL(f)}
                    alt={f.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setArchivos((prev) => prev.filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  {i === 0 && (
                    <span className="absolute bottom-1 left-1 text-xs bg-verde-600 text-white px-1.5 py-0.5 rounded">
                      Principal
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {error && (
            <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 px-3 py-2 rounded-xl">
              {error}
            </p>
          )}

          <div className="flex justify-between">
            <button type="button" onClick={() => setPaso(2)} className="btn-secondary">
              ← Anterior
            </button>
            <button
              type="submit"
              disabled={isSubmitting || subiendo}
              className="btn-primary flex items-center gap-2"
            >
              {(isSubmitting || subiendo) && <Loader2 className="w-4 h-4 animate-spin" />}
              {subiendo ? "Subiendo fotos..." : canchaId ? "Guardar cambios" : "Publicar cancha 🚀"}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}

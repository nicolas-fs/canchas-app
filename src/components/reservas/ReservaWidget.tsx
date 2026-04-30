// src/components/reservas/ReservaWidget.tsx — Widget de reserva (Client Component)
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, Loader2, Share2 } from "lucide-react";
import { cn, formatearPrecio, calcularDuracion, calcularMonto } from "@/lib/utils";
import type { Cancha } from "@/types";

interface ReservaWidgetProps {
  cancha: Cancha;
  usuarioAutenticado: boolean;
}

export default function ReservaWidget({ cancha, usuarioAutenticado }: ReservaWidgetProps) {
  const router = useRouter();
  const [fecha, setFecha] = useState("");
  const [horaInicio, setHoraInicio] = useState("");
  const [horaFin, setHoraFin] = useState("");
  const [notas, setNotas] = useState("");
  const [slots, setSlots] = useState<{ todos: string[]; ocupados: string[] }>({
    todos: [],
    ocupados: [],
  });
  const [cargandoSlots, setCargandoSlots] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar disponibilidad cuando cambia la fecha
  useEffect(() => {
    if (!fecha) return;

    setCargandoSlots(true);
    setHoraInicio("");
    setHoraFin("");

    fetch(`/api/canchas/${cancha.id}/disponibilidad?fecha=${fecha}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          setSlots({
            todos: json.data.todosLosSlots || [],
            ocupados: json.data.slotsOcupados || [],
          });
        }
      })
      .finally(() => setCargandoSlots(false));
  }, [fecha, cancha.id]);

  const slotDisponible = (slot: string) => !slots.ocupados.includes(slot);

  // Al seleccionar horaInicio, sugerir horaFin +1h
  const seleccionarInicio = (slot: string) => {
    setHoraInicio(slot);
    // Sugerir fin = inicio + 1 hora
    const [h, m] = slot.split(":").map(Number);
    const totalMin = h * 60 + m + 60;
    const horaFin = `${String(Math.floor(totalMin / 60)).padStart(2, "0")}:${String(totalMin % 60).padStart(2, "0")}`;
    if (slots.todos.includes(horaFin) || totalMin / 60 <= parseInt(cancha.horarioCierre)) {
      setHoraFin(horaFin);
    }
  };

  const duracion = horaInicio && horaFin ? calcularDuracion(horaInicio, horaFin) : 0;
  const monto = duracion > 0 ? calcularMonto(Number(cancha.precioPorHora), duracion) : 0;

  const handleReservar = async () => {
    if (!usuarioAutenticado) {
      router.push(`/login?redirectTo=/canchas/${cancha.id}`);
      return;
    }

    if (!fecha || !horaInicio || !horaFin) {
      setError("Seleccioná fecha y horario");
      return;
    }

    setEnviando(true);
    setError(null);

    try {
      const res = await fetch("/api/reservas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ canchaId: cancha.id, fecha, horaInicio, horaFin, notas }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Error al crear la reserva");
        return;
      }

      // Crear preferencia de pago
      const resPago = await fetch("/api/pagos/preferencia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reservaId: json.data.id }),
      });

      const jsonPago = await resPago.json();

      if (jsonPago.success && jsonPago.data.init_point) {
        // En producción: redirigir a Mercado Pago
        // window.location.href = jsonPago.data.init_point;
        // En demo: ir a la página de reserva
        router.push(`/reservas/${json.data.codigoUnico}`);
      }
    } catch {
      setError("Error de conexión. Intentá de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  const hoy = new Date().toISOString().split("T")[0];

  return (
    <div className="card p-5 space-y-4">
      <h3 className="font-bold text-lg">Reservar cancha</h3>

      {/* Fecha */}
      <div>
        <label className="block text-sm font-medium mb-1 flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" /> Fecha
        </label>
        <input
          type="date"
          min={hoy}
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          className="input-field"
        />
      </div>

      {/* Slots de horario */}
      {fecha && (
        <div>
          <label className="block text-sm font-medium mb-2 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Horario disponible
          </label>

          {cargandoSlots ? (
            <div className="flex justify-center py-4">
              <Loader2 className="w-5 h-5 animate-spin text-verde-500" />
            </div>
          ) : slots.todos.length === 0 ? (
            <p className="text-sm text-gray-500">No hay turnos disponibles</p>
          ) : (
            <div className="grid grid-cols-4 gap-1.5">
              {slots.todos.map((slot) => {
                const libre = slotDisponible(slot);
                const seleccionado = horaInicio === slot;
                return (
                  <button
                    key={slot}
                    onClick={() => libre && seleccionarInicio(slot)}
                    disabled={!libre}
                    className={cn(
                      "py-1.5 rounded-lg text-xs font-semibold transition-colors",
                      seleccionado
                        ? "bg-verde-600 text-white"
                        : libre
                        ? "bg-verde-50 dark:bg-verde-950 text-verde-700 dark:text-verde-300 hover:bg-verde-100"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed line-through"
                    )}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Hora de fin */}
      {horaInicio && (
        <div>
          <label className="block text-sm font-medium mb-1">Hasta</label>
          <select
            value={horaFin}
            onChange={(e) => setHoraFin(e.target.value)}
            className="input-field"
          >
            <option value="">Seleccioná duración</option>
            {slots.todos
              .filter((s) => s > horaInicio)
              .map((s) => (
                <option key={s} value={s}>
                  {s} ({calcularDuracion(horaInicio, s)} min)
                </option>
              ))}
          </select>
        </div>
      )}

      {/* Notas */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Notas <span className="text-gray-400">(opcional)</span>
        </label>
        <textarea
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          rows={2}
          placeholder="Ej: somos 8 jugadores, necesitamos pelota"
          className="input-field resize-none"
          maxLength={300}
        />
      </div>

      {/* Resumen precio */}
      {monto > 0 && (
        <div className="bg-verde-50 dark:bg-verde-950 rounded-xl p-3 space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">
              {duracion} min × {formatearPrecio(Number(cancha.precioPorHora))}/h
            </span>
            <span className="font-bold text-verde-700 dark:text-verde-300">
              {formatearPrecio(monto, cancha.moneda)}
            </span>
          </div>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 px-3 py-2 rounded-xl">
          {error}
        </p>
      )}

      <button
        onClick={handleReservar}
        disabled={enviando || (!fecha && !horaInicio)}
        className="btn-primary w-full flex items-center justify-center gap-2 py-3"
      >
        {enviando ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            {usuarioAutenticado ? "Reservar y pagar" : "Iniciar sesión para reservar"} ⚽
          </>
        )}
      </button>

      <p className="text-xs text-center text-gray-400">
        Podés compartir la reserva por WhatsApp luego del pago
      </p>
    </div>
  );
}

// src/lib/utils/index.ts — Funciones utilitarias

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Combina clases Tailwind evitando conflictos */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formatea un monto en ARS */
export function formatearPrecio(
  monto: number | string,
  moneda: string = "ARS"
): string {
  const num = typeof monto === "string" ? parseFloat(monto) : monto;
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: moneda,
    minimumFractionDigits: 0,
  }).format(num);
}

/** Formatea una fecha en español */
export function formatearFecha(
  fecha: Date | string,
  opciones?: Intl.DateTimeFormatOptions
): string {
  const date = typeof fecha === "string" ? new Date(fecha) : fecha;
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    ...opciones,
  }).format(date);
}

/** Convierte HH:MM a minutos totales desde medianoche */
export function horaAMinutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

/** Calcula la duración en minutos entre dos horas HH:MM */
export function calcularDuracion(inicio: string, fin: string): number {
  return horaAMinutos(fin) - horaAMinutos(inicio);
}

/** Calcula el monto total de una reserva */
export function calcularMonto(
  precioPorHora: number,
  duracionMinutos: number
): number {
  return (precioPorHora / 60) * duracionMinutos;
}

/** Genera el link de WhatsApp para compartir una reserva */
export function generarLinkWhatsApp(
  codigoUnico: string,
  nombreCancha: string,
  fecha: string,
  hora: string
): string {
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/reservas/${codigoUnico}`;
  const texto = encodeURIComponent(
    `¡Reservé la cancha ${nombreCancha} para el ${fecha} a las ${hora}! 🏃⚽\n\nVé los detalles acá: ${url}`
  );
  return `https://wa.me/?text=${texto}`;
}

/** Genera slots de tiempo disponibles */
export function generarSlots(
  apertura: string,
  cierre: string,
  duracionSlot: number = 60 // minutos
): string[] {
  const slots: string[] = [];
  let actual = horaAMinutos(apertura);
  const fin = horaAMinutos(cierre);

  while (actual + duracionSlot <= fin) {
    const h = Math.floor(actual / 60).toString().padStart(2, "0");
    const m = (actual % 60).toString().padStart(2, "0");
    slots.push(`${h}:${m}`);
    actual += duracionSlot;
  }

  return slots;
}

/** Respuesta de API exitosa */
export function apiSuccess<T>(data: T, status: number = 200) {
  return Response.json({ success: true, data }, { status });
}

/** Respuesta de API con error */
export function apiError(message: string, status: number = 400) {
  return Response.json({ success: false, error: message }, { status });
}

/** Extrae el usuario autenticado de la sesión de Supabase */
export async function getAuthUser() {
  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  return { user: error ? null : user, supabase };
}

// src/lib/validations/index.ts — Schemas de validación con Zod

import { z } from "zod";

// ------------------------------------------------------------------
// Auth
// ------------------------------------------------------------------

export const schemaLogin = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

export const schemaRegistro = z.object({
  email: z.string().email("Email inválido"),
  password: z
    .string()
    .min(8, "Mínimo 8 caracteres")
    .regex(/[A-Z]/, "Debe tener al menos una mayúscula")
    .regex(/[0-9]/, "Debe tener al menos un número"),
  nombre: z.string().min(2, "Nombre muy corto").max(100, "Nombre muy largo"),
  telefono: z
    .string()
    .regex(/^\+?[\d\s\-()]{8,20}$/, "Teléfono inválido")
    .optional()
    .or(z.literal("")),
  rol: z.enum(["JUGADOR", "DUENO"]).default("JUGADOR"),
});

// ------------------------------------------------------------------
// Canchas
// ------------------------------------------------------------------

const horaRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const schemaCancha = z.object({
  nombre: z.string().min(2, "Nombre muy corto").max(100),
  descripcion: z.string().max(500, "Máximo 500 caracteres").optional(),
  direccion: z.string().min(5, "Dirección muy corta"),
  ciudad: z.string().min(2),
  latitud: z.number().min(-90).max(90),
  longitud: z.number().min(-180).max(180),
  precioPorHora: z.number().positive("El precio debe ser positivo"),
  capacidad: z.number().int().min(4).max(22),
  tipoSuperficie: z.enum([
    "cesped_sintetico",
    "cesped_natural",
    "cemento",
    "hormigon",
    "piso_flotante",
  ]),
  amenities: z.array(z.string()).default([]),
  horarioApertura: z
    .string()
    .regex(horaRegex, "Formato HH:MM requerido"),
  horarioCierre: z
    .string()
    .regex(horaRegex, "Formato HH:MM requerido"),
  diasDisponibles: z
    .array(z.number().int().min(0).max(6))
    .min(1, "Seleccioná al menos un día"),
});

// ------------------------------------------------------------------
// Reservas
// ------------------------------------------------------------------

const fechaRegex = /^\d{4}-\d{2}-\d{2}$/;

export const schemaReserva = z.object({
  canchaId: z.string().uuid("ID de cancha inválido"),
  fecha: z.string().regex(fechaRegex, "Fecha inválida (YYYY-MM-DD)"),
  horaInicio: z.string().regex(horaRegex, "Hora inválida (HH:MM)"),
  horaFin: z.string().regex(horaRegex, "Hora inválida (HH:MM)"),
  notas: z.string().max(300).optional(),
});

// ------------------------------------------------------------------
// Reviews
// ------------------------------------------------------------------

export const schemaReview = z.object({
  canchaId: z.string().uuid(),
  reservaId: z.string().uuid(),
  calificacion: z.number().int().min(1).max(5),
  comentario: z.string().max(500).optional(),
});

// ------------------------------------------------------------------
// Filtros de búsqueda
// ------------------------------------------------------------------

export const schemaFiltroCanchas = z.object({
  ciudad: z.string().optional(),
  fecha: z.string().regex(fechaRegex).optional(),
  horaInicio: z.string().regex(horaRegex).optional(),
  horaFin: z.string().regex(horaRegex).optional(),
  precioMax: z.coerce.number().positive().optional(),
  superficie: z.string().optional(),
  pagina: z.coerce.number().int().positive().default(1),
  porPagina: z.coerce.number().int().min(1).max(50).default(12),
});

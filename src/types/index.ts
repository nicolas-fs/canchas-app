// src/types/index.ts — Tipos centrales de la aplicación

// ------------------------------------------------------------------
// Tipos de dominio (alineados con Prisma)
// ------------------------------------------------------------------

export type Rol = "JUGADOR" | "DUENO" | "ADMIN";
export type EstadoReserva = "PENDIENTE_PAGO" | "CONFIRMADA" | "CANCELADA" | "COMPLETADA";
export type EstadoPago = "PENDIENTE" | "PAGADO" | "REEMBOLSADO" | "FALLIDO";

export interface User {
  id: string;
  authId: string;
  email: string;
  nombre: string;
  telefono?: string | null;
  avatarUrl?: string | null;
  rol: Rol;
  creadoEn: Date;
}

export interface Cancha {
  id: string;
  duenoId: string;
  nombre: string;
  descripcion?: string | null;
  direccion: string;
  ciudad: string;
  latitud: number;
  longitud: number;
  fotosUrls: string[];
  precioPorHora: number;
  moneda: string;
  capacidad: number;
  tipoSuperficie: string;
  amenities: string[];
  horarioApertura: string;
  horarioCierre: string;
  diasDisponibles: number[];
  activa: boolean;
  creadoEn: Date;
  dueno?: Pick<User, "id" | "nombre" | "telefono">;
  reviews?: Review[];
  _count?: { reservas: number; reviews: number };
  calificacionPromedio?: number;
}

export interface Reserva {
  id: string;
  canchaId: string;
  jugadorId: string;
  fecha: Date;
  horaInicio: string;
  horaFin: string;
  duracionMinutos: number;
  montoTotal: number;
  moneda: string;
  estadoReserva: EstadoReserva;
  estadoPago: EstadoPago;
  codigoUnico: string;
  notas?: string | null;
  mpPreferenciaId?: string | null;
  mpPagoId?: string | null;
  creadoEn: Date;
  cancha?: Pick<Cancha, "id" | "nombre" | "direccion" | "ciudad">;
  jugador?: Pick<User, "id" | "nombre" | "email" | "telefono">;
  review?: Review | null;
}

export interface Review {
  id: string;
  canchaId: string;
  autorId: string;
  reservaId: string;
  calificacion: number;
  comentario?: string | null;
  creadoEn: Date;
  autor?: Pick<User, "id" | "nombre" | "avatarUrl">;
}

// ------------------------------------------------------------------
// Tipos de respuesta de API
// ------------------------------------------------------------------

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  pagina: number;
  porPagina: number;
  totalPaginas: number;
}

// ------------------------------------------------------------------
// Tipos de filtros de búsqueda
// ------------------------------------------------------------------

export interface FiltroCanchas {
  ciudad?: string;
  fecha?: string;       // YYYY-MM-DD
  horaInicio?: string;  // HH:MM
  horaFin?: string;     // HH:MM
  precioMax?: number;
  superficie?: string;
  pagina?: number;
  porPagina?: number;
}

// ------------------------------------------------------------------
// Tipos de formularios
// ------------------------------------------------------------------

export interface FormCancha {
  nombre: string;
  descripcion?: string;
  direccion: string;
  ciudad: string;
  latitud: number;
  longitud: number;
  precioPorHora: number;
  capacidad: number;
  tipoSuperficie: string;
  amenities: string[];
  horarioApertura: string;
  horarioCierre: string;
  diasDisponibles: number[];
}

export interface FormReserva {
  canchaId: string;
  fecha: string;        // YYYY-MM-DD
  horaInicio: string;   // HH:MM
  horaFin: string;      // HH:MM
  notas?: string;
}

export interface FormReview {
  canchaId: string;
  reservaId: string;
  calificacion: number;
  comentario?: string;
}

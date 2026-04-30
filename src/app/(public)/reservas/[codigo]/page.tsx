// src/app/(public)/reservas/[codigo]/page.tsx — Página de detalle de reserva (link único)
// Esta página es accesible con el código único para compartir por WhatsApp
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import { formatearPrecio, formatearFecha, generarLinkWhatsApp } from "@/lib/utils";
import { MapPin, Calendar, Clock, Share2, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import Link from "next/link";
import NavbarPublic from "@/components/ui/NavbarPublic";
import FormReview from "@/components/reservas/FormReview";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ codigo: string }>;
  searchParams: Promise<{ pago?: string; reseña?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { codigo } = await params;
  const reserva = await prisma.reserva.findUnique({
    where: { codigoUnico: codigo },
    include: { cancha: { select: { nombre: true } } },
  });
  return {
    title: reserva ? `Reserva en ${reserva.cancha.nombre}` : "Reserva no encontrada",
  };
}

export default async function ReservaDetallePage({ params, searchParams }: PageProps) {
  const { codigo } = await params;
  const { pago, reseña } = await searchParams;

  const reserva = await prisma.reserva.findUnique({
    where: { codigoUnico: codigo },
    include: {
      cancha: {
        select: {
          nombre: true,
          direccion: true,
          ciudad: true,
          latitud: true,
          longitud: true,
          dueno: { select: { nombre: true, telefono: true } },
        },
      },
      jugador: { select: { nombre: true, telefono: true } },
      review: true,
    },
  });

  if (!reserva) notFound();

  // Verificar si el usuario autenticado es el dueño de la reserva
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let esDueno = false;
  if (user) {
    const perfil = await prisma.user.findUnique({ where: { authId: user.id } });
    esDueno = perfil?.id === reserva.jugadorId;
  }

  const linkWA = generarLinkWhatsApp(
    codigo,
    reserva.cancha.nombre,
    formatearFecha(reserva.fecha, { weekday: "long", day: "numeric", month: "long" }),
    reserva.horaInicio
  );

  const ESTADOS_ICONO: Record<string, React.ReactNode> = {
    CONFIRMADA: <CheckCircle className="w-5 h-5 text-verde-500" />,
    PENDIENTE_PAGO: <AlertCircle className="w-5 h-5 text-yellow-500" />,
    CANCELADA: <XCircle className="w-5 h-5 text-red-500" />,
    COMPLETADA: <CheckCircle className="w-5 h-5 text-blue-500" />,
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <NavbarPublic />

      <main className="max-w-lg mx-auto px-4 py-8">
        {/* Alerta de pago */}
        {pago === "exitoso" && (
          <div className="mb-4 p-4 rounded-2xl bg-verde-50 dark:bg-verde-950 border border-verde-200 dark:border-verde-800 text-verde-700 dark:text-verde-300 text-center">
            <CheckCircle className="w-8 h-8 mx-auto mb-2" />
            <p className="font-bold">¡Pago exitoso! Tu reserva está confirmada 🎉</p>
          </div>
        )}
        {pago === "fallido" && (
          <div className="mb-4 p-4 rounded-2xl bg-red-50 dark:bg-red-950 border border-red-200 text-red-700 text-center">
            <XCircle className="w-8 h-8 mx-auto mb-2" />
            <p className="font-bold">El pago no se procesó. Por favor intentá de nuevo.</p>
          </div>
        )}

        <div className="card p-6 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-black">{reserva.cancha.nombre}</h1>
              <div className="flex items-center gap-1 text-sm text-gray-500 mt-0.5">
                <MapPin className="w-3.5 h-3.5" />
                {reserva.cancha.direccion}, {reserva.cancha.ciudad}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {ESTADOS_ICONO[reserva.estadoReserva]}
              <span className="text-sm font-medium">
                {reserva.estadoReserva.replace("_", " ")}
              </span>
            </div>
          </div>

          <hr className="border-gray-100 dark:border-gray-800" />

          {/* Detalles */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-verde-50 dark:bg-verde-950 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-verde-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Fecha</p>
                <p className="font-semibold capitalize">
                  {formatearFecha(reserva.fecha, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-verde-50 dark:bg-verde-950 flex items-center justify-center">
                <Clock className="w-4 h-4 text-verde-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Horario</p>
                <p className="font-semibold">
                  {reserva.horaInicio} – {reserva.horaFin}{" "}
                  <span className="text-gray-400 text-sm">({reserva.duracionMinutos} min)</span>
                </p>
              </div>
            </div>
          </div>

          {/* Jugador */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
            <p className="text-xs text-gray-500 mb-1">Reservado por</p>
            <p className="font-semibold">{reserva.jugador.nombre}</p>
            {reserva.jugador.telefono && (
              <a
                href={`https://wa.me/${reserva.jugador.telefono.replace(/\D/g, "")}`}
                target="_blank"
                className="text-xs text-verde-600 hover:underline"
              >
                📱 {reserva.jugador.telefono}
              </a>
            )}
          </div>

          {/* Monto */}
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Total</span>
            <span className="text-2xl font-black text-verde-600">
              {formatearPrecio(Number(reserva.montoTotal), reserva.moneda)}
            </span>
          </div>

          {/* Notas */}
          {reserva.notas && (
            <div className="bg-yellow-50 dark:bg-yellow-950 rounded-xl p-3 text-sm">
              <span className="font-medium">Notas: </span>{reserva.notas}
            </div>
          )}

          {/* Acciones */}
          <div className="space-y-2">
            {/* Pago pendiente */}
            {reserva.estadoPago === "PENDIENTE" && esDueno && (
              <Link
                href={`/api/pagos/preferencia`}
                className="btn-primary w-full text-center block"
              >
                Pagar ahora 💳
              </Link>
            )}

            {/* Compartir por WhatsApp */}
            <a
              href={linkWA}
              target="_blank"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#25D366] text-white font-semibold text-sm hover:bg-[#20b558] transition-colors"
            >
              <Share2 className="w-4 h-4" />
              Compartir por WhatsApp
            </a>

            {/* Link dueño de cancha */}
            <div className="text-center text-sm text-gray-500">
              Cancha a cargo de{" "}
              <span className="font-medium">{reserva.cancha.dueno?.nombre}</span>
              {reserva.cancha.dueno?.telefono && (
                <>
                  {" · "}
                  <a
                    href={`https://wa.me/${reserva.cancha.dueno.telefono.replace(/\D/g, "")}`}
                    target="_blank"
                    className="text-verde-600 hover:underline"
                  >
                    Contactar
                  </a>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Formulario de reseña */}
        {esDueno &&
          reserva.estadoReserva === "COMPLETADA" &&
          !reserva.review &&
          (reseña === "1" || pago === "exitoso") && (
            <div className="card p-6 mt-4">
              <h2 className="font-bold mb-4">Dejá tu reseña ⭐</h2>
              <FormReview
                canchaId={reserva.canchaId}
                reservaId={reserva.id}
              />
            </div>
          )}

        <Link href="/buscar" className="block text-center text-sm text-gray-500 hover:text-verde-600 mt-4">
          ← Buscar otras canchas
        </Link>
      </main>
    </div>
  );
}

// src/app/api/canchas/[id]/disponibilidad/route.ts
// Retorna los slots ocupados de una cancha para una fecha dada
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiSuccess, apiError, generarSlots } from "@/lib/utils";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const fecha = req.nextUrl.searchParams.get("fecha");

    if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      return apiError("Fecha requerida (YYYY-MM-DD)", 422);
    }

    const cancha = await prisma.cancha.findUnique({
      where: { id, activa: true },
      select: { horarioApertura: true, horarioCierre: true, diasDisponibles: true },
    });

    if (!cancha) return apiError("Cancha no encontrada", 404);

    // Verificar día de la semana
    const diaSemana = new Date(fecha + "T00:00:00").getDay();
    if (!cancha.diasDisponibles.includes(diaSemana)) {
      return apiSuccess({ disponible: false, slotsOcupados: [], todosLosSlots: [] });
    }

    // Obtener reservas del día
    const reservas = await prisma.reserva.findMany({
      where: {
        canchaId: id,
        fecha: new Date(fecha),
        estadoReserva: { in: ["PENDIENTE_PAGO", "CONFIRMADA"] },
      },
      select: { horaInicio: true, horaFin: true },
    });

    // Generar todos los slots de 1 hora
    const todosLosSlots = generarSlots(cancha.horarioApertura, cancha.horarioCierre, 60);

    // Determinar cuáles están ocupados
    const slotsOcupados = todosLosSlots.filter((slot) =>
      reservas.some(
        (r) => r.horaInicio <= slot && r.horaFin > slot
      )
    );

    return apiSuccess({
      disponible: true,
      todosLosSlots,
      slotsOcupados,
      slotsLibres: todosLosSlots.filter((s) => !slotsOcupados.includes(s)),
    });
  } catch (error) {
    console.error("[GET disponibilidad]", error);
    return apiError("Error al verificar disponibilidad", 500);
  }
}

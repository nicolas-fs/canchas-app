// src/app/api/reservas/route.ts — GET (mis reservas) y POST (crear reserva)
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { schemaReserva } from "@/lib/validations";
import {
  apiSuccess,
  apiError,
  getAuthUser,
  calcularDuracion,
  calcularMonto,
  horaAMinutos,
} from "@/lib/utils";

// ──────────────────────────────────────────────
// GET /api/reservas — Reservas del usuario actual
// ──────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const { user } = await getAuthUser();
    if (!user) return apiError("No autenticado", 401);

    const perfil = await prisma.user.findUnique({ where: { authId: user.id } });
    if (!perfil) return apiError("Perfil no encontrado", 404);

    const { searchParams } = req.nextUrl;
    const pagina = parseInt(searchParams.get("pagina") || "1");
    const porPagina = parseInt(searchParams.get("porPagina") || "10");
    const skip = (pagina - 1) * porPagina;

    // Si es dueño, mostrar reservas de sus canchas
    // Si es jugador, mostrar sus propias reservas
    const where =
      perfil.rol === "DUENO"
        ? { cancha: { duenoId: perfil.id } }
        : { jugadorId: perfil.id };

    const [reservas, total] = await Promise.all([
      prisma.reserva.findMany({
        where,
        skip,
        take: porPagina,
        orderBy: [{ fecha: "desc" }, { horaInicio: "desc" }],
        include: {
          cancha: { select: { nombre: true, direccion: true, ciudad: true } },
          jugador: { select: { nombre: true, email: true, telefono: true } },
          review: { select: { id: true, calificacion: true } },
        },
      }),
      prisma.reserva.count({ where }),
    ]);

    return apiSuccess({
      items: reservas.map((r) => ({ ...r, montoTotal: Number(r.montoTotal) })),
      total,
      pagina,
      porPagina,
      totalPaginas: Math.ceil(total / porPagina),
    });
  } catch (error) {
    console.error("[GET /api/reservas]", error);
    return apiError("Error al obtener reservas", 500);
  }
}

// ──────────────────────────────────────────────
// POST /api/reservas — Crear nueva reserva
// ──────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const { user } = await getAuthUser();
    if (!user) return apiError("No autenticado", 401);

    const perfil = await prisma.user.findUnique({ where: { authId: user.id } });
    if (!perfil) return apiError("Perfil no encontrado", 404);
    if (perfil.rol === "DUENO") {
      return apiError("Los dueños no pueden hacer reservas", 403);
    }

    const body = await req.json();
    const datos = schemaReserva.safeParse(body);
    if (!datos.success) {
      return apiError(datos.error.errors[0]?.message || "Datos inválidos", 422);
    }

    const { canchaId, fecha, horaInicio, horaFin, notas } = datos.data;

    // Verificar que horaFin > horaInicio
    if (horaAMinutos(horaFin) <= horaAMinutos(horaInicio)) {
      return apiError("La hora de fin debe ser posterior a la hora de inicio", 422);
    }

    // Verificar que la cancha existe y está activa
    const cancha = await prisma.cancha.findUnique({ where: { id: canchaId } });
    if (!cancha || !cancha.activa) return apiError("Cancha no disponible", 404);

    // Verificar horario de la cancha
    if (
      horaAMinutos(horaInicio) < horaAMinutos(cancha.horarioApertura) ||
      horaAMinutos(horaFin) > horaAMinutos(cancha.horarioCierre)
    ) {
      return apiError(
        `La cancha atiende de ${cancha.horarioApertura} a ${cancha.horarioCierre}`,
        422
      );
    }

    // Verificar día de la semana
    const fechaDate = new Date(fecha + "T00:00:00");
    const diaSemana = fechaDate.getDay();
    if (!cancha.diasDisponibles.includes(diaSemana)) {
      return apiError("La cancha no está disponible ese día", 422);
    }

    // Verificar solapamiento con reservas existentes
    const solapamiento = await prisma.reserva.findFirst({
      where: {
        canchaId,
        fecha: new Date(fecha),
        estadoReserva: { in: ["PENDIENTE_PAGO", "CONFIRMADA"] },
        OR: [
          // La nueva reserva empieza dentro de una existente
          { AND: [{ horaInicio: { lte: horaInicio } }, { horaFin: { gt: horaInicio } }] },
          // La nueva reserva termina dentro de una existente
          { AND: [{ horaInicio: { lt: horaFin } }, { horaFin: { gte: horaFin } }] },
          // La nueva reserva engloba una existente
          { AND: [{ horaInicio: { gte: horaInicio } }, { horaFin: { lte: horaFin } }] },
        ],
      },
    });

    if (solapamiento) {
      return apiError("El horario seleccionado ya está reservado", 409);
    }

    // Calcular monto
    const duracionMinutos = calcularDuracion(horaInicio, horaFin);
    const montoTotal = calcularMonto(Number(cancha.precioPorHora), duracionMinutos);

    // Crear reserva
    const reserva = await prisma.reserva.create({
      data: {
        canchaId,
        jugadorId: perfil.id,
        fecha: new Date(fecha),
        horaInicio,
        horaFin,
        duracionMinutos,
        montoTotal,
        moneda: cancha.moneda,
        notas: notas || null,
        estadoReserva: "PENDIENTE_PAGO",
        estadoPago: "PENDIENTE",
      },
      include: {
        cancha: { select: { nombre: true, direccion: true } },
      },
    });

    return apiSuccess({ ...reserva, montoTotal: Number(reserva.montoTotal) }, 201);
  } catch (error) {
    console.error("[POST /api/reservas]", error);
    return apiError("Error al crear la reserva", 500);
  }
}

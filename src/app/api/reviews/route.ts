// src/app/api/reviews/route.ts — Crear y listar reseñas
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { schemaReview } from "@/lib/validations";
import { apiSuccess, apiError, getAuthUser } from "@/lib/utils";

// GET /api/reviews?canchaId=xxx
export async function GET(req: NextRequest) {
  try {
    const canchaId = req.nextUrl.searchParams.get("canchaId");
    if (!canchaId) return apiError("canchaId requerido", 422);

    const reviews = await prisma.review.findMany({
      where: { canchaId },
      orderBy: { creadoEn: "desc" },
      take: 50,
      include: {
        autor: { select: { nombre: true, avatarUrl: true } },
      },
    });

    const promedio =
      reviews.length > 0
        ? reviews.reduce((s, r) => s + r.calificacion, 0) / reviews.length
        : null;

    return apiSuccess({ reviews, promedio, total: reviews.length });
  } catch (error) {
    console.error("[GET /api/reviews]", error);
    return apiError("Error al obtener reseñas", 500);
  }
}

// POST /api/reviews — Solo post-reserva completada
export async function POST(req: NextRequest) {
  try {
    const { user } = await getAuthUser();
    if (!user) return apiError("No autenticado", 401);

    const perfil = await prisma.user.findUnique({ where: { authId: user.id } });
    if (!perfil) return apiError("Perfil no encontrado", 404);

    const body = await req.json();
    const datos = schemaReview.safeParse(body);
    if (!datos.success) {
      return apiError(datos.error.errors[0]?.message || "Datos inválidos", 422);
    }

    // Verificar que la reserva pertenece al jugador y fue completada
    const reserva = await prisma.reserva.findUnique({
      where: { id: datos.data.reservaId },
    });

    if (!reserva || reserva.jugadorId !== perfil.id) {
      return apiError("Reserva no encontrada", 404);
    }

    if (reserva.estadoReserva !== "COMPLETADA" && reserva.estadoPago !== "PAGADO") {
      return apiError("Solo podés reseñar reservas completadas y pagadas", 422);
    }

    // Verificar que no existe review para esta reserva
    const reviewExistente = await prisma.review.findUnique({
      where: { reservaId: datos.data.reservaId },
    });
    if (reviewExistente) {
      return apiError("Ya dejaste una reseña para esta reserva", 409);
    }

    const review = await prisma.review.create({
      data: {
        canchaId: datos.data.canchaId,
        autorId: perfil.id,
        reservaId: datos.data.reservaId,
        calificacion: datos.data.calificacion,
        comentario: datos.data.comentario,
      },
      include: { autor: { select: { nombre: true } } },
    });

    return apiSuccess(review, 201);
  } catch (error) {
    console.error("[POST /api/reviews]", error);
    return apiError("Error al crear la reseña", 500);
  }
}

// src/app/api/canchas/[id]/route.ts — GET, PUT, DELETE para una cancha específica
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { schemaCancha } from "@/lib/validations";
import { apiSuccess, apiError, getAuthUser } from "@/lib/utils";

// ──────────────────────────────────────────────
// GET /api/canchas/[id] — Detalle de cancha
// ──────────────────────────────────────────────
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const cancha = await prisma.cancha.findUnique({
      where: { id },
      include: {
        dueno: { select: { nombre: true, telefono: true, email: true } },
        reviews: {
          orderBy: { creadoEn: "desc" },
          take: 20,
          include: {
            autor: { select: { nombre: true, avatarUrl: true } },
          },
        },
        _count: { select: { reservas: true, reviews: true } },
      },
    });

    if (!cancha) return apiError("Cancha no encontrada", 404);

    const calificacionPromedio =
      cancha.reviews.length > 0
        ? cancha.reviews.reduce((s, r) => s + r.calificacion, 0) / cancha.reviews.length
        : null;

    return apiSuccess({
      ...cancha,
      precioPorHora: Number(cancha.precioPorHora),
      calificacionPromedio,
    });
  } catch (error) {
    console.error("[GET /api/canchas/[id]]", error);
    return apiError("Error al obtener la cancha", 500);
  }
}

// ──────────────────────────────────────────────
// PUT /api/canchas/[id] — Actualizar cancha
// ──────────────────────────────────────────────
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await getAuthUser();
    if (!user) return apiError("No autenticado", 401);

    const { id } = await params;
    const perfil = await prisma.user.findUnique({ where: { authId: user.id } });
    if (!perfil) return apiError("Perfil no encontrado", 404);

    // Verificar propiedad
    const cancha = await prisma.cancha.findUnique({ where: { id } });
    if (!cancha) return apiError("Cancha no encontrada", 404);
    if (cancha.duenoId !== perfil.id && perfil.rol !== "ADMIN") {
      return apiError("Sin permisos para editar esta cancha", 403);
    }

    const body = await req.json();
    const datos = schemaCancha.partial().safeParse(body);
    if (!datos.success) return apiError(datos.error.errors[0]?.message || "Datos inválidos", 422);

    const actualizada = await prisma.cancha.update({
      where: { id },
      data: datos.data,
    });

    return apiSuccess(actualizada);
  } catch (error) {
    console.error("[PUT /api/canchas/[id]]", error);
    return apiError("Error al actualizar la cancha", 500);
  }
}

// ──────────────────────────────────────────────
// DELETE /api/canchas/[id] — Desactivar cancha
// ──────────────────────────────────────────────
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await getAuthUser();
    if (!user) return apiError("No autenticado", 401);

    const { id } = await params;
    const perfil = await prisma.user.findUnique({ where: { authId: user.id } });
    if (!perfil) return apiError("Perfil no encontrado", 404);

    const cancha = await prisma.cancha.findUnique({ where: { id } });
    if (!cancha) return apiError("Cancha no encontrada", 404);
    if (cancha.duenoId !== perfil.id && perfil.rol !== "ADMIN") {
      return apiError("Sin permisos", 403);
    }

    // Soft delete — desactivar en lugar de eliminar
    await prisma.cancha.update({ where: { id }, data: { activa: false } });

    return apiSuccess({ message: "Cancha desactivada correctamente" });
  } catch (error) {
    console.error("[DELETE /api/canchas/[id]]", error);
    return apiError("Error al desactivar la cancha", 500);
  }
}

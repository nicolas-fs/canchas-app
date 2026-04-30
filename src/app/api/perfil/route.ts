// src/app/api/perfil/route.ts — GET y PATCH del perfil del usuario autenticado
import { NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { apiSuccess, apiError, getAuthUser } from "@/lib/utils";

const schemaActualizacion = z.object({
  nombre: z.string().min(2).max(100).optional(),
  telefono: z.string().max(20).optional().or(z.literal("")),
  avatarUrl: z.string().url().optional().or(z.literal("")),
});

// GET /api/perfil — Obtener perfil del usuario autenticado
export async function GET() {
  try {
    const { user } = await getAuthUser();
    if (!user) return apiError("No autenticado", 401);

    const perfil = await prisma.user.findUnique({
      where: { authId: user.id },
      include: {
        _count: { select: { reservas: true, canchas: true, reviews: true } },
      },
    });

    if (!perfil) return apiError("Perfil no encontrado", 404);
    return apiSuccess(perfil);
  } catch (error) {
    console.error("[GET /api/perfil]", error);
    return apiError("Error al obtener perfil", 500);
  }
}

// PATCH /api/perfil — Actualizar perfil
export async function PATCH(req: NextRequest) {
  try {
    const { user } = await getAuthUser();
    if (!user) return apiError("No autenticado", 401);

    const body = await req.json();
    const datos = schemaActualizacion.safeParse(body);
    if (!datos.success) {
      return apiError(datos.error.errors[0]?.message || "Datos inválidos", 422);
    }

    const actualizado = await prisma.user.update({
      where: { authId: user.id },
      data: {
        ...(datos.data.nombre && { nombre: datos.data.nombre }),
        ...(datos.data.telefono !== undefined && { telefono: datos.data.telefono || null }),
        ...(datos.data.avatarUrl !== undefined && { avatarUrl: datos.data.avatarUrl || null }),
      },
    });

    return apiSuccess(actualizado);
  } catch (error) {
    console.error("[PATCH /api/perfil]", error);
    return apiError("Error al actualizar perfil", 500);
  }
}

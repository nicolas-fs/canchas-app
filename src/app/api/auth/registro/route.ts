// src/app/api/auth/registro/route.ts — Crea el perfil de usuario en la BD
import { NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/utils";

const schema = z.object({
  authId: z.string().uuid(),
  email: z.string().email(),
  nombre: z.string().min(2),
  telefono: z.string().nullable().optional(),
  rol: z.enum(["JUGADOR", "DUENO"]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const datos = schema.safeParse(body);

    if (!datos.success) {
      return apiError("Datos inválidos: " + datos.error.message, 422);
    }

    // Verificar si ya existe (idempotente)
    const existente = await prisma.user.findUnique({
      where: { authId: datos.data.authId },
    });

    if (existente) {
      return apiSuccess(existente, 200);
    }

    // Crear perfil
    const user = await prisma.user.create({
      data: {
        authId: datos.data.authId,
        email: datos.data.email,
        nombre: datos.data.nombre,
        telefono: datos.data.telefono ?? null,
        rol: datos.data.rol,
      },
    });

    return apiSuccess(user, 201);
  } catch (error) {
    console.error("[API/auth/registro]", error);
    return apiError("Error interno del servidor", 500);
  }
}

// src/app/api/canchas/route.ts — GET (listar/filtrar) y POST (crear cancha)
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { schemaCancha, schemaFiltroCanchas } from "@/lib/validations";
import { apiSuccess, apiError, getAuthUser } from "@/lib/utils";

// ──────────────────────────────────────────────
// GET /api/canchas — Listar canchas con filtros
// ──────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const params = Object.fromEntries(searchParams.entries());
    const filtros = schemaFiltroCanchas.safeParse(params);

    if (!filtros.success) {
      return apiError("Parámetros de búsqueda inválidos", 422);
    }

    const { ciudad, precioMax, superficie, pagina, porPagina } = filtros.data;
    const skip = (pagina - 1) * porPagina;

    const where = {
      activa: true,
      ...(ciudad && { ciudad: { contains: ciudad, mode: "insensitive" as const } }),
      ...(precioMax && { precioPorHora: { lte: precioMax } }),
      ...(superficie && { tipoSuperficie: superficie }),
    };

    const [canchas, total] = await Promise.all([
      prisma.cancha.findMany({
        where,
        skip,
        take: porPagina,
        orderBy: { creadoEn: "desc" },
        select: {
          id: true,
          nombre: true,
          descripcion: true,
          direccion: true,
          ciudad: true,
          latitud: true,
          longitud: true,
          fotosUrls: true,
          precioPorHora: true,
          moneda: true,
          capacidad: true,
          tipoSuperficie: true,
          amenities: true,
          horarioApertura: true,
          horarioCierre: true,
          diasDisponibles: true,
          dueno: { select: { nombre: true, telefono: true } },
          _count: { select: { reviews: true, reservas: true } },
          reviews: {
            select: { calificacion: true },
            take: 100, // para promedio
          },
        },
      }),
      prisma.cancha.count({ where }),
    ]);

    // Calcular calificación promedio
    const canchasConPromedio = canchas.map((c) => ({
      ...c,
      precioPorHora: Number(c.precioPorHora),
      calificacionPromedio:
        c.reviews.length > 0
          ? c.reviews.reduce((sum, r) => sum + r.calificacion, 0) / c.reviews.length
          : null,
      reviews: undefined, // no exponer reviews completas en el listado
    }));

    return apiSuccess({
      items: canchasConPromedio,
      total,
      pagina,
      porPagina,
      totalPaginas: Math.ceil(total / porPagina),
    });
  } catch (error) {
    console.error("[GET /api/canchas]", error);
    return apiError("Error al obtener canchas", 500);
  }
}

// ──────────────────────────────────────────────
// POST /api/canchas — Crear cancha (solo dueños)
// ──────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const { user } = await getAuthUser();
    if (!user) return apiError("No autenticado", 401);

    // Verificar rol
    const perfil = await prisma.user.findUnique({ where: { authId: user.id } });
    if (!perfil || perfil.rol !== "DUENO") {
      return apiError("Solo los dueños pueden registrar canchas", 403);
    }

    const body = await req.json();
    const datos = schemaCancha.safeParse(body);

    if (!datos.success) {
      return apiError(datos.error.errors[0]?.message || "Datos inválidos", 422);
    }

    const cancha = await prisma.cancha.create({
      data: {
        ...datos.data,
        duenoId: perfil.id,
        fotosUrls: [], // Las fotos se suben por separado
      },
    });

    return apiSuccess(cancha, 201);
  } catch (error) {
    console.error("[POST /api/canchas]", error);
    return apiError("Error al crear la cancha", 500);
  }
}

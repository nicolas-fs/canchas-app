// src/app/api/upload/route.ts — Subida de imágenes a Supabase Storage
import { NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getAuthUser, apiSuccess, apiError } from "@/lib/utils";
import prisma from "@/lib/prisma";

const BUCKET = "canchas-fotos";
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];

export async function POST(req: NextRequest) {
  try {
    const { user } = await getAuthUser();
    if (!user) return apiError("No autenticado", 401);

    const perfil = await prisma.user.findUnique({ where: { authId: user.id } });
    if (!perfil || perfil.rol !== "DUENO") {
      return apiError("Solo los dueños pueden subir fotos", 403);
    }

    const formData = await req.formData();
    const archivo = formData.get("archivo") as File | null;
    const canchaId = formData.get("canchaId") as string | null;

    if (!archivo) return apiError("No se recibió ningún archivo", 422);
    if (!canchaId) return apiError("canchaId requerido", 422);

    // Validar tipo y tamaño
    if (!TIPOS_PERMITIDOS.includes(archivo.type)) {
      return apiError("Solo se permiten imágenes JPG, PNG o WebP", 422);
    }
    if (archivo.size > MAX_SIZE) {
      return apiError("El archivo supera el límite de 5 MB", 422);
    }

    // Verificar propiedad de la cancha
    const cancha = await prisma.cancha.findUnique({
      where: { id: canchaId, duenoId: perfil.id },
    });
    if (!cancha) return apiError("Cancha no encontrada o sin permisos", 404);

    // Subir a Supabase Storage
    const supabase = createServiceClient();
    const extension = archivo.name.split(".").pop() || "jpg";
    const nombreArchivo = `${canchaId}/${Date.now()}.${extension}`;

    const arrayBuffer = await archivo.arrayBuffer();
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(nombreArchivo, arrayBuffer, {
        contentType: archivo.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("[Upload]", uploadError);
      return apiError("Error al subir la imagen", 500);
    }

    // Obtener URL pública
    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(nombreArchivo);

    // Agregar URL a la cancha
    const canchaActualizada = await prisma.cancha.update({
      where: { id: canchaId },
      data: {
        fotosUrls: { push: publicUrl },
      },
    });

    return apiSuccess({ url: publicUrl, fotosUrls: canchaActualizada.fotosUrls }, 201);
  } catch (error) {
    console.error("[POST /api/upload]", error);
    return apiError("Error al procesar la imagen", 500);
  }
}

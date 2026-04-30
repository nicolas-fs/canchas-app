// src/app/api/pagos/preferencia/route.ts — Crear preferencia de Mercado Pago
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { apiSuccess, apiError, getAuthUser } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const { user } = await getAuthUser();
    if (!user) return apiError("No autenticado", 401);

    const { reservaId } = await req.json();
    if (!reservaId) return apiError("reservaId requerido", 422);

    const perfil = await prisma.user.findUnique({ where: { authId: user.id } });
    if (!perfil) return apiError("Perfil no encontrado", 404);

    const reserva = await prisma.reserva.findUnique({
      where: { id: reservaId, jugadorId: perfil.id },
      include: { cancha: true },
    });

    if (!reserva) return apiError("Reserva no encontrada", 404);
    if (reserva.estadoPago !== "PENDIENTE") {
      return apiError("Esta reserva ya fue procesada", 409);
    }

    // ────────────────────────────────────────────────
    // INTEGRACIÓN MERCADO PAGO
    // Para activar: npm install mercadopago
    // y descomentar el código de abajo
    // ────────────────────────────────────────────────

    /*
    const { MercadoPagoConfig, Preference } = await import("mercadopago");

    const client = new MercadoPagoConfig({
      accessToken: process.env.MP_ACCESS_TOKEN!,
    });

    const preference = new Preference(client);
    const resultado = await preference.create({
      body: {
        items: [
          {
            id: reserva.id,
            title: `Reserva ${reserva.cancha.nombre} — ${reserva.fecha.toLocaleDateString("es-AR")} ${reserva.horaInicio}`,
            quantity: 1,
            unit_price: Number(reserva.montoTotal),
            currency_id: reserva.moneda,
          },
        ],
        payer: {
          email: perfil.email,
          name: perfil.nombre,
        },
        back_urls: {
          success: `${process.env.NEXT_PUBLIC_APP_URL}/reservas/${reserva.codigoUnico}?pago=exitoso`,
          failure: `${process.env.NEXT_PUBLIC_APP_URL}/reservas/${reserva.codigoUnico}?pago=fallido`,
          pending: `${process.env.NEXT_PUBLIC_APP_URL}/reservas/${reserva.codigoUnico}?pago=pendiente`,
        },
        auto_return: "approved",
        external_reference: reserva.id,
        notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/pagos/webhook`,
      },
    });

    // Guardar ID de preferencia
    await prisma.reserva.update({
      where: { id: reserva.id },
      data: { mpPreferenciaId: resultado.id },
    });

    return apiSuccess({ init_point: resultado.init_point, preferencia_id: resultado.id });
    */

    // ── MODO DEMO (sin MP configurado) ──
    // Simula el flujo sin credenciales reales
    const preferenciaSimulada = `pref_demo_${reserva.id}`;
    await prisma.reserva.update({
      where: { id: reserva.id },
      data: { mpPreferenciaId: preferenciaSimulada },
    });

    return apiSuccess({
      init_point: `${process.env.NEXT_PUBLIC_APP_URL}/reservas/${reserva.codigoUnico}?pago=demo`,
      preferencia_id: preferenciaSimulada,
      modo: "demo",
    });
  } catch (error) {
    console.error("[POST /api/pagos/preferencia]", error);
    return apiError("Error al crear preferencia de pago", 500);
  }
}

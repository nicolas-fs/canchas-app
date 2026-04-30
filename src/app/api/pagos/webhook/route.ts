// src/app/api/pagos/webhook/route.ts — Webhook de Mercado Pago
// Configura esta URL en el panel de MP: https://www.mercadopago.com.ar/developers/panel
import { NextRequest } from "next/server";
import { createHmac } from "crypto";
import prisma from "@/lib/prisma";

// Verificar firma del webhook de Mercado Pago
function verificarFirma(req: NextRequest, body: string): boolean {
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (!secret) return true; // En desarrollo sin secreto configurado

  const xSignature = req.headers.get("x-signature");
  const xRequestId = req.headers.get("x-request-id");
  if (!xSignature || !xRequestId) return false;

  const parts = xSignature.split(",");
  const tsPart = parts.find((p) => p.startsWith("ts="));
  const v1Part = parts.find((p) => p.startsWith("v1="));
  if (!tsPart || !v1Part) return false;

  const ts = tsPart.split("=")[1];
  const v1 = v1Part.split("=")[1];

  const template = `id:${xRequestId};request-id:${xRequestId};ts:${ts};`;
  const hmac = createHmac("sha256", secret)
    .update(template + body)
    .digest("hex");

  return hmac === v1;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();

    // Verificar autenticidad del webhook
    if (!verificarFirma(req, body)) {
      console.warn("[Webhook MP] Firma inválida — posible intento de fraude");
      return new Response("Unauthorized", { status: 401 });
    }

    const payload = JSON.parse(body);
    console.log("[Webhook MP] Evento recibido:", payload.type, payload.data?.id);

    // Solo procesar pagos aprobados
    if (payload.type !== "payment") {
      return new Response("OK", { status: 200 });
    }

    const pagoId = payload.data?.id;
    if (!pagoId) return new Response("OK", { status: 200 });

    // ── Consultar el pago en la API de MP ──
    /*
    const { MercadoPagoConfig, Payment } = await import("mercadopago");
    const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN! });
    const paymentAPI = new Payment(client);
    const pago = await paymentAPI.get({ id: pagoId });

    const reservaId = pago.external_reference;
    const estado = pago.status; // approved | rejected | pending

    if (!reservaId) return new Response("OK", { status: 200 });

    if (estado === "approved") {
      await prisma.reserva.update({
        where: { id: reservaId },
        data: {
          estadoPago: "PAGADO",
          estadoReserva: "CONFIRMADA",
          mpPagoId: String(pagoId),
        },
      });
      // TODO: Enviar notificación por email/WhatsApp
    } else if (estado === "rejected") {
      await prisma.reserva.update({
        where: { id: reservaId },
        data: { estadoPago: "FALLIDO" },
      });
    }
    */

    // ── MODO DEMO (simular pago aprobado) ──
    console.log("[Webhook MP] Modo demo — pago simulado:", pagoId);

    return new Response("OK", { status: 200 });
  } catch (error) {
    console.error("[Webhook MP] Error:", error);
    // Siempre retornar 200 para que MP no reintente
    return new Response("OK", { status: 200 });
  }
}

// src/lib/utils/notificaciones.ts
// Placeholders para notificaciones por email (Resend) y WhatsApp (Twilio)
// Descomentá e instalá las dependencias cuando estés listo

interface DatosReserva {
  nombreJugador: string;
  emailJugador: string;
  telefonoJugador?: string | null;
  nombreCancha: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  monto: string;
  codigoUnico: string;
}

// ──────────────────────────────────────────────
// EMAIL con Resend
// npm install resend
// ──────────────────────────────────────────────

export async function enviarEmailConfirmacion(datos: DatosReserva): Promise<void> {
  if (!process.env.RESEND_API_KEY) {
    console.log("[Email] RESEND_API_KEY no configurado — saltando");
    return;
  }

  /*
  const { Resend } = await import("resend");
  const resend = new Resend(process.env.RESEND_API_KEY);

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || "noreply@canchaYa.com",
    to: datos.emailJugador,
    subject: `✅ Reserva confirmada — ${datos.nombreCancha}`,
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto;">
        <h1 style="color: #16a34a;">¡Reserva confirmada! ⚽</h1>
        <p>Hola <strong>${datos.nombreJugador}</strong>,</p>
        <p>Tu reserva en <strong>${datos.nombreCancha}</strong> está confirmada.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #eee; color: #666;">Fecha</td>
            <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">${datos.fecha}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #eee; color: #666;">Horario</td>
            <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">${datos.horaInicio} – ${datos.horaFin}</td>
          </tr>
          <tr>
            <td style="padding: 8px; color: #666;">Total pagado</td>
            <td style="padding: 8px; font-weight: bold; color: #16a34a;">${datos.monto}</td>
          </tr>
        </table>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/reservas/${datos.codigoUnico}"
           style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
          Ver mi reserva
        </a>
        <p style="color: #999; font-size: 12px; margin-top: 20px;">CanchaYa — Reservas de fútbol</p>
      </div>
    `,
  });
  */

  console.log(`[Email] Confirmación enviada a ${datos.emailJugador} (modo log)`);
}

// ──────────────────────────────────────────────
// WHATSAPP con Twilio
// npm install twilio
// ──────────────────────────────────────────────

export async function enviarWhatsAppConfirmacion(datos: DatosReserva): Promise<void> {
  if (!process.env.TWILIO_ACCOUNT_SID || !datos.telefonoJugador) {
    console.log("[WhatsApp] Twilio no configurado o sin teléfono — saltando");
    return;
  }

  /*
  const twilio = await import("twilio");
  const client = twilio.default(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );

  // Formatear número argentino: +54 11 1234-5678 → +5491112345678
  const telefono = datos.telefonoJugador.replace(/\D/g, "");
  const telefonoFormateado = telefono.startsWith("54") ? `+${telefono}` : `+54${telefono}`;

  await client.messages.create({
    from: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`,
    to: `whatsapp:${telefonoFormateado}`,
    body: `✅ *Reserva confirmada — CanchaYa*\n\n` +
          `Cancha: *${datos.nombreCancha}*\n` +
          `Fecha: ${datos.fecha}\n` +
          `Horario: ${datos.horaInicio} – ${datos.horaFin}\n` +
          `Total: ${datos.monto}\n\n` +
          `Ver detalles: ${process.env.NEXT_PUBLIC_APP_URL}/reservas/${datos.codigoUnico}`,
  });
  */

  console.log(`[WhatsApp] Mensaje enviado a ${datos.telefonoJugador} (modo log)`);
}

// ──────────────────────────────────────────────
// Función unificada — llamar desde el webhook de MP
// ──────────────────────────────────────────────

export async function notificarReservaConfirmada(datos: DatosReserva): Promise<void> {
  await Promise.allSettled([
    enviarEmailConfirmacion(datos),
    enviarWhatsAppConfirmacion(datos),
  ]);
}

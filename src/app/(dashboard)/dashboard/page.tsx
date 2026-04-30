// src/app/(dashboard)/dashboard/page.tsx — Dashboard del dueño
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import { formatearPrecio, formatearFecha } from "@/lib/utils";
import Link from "next/link";
import {
  CalendarCheck,
  DollarSign,
  TrendingUp,
  Plus,
  Clock,
} from "lucide-react";
import NavbarDashboard from "@/components/ui/NavbarDashboard";

export const metadata = { title: "Dashboard" };

async function obtenerMetricas(duenoId: string) {
  const hoy = new Date();
  const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  const finMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0);
  const inicioDia = new Date(hoy.setHours(0, 0, 0, 0));
  const finDia = new Date(hoy.setHours(23, 59, 59, 999));

  const [
    reservasHoy,
    ingresosMes,
    reservasMes,
    proximasReservas,
    canchasActivas,
  ] = await Promise.all([
    // Reservas de hoy
    prisma.reserva.count({
      where: {
        cancha: { duenoId },
        fecha: { gte: inicioDia, lte: finDia },
        estadoReserva: { in: ["PENDIENTE_PAGO", "CONFIRMADA"] },
      },
    }),
    // Ingresos del mes (solo pagados)
    prisma.reserva.aggregate({
      where: {
        cancha: { duenoId },
        fecha: { gte: inicioMes, lte: finMes },
        estadoPago: "PAGADO",
      },
      _sum: { montoTotal: true },
    }),
    // Total reservas del mes
    prisma.reserva.count({
      where: {
        cancha: { duenoId },
        fecha: { gte: inicioMes, lte: finMes },
      },
    }),
    // Próximas reservas (próximos 7 días)
    prisma.reserva.findMany({
      where: {
        cancha: { duenoId },
        fecha: { gte: new Date() },
        estadoReserva: { in: ["CONFIRMADA", "PENDIENTE_PAGO"] },
      },
      orderBy: [{ fecha: "asc" }, { horaInicio: "asc" }],
      take: 5,
      include: {
        cancha: { select: { nombre: true } },
        jugador: { select: { nombre: true, telefono: true } },
      },
    }),
    // Canchas activas
    prisma.cancha.count({ where: { duenoId, activa: true } }),
  ]);

  return {
    reservasHoy,
    ingresosMes: Number(ingresosMes._sum.montoTotal || 0),
    reservasMes,
    proximasReservas,
    canchasActivas,
  };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const perfil = await prisma.user.findUnique({ where: { authId: user.id } });
  if (!perfil || perfil.rol !== "DUENO") redirect("/buscar");

  const metricas = await obtenerMetricas(perfil.id);

  const TARJETAS = [
    {
      titulo: "Reservas hoy",
      valor: metricas.reservasHoy,
      icono: <CalendarCheck className="w-5 h-5" />,
      color: "text-verde-600",
      bg: "bg-verde-50 dark:bg-verde-950",
    },
    {
      titulo: "Ingresos del mes",
      valor: formatearPrecio(metricas.ingresosMes),
      icono: <DollarSign className="w-5 h-5" />,
      color: "text-blue-600",
      bg: "bg-blue-50 dark:bg-blue-950",
    },
    {
      titulo: "Reservas del mes",
      valor: metricas.reservasMes,
      icono: <TrendingUp className="w-5 h-5" />,
      color: "text-purple-600",
      bg: "bg-purple-50 dark:bg-purple-950",
    },
    {
      titulo: "Canchas activas",
      valor: metricas.canchasActivas,
      icono: <span className="text-lg">🏟️</span>,
      color: "text-orange-600",
      bg: "bg-orange-50 dark:bg-orange-950",
    },
  ];

  const ESTADOS: Record<string, string> = {
    CONFIRMADA: "badge-verde",
    PENDIENTE_PAGO: "badge-amarillo",
    CANCELADA: "badge-rojo",
    COMPLETADA: "badge-verde",
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <NavbarDashboard usuario={perfil} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black">
              Hola, {perfil.nombre.split(" ")[0]} 👋
            </h1>
            <p className="text-gray-500 text-sm">Panel de control</p>
          </div>
          <Link href="/canchas/nueva" className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nueva cancha
          </Link>
        </div>

        {/* Tarjetas métricas */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {TARJETAS.map((t) => (
            <div key={t.titulo} className="card p-4">
              <div className={`w-9 h-9 rounded-xl ${t.bg} ${t.color} flex items-center justify-center mb-3`}>
                {t.icono}
              </div>
              <p className="text-xs text-gray-500">{t.titulo}</p>
              <p className="text-xl font-black mt-0.5">{t.valor}</p>
            </div>
          ))}
        </div>

        {/* Próximas reservas */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold flex items-center gap-2">
              <Clock className="w-4 h-4 text-verde-500" />
              Próximas reservas
            </h2>
            <Link href="/reservas" className="text-sm text-verde-600 hover:underline">
              Ver todas →
            </Link>
          </div>

          {metricas.proximasReservas.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-4">
              No hay reservas próximas
            </p>
          ) : (
            <div className="space-y-3">
              {metricas.proximasReservas.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800"
                >
                  <div>
                    <p className="font-semibold text-sm">{r.jugador.nombre}</p>
                    <p className="text-xs text-gray-500">
                      {r.cancha.nombre} —{" "}
                      {formatearFecha(r.fecha, { weekday: "short", day: "numeric", month: "short" })}{" "}
                      {r.horaInicio}–{r.horaFin}
                    </p>
                    {r.jugador.telefono && (
                      <a
                        href={`https://wa.me/${r.jugador.telefono.replace(/\D/g, "")}`}
                        target="_blank"
                        className="text-xs text-verde-600 hover:underline"
                      >
                        WhatsApp 📱
                      </a>
                    )}
                  </div>
                  <div className="text-right">
                    <span className={ESTADOS[r.estadoReserva] || "badge-verde"}>
                      {r.estadoReserva.replace("_", " ")}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatearPrecio(Number(r.montoTotal))}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

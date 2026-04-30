// src/app/(dashboard)/reservas/page.tsx — Gestión de reservas
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import NavbarDashboard from "@/components/ui/NavbarDashboard";
import { formatearPrecio, formatearFecha } from "@/lib/utils";
import Link from "next/link";
import { Share2, MessageCircle } from "lucide-react";

export const metadata = { title: "Mis reservas" };

interface ReservasPageProps {
  searchParams: Promise<{ pagina?: string; estado?: string }>;
}

export default async function ReservasPage({ searchParams }: ReservasPageProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const perfil = await prisma.user.findUnique({ where: { authId: user.id } });
  if (!perfil) redirect("/login");

  const { pagina: paginaStr, estado } = await searchParams;
  const pagina = parseInt(paginaStr || "1");
  const porPagina = 10;
  const skip = (pagina - 1) * porPagina;

  const whereBase =
    perfil.rol === "DUENO"
      ? { cancha: { duenoId: perfil.id } }
      : { jugadorId: perfil.id };

  const where = {
    ...whereBase,
    ...(estado && { estadoReserva: estado as any }),
  };

  const [reservas, total] = await Promise.all([
    prisma.reserva.findMany({
      where,
      skip,
      take: porPagina,
      orderBy: [{ fecha: "desc" }, { horaInicio: "desc" }],
      include: {
        cancha: { select: { nombre: true, ciudad: true } },
        jugador: { select: { nombre: true, telefono: true, email: true } },
        review: { select: { id: true } },
      },
    }),
    prisma.reserva.count({ where }),
  ]);

  const totalPaginas = Math.ceil(total / porPagina);

  const ESTADOS_COLORES: Record<string, string> = {
    CONFIRMADA: "badge-verde",
    PENDIENTE_PAGO: "badge-amarillo",
    CANCELADA: "badge-rojo",
    COMPLETADA: "badge-verde",
  };

  const ESTADOS_LABEL: Record<string, string> = {
    CONFIRMADA: "Confirmada",
    PENDIENTE_PAGO: "Pendiente de pago",
    CANCELADA: "Cancelada",
    COMPLETADA: "Completada",
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <NavbarDashboard usuario={perfil} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-black">
            {perfil.rol === "DUENO" ? "Reservas de mis canchas" : "Mis reservas"} 📅
          </h1>
          <span className="text-sm text-gray-500">{total} reservas</span>
        </div>

        {/* Filtros por estado */}
        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
          {["", "CONFIRMADA", "PENDIENTE_PAGO", "CANCELADA", "COMPLETADA"].map((e) => (
            <Link
              key={e}
              href={`/reservas${e ? `?estado=${e}` : ""}`}
              className={`px-3 py-1.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                estado === e || (!estado && !e)
                  ? "bg-verde-600 text-white"
                  : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-800"
              }`}
            >
              {e ? ESTADOS_LABEL[e] : "Todas"}
            </Link>
          ))}
        </div>

        {reservas.length === 0 ? (
          <div className="card p-10 text-center text-gray-500">
            <span className="text-4xl block mb-3">📭</span>
            <p className="font-semibold">No hay reservas</p>
            {perfil.rol === "JUGADOR" && (
              <Link href="/buscar" className="btn-primary mt-4 inline-block">
                Buscar canchas
              </Link>
            )}
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800">
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">
                      {perfil.rol === "DUENO" ? "Jugador" : "Cancha"}
                    </th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Fecha y hora</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Estado</th>
                    <th className="text-right px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Monto</th>
                    <th className="text-center px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {reservas.map((r) => (
                    <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-3">
                        {perfil.rol === "DUENO" ? (
                          <div>
                            <p className="font-medium">{r.jugador.nombre}</p>
                            <p className="text-xs text-gray-500">{r.cancha.nombre}</p>
                          </div>
                        ) : (
                          <div>
                            <p className="font-medium">{r.cancha.nombre}</p>
                            <p className="text-xs text-gray-500">{r.cancha.ciudad}</p>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">
                          {formatearFecha(r.fecha, { weekday: "short", day: "numeric", month: "short" })}
                        </p>
                        <p className="text-xs text-gray-500">{r.horaInicio} – {r.horaFin}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={ESTADOS_COLORES[r.estadoReserva]}>
                          {ESTADOS_LABEL[r.estadoReserva]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">
                        {formatearPrecio(Number(r.montoTotal))}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          {/* Link compartir WhatsApp */}
                          <a
                            href={`${process.env.NEXT_PUBLIC_APP_URL}/reservas/${r.codigoUnico}`}
                            target="_blank"
                            title="Ver reserva"
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"
                          >
                            <Share2 className="w-4 h-4" />
                          </a>

                          {/* WhatsApp al jugador (solo dueño) */}
                          {perfil.rol === "DUENO" && r.jugador.telefono && (
                            <a
                              href={`https://wa.me/${r.jugador.telefono.replace(/\D/g, "")}`}
                              target="_blank"
                              title="WhatsApp"
                              className="p-1.5 rounded-lg hover:bg-green-50 dark:hover:bg-green-950 text-green-500"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          )}

                          {/* Review pendiente (solo jugador, reserva completada) */}
                          {perfil.rol === "JUGADOR" &&
                            r.estadoReserva === "COMPLETADA" &&
                            !r.review && (
                              <Link
                                href={`/reservas/${r.codigoUnico}?reseña=1`}
                                className="text-xs text-verde-600 font-semibold hover:underline"
                              >
                                Reseñar
                              </Link>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {totalPaginas > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
                <p className="text-sm text-gray-500">
                  Página {pagina} de {totalPaginas}
                </p>
                <div className="flex gap-2">
                  {pagina > 1 && (
                    <Link
                      href={`/reservas?pagina=${pagina - 1}${estado ? `&estado=${estado}` : ""}`}
                      className="btn-secondary text-sm py-1"
                    >
                      ← Anterior
                    </Link>
                  )}
                  {pagina < totalPaginas && (
                    <Link
                      href={`/reservas?pagina=${pagina + 1}${estado ? `&estado=${estado}` : ""}`}
                      className="btn-primary text-sm py-1"
                    >
                      Siguiente →
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

// prisma/seed.ts — Datos de ejemplo para desarrollo
import { PrismaClient, Rol } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...");

  // Limpiar en orden correcto (relaciones)
  await prisma.review.deleteMany();
  await prisma.reserva.deleteMany();
  await prisma.horarioEspecial.deleteMany();
  await prisma.cancha.deleteMany();
  await prisma.user.deleteMany();

  // Usuario dueño de ejemplo
  const dueno = await prisma.user.create({
    data: {
      authId: "seed-dueno-001",
      email: "dueno@canchas.com",
      nombre: "Carlos Rodríguez",
      telefono: "+541112345678",
      rol: Rol.DUENO,
    },
  });

  // Usuario jugador de ejemplo
  const jugador = await prisma.user.create({
    data: {
      authId: "seed-jugador-001",
      email: "jugador@canchas.com",
      nombre: "Martín López",
      telefono: "+541198765432",
      rol: Rol.JUGADOR,
    },
  });

  // Canchas de ejemplo
  const cancha1 = await prisma.cancha.create({
    data: {
      duenoId: dueno.id,
      nombre: "Cancha El Potrero",
      descripcion: "La mejor cancha de césped sintético de la zona, con vestuarios y estacionamiento.",
      direccion: "Av. San Martín 1234",
      ciudad: "Buenos Aires",
      latitud: -34.6037,
      longitud: -58.3816,
      fotosUrls: [],
      precioPorHora: 8000,
      capacidad: 10,
      tipoSuperficie: "cesped_sintetico",
      amenities: ["vestuarios", "estacionamiento", "iluminacion", "pelota"],
      horarioApertura: "08:00",
      horarioCierre: "23:00",
      diasDisponibles: [0, 1, 2, 3, 4, 5, 6],
    },
  });

  await prisma.cancha.create({
    data: {
      duenoId: dueno.id,
      nombre: "Cancha La Bombonera Chica",
      descripcion: "Cancha de cemento techada, ideal para días de lluvia.",
      direccion: "Calle Brandsen 805",
      ciudad: "Buenos Aires",
      latitud: -34.6355,
      longitud: -58.3644,
      fotosUrls: [],
      precioPorHora: 6000,
      capacidad: 8,
      tipoSuperficie: "cemento",
      amenities: ["techada", "iluminacion"],
      horarioApertura: "10:00",
      horarioCierre: "22:00",
      diasDisponibles: [1, 2, 3, 4, 5, 6],
    },
  });

  // Reserva de ejemplo
  const manana = new Date();
  manana.setDate(manana.getDate() + 1);
  manana.setHours(0, 0, 0, 0);

  await prisma.reserva.create({
    data: {
      canchaId: cancha1.id,
      jugadorId: jugador.id,
      fecha: manana,
      horaInicio: "18:00",
      horaFin: "19:00",
      duracionMinutos: 60,
      montoTotal: 8000,
      estadoReserva: "CONFIRMADA",
      estadoPago: "PAGADO",
    },
  });

  console.log("✅ Seed completado");
  console.log(`   Dueño: ${dueno.email}`);
  console.log(`   Jugador: ${jugador.email}`);
  console.log(`   Canchas: 2`);
}

main()
  .catch((e) => {
    console.error("❌ Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

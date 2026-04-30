// src/app/page.tsx — Página de inicio pública
import Link from "next/link";
import { MapPin, Calendar, Shield, Star } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-verde-950 via-verde-900 to-gray-950">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">⚽</span>
          <span className="text-white font-bold text-xl">CanchaYa</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-verde-200 hover:text-white text-sm transition-colors">
            Iniciar sesión
          </Link>
          <Link href="/register" className="btn-primary text-sm">
            Registrarse gratis
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="text-center px-6 py-20 max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
          Reservá tu cancha
          <span className="text-acento-400"> en segundos</span>
        </h1>
        <p className="text-verde-200 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
          Encontrá la cancha perfecta para tu partido. Sin llamadas, sin complicaciones.
          Pagá online y compartí el link por WhatsApp.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/buscar" className="btn-primary text-lg px-8 py-4">
            Buscar canchas 🔍
          </Link>
          <Link href="/register?rol=DUENO" className="btn-outline text-lg px-8 py-4 text-verde-300 border-verde-400 hover:bg-verde-900">
            Registrá tu cancha
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-4 gap-6">
          {[
            { icon: <MapPin className="w-6 h-6" />, titulo: "Encontrá cerca", desc: "Filtrá por ciudad, fecha y precio" },
            { icon: <Calendar className="w-6 h-6" />, titulo: "Reservá al instante", desc: "Calendario en tiempo real sin solapamientos" },
            { icon: <Shield className="w-6 h-6" />, titulo: "Pago seguro", desc: "Integrado con Mercado Pago" },
            { icon: <Star className="w-6 h-6" />, titulo: "Reseñas reales", desc: "Solo jugadores verificados califican" },
          ].map((f) => (
            <div key={f.titulo} className="text-center p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
              <div className="w-12 h-12 rounded-xl bg-verde-600/30 flex items-center justify-center text-verde-300 mx-auto mb-3">
                {f.icon}
              </div>
              <h3 className="text-white font-semibold mb-1">{f.titulo}</h3>
              <p className="text-verde-300 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-verde-400 text-sm">
        <p>© 2025 CanchaYa — Hecho con ⚽ en Argentina</p>
      </footer>
    </div>
  );
}

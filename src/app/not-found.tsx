// src/app/not-found.tsx — Página 404 personalizada
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 text-center">
      <span className="text-7xl mb-4">🏟️</span>
      <h1 className="text-4xl font-black text-gray-900 dark:text-gray-100 mb-2">
        ¡Cancha no encontrada!
      </h1>
      <p className="text-gray-500 mb-8 max-w-sm">
        La página que buscás no existe o fue eliminada.
      </p>
      <div className="flex gap-3">
        <Link href="/" className="btn-secondary">
          Ir al inicio
        </Link>
        <Link href="/buscar" className="btn-primary">
          Buscar canchas ⚽
        </Link>
      </div>
    </div>
  );
}

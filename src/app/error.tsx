// src/app/error.tsx — Boundary de errores global
"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // En producción: integrar con Sentry o similar
    console.error("Error global:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 text-center">
      <span className="text-7xl mb-4">😬</span>
      <h1 className="text-2xl font-black mb-2">Algo salió mal</h1>
      <p className="text-gray-500 mb-6 max-w-sm text-sm">
        Ocurrió un error inesperado. Podés intentar de nuevo o volver al inicio.
      </p>
      <div className="flex gap-3">
        <button onClick={reset} className="btn-primary">
          Intentar de nuevo
        </button>
        <a href="/" className="btn-secondary">
          Ir al inicio
        </a>
      </div>
    </div>
  );
}

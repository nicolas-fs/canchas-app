// src/components/auth/FormPerfil.tsx — Formulario de edición de perfil
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Check } from "lucide-react";

interface FormPerfilProps {
  perfilInicial: {
    nombre: string;
    telefono: string;
  };
}

export default function FormPerfil({ perfilInicial }: FormPerfilProps) {
  const router = useRouter();
  const [nombre, setNombre] = useState(perfilInicial.nombre);
  const [telefono, setTelefono] = useState(perfilInicial.telefono);
  const [guardando, setGuardando] = useState(false);
  const [guardado, setGuardado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    setGuardado(false);

    try {
      const res = await fetch("/api/perfil", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, telefono }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Error al guardar");
        return;
      }

      setGuardado(true);
      router.refresh();
      setTimeout(() => setGuardado(false), 3000);
    } catch {
      setError("Error de conexión");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={guardar} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Nombre completo</label>
        <input
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className="input-field"
          minLength={2}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Teléfono / WhatsApp
        </label>
        <input
          type="tel"
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          placeholder="+54 11 1234-5678"
          className="input-field"
        />
        <p className="text-xs text-gray-400 mt-1">
          Se usa para que los dueños de canchas puedan contactarte
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 px-3 py-2 rounded-xl">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={guardando}
        className="btn-primary flex items-center gap-2"
      >
        {guardando ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : guardado ? (
          <Check className="w-4 h-4" />
        ) : null}
        {guardado ? "¡Guardado!" : "Guardar cambios"}
      </button>
    </form>
  );
}

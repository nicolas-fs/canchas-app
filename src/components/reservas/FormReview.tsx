// src/components/reservas/FormReview.tsx — Formulario de reseña post-reserva
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star, Loader2 } from "lucide-react";

interface FormReviewProps {
  canchaId: string;
  reservaId: string;
}

export default function FormReview({ canchaId, reservaId }: FormReviewProps) {
  const router = useRouter();
  const [calificacion, setCalificacion] = useState(0);
  const [hover, setHover] = useState(0);
  const [comentario, setComentario] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enviar = async () => {
    if (calificacion === 0) {
      setError("Seleccioná una calificación");
      return;
    }
    setEnviando(true);
    setError(null);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ canchaId, reservaId, calificacion, comentario }),
    });

    const json = await res.json();

    if (!res.ok) {
      setError(json.error || "Error al enviar la reseña");
      setEnviando(false);
      return;
    }

    router.refresh();
  };

  return (
    <div className="space-y-4">
      {/* Estrellas */}
      <div>
        <p className="text-sm font-medium mb-2">¿Cómo estuvo la cancha?</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setCalificacion(i)}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(0)}
              className="transition-transform hover:scale-110"
            >
              <Star
                className={`w-8 h-8 ${
                  i <= (hover || calificacion)
                    ? "text-yellow-400 fill-yellow-400"
                    : "text-gray-300"
                }`}
              />
            </button>
          ))}
        </div>
        {calificacion > 0 && (
          <p className="text-xs text-gray-500 mt-1">
            {["", "Muy mala", "Mala", "Regular", "Buena", "Excelente"][calificacion]}
          </p>
        )}
      </div>

      {/* Comentario */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Comentario <span className="text-gray-400">(opcional)</span>
        </label>
        <textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          rows={3}
          placeholder="Contá tu experiencia..."
          className="input-field resize-none"
          maxLength={500}
        />
        <p className="text-xs text-gray-400 text-right mt-0.5">{comentario.length}/500</p>
      </div>

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}

      <button
        onClick={enviar}
        disabled={enviando || calificacion === 0}
        className="btn-primary flex items-center gap-2"
      >
        {enviando && <Loader2 className="w-4 h-4 animate-spin" />}
        Publicar reseña ⭐
      </button>
    </div>
  );
}

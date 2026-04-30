// src/components/ui/NavbarPublicClient.tsx — Parte cliente del navbar público
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronDown, LayoutDashboard, User, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface Props {
  nombre: string;
  rol: string;
}

export default function NavbarPublicClient({ nombre, rol }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [abierto, setAbierto] = useState(false);

  const cerrarSesion = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setAbierto(!abierto)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-verde-50 dark:bg-verde-950 text-verde-700 dark:text-verde-300 text-sm font-medium hover:bg-verde-100 transition-colors"
      >
        <span className="w-6 h-6 rounded-full bg-verde-600 text-white flex items-center justify-center text-xs font-bold">
          {nombre[0].toUpperCase()}
        </span>
        <span className="hidden sm:block">{nombre.split(" ")[0]}</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${abierto ? "rotate-180" : ""}`} />
      </button>

      {abierto && (
        <>
          {/* Overlay para cerrar */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setAbierto(false)}
          />
          <div className="absolute right-0 top-10 w-48 card shadow-lg z-50 py-1">
            {rol === "DUENO" && (
              <Link
                href="/dashboard"
                className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
                onClick={() => setAbierto(false)}
              >
                <LayoutDashboard className="w-4 h-4 text-gray-400" />
                Mi panel
              </Link>
            )}
            <Link
              href="/perfil"
              className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
              onClick={() => setAbierto(false)}
            >
              <User className="w-4 h-4 text-gray-400" />
              Mi perfil
            </Link>
            <hr className="my-1 border-gray-100 dark:border-gray-800" />
            <button
              onClick={cerrarSesion}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
            >
              <LogOut className="w-4 h-4" />
              Cerrar sesión
            </button>
          </div>
        </>
      )}
    </div>
  );
}

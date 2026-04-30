// src/components/ui/NavbarPublic.tsx — Navbar pública con estado de sesión
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import NavbarPublicClient from "./NavbarPublicClient";

export default async function NavbarPublic() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let perfil = null;
  if (user) {
    perfil = await prisma.user.findUnique({
      where: { authId: user.id },
      select: { nombre: true, rol: true },
    });
  }

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl">⚽</span>
            <span className="font-black text-verde-700 dark:text-verde-400">CanchaYa</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/buscar"
              className="text-sm text-gray-600 dark:text-gray-400 hover:text-verde-600 font-medium px-3 py-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Buscar
            </Link>

            {user && perfil ? (
              <NavbarPublicClient
                nombre={perfil.nombre}
                rol={perfil.rol}
              />
            ) : (
              <>
                <Link href="/login" className="btn-secondary text-sm py-1.5">
                  Ingresar
                </Link>
                <Link href="/register" className="btn-primary text-sm py-1.5">
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

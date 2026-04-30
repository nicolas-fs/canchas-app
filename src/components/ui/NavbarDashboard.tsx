// src/components/ui/NavbarDashboard.tsx — Navbar del panel de control
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Calendar, Plus, User, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { User as UserType } from "@/types";

interface NavbarDashboardProps {
  usuario: Pick<UserType, "nombre" | "email" | "avatarUrl">;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
  { href: "/reservas", label: "Reservas", icon: <Calendar className="w-4 h-4" /> },
  { href: "/canchas/nueva", label: "Nueva cancha", icon: <Plus className="w-4 h-4" /> },
  { href: "/perfil", label: "Perfil", icon: <User className="w-4 h-4" /> },
];

export default function NavbarDashboard({ usuario }: NavbarDashboardProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const cerrarSesion = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-xl">⚽</span>
            <span className="font-black text-verde-700 dark:text-verde-400 hidden sm:block">
              CanchaYa
            </span>
            <span className="text-xs bg-verde-100 dark:bg-verde-900 text-verde-700 dark:text-verde-300 px-2 py-0.5 rounded-full hidden sm:block">
              Panel
            </span>
          </Link>

          {/* Nav items — desktop */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                  pathname === item.href
                    ? "bg-verde-50 dark:bg-verde-950 text-verde-700 dark:text-verde-300"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </div>

          {/* Usuario + logout */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-400 hidden sm:block">
              {usuario.nombre}
            </span>
            <button
              onClick={cerrarSesion}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:block">Salir</span>
            </button>
          </div>
        </div>

        {/* Nav mobile — scroll horizontal */}
        <div className="flex md:hidden gap-1 pb-2 overflow-x-auto">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors",
                pathname === item.href
                  ? "bg-verde-50 dark:bg-verde-950 text-verde-700 dark:text-verde-300"
                  : "text-gray-600 dark:text-gray-400"
              )}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

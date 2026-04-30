// src/middleware.ts — Middleware de autenticación y protección de rutas
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Rutas que requieren autenticación
const RUTAS_PROTEGIDAS = ["/dashboard", "/canchas/nueva", "/perfil", "/reservas"];

// Rutas solo para dueños
const RUTAS_DUENO = ["/dashboard", "/canchas/nueva"];

// Rutas solo para no autenticados
const RUTAS_PUBLICAS_AUTH = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // IMPORTANTE: no usar getSession() — siempre getUser() para seguridad
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Si el usuario no está autenticado y quiere acceder a ruta protegida
  const esRutaProtegida = RUTAS_PROTEGIDAS.some((ruta) =>
    pathname.startsWith(ruta)
  );
  if (!user && esRutaProtegida) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(url);
  }

  // Si el usuario está autenticado y quiere acceder a login/register
  const esRutaAuth = RUTAS_PUBLICAS_AUTH.some((ruta) =>
    pathname.startsWith(ruta)
  );
  if (user && esRutaAuth) {
    return NextResponse.redirect(new URL("/buscar", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

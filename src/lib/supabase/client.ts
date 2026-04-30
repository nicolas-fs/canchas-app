// src/lib/supabase/client.ts — Cliente de Supabase para el navegador
import { createBrowserClient } from "@supabase/ssr";

/**
 * Cliente de Supabase para uso en componentes cliente (browser).
 * Solo tiene acceso a la clave anon (pública).
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

# ⚽ CanchaYa — MVP de Reservas de Canchas de Fútbol

**Stack:** Next.js 15 · Supabase (Auth + Storage + PostgreSQL) · Prisma 6 · Tailwind CSS · Mercado Pago

---

## Índice

1. [Requisitos previos](#1-requisitos-previos)
2. [Clonar e instalar](#2-clonar-e-instalar)
3. [Configurar Supabase](#3-configurar-supabase)
4. [Variables de entorno](#4-variables-de-entorno)
5. [Migraciones y seed](#5-migraciones-y-seed)
6. [Levantar en desarrollo](#6-levantar-en-desarrollo)
7. [Desplegar en Vercel](#7-desplegar-en-vercel)
8. [Configurar Mercado Pago](#8-configurar-mercado-pago)
9. [Configurar Storage de Supabase](#9-configurar-storage-de-supabase)
10. [Estructura del proyecto](#10-estructura-del-proyecto)
11. [Guía de monetización y marketing](#11-guía-de-monetización-y-marketing)

---

## 1. Requisitos previos

- **Node.js** 18.17 o superior → `node -v`
- **npm** 9+ o **pnpm** 8+ → `npm -v`
- Cuenta en [Supabase](https://supabase.com) (gratis)
- Cuenta en [Vercel](https://vercel.com) (gratis para deploy)
- Cuenta en [Mercado Pago Developers](https://www.mercadopago.com.ar/developers) (cuando estés listo para cobrar)

---

## 2. Clonar e instalar

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/canchaYa.git
cd canchaYa

# Instalar dependencias
npm install

# Copiar variables de entorno
cp .env.example .env.local
```

---

## 3. Configurar Supabase

### 3.1 Crear proyecto

1. Entrá a [app.supabase.com](https://app.supabase.com) → **New Project**
2. Elegí nombre: `canchas-mvp`, región: **South America (São Paulo)**
3. Guardá la contraseña de la base de datos en un lugar seguro
4. Esperá ~2 minutos a que el proyecto esté listo

### 3.2 Obtener credenciales

En tu proyecto de Supabase → **Settings** → **API**:

| Variable | Dónde encontrarla |
|----------|-------------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` `public` key |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role` key (¡secreta!) |

### 3.3 Obtener strings de BD para Prisma

En **Settings** → **Database** → **Connection string**:

- **URI con pool** (para `DATABASE_URL`): seleccioná "URI" y copiá la que tiene el puerto `6543` con `?pgbouncer=true`
- **URI directa** (para `DIRECT_URL`): la que tiene el puerto `5432` (sin pgbouncer)

Reemplazá `[YOUR-PASSWORD]` con la contraseña que creaste.

### 3.4 Configurar autenticación

En **Authentication** → **Settings**:
- **Site URL**: `http://localhost:3000` (dev) → cambiar a tu dominio en producción
- **Redirect URLs**: agregar `http://localhost:3000/**` y `https://tu-dominio.vercel.app/**`
- En **Email Auth**: podés deshabilitar "Confirm email" para desarrollo más ágil

---

## 4. Variables de entorno

Editá `.env.local` con tus valores reales:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciO...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciO...

# Base de datos
DATABASE_URL="postgresql://postgres.xxxx:PASSWORD@aws-0-sa-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.xxxx:PASSWORD@aws-0-sa-east-1.pooler.supabase.com:5432/postgres"

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Mercado Pago (completar cuando lo actives)
MP_ACCESS_TOKEN=
MP_PUBLIC_KEY=
MP_WEBHOOK_SECRET=

# Resend (para emails — opcional)
RESEND_API_KEY=
RESEND_FROM_EMAIL=
```

> ⚠️ **Nunca subas `.env.local` a Git.** El `.gitignore` ya lo excluye.

---

## 5. Migraciones y seed

```bash
# Generar el cliente de Prisma
npm run db:generate

# Crear las tablas en Supabase (primera vez)
npm run db:migrate
# Cuando pida nombre de la migración: "init"

# Si preferís hacer push sin migration history (más rápido en dev)
npm run db:push

# Cargar datos de ejemplo
npm run db:seed

# Abrir Prisma Studio para explorar la BD visualmente
npm run db:studio
```

---

## 6. Levantar en desarrollo

```bash
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000) en el navegador.

### Usuarios de prueba (del seed)

| Rol | Email | Contraseña |
|-----|-------|------------|
| Dueño | dueno@canchas.com | `Test1234!` |
| Jugador | jugador@canchas.com | `Test1234!` |

> Nota: Estos usuarios existen en la BD pero no en Supabase Auth. Para crear usuarios de prueba reales, usá el formulario de registro en `/register`.

---

## 7. Desplegar en Vercel

### 7.1 Primer deploy

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy (desde la carpeta del proyecto)
vercel
```

Vercel te va a pedir que vincules con tu cuenta de GitHub. Recomendado: conectar el repo y usar deploys automáticos.

### 7.2 Variables de entorno en Vercel

1. Panel de Vercel → tu proyecto → **Settings** → **Environment Variables**
2. Agregar **todas** las variables de `.env.local`
3. Para producción, cambiar `NEXT_PUBLIC_APP_URL` por tu dominio real

### 7.3 Migraciones en producción

Agregá este script en `package.json` (ya está incluido):
```json
"db:migrate:prod": "prisma migrate deploy"
```

En Vercel → **Settings** → **Build & Deployment** → **Build Command**:
```
prisma migrate deploy && next build
```

Esto corre las migraciones automáticamente en cada deploy.

### 7.4 Dominio personalizado (opcional)

En Vercel → **Domains** → agregar tu dominio (ej: `canchaYa.com.ar`). Vercel da HTTPS gratis.

---

## 8. Configurar Mercado Pago

### 8.1 Obtener credenciales

1. Entrá a [mercadopago.com.ar/developers/panel](https://www.mercadopago.com.ar/developers/panel)
2. Creá una aplicación nueva
3. En **Credenciales de prueba**: copiá `Access Token` y `Public Key`
4. Ponelos en `.env.local` y en Vercel

### 8.2 Activar la integración real

En `/src/app/api/pagos/preferencia/route.ts`, descomentá el bloque marcado con `/* ... */` y comentá el bloque "MODO DEMO".

Hacé lo mismo en `/src/app/api/pagos/webhook/route.ts`.

### 8.3 Configurar el webhook

1. En el panel de MP → tu app → **Webhooks**
2. URL de notificación: `https://tu-dominio.vercel.app/api/pagos/webhook`
3. Eventos: seleccioná **Pagos**
4. Copiá el **secreto del webhook** → ponelo en `MP_WEBHOOK_SECRET`

### 8.4 Pasar a producción

Cuando tengas todo probado con las credenciales de sandbox, pedí habilitación de producción en el panel de MP y reemplazá por las credenciales productivas.

---

## 9. Configurar Storage de Supabase

### 9.1 Crear el bucket

1. Panel de Supabase → **Storage** → **New bucket**
2. Nombre: `canchas-fotos`
3. **Public bucket**: ✅ (para que las URLs sean accesibles sin autenticación)

### 9.2 Políticas de seguridad (RLS)

En Storage → `canchas-fotos` → **Policies**, crear:

**Política de lectura pública:**
```sql
-- Nombre: "Lectura pública"
-- Operación: SELECT
-- Target roles: public (anon)
true
```

**Política de escritura para usuarios autenticados:**
```sql
-- Nombre: "Solo dueños pueden subir"
-- Operación: INSERT
-- Target roles: authenticated
(bucket_id = 'canchas-fotos')
```

**Política de borrado (solo el propietario):**
```sql
-- Nombre: "Solo el propietario puede borrar"
-- Operación: DELETE
-- Target roles: authenticated
(auth.uid()::text = (storage.foldername(name))[1])
```

---

## 10. Estructura del proyecto

```
canchaYa/
├── prisma/
│   ├── schema.prisma          # Modelos de BD
│   └── seed.ts                # Datos de ejemplo
├── src/
│   ├── app/
│   │   ├── (auth)/            # Rutas de autenticación
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/       # Panel privado (dueños y jugadores)
│   │   │   ├── dashboard/     # Métricas del dueño
│   │   │   ├── canchas/nueva/ # Crear cancha
│   │   │   ├── reservas/      # Gestión de reservas
│   │   │   └── perfil/        # Perfil de usuario
│   │   ├── (public)/          # Páginas públicas
│   │   │   ├── buscar/        # Búsqueda de canchas
│   │   │   ├── canchas/[id]/  # Detalle de cancha
│   │   │   └── reservas/[codigo]/ # Detalle de reserva (link WhatsApp)
│   │   └── api/               # API Routes
│   │       ├── auth/registro/ # Crear perfil en BD
│   │       ├── canchas/       # CRUD de canchas
│   │       │   └── [id]/disponibilidad/ # Slots disponibles
│   │       ├── reservas/      # CRUD de reservas
│   │       ├── pagos/
│   │       │   ├── preferencia/ # Crear preferencia MP
│   │       │   └── webhook/     # Recibir notificaciones MP
│   │       ├── reviews/       # Reseñas
│   │       ├── upload/        # Subir fotos
│   │       └── perfil/        # Actualizar perfil
│   ├── components/
│   │   ├── auth/              # LoginForm, RegisterForm, FormPerfil
│   │   ├── canchas/           # ListadoCanchas, FiltrosBusqueda, FormCancha
│   │   ├── reservas/          # ReservaWidget, FormReview
│   │   ├── maps/              # MapaCancha (Leaflet)
│   │   └── ui/                # NavbarPublic, NavbarDashboard
│   ├── lib/
│   │   ├── supabase/          # client.ts y server.ts
│   │   ├── validations/       # Schemas Zod
│   │   ├── utils/             # Funciones utilitarias
│   │   └── prisma.ts          # Singleton de PrismaClient
│   ├── types/
│   │   └── index.ts           # Tipos TypeScript centrales
│   └── middleware.ts          # Protección de rutas
├── .env.example
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

### Flujo de autenticación

```
Usuario → Supabase Auth → Cookie HttpOnly → middleware.ts verifica → Ruta protegida
                                                                   ↕
                                                            BD PostgreSQL (perfil)
```

### Flujo de reserva

```
Jugador busca cancha → Ve disponibilidad → Completa formulario
→ POST /api/reservas (crea reserva PENDIENTE_PAGO)
→ POST /api/pagos/preferencia (obtiene link de MP)
→ Redirección a Mercado Pago
→ MP llama webhook /api/pagos/webhook
→ Reserva pasa a CONFIRMADA
→ Jugador recibe página con link para compartir por WhatsApp
```

---

## 11. Guía de monetización y marketing

### 💰 Modelos de negocio recomendados

#### Opción A — Comisión por transacción (recomendado para escalar)
- Cobrás un **5–10%** de cada reserva procesada a través de la plataforma
- Se implementa ajustando el `unit_price` en la preferencia de MP
- Ejemplo: reserva de $8.000 → vos cobrás $800 sin que el dueño haga nada

#### Opción B — Suscripción mensual para dueños
- **Plan Básico**: $3.000–5.000/mes → 1 cancha, hasta 30 reservas/mes
- **Plan Pro**: $7.000–10.000/mes → canchas ilimitadas, analytics, WhatsApp automático
- Implementar con `mp.subscription.create()` o Stripe

#### Opción C — Setup fee + comisión baja
- Cobrar $15.000–20.000 de alta por cancha (instalación, configuración)
- + 3% de comisión mensual
- Ideal para vender cara a cara

### 📣 Cómo llegar a los dueños de canchas

#### Canal WhatsApp/Telegram
1. Buscá grupos de fútbol amateur en tu ciudad (`Fútbol 5 Buenos Aires`, `Liga Amateur CABA`)
2. Presentate como herramienta gratuita para ellos inicialmente
3. Mensaje de ejemplo:
   > *"Hola! Tengo una plataforma gratuita para que los dueños de canchas gestionen sus reservas sin llamadas. Los jugadores pueden reservar desde el celular y pagar por MP. ¿Te interesa? Te muestro en 5 minutos"*

#### Instagram
- Creá cuenta `@canchaYa` o `@reserva.tu.cancha`
- Contenido: videos cortos mostrando cómo se hace una reserva (15–30 seg)
- Usá hashtags: `#futbol5bsas` `#canchadefutbol` `#futbolargentino` `#reservaonline`
- Stories mostrando el panel del dueño con reservas entrando

#### Visita directa (el canal que más convierte)
- Ir a canchas el fin de semana (cuando hay más movimiento)
- Llevá tu celular con la demo lista
- Ofrecé el primer mes gratis o sin comisión
- Dejá una tarjeta con el QR de la landing

#### Google Ads (cuando tengas algo de presupuesto)
- Keywords: "reservar cancha futbol [ciudad]", "alquilar cancha [barrio]"
- Landing específica por ciudad para mejor conversión

### 📱 Mensaje para grupo de WhatsApp de jugadores

> ⚽ **Nueva forma de reservar canchas en [ciudad]**
>
> Encontrá y reservá la cancha perfecta para tu partido sin llamadas:
> - Ves disponibilidad en tiempo real
> - Pagás con Mercado Pago
> - Compartís el link con tus compañeros por WhatsApp
>
> 🔗 [tu-dominio.com]
>
> *(gratis para jugadores)*

### 🎯 Métricas a trackear desde el día 1

- Canchas registradas
- Reservas creadas vs. completadas (conversión)
- Churn de dueños (cuántos no renuevan)
- Revenue mensual recurrente (MRR)

### 🚀 Features que aumentan la retención

1. **Recordatorio automático por WhatsApp** 2h antes de la reserva (Twilio)
2. **Reserva recurrente** — reservar todos los martes a las 20:00
3. **Descuentos por volumen** — 10% si reservás 4+ horas por semana
4. **Torneos** — módulo para que los dueños organicen ligas
5. **App mobile** — envolver el web app en React Native / Expo

---

## Scripts útiles

```bash
# Desarrollo
npm run dev                # Servidor de desarrollo
npm run db:studio          # Prisma Studio (interfaz visual de BD)

# Base de datos
npm run db:generate        # Regenerar cliente Prisma (después de cambiar schema)
npm run db:migrate         # Crear y aplicar nueva migración
npm run db:migrate:prod    # Aplicar migraciones en producción
npm run db:seed            # Cargar datos de prueba
npm run db:reset           # ⚠️ Resetear BD completamente (dev only)
npm run db:push            # Push schema sin crear migration (prototipado rápido)

# Producción
npm run build              # Build de producción
npm run start              # Iniciar servidor de producción
npm run lint               # Linter
```

---

## Soporte y contribuciones

¿Encontraste un bug o querés agregar una feature? Abrí un issue o PR en GitHub.

**Hecho con ⚽ en Argentina**

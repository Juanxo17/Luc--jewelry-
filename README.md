# Lucê · Catálogo

Catálogo de joyería en baño de oro 24k, con panel para que la dueña agregue, edite, elimine y marque productos como agotados desde el celular.

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind 4 · Neon Postgres + Drizzle · Vercel Blob · GSAP (ScrollTrigger, Flip, SplitText) · Lenis · smooothy · Motion

## Cómo funciona

- **Tienda** (`/`, `/producto/[slug]`): páginas estáticas y cacheadas. Cuando se guarda un cambio en el panel, `updateTag("catalog")` refresca la tienda al instante.
- **Panel** (`/admin`): login con una contraseña. Las fotos se achican en el celular y suben directo a Vercel Blob.
- **Sin base de datos** la tienda funciona con los 26 productos originales (`src/lib/catalog-seed.ts`) y el panel queda en modo vista previa.

## Despliegue en Vercel

1. Importa este repo en Vercel.
2. En **Storage**, crea y conecta:
   - **Neon** (Postgres), que agrega `DATABASE_URL`.
   - **Blob**, que agrega `BLOB_READ_WRITE_TOKEN`.
3. En **Settings → Environment Variables** agrega:

| Variable | Valor |
| --- | --- |
| `SESSION_SECRET` | Texto aleatorio de 32+ caracteres (`openssl rand -hex 32`) |
| `ADMIN_PASSWORD_HASH` | Salida de `npm run hash-password -- "la-contraseña"` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Número con indicativo, sin `+`, ej. `573001234567` |
| `NEXT_PUBLIC_INSTAGRAM_URL` | Opcional, ej. `https://instagram.com/...` |

4. Crea las tablas y carga los productos (una sola vez, desde tu máquina):

```bash
npm i
npx vercel link
npx vercel env pull .env.local
npm run db:push     # crea las tablas
npm run db:seed     # carga categorías y los 26 productos
```

5. Redespliega. El panel queda en `tu-dominio/admin`.

## Desarrollo local

```bash
npm i
cp .env.example .env.local   # o: npx vercel env pull .env.local
npm run dev
```

## Estructura

```
src/
  app/(tienda)/        tienda: inicio y detalle de producto
  app/admin/           panel: login, lista por categoría, crear y editar
  app/api/upload/      autoriza las subidas a Vercel Blob
  components/motion/   GSAP + Lenis
  components/store/    Hero, carrusel (smooothy), grilla con Flip, galería
  components/admin/    lista, formulario y subida de fotos
  db/                  esquema Drizzle y conexión a Neon
  lib/                 datos, acciones del servidor, sesión
scripts/               seed y hash de la contraseña
```

## Movimiento

Todo respeta `prefers-reduced-motion`: sin scroll suave, sin entradas animadas y sin parallax.

- Hero: la foto se revela con una máscara y zoom, y el título entra línea por línea (SplitText).
- "Lo nuevo": carrusel con arrastre e inercia (smooothy).
- Catálogo: la grilla se reacomoda con Flip al cambiar de categoría, y las tarjetas entran escalonadas con ScrollTrigger.
- Panel: transiciones con Motion (pastillas de categoría, switches, hoja para confirmar el borrado, toasts, fotos que se ordenan arrastrando).

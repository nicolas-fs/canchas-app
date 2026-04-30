import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // Usamos DIRECT_URL para migraciones (conexión directa, puerto 5432)
    url: env('DIRECT_URL'),
  },
});
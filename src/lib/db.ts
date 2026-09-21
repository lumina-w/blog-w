import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;

// Selección reusable para exponer un autor hacia la UI o el JSON de una API
// route: nunca incluyas `author: true` a secas en una consulta cuyo resultado
// pueda llegar a un client component o a una respuesta HTTP, porque el User
// completo trae `password` (hash) y `email`.
export const publicAuthorSelect = {
  id: true,
  name: true,
  avatar: true,
  bio: true,
  links: true,
} as const;

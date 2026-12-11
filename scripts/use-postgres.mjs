// Переключает Prisma с SQLite на PostgreSQL (Neon / Supabase) для деплоя.
import { readFileSync, writeFileSync } from "node:fs";
const p = new URL("../prisma/schema.prisma", import.meta.url);
const s = readFileSync(p, "utf8").replace('provider = "sqlite"', 'provider = "postgresql"');
writeFileSync(p, s);
console.log("✔ prisma/schema.prisma → provider = \"postgresql\"");

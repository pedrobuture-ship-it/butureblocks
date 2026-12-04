// O motor direto (sem Worker): para os testes e para quem chama o núcleo no mesmo processo.
import { PGlite } from "@electric-sql/pglite";
import { SqlCore } from "./core";

export async function localBackend(): Promise<SqlCore> {
  const db = new PGlite();
  await db.waitReady;
  return new SqlCore(db);
}

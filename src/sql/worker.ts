// O Web Worker do motor SQL: o PostgreSQL (PGlite) roda aqui, longe da interface.
import { PGlite } from "@electric-sql/pglite";
import { SqlCore } from "./core";

const ready = (async () => {
  const db = new PGlite();
  await db.waitReady;
  return new SqlCore(db);
})();

interface Msg {
  id: number;
  op: "reset" | "run" | "schema" | "explain" | "ping";
  args: unknown[];
}

self.onmessage = async (e: MessageEvent<Msg>) => {
  const { id, op, args } = e.data;
  try {
    const core = await ready;
    const res = op === "ping" ? true : await (core[op] as (...a: unknown[]) => Promise<unknown>)(...args);
    (self as unknown as Worker).postMessage({ id, ok: true, res });
  } catch (err) {
    (self as unknown as Worker).postMessage({ id, ok: false, err: err instanceof Error ? err.message : String(err) });
  }
};

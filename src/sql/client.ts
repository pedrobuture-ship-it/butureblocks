// O motor SQL visto da interface: fala com o Web Worker e, se uma consulta não termina no tempo, recria o worker.
import type { DbName } from "./seeds";
import type { SchemaInfo, SqlBackend, StmtResult } from "./types";

const RUN_MS = 8000;
const RESET_MS = 40000;

export class WorkerBackend implements SqlBackend {
  private w: Worker | null = null;
  private n = 0;
  private pending = new Map<number, { ok: (v: unknown) => void; bad: (e: Error) => void }>();
  /** o que está carregado agora (para repor depois de recriar o worker) */
  private cur: { db: DbName; variant: number } | null = null;
  private lost = false;

  private spawn(): Worker {
    const w = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    w.onmessage = (e: MessageEvent<{ id: number; ok: boolean; res?: unknown; err?: string }>) => {
      const p = this.pending.get(e.data.id);
      if (!p) return;
      this.pending.delete(e.data.id);
      if (e.data.ok) p.ok(e.data.res);
      else p.bad(new Error(e.data.err));
    };
    w.onerror = (ev) => {
      for (const p of this.pending.values()) p.bad(new Error(ev.message || "worker"));
      this.pending.clear();
    };
    this.w = w;
    return w;
  }

  private call<T>(op: string, args: unknown[], ms: number): Promise<T> {
    const w = this.w ?? this.spawn();
    const id = ++this.n;
    return new Promise<T>((ok, bad) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        this.w?.terminate();
        this.w = null;
        this.lost = true;
        for (const p of this.pending.values()) p.bad(new Error("timeout"));
        this.pending.clear();
        bad(new Error("timeout"));
      }, ms);
      this.pending.set(id, {
        ok: (v) => {
          clearTimeout(timer);
          ok(v as T);
        },
        bad: (e) => {
          clearTimeout(timer);
          bad(e);
        },
      });
      w.postMessage({ id, op, args });
    });
  }

  /** Depois de um tempo esgotado o worker é novo e está vazio: repõe o banco antes de seguir. */
  private async healed(): Promise<void> {
    if (!this.lost) return;
    this.lost = false;
    if (this.cur) await this.call("reset", [this.cur.db, this.cur.variant], RESET_MS);
  }

  async reset(db: DbName, variant = 0): Promise<void> {
    this.lost = false;
    this.cur = { db, variant };
    await this.call("reset", [db, variant], RESET_MS);
  }

  async run(script: string, opts?: { maxRows?: number }): Promise<StmtResult[]> {
    await this.healed();
    try {
      return await this.call<StmtResult[]>("run", [script, opts], RUN_MS);
    } catch (e) {
      if ((e as Error).message !== "timeout") throw e;
      return [
        {
          sql: script,
          from: 0,
          to: script.length,
          ms: RUN_MS,
          kind: "error",
          tag: "ERROR",
          cols: [],
          rows: [],
          affected: 0,
          error: { code: "57014", message: "statement timeout", hint: "" },
        },
      ];
    }
  }

  async schema(): Promise<SchemaInfo> {
    await this.healed();
    return this.call<SchemaInfo>("schema", [], RUN_MS);
  }

  async explain(sql: string, analyze: boolean): Promise<unknown> {
    await this.healed();
    return this.call("explain", [sql, analyze], RUN_MS);
  }
}

let be: WorkerBackend | null = null;
export const sqlBackend = (): WorkerBackend => (be ??= new WorkerBackend());

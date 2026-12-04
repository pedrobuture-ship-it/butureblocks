// Um modelo pequeno das regras de transação do PostgreSQL: MVCC (versões com xmin/xmax), os três níveis de isolamento,
// bloqueio de linha na escrita, espera, erro de serialização e deadlock. Serve para ver duas sessões lado a lado, passo a passo.
export type Iso = "rc" | "rr" | "ser";
export type Sess = 1 | 2;
export interface Step {
  s: Sess;
  op: "begin" | "select" | "update" | "insert" | "delete" | "commit" | "rollback";
  key?: string;
  agg?: "count" | "sum";
  add?: number;
  set?: number;
  /** o texto original, como aparece na tela */
  text: string;
}

/** Lê um passo: `1:begin`, `2:select a`, `1:select sum`, `1:update a=a-30`, `2:update a=100`, `1:insert c=5`, `2:delete b`, `1:commit`. */
export function parseStep(t: string): Step {
  const m = /^\s*([12])\s*:\s*(\w+)\s*(.*)$/.exec(t);
  if (!m) throw new Error(`passo inválido: ${t}`);
  const s = Number(m[1]) as Sess;
  const op = (m[2] as string).toLowerCase() as Step["op"];
  const rest = (m[3] as string).trim();
  const st: Step = { s, op, text: t.replace(/^\s*\d\s*:\s*/, "").trim() };
  if (op === "select") {
    if (rest === "count" || rest === "sum") st.agg = rest;
    else st.key = rest;
  } else if (op === "update") {
    const u = /^(\w+)\s*=\s*(?:\1\s*([+-])\s*(\d+)|(-?\d+))$/.exec(rest);
    if (!u) throw new Error(`update inválido: ${t}`);
    st.key = u[1];
    if (u[4] !== undefined) st.set = Number(u[4]);
    else st.add = (u[2] === "-" ? -1 : 1) * Number(u[3]);
  } else if (op === "insert") {
    const u = /^(\w+)\s*=\s*(-?\d+)$/.exec(rest);
    if (!u) throw new Error(`insert inválido: ${t}`);
    st.key = u[1];
    st.set = Number(u[2]);
  } else if (op === "delete") st.key = rest;
  return st;
}

interface Ver {
  val: number;
  xmin: number;
  xmax: number | null;
}
interface Tx {
  s: Sess;
  xid: number;
  iso: Iso;
  state: "idle" | "active" | "aborted";
  snap: Set<number> | null;
  reads: Set<string>;
  writes: Set<string>;
  /** quantos commits já existiam quando a transação começou (para saber quem foi concorrente) */
  startCommits: number;
}
export interface Ev {
  step: number;
  s: Sess;
  kind: "ok" | "wait" | "err" | "info";
  text: string;
}
export interface Frame {
  /** o que está gravado e confirmado */
  committed: Record<string, number>;
  /** o que cada sessão escreveu e ainda não confirmou */
  pending: Record<string, { s: Sess; val: number | string }>;
  waiting: Sess[];
  state: [string, string];
  /** os eventos acontecidos neste passo */
  events: Ev[];
}
export interface Result {
  frames: Frame[];
  events: Ev[];
}

export function run(steps: Step[], iso: [Iso, Iso], init: Record<string, number>, lang: "pt" | "en" = "pt"): Result {
  const T = (pt: string, en: string): string => (lang === "en" ? en : pt);
  const vers: Record<string, Ver[]> = {};
  for (const [k, v] of Object.entries(init)) vers[k] = [{ val: v, xmin: 0, xmax: null }];
  const committed = new Set<number>([0]);
  let commitSeq = 0;
  const commitOrder = new Map<number, number>([[0, 0]]);
  let nextXid = 1;
  const tx: Record<Sess, Tx> = {
    1: { s: 1, xid: 0, iso: iso[0], state: "idle", snap: null, reads: new Set(), writes: new Set(), startCommits: 0 },
    2: { s: 2, xid: 0, iso: iso[1], state: "idle", snap: null, reads: new Set(), writes: new Set(), startCommits: 0 },
  };
  const all: Tx[] = [];
  const active = (xid: number): Tx | undefined => (tx[1].xid === xid && tx[1].state === "active" ? tx[1] : tx[2].xid === xid && tx[2].state === "active" ? tx[2] : undefined);
  const events: Ev[] = [];
  const frames: Frame[] = [];
  const queue: { st: Step; idx: number }[] = [];
  const waitingOn = new Map<Sess, { xid: number; st: Step; idx: number }>();

  const snapOf = (t: Tx): Set<number> => {
    if (t.iso === "rc") return new Set(committed);
    t.snap ??= new Set(committed);
    return t.snap;
  };
  const visible = (v: Ver, t: Tx, snap: Set<number>): boolean => {
    const minOk = v.xmin === t.xid || snap.has(v.xmin);
    const maxSeen = v.xmax !== null && (v.xmax === t.xid || snap.has(v.xmax));
    return minOk && !maxSeen;
  };
  const view = (t: Tx): Record<string, number> => {
    const snap = snapOf(t);
    const out: Record<string, number> = {};
    for (const [k, vs] of Object.entries(vers)) {
      const v = vs.find((x) => visible(x, t, snap));
      if (v) out[k] = v.val;
    }
    return out;
  };
  const say = (idx: number, s: Sess, kind: Ev["kind"], text: string, sink: Ev[]) => {
    const e: Ev = { step: idx, s, kind, text };
    events.push(e);
    sink.push(e);
  };
  const abort = (t: Tx) => {
    t.state = "aborted";
    for (const vs of Object.values(vers)) {
      for (let i = vs.length - 1; i >= 0; i--) {
        const v = vs[i] as Ver;
        if (v.xmin === t.xid) vs.splice(i, 1);
        else if (v.xmax === t.xid) v.xmax = null;
      }
    }
  };
  const finish = (t: Tx, ok: boolean) => {
    if (ok) {
      committed.add(t.xid);
      commitOrder.set(t.xid, ++commitSeq);
      t.state = "idle";
    } else {
      abort(t);
      t.state = "idle";
    }
  };

  /** Tenta executar o passo. Devolve false se a sessão ficou esperando. */
  const exec = (st: Step, idx: number, sink: Ev[]): boolean => {
    const t = tx[st.s];
    const say_ = (k: Ev["kind"], x: string) => say(idx, st.s, k, x, sink);
    if (t.state === "aborted" && st.op !== "rollback" && st.op !== "commit") {
      say_("err", "ERROR: current transaction is aborted, commands ignored until end of transaction block");
      return true;
    }
    switch (st.op) {
      case "begin":
        t.xid = nextXid++;
        t.state = "active";
        t.snap = null;
        t.reads = new Set();
        t.writes = new Set();
        t.startCommits = commitSeq;
        all.push(t);
        say_("ok", `BEGIN (${t.iso === "rc" ? "READ COMMITTED" : t.iso === "rr" ? "REPEATABLE READ" : "SERIALIZABLE"})`);
        return true;
      case "select": {
        if (t.state !== "active") {
          const v = view({ ...t, xid: -1 });
          say_("ok", st.agg ? `${st.agg} = ${st.agg === "count" ? Object.keys(v).length : Object.values(v).reduce((a, b) => a + b, 0)}` : `${st.key} = ${v[st.key as string] ?? "∅"}`);
          return true;
        }
        const v = view(t);
        if (st.agg) {
          t.reads.add("*");
          for (const k of Object.keys(v)) t.reads.add(k);
          say_("ok", `${st.agg} = ${st.agg === "count" ? Object.keys(v).length : Object.values(v).reduce((a, b) => a + b, 0)}`);
        } else {
          t.reads.add(st.key as string);
          say_("ok", `${st.key} = ${v[st.key as string] ?? "∅ (nenhuma linha)"}`);
        }
        return true;
      }
      case "update":
      case "delete":
      case "insert": {
        const auto = t.state !== "active";
        if (auto) {
          t.xid = nextXid++;
          t.state = "active";
          t.snap = null;
          t.reads = new Set();
          t.writes = new Set();
          t.startCommits = commitSeq;
          all.push(t);
        }
        const key = st.key as string;
        const vs = (vers[key] ??= []);
        const snap = snapOf(t);
        if (st.op === "insert") {
          const other = vs.find((v) => v.xmax === null && v.xmin !== t.xid && !committed.has(v.xmin) && active(v.xmin));
          if (other) {
            waitingOn.set(st.s, { xid: other.xmin, st, idx });
            say_("wait", T(`⏳ espera a transação ${active(other.xmin)?.s} terminar (chave ${key} em disputa)`, `⏳ waits for transaction ${active(other.xmin)?.s} to finish (key ${key} in dispute)`));
            return false;
          }
          if (vs.some((v) => v.xmax === null && (committed.has(v.xmin) || v.xmin === t.xid))) {
            say_("err", `ERROR 23505: chave duplicada (${key})`);
            abort(t);
            t.state = "aborted";
            return true;
          }
          vs.push({ val: st.set as number, xmin: t.xid, xmax: null });
          t.writes.add(key);
          say_("ok", `INSERT ${key} = ${st.set}`);
          if (auto) finish(t, true);
          return true;
        }
        let v = vs.find((x) => visible(x, t, snap));
        if (!v) {
          say_("ok", `${st.op === "update" ? "UPDATE" : "DELETE"} 0 ${T(`(nenhuma linha ${key} visível)`, `(no visible row ${key})`)}`);
          if (auto) finish(t, true);
          return true;
        }
        if (v.xmax !== null && v.xmax !== t.xid) {
          const holder = active(v.xmax);
          if (holder) {
            // ciclo de espera? então é deadlock
            let cur: number | undefined = holder.xid;
            let dead = false;
            for (let i = 0; i < 4 && cur !== undefined; i++) {
              if (cur === t.xid) {
                dead = true;
                break;
              }
              const w = ([1, 2] as Sess[]).map((q) => waitingOn.get(q)).find((q) => q && tx[([1, 2] as Sess[]).find((z) => waitingOn.get(z) === q) as Sess].xid === cur);
              cur = w?.xid;
            }
            if (dead) {
              say_("err", T("ERROR 40P01: deadlock detectado; esta transação foi desfeita", "ERROR 40P01: deadlock detected; this transaction was rolled back"));
              abort(t);
              t.state = "aborted";
              return true;
            }
            waitingOn.set(st.s, { xid: holder.xid, st, idx });
            say_("wait", T(`⏳ a linha ${key} está travada pela transação ${holder.s}; espera ela terminar`, `⏳ row ${key} is locked by transaction ${holder.s}; waiting for it to finish`));
            return false;
          }
          // o outro já confirmou depois do meu instantâneo
          if (committed.has(v.xmax) && t.iso !== "rc") {
            say_("err", T("ERROR 40001: não foi possível serializar o acesso por causa de uma atualização concorrente", "ERROR 40001: could not serialize access due to concurrent update"));
            abort(t);
            t.state = "aborted";
            return true;
          }
          if (committed.has(v.xmax)) {
            // READ COMMITTED: relê a versão mais nova e aplica nela
            const fresh = vs.find((x) => x.xmax === null && committed.has(x.xmin));
            if (!fresh) {
              say_("ok", `${st.op === "update" ? "UPDATE" : "DELETE"} 0 (a linha ${key} foi apagada)`);
              if (auto) finish(t, true);
              return true;
            }
            v = fresh;
          }
        }
        if (st.op === "delete") {
          v.xmax = t.xid;
          t.writes.add(key);
          say_("ok", `DELETE ${key}`);
        } else {
          const nv = st.set !== undefined ? st.set : v.val + (st.add as number);
          v.xmax = t.xid;
          vs.push({ val: nv, xmin: t.xid, xmax: null });
          t.writes.add(key);
          say_("ok", `UPDATE ${key} = ${nv}`);
        }
        if (auto) finish(t, true);
        return true;
      }
      case "commit": {
        if (t.state === "aborted") {
          finish(t, false);
          say_("err", T("ROLLBACK (a transação já tinha falhado)", "ROLLBACK (the transaction had already failed)"));
          return true;
        }
        if (t.state !== "active") {
          say_("info", T("COMMIT (não há transação aberta)", "COMMIT (there is no open transaction)"));
          return true;
        }
        if (t.iso === "ser") {
          for (const u of all) {
            if (u === t || u.xid === t.xid || !committed.has(u.xid) || (commitOrder.get(u.xid) ?? 0) <= t.startCommits) continue;
            const outToU = [...t.reads].some((k) => (k === "*" ? u.writes.size > 0 : u.writes.has(k)));
            const inFromU = [...u.reads].some((k) => (k === "*" ? t.writes.size > 0 : t.writes.has(k)));
            if (outToU && inFromU) {
              say_("err", T("ERROR 40001: não foi possível serializar o acesso por dependências de leitura/escrita entre transações", "ERROR 40001: could not serialize access due to read/write dependencies among transactions"));
              finish(t, false);
              return true;
            }
          }
        }
        finish(t, true);
        say_("ok", "COMMIT");
        return true;
      }
      case "rollback":
        if (t.state === "idle") {
          say_("info", T("ROLLBACK (não há transação aberta)", "ROLLBACK (there is no open transaction)"));
          return true;
        }
        finish(t, false);
        say_("ok", "ROLLBACK");
        return true;
    }
  };

  const frame = (sink: Ev[]) => {
    const c: Record<string, number> = {};
    const p: Frame["pending"] = {};
    for (const [k, vs] of Object.entries(vers)) {
      const live = vs.find((v) => committed.has(v.xmin) && (v.xmax === null || !committed.has(v.xmax)));
      if (live) c[k] = live.val;
      for (const v of vs) {
        const w = active(v.xmin);
        if (w && v.xmax === null) p[k] = { s: w.s, val: v.val };
        const d = v.xmax !== null ? active(v.xmax) : undefined;
        if (d && !vs.some((o) => o.xmin === d.xid)) p[k] = { s: d.s, val: T("apagado", "deleted") };
      }
    }
    const lab = (t: Tx) => (t.state === "active" ? T("em transação", "in transaction") : t.state === "aborted" ? T("abortada", "aborted") : T("livre", "idle"));
    frames.push({ committed: c, pending: p, waiting: [...waitingOn.keys()], state: [lab(tx[1]), lab(tx[2])], events: sink });
  };

  const wake = (sink: Ev[]) => {
    for (const s of [1, 2] as Sess[]) {
      const w = waitingOn.get(s);
      if (!w) continue;
      const holder = active(w.xid);
      if (holder) continue;
      waitingOn.delete(s);
      const done = exec(w.st, w.idx, sink);
      if (!done) continue;
    }
  };

  steps.forEach((st, idx) => {
    const sink: Ev[] = [];
    if (waitingOn.has(st.s)) {
      queue.push({ st, idx });
      say(idx, st.s, "info", `(na fila: ${st.text})`, sink);
    } else {
      exec(st, idx, sink);
      if (st.op === "commit" || st.op === "rollback") wake(sink);
      // passos que estavam na fila de quem acabou de ser liberado
      for (const s of [1, 2] as Sess[]) {
        while (!waitingOn.has(s)) {
          const i = queue.findIndex((q) => q.st.s === s);
          if (i < 0) break;
          const q = queue.splice(i, 1)[0] as (typeof queue)[number];
          exec(q.st, q.idx, sink);
          if (q.st.op === "commit" || q.st.op === "rollback") wake(sink);
        }
      }
    }
    frame(sink);
  });
  return { frames, events };
}

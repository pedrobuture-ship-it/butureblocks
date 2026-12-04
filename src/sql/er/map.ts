// Do modelo conceitual (MER) para o lógico (tabelas) e para o script SQL, mostrando cada regra aplicada.
import { snake, type LCol, type LTable, type Logical } from "./logical";
import { parseMer, type Attr, type Entity, type Model } from "./mer";

export interface Mapped {
  logical: Logical;
  steps: string[];
  /** tabelas cujas chaves estrangeiras apagam em cascata (fracas, associativas, multivaloradas) */
  cascade: Set<string>;
}

const TYPE: Record<string, string> = { int: "integer", inteiro: "integer", integer: "integer", texto: "text", text: "text", data: "date", date: "date", dec: "numeric(10,2)", numero: "numeric(10,2)", numeric: "numeric(10,2)", bool: "boolean", boolean: "boolean", datahora: "timestamp", ts: "timestamp", timestamp: "timestamp" };
export function typeOf(a: Attr): string {
  if (a.type && TYPE[a.type.toLowerCase()]) return TYPE[a.type.toLowerCase()] as string;
  const n = a.name.toLowerCase();
  if (/^(id|codigo|cod|numero|num|seq|ano|idade|qtd|quantidade)$/.test(n) || /_id$/.test(n)) return "integer";
  if (/^(data|nascimento)$|^dt_|^data_/.test(n)) return "date";
  if (/^(preco|valor|total|salario|saldo)/.test(n)) return "numeric(10,2)";
  return "text";
}

const col = (name: string, type: string, o: Partial<LCol> = {}): LCol => ({ name, type, pk: false, notNull: false, unique: false, fk: null, ...o });

export function mapModel(m: Model, lang: "pt" | "en" = "pt"): Mapped {
  const pt = lang === "pt";
  const tables = new Map<string, LTable>();
  const steps: string[] = [];
  const cascade = new Set<string>();
  const ent = new Map(m.entities.map((e) => [e.name, e]));
  const tname = (e: string) => snake(e);
  const pkOf = (e: string): LCol[] => tables.get(tname(e))?.cols.filter((c) => c.pk) ?? [];
  const fkName = (e: string, c: LCol) => `${tname(e)}_${c.name}`;
  const parentOf = new Map<string, string>();
  for (const s of m.specs) for (const c of s.children) parentOf.set(c, s.parent);

  const flat = (a: Attr, prefix = ""): LCol[] =>
    a.derived ? [] : a.parts ? a.parts.flatMap((p) => flat(p, `${prefix}${snake(a.name)}_`)) : a.multi ? [] : [col(`${prefix}${snake(a.name)}`, typeOf(a), { unique: a.unique, notNull: a.pk || a.partial })];

  // ordem: dependências primeiro (pais, donos)
  const order: Entity[] = [];
  const done = new Set<string>();
  const visit = (e: Entity, depth = 0) => {
    if (done.has(e.name) || depth > 20) return;
    const dep = e.owner ?? parentOf.get(e.name);
    if (dep && ent.get(dep)) visit(ent.get(dep) as Entity, depth + 1);
    done.add(e.name);
    order.push(e);
  };
  m.entities.forEach((e) => visit(e));

  for (const e of order) {
    const t: LTable = { name: tname(e.name), cols: [] };
    const parent = parentOf.get(e.name);
    if (parent) {
      for (const c of pkOf(parent)) t.cols.push(col(c.name, c.type, { pk: true, notNull: true, fk: { table: tname(parent), col: c.name } }));
      cascade.add(t.name);
      steps.push(pt ? `Especialização: ${e.name} vira a tabela ${t.name}, com a chave do pai (${tname(parent)}) como PK e FK.` : `Specialization: ${e.name} becomes table ${t.name}, with the parent's (${tname(parent)}) key as PK and FK.`);
    } else if (e.weak && e.owner) {
      for (const c of pkOf(e.owner)) t.cols.push(col(fkName(e.owner, c), c.type, { pk: true, notNull: true, fk: { table: tname(e.owner), col: c.name } }));
      cascade.add(t.name);
      steps.push(pt ? `Entidade fraca: ${e.name} → ${t.name}; a PK junta a chave do dono (${e.owner}) com a chave parcial.` : `Weak entity: ${e.name} → ${t.name}; the PK joins the owner's (${e.owner}) key with the partial key.`);
    }
    for (const a of e.attrs) {
      for (const c of flat(a)) {
        if (a.pk || a.partial) {
          if (!parent) {
            c.pk = true;
            c.notNull = true;
          }
        }
        if (!parent || !a.pk) t.cols.push(c);
      }
    }
    if (!t.cols.some((c) => c.pk)) {
      t.cols.unshift(col("id", "integer", { pk: true, notNull: true }));
      steps.push(pt ? `${e.name} não tem chave: acrescentei a chave artificial id.` : `${e.name} has no key: I added the surrogate key id.`);
    }
    if (!parent && !e.weak) steps.push(pt ? `Entidade ${e.name} → tabela ${t.name} (PK: ${t.cols.filter((c) => c.pk).map((c) => c.name).join(", ")}).` : `Entity ${e.name} → table ${t.name} (PK: ${t.cols.filter((c) => c.pk).map((c) => c.name).join(", ")}).`);
    tables.set(t.name, t);
    // multivalorados
    for (const a of e.attrs.filter((x) => x.multi && !x.derived)) {
      const mt: LTable = { name: `${t.name}_${snake(a.name)}`, cols: [] };
      for (const c of t.cols.filter((x) => x.pk)) mt.cols.push(col(fkName(e.name, c), c.type, { pk: true, notNull: true, fk: { table: t.name, col: c.name } }));
      mt.cols.push(col(snake(a.name), typeOf(a), { pk: true, notNull: true }));
      tables.set(mt.name, mt);
      cascade.add(mt.name);
      steps.push(pt ? `Atributo multivalorado ${e.name}.${a.name} → tabela ${mt.name}, com a chave de ${e.name}.` : `Multivalued attribute ${e.name}.${a.name} → table ${mt.name}, with ${e.name}'s key.`);
    }
  }

  for (const r of m.rels) {
    const A = r.a;
    const B = r.b;
    const extra = r.attrs.flatMap((a) => flat(a));
    const manyMany = A.max === "N" && B.max === "N";
    if (manyMany || A.entity === B.entity) {
      if (!manyMany && A.entity === B.entity) {
        // autorrelacionamento 1:N ou 1:1: FK na própria tabela
        const holder = tables.get(tname(A.entity)) as LTable;
        const hold = A.max === "1" ? A : B;
        for (const c of pkOf(A.entity)) holder.cols.push(col(`${snake(r.name)}_${c.name}`, c.type, { notNull: hold.min === 1, fk: { table: holder.name, col: c.name }, unique: A.max === "1" && B.max === "1" }));
        holder.cols.push(...extra);
        steps.push(pt ? `Autorrelacionamento ${r.name}: ${holder.name} ganha uma FK para ela mesma (${snake(r.name)}_…).` : `Self-relationship ${r.name}: ${holder.name} gets an FK to itself (${snake(r.name)}_…).`);
        continue;
      }
      const t: LTable = { name: snake(r.name), cols: [] };
      const self = A.entity === B.entity;
      for (const [x, tag] of [[A, "a"], [B, "b"]] as const) {
        for (const c of pkOf(x.entity)) t.cols.push(col(self ? `${tname(x.entity)}_${tag}_${c.name}` : fkName(x.entity, c), c.type, { pk: true, notNull: true, fk: { table: tname(x.entity), col: c.name } }));
      }
      t.cols.push(...extra);
      tables.set(t.name, t);
      cascade.add(t.name);
      steps.push(pt ? `Relacionamento N:N ${r.name} → tabela associativa ${t.name}, com a PK composta pelas chaves de ${A.entity} e ${B.entity}.` : `N:N relationship ${r.name} → associative table ${t.name}, with a PK made of ${A.entity}'s and ${B.entity}'s keys.`);
      continue;
    }
    // 1:N ou 1:1: a FK vai para o lado de máximo 1 (no 1:1, para o de participação total)
    let hold = A.max === "1" && B.max === "N" ? A : B.max === "1" && A.max === "N" ? B : A.min === 1 && B.min === 0 ? A : B;
    const ref = hold === A ? B : A;
    if (A.max === "1" && B.max === "1" && A.min === 0 && B.min === 0) hold = B;
    const holdT = tables.get(tname(hold.entity)) as LTable;
    const oneToOne = A.max === "1" && B.max === "1";
    for (const c of pkOf(ref.entity)) holdT.cols.push(col(fkName(ref.entity, c), c.type, { notNull: hold.min === 1, unique: oneToOne, fk: { table: tname(ref.entity), col: c.name } }));
    holdT.cols.push(...extra);
    steps.push(
      pt
        ? `Relacionamento ${oneToOne ? "1:1" : "1:N"} ${r.name}: a FK vai para ${holdT.name} (referencia ${tname(ref.entity)})${hold.min === 1 ? ", obrigatória (participação total)" : ", opcional"}.`
        : `${oneToOne ? "1:1" : "1:N"} relationship ${r.name}: the FK goes into ${holdT.name} (references ${tname(ref.entity)})${hold.min === 1 ? ", required (total participation)" : ", optional"}.`,
    );
  }
  return { logical: { tables: [...tables.values()] }, steps, cascade };
}

/** O `CREATE TABLE` do modelo lógico, na ordem em que as tabelas podem ser criadas. */
export function toDdl(l: Logical, cascade: Set<string> = new Set()): string {
  const out: string[] = [];
  const done = new Set<string>();
  const byName = new Map(l.tables.map((t) => [t.name, t]));
  const emit = (t: LTable, depth = 0) => {
    if (done.has(t.name) || depth > 30) return;
    done.add(t.name);
    for (const c of t.cols) if (c.fk && c.fk.table !== t.name && byName.get(c.fk.table)) emit(byName.get(c.fk.table) as LTable, depth + 1);
    const pk = t.cols.filter((c) => c.pk);
    const lines = t.cols.map((c) => `  ${c.name} ${c.type}${c.notNull || c.pk ? " not null" : ""}${c.unique && !c.pk ? " unique" : ""}`);
    if (pk.length) lines.push(`  primary key (${pk.map((c) => c.name).join(", ")})`);
    const fks = new Map<string, LCol[]>();
    for (const c of t.cols) if (c.fk) fks.set(c.fk.table, [...(fks.get(c.fk.table) ?? []), c]);
    for (const [ref, cs] of fks) lines.push(`  foreign key (${cs.map((c) => c.name).join(", ")}) references ${ref} (${cs.map((c) => (c.fk as { col: string }).col).join(", ")})${cascade.has(t.name) ? " on delete cascade" : ""}`);
    out.push(`create table ${t.name} (\n${lines.join(",\n")}\n);`);
  };
  l.tables.forEach((t) => emit(t));
  return out.join("\n\n") + "\n";
}

/** Atalho: texto `.mer` → script SQL. */
export function merToDdl(text: string): { ddl: string; errors: string[] } {
  const m = parseMer(text);
  if (m.errors.length) return { ddl: "", errors: m.errors.map((e) => (e.line ? `linha ${e.line}: ${e.msg}` : e.msg)) };
  const mp = mapModel(m);
  return { ddl: toDdl(mp.logical, mp.cascade), errors: [] };
}

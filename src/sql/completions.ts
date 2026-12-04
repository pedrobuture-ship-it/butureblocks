import type { Completion, CompletionContext, CompletionResult } from "@codemirror/autocomplete";
import { useSql } from "./store";

const KW = `select from where group by having order limit offset distinct as and or not in exists between like ilike is null join inner left right full outer cross on using union intersect except all insert into values update set delete returning create table view materialized index unique primary key foreign references check default alter add drop column cascade truncate begin commit rollback savepoint grant revoke on to role with recursive case when then else end over partition rank row_number lag lead count sum avg min max coalesce nullif cast explain analyze trigger function returns language plpgsql declare for each row execute procedure policy enable row level security integer text numeric date timestamp boolean serial identity generated`.split(" ");
const KWC: Completion[] = KW.map((k) => ({ label: k.toUpperCase(), type: "keyword", boost: -1 }));

export function sqlCompletions(ctx: CompletionContext): CompletionResult | null {
  const w = ctx.matchBefore(/[\w.]*/);
  if (!w || (w.from === w.to && !ctx.explicit)) return null;
  const sc = useSql.getState().schema;
  const dot = w.text.indexOf(".");
  if (dot > 0 && sc) {
    const t = sc.tables.find((x) => x.name === w.text.slice(0, dot).toLowerCase());
    if (t) return { from: w.from + dot + 1, options: t.cols.map((c) => ({ label: c.name, type: "property", detail: c.type })) };
  }
  const opts: Completion[] = [];
  for (const t of sc?.tables ?? []) {
    opts.push({ label: t.name, type: "class", detail: t.kind, boost: 2 });
    for (const c of t.cols) opts.push({ label: c.name, type: "property", detail: `${t.name} · ${c.type}`, boost: 1 });
  }
  return { from: w.from, options: [...opts, ...KWC], validFor: /^[\w]*$/ };
}

// O plano de execução (EXPLAIN em JSON) como uma árvore: tipo de nó, custo e linhas estimadas e reais.
import { useLang } from "@/circ/useL";

interface PlanNode {
  "Node Type": string;
  "Relation Name"?: string;
  "Index Name"?: string;
  "Total Cost"?: number;
  "Plan Rows"?: number;
  "Actual Rows"?: number;
  "Actual Total Time"?: number;
  Filter?: string;
  "Index Cond"?: string;
  "Hash Cond"?: string;
  "Merge Cond"?: string;
  "Join Filter"?: string;
  "Sort Key"?: string[];
  "Join Type"?: string;
  Plans?: PlanNode[];
}

const maxCost = (n: PlanNode): number => Math.max(n["Total Cost"] ?? 0, ...(n.Plans ?? []).map(maxCost));

function Node({ n, top, depth }: { n: PlanNode; top: number; depth: number }) {
  const cost = n["Total Cost"] ?? 0;
  const hot = top > 0 && cost >= top * 0.999 && depth > 0 ? false : false;
  const own = cost - (n.Plans ?? []).reduce((s, c) => s + (c["Total Cost"] ?? 0), 0);
  const detail = [n.Filter && `Filter: ${n.Filter}`, n["Index Cond"] && `Index Cond: ${n["Index Cond"]}`, n["Hash Cond"] && `Hash Cond: ${n["Hash Cond"]}`, n["Merge Cond"] && `Merge Cond: ${n["Merge Cond"]}`, n["Join Filter"] && `Join Filter: ${n["Join Filter"]}`, n["Sort Key"] && `Sort Key: ${n["Sort Key"].join(", ")}`].filter(Boolean);
  return (
    <li>
      <div className={`plan-node ${hot ? "hot" : ""}`}>
        <b>{n["Join Type"] && !/Scan/.test(n["Node Type"]) ? `${n["Node Type"]} (${n["Join Type"]})` : n["Node Type"]}</b>
        {n["Relation Name"] && <span className="plan-rel"> {n["Relation Name"]}</span>}
        {n["Index Name"] && <span className="plan-rel"> · {n["Index Name"]}</span>}
        <span className="plan-num"> custo {cost.toFixed(1)}{own > 0 && n.Plans?.length ? ` (próprio ${own.toFixed(1)})` : ""} · linhas {n["Plan Rows"] ?? "?"}{n["Actual Rows"] !== undefined ? ` → ${n["Actual Rows"]}` : ""}{n["Actual Total Time"] !== undefined ? ` · ${n["Actual Total Time"]} ms` : ""}</span>
        {detail.map((d, i) => (
          <div key={i} className="plan-detail">{d}</div>
        ))}
      </div>
      {n.Plans?.length ? (
        <ul>
          {n.Plans.map((c, i) => (
            <Node key={i} n={c} top={top} depth={depth + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function PlanTree({ plan }: { plan: unknown }) {
  const lang = useLang();
  const p = (plan as { Plan?: PlanNode } | null)?.Plan;
  if (!p) return <div className="sql-empty">{lang === "en" ? "Place the cursor on a statement and press Explain." : "Ponha o cursor numa instrução e peça Explicar."}</div>;
  const pl = plan as { "Execution Time"?: number; "Planning Time"?: number };
  return (
    <div className="plan-wrap">
      <ul className="plan-tree">
        <Node n={p} top={maxCost(p)} depth={0} />
      </ul>
      {pl["Execution Time"] !== undefined && (
        <div className="plan-foot">
          {lang === "en" ? "Planning" : "Planejamento"} {pl["Planning Time"]} ms · {lang === "en" ? "Execution" : "Execução"} {pl["Execution Time"]} ms
        </div>
      )}
    </div>
  );
}

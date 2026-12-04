import { useMemo } from "react";
import { useLang } from "@/circ/useL";
import { useSql } from "../store";
import { CrowDiagram } from "./CrowDiagram";
import { fromSchema } from "./logical";

/** O diagrama (pé de galinha) do banco atual, lido do catálogo. */
export function SchemaDiagram() {
  const lang = useLang();
  const sc = useSql((s) => s.schema);
  const model = useMemo(() => (sc ? fromSchema(sc) : { tables: [] }), [sc]);
  if (!model.tables.length) return <div className="sql-empty">{lang === "en" ? "No tables to draw." : "Não há tabelas para desenhar."}</div>;
  return (
    <div className="er-wrap">
      <CrowDiagram model={model} />
    </div>
  );
}

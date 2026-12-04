import { CircleHelp, FileText } from "lucide-react";
import { useMemo, useState } from "react";
import { useT } from "@/lib/i18n";
import { quickHelp } from "@/lib/quickhelp";
import { wordAt } from "@/lib/symbols";
import { Resizer } from "./Resizer";
import { activeTab, useApp } from "@/store/app";
import { useSettings } from "@/store/settings";

/** Painel da direita: ajuda rápida do que está sob o cursor e dados do arquivo. */
export function Inspector() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const w = useSettings((s) => s.inspectorW);
  const tab = useApp((s) => activeTab(s));
  const cursor = useApp((s) => s.cursor);
  const [which, setWhich] = useState<"help" | "file">("help");
  const text = tab.doc.split("\n")[cursor.line - 1] ?? "";
  const word = wordAt(text, cursor.col);
  const help = useMemo(() => quickHelp(word, tab.mode, lang), [word, tab.mode, lang]);
  return (
    <aside className="inspector" style={{ width: w }}>
      <div className="navstrip">
        <button className={which === "help" ? "on" : ""} title={t("insp.help")} aria-label={t("insp.help")} onClick={() => setWhich("help")}>
          <CircleHelp size={16} />
        </button>
        <button className={which === "file" ? "on" : ""} title={t("insp.file")} aria-label={t("insp.file")} onClick={() => setWhich("file")}>
          <FileText size={16} />
        </button>
      </div>
      <div className="insp-body">
        {which === "help" ? (
          help ? (
            <>
              <h4>{t("insp.help")}</h4>
              <div className="qh-title">{help.title}</div>
              {help.sig && <div className="qh-sig">{help.sig}</div>}
              <p style={{ margin: "6px 0" }}>{help.text}</p>
              {help.extra && (
                <dl>
                  {help.extra.map((e) => (
                    <div key={e.k} style={{ display: "contents" }}>
                      <dt>{e.k}</dt>
                      <dd>{e.v}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </>
          ) : (
            <p className="dim">{t("insp.noHelp")}</p>
          )
        ) : (
          <>
            <h4>{t("insp.file")}</h4>
            <dl>
              <dt>{t("insp.name")}</dt>
              <dd>{tab.name}</dd>
              <dt>{t("insp.path")}</dt>
              <dd>{tab.path ?? t("insp.unsaved")}</dd>
              <dt>{t("insp.lines")}</dt>
              <dd>{tab.doc.split("\n").length}</dd>
              <dt>{t("insp.language")}</dt>
              <dd>{tab.mode === "asm" ? "Assembly x86-64 (Intel)" : tab.mode === "py" ? "Python" : tab.mode === "circ" ? "Circuito (.cir)" : tab.mode === "sql" ? "SQL (PostgreSQL)" : "C"}</dd>
            </dl>
          </>
        )}
      </div>
      <Resizer axis="x" edge="left" value={w} min={200} max={460} onChange={(v) => useSettings.getState().set({ inspectorW: v })} />
    </aside>
  );
}

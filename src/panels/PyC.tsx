import { FileCode2 } from "lucide-react";
import { useMemo } from "react";
import { useT } from "@/lib/i18n";
import { cBlocks, translatePy } from "@/py/translate";
import { gotoLine, openPyAsC } from "@/store/actions";
import { activeTab, useApp } from "@/store/app";
import { useSettings } from "@/store/settings";

/** Modo Python: o C que o tradutor gera, agrupado pela linha de Python de onde cada trecho saiu. */
export function PyC() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const tab = useApp((s) => activeTab(s));
  const doc = tab.doc;
  const res = useMemo(() => translatePy(doc, { lang }), [doc, lang]);
  const blocks = useMemo(() => (res.ok ? cBlocks(res) : []), [res]);
  const pyLines = doc.split("\n");
  return (
    <div className="asmview pyc">
      <div className="avbar">
        <b>{t("pyc.title")}</b>
        <button className="btn" disabled={!res.ok} onClick={() => openPyAsC()}>
          <FileCode2 size={15} /> {t("pyc.toC")}
        </button>
      </div>
      {!res.ok ? (
        <p className="dim">
          {t("pyc.error")}: {res.errors[0] ? `${t("misc.line")} ${res.errors[0].line}: ${res.errors[0].message}` : ""}
        </p>
      ) : (
        <p className="dim">{t("pyc.hint")}</p>
      )}
      {blocks.map((b, i) => (
        <div key={i} className={`avblock ${b.py ? "" : "nl"}`} title={b.py ? `${t("misc.line")} ${b.py}` : undefined} onClick={() => b.py && gotoLine(b.py)}>
          {b.py && (
            <div className="avc">
              <b>{b.py}</b>
              {(pyLines[b.py - 1] ?? "").trim()}
            </div>
          )}
          {b.lines.map((l, j) => (
            <div key={j} className="avins">
              {l}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

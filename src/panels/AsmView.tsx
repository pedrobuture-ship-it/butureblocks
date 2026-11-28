import { Wand2 } from "lucide-react";
import { groupByLine, parseGccAsm, toAsmSource } from "@/asm/crossref";
import { useT } from "@/lib/i18n";
import { generateAsmView, openGeneratedAsm, gotoLine } from "@/store/actions";
import { activeTab, useApp } from "@/store/app";

/** Modo C: mostra o assembly que o GCC gera, com cada trecho ligado à linha de C que o produziu. */
export function AsmView() {
  const t = useT();
  const v = useApp((s) => s.asmView);
  const tab = useApp((s) => activeTab(s));
  const cLines = (v?.source ?? tab.doc).split("\n");
  const blocks = v ? groupByLine(v.entries) : [];
  return (
    <div className="asmview">
      <div className="avbar">
        <b>{t("av.title")}</b>
        <label>
          {t("av.opt")}{" "}
          <select value={v?.opt ?? 0} onChange={(e) => void generateAsmView(Number(e.target.value))}>
            {[0, 1, 2, 3].map((o) => (
              <option key={o} value={o}>
                -O{o}
              </option>
            ))}
          </select>
        </label>
        <button className="btn" disabled={v?.busy} onClick={() => void generateAsmView(v?.opt ?? 0)}>
          <Wand2 size={15} /> {t("av.generate")}
        </button>
        <button className="btn" disabled={!v || v.entries.length === 0} onClick={() => openGeneratedAsm()}>
          {t("av.toAsm")}
        </button>
      </div>
      {!v && <p className="dim">{t("av.empty")}</p>}
      {v?.error && (
        <p className="dim">
          {t("av.error")}: {v.error.split("\n")[0]}
        </p>
      )}
      {v && !v.error && <p className="dim">{t("av.lineHint")}</p>}
      {blocks.map((b, i) => (
        <div
          key={i}
          className={`avblock ${b.cline ? "" : "nl"}`}
          title={b.cline ? `${t("misc.line")} ${b.cline}` : undefined}
          onClick={() => b.cline && gotoLine(b.cline)}
        >
          {b.cline && (
            <div className="avc">
              <b>{b.cline}</b>
              {(cLines[b.cline - 1] ?? "").trim()}
            </div>
          )}
          {b.entries.map((e, j) => (
            <div key={j} className={e.kind === "label" ? "avlab" : "avins"}>
              {e.kind === "ins" ? `    ${e.text}` : e.text}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export { parseGccAsm, toAsmSource };

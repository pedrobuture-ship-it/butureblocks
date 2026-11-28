import { ArrowDownToLine, ArrowUpFromLine, Bug, Play, Square, StepForward } from "lucide-react";
import { dbgContinue, dbgFinish, dbgNext, dbgStep } from "@/debug/session";
import { useT } from "@/lib/i18n";
import { basename } from "@/lib/paths";
import { startDebug, stopDebug, tabForPath } from "@/store/actions";
import { useApp } from "@/store/app";
import { AsmDebug } from "./AsmDebug";
import { MemoryMap } from "./MemoryMap";

export function DebugPanel() {
  const t = useT();
  const d = useApp((s) => s.debug);
  const off = d.status === "off";
  const paused = d.status === "paused";
  const asm = useApp((s) => s.mode) === "asm";
  return (
    <div className="debugpanel">
      <div className="dbar">
        {off || d.status === "exited" ? (
          <button className="btn primary" onClick={() => void startDebug()}>
            <Bug size={16} /> {t("dbg.start")} <kbd>F5</kbd>
          </button>
        ) : null}
        <button className="btn" disabled={!paused} onClick={() => void dbgContinue()}>
          <Play size={16} fill="currentColor" /> {t("dbg.continue")} <kbd>F5</kbd>
        </button>
        <button className="btn" disabled={!paused} onClick={() => void dbgNext()}>
          <StepForward size={16} /> {asm ? t("dbg.nexti") : t("dbg.next")} <kbd>F10</kbd>
        </button>
        <button className="btn" disabled={!paused} onClick={() => void dbgStep()}>
          <ArrowDownToLine size={16} /> {asm ? t("dbg.stepi") : t("dbg.step")} <kbd>F11</kbd>
        </button>
        <button className="btn" disabled={!paused} onClick={() => void dbgFinish()}>
          <ArrowUpFromLine size={16} /> {t("dbg.finish")} <kbd>⇧F11</kbd>
        </button>
        <button className="btn danger" disabled={off} onClick={() => void stopDebug()}>
          <Square size={14} fill="currentColor" /> {t("dbg.stop")} <kbd>⇧F5</kbd>
        </button>
        <span className={`dstate ${d.status}`}>{d.message ?? (off ? t(asm ? "asm.idle" : "dbg.idle") : d.status)}</span>
      </div>
      {!off && asm && <AsmDebug />}
      {!off && !asm && (
        <div className="dgrid">
          <section>
            <h4 className="stitle">{t("dbg.vars")}</h4>
            <table className="vars">
              <tbody>
                {d.vars.map((v) => (
                  <tr key={v.name}>
                    <td className="vn">
                      {v.name}
                      {v.arg && <small> arg</small>}
                    </td>
                    <td className="vv">{v.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h4 className="stitle">{t("dbg.stack")}</h4>
            <ol className="stack">
              {d.stack.map((f) => (
                <li key={f.level}>
                  <b>{f.func}</b> <small>{tabForPath(f.file)?.name ?? basename(f.file)}:{f.line}</small>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h4 className="stitle">{t("dbg.memory")}</h4>
            <MemoryMap vars={d.vars} />
          </section>
        </div>
      )}
    </div>
  );
}

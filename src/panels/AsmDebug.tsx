import { useMemo, useState } from "react";
import { FLAG_HELP, predictJump, regInfo, regRole, type Flags } from "@/asm/isa";
import { readMemory } from "@/debug/session";
import { big, dataLabels, flagsOf, fmtValue, GP_REGS, type RegFormat } from "@/debug/regs";
import { useT } from "@/lib/i18n";
import { useApp } from "@/store/app";
import { useSettings } from "@/store/settings";

const FORMATS: RegFormat[] = ["hex", "dec", "udec", "bin", "chr"];
const FORMAT_LABEL: Record<RegFormat, string> = { hex: "hex", dec: "int", udec: "uint", bin: "bin", chr: "chr" };
const FLAG_ORDER: (keyof Flags)[] = ["ZF", "SF", "CF", "OF", "PF", "AF"];
const short = (a: bigint): string => `0x${a.toString(16)}`;

function Registers() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const { regs, prev } = useApp((s) => s.asmDbg);
  const [fmt, setFmt] = useState<RegFormat>("hex");
  const have = Object.keys(regs).length > 0;
  return (
    <section>
      <h4 className="stitle">{t("asm.regs")}</h4>
      <div className="fmtpick">
        {FORMATS.map((f) => (
          <button key={f} className={fmt === f ? "on" : ""} onClick={() => setFmt(f)}>
            {FORMAT_LABEL[f]}
          </button>
        ))}
      </div>
      {!have ? (
        <p className="dim">{t("asm.noPause")}</p>
      ) : (
        <div className="regcols">
          {[GP_REGS.slice(0, 9), GP_REGS.slice(9)].map((group, gi) => (
            <table key={gi} className="regs">
              <tbody>
                {group.map((r) => {
                  const changed = prev[r] !== undefined && prev[r] !== regs[r];
                  const role = regRole(regInfo(r)?.family ?? r, lang);
                  return (
                    <tr key={r} className={changed ? "chg" : ""} title={role}>
                      <td className="rn">{r}</td>
                      <td className="rv">{r === "rip" ? `0x${big(regs[r]).toString(16)}` : fmtValue(regs[r], fmt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ))}
        </div>
      )}
    </section>
  );
}

function FlagsAndStack() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const a = useApp((s) => s.asmDbg);
  const dbg = useApp((s) => s.debug);
  const doc = useApp((s) => s.tabs.find((x) => x.id === (dbg.tabId ?? s.activeId))?.doc ?? "");
  const flags = flagsOf(a.regs);
  const prevFlags = flagsOf(a.prev);
  const line = dbg.line ? (doc.split("\n")[dbg.line - 1] ?? "") : "";
  const jump = flags && line ? predictJump(line, flags) : null;
  return (
    <section>
      <h4 className="stitle">{t("asm.flags")}</h4>
      {flags && (
        <div className="flags">
          {FLAG_ORDER.map((f) => (
            <span key={f} className={`flag ${flags[f] ? "on" : ""} ${prevFlags && prevFlags[f] !== flags[f] ? "chg" : ""}`} title={FLAG_HELP[f][lang]}>
              {f}={flags[f] ? 1 : 0}
            </span>
          ))}
        </div>
      )}
      {a.insn && (
        <p className="dim" style={{ margin: "4px 0" }}>
          {t("asm.insn")}: <code>{a.insn}</code>
        </p>
      )}
      {jump && (
        <div className={`jumpnote ${jump.taken ? "taken" : ""}`}>
          <b>{jump.taken ? `${t("asm.jumpTaken")} ${jump.target}` : t("asm.jumpNot")}</b>
          <div>{jump.why[lang]}</div>
        </div>
      )}
      <h4 className="stitle">{t("asm.stack")}</h4>
      <table className="stackview">
        <tbody>
          {a.stack.map((s, i) => (
            <tr key={s.addr.toString()} className={i === 0 ? "top" : ""}>
              <td className="sa">{short(s.addr).slice(-6)}</td>
              <td>0x{s.value.toString(16).padStart(16, "0")}</td>
              <td className="sa">{BigInt.asIntN(64, s.value).toString()}</td>
              <td className="tag">{s.tags.map((x) => (x === "ret" ? "↩ ret" : `◀ ${x}`)).join(" ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

type MemView = "bytes" | "qwords" | "text";

function Memory() {
  const t = useT();
  const mem = useApp((s) => s.asmDbg.mem);
  const dbg = useApp((s) => s.debug);
  const doc = useApp((s) => s.tabs.find((x) => x.id === (dbg.tabId ?? s.activeId))?.doc ?? "");
  const labels = useMemo(() => dataLabels(doc), [doc]);
  const [expr, setExpr] = useState("");
  const [view, setView] = useState<MemView>("bytes");
  const bytes = mem?.data?.bytes ?? [];
  const begin = mem?.data?.begin ?? 0n;
  const rows: { addr: bigint; slice: number[] }[] = [];
  const size = view === "qwords" ? 8 : 16;
  for (let i = 0; i < bytes.length; i += size) rows.push({ addr: begin + BigInt(i), slice: bytes.slice(i, i + size) });
  const asChar = (b: number) => (b >= 32 && b < 127 ? String.fromCharCode(b) : "·");
  return (
    <section>
      <h4 className="stitle">{t("asm.memory")}</h4>
      <div className="memctl">
        <select
          value=""
          onChange={(e) => {
            if (!e.target.value) return;
            setExpr(`&${e.target.value}`);
            void readMemory(`&${e.target.value}`);
          }}
        >
          <option value="">.data / .bss</option>
          {labels.map((l) => (
            <option key={l.name} value={l.name}>
              {l.name}
            </option>
          ))}
        </select>
        <input value={expr} placeholder="&vetor, $rsp, 0x404000" onChange={(e) => setExpr(e.target.value)} onKeyDown={(e) => e.key === "Enter" && void readMemory(expr)} />
        <button className="btn" onClick={() => void readMemory(expr)}>
          {t("asm.mem.read")}
        </button>
      </div>
      <div className="fmtpick">
        {(["bytes", "qwords", "text"] as MemView[]).map((v) => (
          <button key={v} className={view === v ? "on" : ""} onClick={() => setView(v)}>
            {t(`asm.mem.${v}` as const)}
          </button>
        ))}
      </div>
      {!mem ? (
        <p className="dim">{t("asm.mem.hint")}</p>
      ) : mem.error ? (
        <p className="dim">{mem.error}</p>
      ) : (
        <div className="memgrid">
          {rows.map((r) => (
            <div key={r.addr.toString()} className="mrow">
              <span className="ma">{short(r.addr).slice(-6)}</span>
              <span className="mb">
                {view === "qwords"
                  ? `${BigInt.asIntN(64, r.slice.reduce((v, b, i) => v | (BigInt(b) << BigInt(8 * i)), 0n))}`
                  : view === "text"
                    ? r.slice.map(asChar).join("")
                    : r.slice.map((b) => b.toString(16).padStart(2, "0")).join(" ")}
              </span>
              {view === "bytes" && <span className="mc">{r.slice.map(asChar).join("")}</span>}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function AsmDebug() {
  const hint = useApp((s) => s.asmDbg.hint);
  return (
    <>
      {hint && (
        <div className="jumpnote" style={{ margin: "8px 14px 0", borderColor: "var(--red)" }}>
          {hint}
        </div>
      )}
      <div className="asmdbg">
        <Registers />
        <FlagsAndStack />
        <Memory />
      </div>
    </>
  );
}

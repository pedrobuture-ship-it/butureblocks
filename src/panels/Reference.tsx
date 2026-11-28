import { useMemo, useState } from "react";
import { GROUP_LABEL, INSTRUCTIONS, REGISTER_NAMES, regInfo, regRole, type Group } from "@/asm/isa";
import { RUNTIME_API } from "@/asm/runtime";
import { useT } from "@/lib/i18n";
import { useSettings } from "@/store/settings";

/** Referência rápida: instruções, registradores e a biblioteca Buture, com busca. */
export function Reference() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const ins = useMemo(
    () => INSTRUCTIONS.filter((i) => !needle || i.op.includes(needle) || i.pt.toLowerCase().includes(needle) || i.en.toLowerCase().includes(needle)),
    [needle],
  );
  const groups = useMemo(() => {
    const m = new Map<Group, typeof ins>();
    for (const i of ins) m.set(i.group, [...(m.get(i.group) ?? []), i]);
    return [...m.entries()];
  }, [ins]);
  const regs = useMemo(
    () => (needle ? REGISTER_NAMES.filter((r) => r.includes(needle) && !r.startsWith("xmm")).slice(0, 8) : []),
    [needle],
  );
  const lib = RUNTIME_API.filter((f) => !needle || f.name.includes(needle) || f.pt.toLowerCase().includes(needle));
  return (
    <div className="refpane">
      <input className="refsearch" value={q} placeholder={t("ref.search")} onChange={(e) => setQ(e.target.value)} />
      {regs.map((r) => {
        const info = regInfo(r);
        return (
          <div key={r} className="refitem">
            <code>{r}</code> <small>{info?.bits} bits · {info?.parts.join(" ⊃ ")}</small>
            <p>{regRole(info?.family ?? r, lang)}</p>
          </div>
        );
      })}
      {lib.length > 0 && <div className="refgrp">{t("ref.lib")}</div>}
      {lib.map((f) => (
        <div key={f.name} className="refitem">
          <code>{f.name}</code>
          <p>{lang === "pt" ? f.pt : f.en}</p>
          <small style={{ whiteSpace: "pre", fontFamily: "var(--font-mono)" }}>{f.use}</small>
        </div>
      ))}
      {groups.map(([g, list]) => (
        <div key={g}>
          <div className="refgrp">{GROUP_LABEL[g][lang]}</div>
          {list.map((i) => (
            <div key={i.op} className="refitem">
              <code>{i.syntax}</code>
              <p>{lang === "pt" ? i.pt : i.en}</p>
              <small>
                {t("ref.flags")}: {i.flags}
              </small>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

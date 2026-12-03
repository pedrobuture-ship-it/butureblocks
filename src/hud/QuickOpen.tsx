import { useEffect, useMemo, useRef, useState } from "react";
import { loc } from "@/learn/localize";
import { ITEMS } from "@/learn/tracks";
import { useT } from "@/lib/i18n";
import { listSymbols } from "@/lib/symbols";
import { gotoLocation, openItem, openPath } from "@/store/actions";
import { activateTab } from "@/store/actions";
import { activeTab, useApp } from "@/store/app";
import { useSettings } from "@/store/settings";

interface Entry {
  kind: "file" | "project" | "symbol" | "lesson";
  label: string;
  hint?: string;
  run: () => void;
}

/** Fuzzy simples: todas as letras do que foi digitado, em ordem. Pontua começo de palavra e sequência. */
export function fuzzy(needle: string, hay: string): number {
  const n = needle.toLowerCase();
  const h = hay.toLowerCase();
  if (!n) return 1;
  let score = 0;
  let pos = -1;
  let run = 0;
  for (const ch of n) {
    const i = h.indexOf(ch, pos + 1);
    if (i < 0) return 0;
    run = i === pos + 1 ? run + 1 : 0;
    score += 1 + run * 2 + (i === 0 || /[\s._\-/]/.test(h[i - 1] ?? "") ? 3 : 0);
    pos = i;
  }
  return score / (1 + h.length * 0.05);
}

/** Abrir rapidamente (Ctrl+P): abas, arquivos do projeto, símbolos do arquivo atual e aulas. */
export function QuickOpen() {
  const t = useT();
  const close = () => useApp.getState().set({ quickOpen: false });
  const tabs = useApp((s) => s.tabs);
  const project = useApp((s) => s.project);
  const tab = useApp((s) => activeTab(s));
  const mode = useApp((s) => s.mode);
  const lang = useSettings((s) => s.lang);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), []);

  const all = useMemo<Entry[]>(() => {
    const out: Entry[] = [];
    for (const tb of tabs.filter((x) => x.mode === mode)) out.push({ kind: "file", label: tb.name, hint: tb.path ?? undefined, run: () => activateTab(tb.id) });
    for (const f of project?.files ?? []) out.push({ kind: "project", label: f.name, hint: f.path, run: () => void openPath(f.path) });
    for (const s of listSymbols(tab.doc, tab.mode)) out.push({ kind: "symbol", label: tab.mode === "asm" ? `${s.name}:` : `${s.name}()`, hint: `${tab.name}:${s.line}`, run: () => void gotoLocation({ tabId: tab.id }, s.line) });
    for (const it of ITEMS) out.push({ kind: "lesson", label: loc(it, lang).title, hint: it.id, run: () => openItem(it.id) });
    return out;
  }, [tabs, project, tab.id, tab.doc, tab.mode, tab.name, mode, lang]);

  const shown = useMemo(() => {
    const scored = all.map((e) => ({ e, s: fuzzy(q, e.label) })).filter((x) => x.s > 0);
    // sem texto: só o que está à mão (abas e símbolos)
    const pool = q ? scored : scored.filter((x) => x.e.kind !== "lesson");
    return pool.sort((a, b) => b.s - a.s).slice(0, 40).map((x) => x.e);
  }, [all, q]);

  const choose = (e: Entry | undefined) => {
    if (!e) return;
    close();
    e.run();
  };
  return (
    <div className="quick-back" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="quick" role="dialog" aria-label={t("view.quickOpen")}>
        <input
          ref={inputRef}
          value={q}
          placeholder={t("quick.ph")}
          onChange={(e) => {
            setQ(e.target.value);
            setSel(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
            else if (e.key === "ArrowDown") {
              e.preventDefault();
              setSel((s) => Math.min(s + 1, shown.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setSel((s) => Math.max(s - 1, 0));
            } else if (e.key === "Enter") choose(shown[sel]);
          }}
        />
        <ul>
          {shown.map((e, i) => (
            <li key={`${e.kind}:${e.label}:${i}`} className={i === sel ? "sel" : ""} onMouseEnter={() => setSel(i)} onClick={() => choose(e)}>
              <span className="kind">{t(`quick.${e.kind}` as const)}</span>
              {e.label}
              {e.hint && <small>{e.hint.length > 48 ? `…${e.hint.slice(-46)}` : e.hint}</small>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

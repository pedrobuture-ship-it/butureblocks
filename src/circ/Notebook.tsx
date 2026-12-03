// O caderno: um rascunho para fazer as contas, digitado ou à mão (camada de caneta por cima). Não calcula nada por você.
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { EditorState, type Extension } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { Eraser, Highlighter, PenLine, Trash2, Type } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { InkLayer, PALETTE } from "./Ink";
import { loadNotes, saveNotes, type Stroke } from "./notes";
import { askConfirm } from "@/store/confirm";
import { useL } from "./useL";

const theme = EditorView.theme({
  "&": { height: "auto", color: "var(--ink)", backgroundColor: "transparent", fontSize: "calc(var(--editor-font) + 1px)" },
  ".cm-content": { fontFamily: "var(--font-mono)", caretColor: "var(--accent)", padding: "12px 12px 40px" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.9", overflow: "visible" },
  ".cm-line": { padding: "0 4px" },
  "&.cm-focused": { outline: "none" },
  ".cm-cursor": { borderLeftColor: "var(--accent)", borderLeftWidth: "2px" },
  ".cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": { backgroundColor: "color-mix(in srgb, var(--accent) 28%, transparent)" },
});

const CHIPS = ["Ω", "µ", "π", "∠", "°", "||", "√", "²", "×", "÷"];

export function Notebook({ nbKey }: { nbKey: string }) {
  const L = useL();
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const initial = useMemo(() => loadNotes(nbKey), [nbKey]);
  const [text, setText] = useState(initial.text);
  const [ink, setInk] = useState<Stroke[]>(initial.ink);
  const [mode, setMode] = useState<"type" | "pen" | "eraser">("type");
  const [color, setColor] = useState<string>("currentColor");
  const [width, setWidth] = useState(2.4);
  const [h, setH] = useState(900);
  const surf = useRef<HTMLDivElement>(null);

  // cria o editor uma vez por caderno
  useEffect(() => {
    if (!host.current) return;
    const exts: Extension[] = [
      history(),
      keymap.of([...defaultKeymap, ...historyKeymap]),
      theme,
      EditorView.lineWrapping,
      EditorView.updateListener.of((u) => {
        if (u.docChanged) setText(u.state.doc.toString());
      }),
      EditorState.tabSize.of(2),
    ];
    const v = new EditorView({ state: EditorState.create({ doc: initial.text, extensions: exts }), parent: host.current });
    view.current = v;
    return () => {
      v.destroy();
      view.current = null;
    };
    // o editor só se recria ao trocar de caderno
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nbKey]);

  // guarda (com um pequeno atraso)
  useEffect(() => {
    const t = setTimeout(() => saveNotes(nbKey, { text, ink }), 400);
    return () => clearTimeout(t);
  }, [text, ink, nbKey]);
  useEffect(() => {
    const el = surf.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setH(Math.max(900, el.scrollHeight)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const insert = (s: string) => {
    const v = view.current;
    if (!v) return;
    setMode("type");
    v.dispatch(v.state.replaceSelection(s));
    v.focus();
  };
  const clearAll = async () => {
    const ok = await askConfirm(L("Apagar tudo o que está no caderno (texto e desenho)?", "Erase everything in the notebook (text and drawing)?"), { ok: L("Apagar", "Erase"), cancel: L("Cancelar", "Cancel"), danger: true });
    if (!ok) return;
    view.current?.dispatch({ changes: { from: 0, to: view.current.state.doc.length, insert: "" } });
    setInk([]);
  };

  return (
    <div className="circ-nb">
      <div className="nb-toolbar">
        <div className="seg">
          <button className={mode === "type" ? "on" : ""} onClick={() => { setMode("type"); view.current?.focus(); }} title={L("Digitar", "Type")}>
            <Type size={14} /> {L("Digitar", "Type")}
          </button>
          <button className={mode === "pen" ? "on" : ""} onClick={() => setMode("pen")} title={L("Caneta (mouse, dedo ou mesa digitalizadora)", "Pen (mouse, finger or tablet)")}>
            <PenLine size={14} /> {L("Caneta", "Pen")}
          </button>
          <button className={mode === "eraser" ? "on" : ""} onClick={() => setMode("eraser")} title={L("Borracha", "Eraser")}>
            <Eraser size={14} />
          </button>
        </div>
        {mode !== "type" && (
          <>
            <div className="nb-colors">
              {PALETTE.map((c) => (
                <button key={c} className={`dot ${color === c ? "on" : ""}`} style={{ background: c === "currentColor" ? "var(--ink)" : c }} onClick={() => { setColor(c); setMode("pen"); }} aria-label={c} />
              ))}
            </div>
            <label className="nb-width" title={L("Espessura", "Width")}>
              <Highlighter size={13} />
              <input type="range" min={1} max={8} step={0.5} value={width} onChange={(e) => setWidth(Number(e.target.value))} />
            </label>
          </>
        )}
        {mode === "type" && (
          <div className="nb-chips">
            {CHIPS.map((c) => (
              <button key={c} onClick={() => insert(c)}>
                {c}
              </button>
            ))}
          </div>
        )}
        <span className="grow" />
        <button className="icon" onClick={clearAll} title={L("Limpar o caderno", "Clear notebook")}>
          <Trash2 size={14} />
        </button>
      </div>
      <div className="nb-surface" ref={surf}>
        <div className="nb-stack" style={{ minHeight: h }}>
          <div ref={host} className="nb-text" />
          {mode === "type" && text === "" && ink.length === 0 && <div className="nb-hint">{L("Escreva uma conta por linha, ex.: I = 12 / 2,2k", "Write one calculation per line, e.g. I = 12 / 2.2k")}</div>}
          <InkLayer strokes={ink} onChange={setInk} active={mode !== "type"} tool={mode === "eraser" ? "eraser" : "pen"} width={width} color={color} height={h} />
        </div>
      </div>
    </div>
  );
}

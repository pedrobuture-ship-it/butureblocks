// O caderno: contas digitadas que se resolvem linha a linha, e uma camada de caneta por cima para escrever à mão.
import { autocompletion, type CompletionContext } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { EditorState, StateEffect, StateField, type Extension } from "@codemirror/state";
import { Decoration, EditorView, WidgetType, keymap, placeholder, type DecorationSet } from "@codemirror/view";
import { Eraser, Highlighter, PenLine, Trash2, Type } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { evalSheet, fmtCx } from "./calc";
import { InkLayer, PALETTE } from "./Ink";
import { loadNotes, saveNotes, useSheetVars, type Stroke } from "./notes";
import { CIRCUIT_FNS, type Session } from "./session";
import { useL, useLang } from "./useL";

class ResultWidget extends WidgetType {
  constructor(
    readonly text: string,
    readonly bad: boolean,
  ) {
    super();
  }
  override eq(o: ResultWidget): boolean {
    return o.text === this.text && o.bad === this.bad;
  }
  override toDOM(): HTMLElement {
    const s = document.createElement("span");
    s.className = this.bad ? "nb-res bad" : "nb-res";
    s.textContent = this.text;
    return s;
  }
  override ignoreEvent(): boolean {
    return true;
  }
}

const setResults = StateEffect.define<{ text: string; bad: boolean }[]>();
const resultsField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    for (const e of tr.effects) {
      if (e.is(setResults)) {
        const ranges = [];
        for (let i = 0; i < e.value.length && i < tr.state.doc.lines; i++) {
          const r = e.value[i] as { text: string; bad: boolean };
          if (!r.text) continue;
          const line = tr.state.doc.line(i + 1);
          ranges.push(Decoration.widget({ widget: new ResultWidget(r.text, r.bad), side: 1 }).range(line.to));
        }
        return Decoration.set(ranges, true);
      }
    }
    return tr.docChanged ? deco.map(tr.changes) : deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

const theme = EditorView.theme({
  "&": { height: "auto", color: "var(--ink)", backgroundColor: "transparent", fontSize: "calc(var(--editor-font) + 1px)" },
  ".cm-content": { fontFamily: "var(--font-mono)", caretColor: "var(--accent)", padding: "12px 12px 40px" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.9", overflow: "visible" },
  ".cm-line": { padding: "0 4px" },
  "&.cm-focused": { outline: "none" },
  ".cm-cursor": { borderLeftColor: "var(--accent)", borderLeftWidth: "2px" },
  ".cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": { backgroundColor: "color-mix(in srgb, var(--accent) 28%, transparent)" },
  ".cm-placeholder": { color: "var(--ink-faint)" },
});

const CHIPS = ["Ω", "µ", "∠", "°", "||", "√", "²", "j"];

const LOCKED = { pt: "Os instrumentos estão travados: faça a conta com os valores do desenho e confira sua resposta.", en: "The instruments are locked: work from the values in the drawing and check your answer." };

export function Notebook({ nbKey, session, locked }: { nbKey: string; session: Session | null; locked?: boolean }) {
  const L = useL();
  const lang = useLang();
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

  const varsRef = useRef<Map<string, { re: number; im: number }>>(new Map());
  const sessRef = useRef(session);
  useEffect(() => {
    sessRef.current = session;
  }, [session]);

  // cria o editor uma vez por caderno
  useEffect(() => {
    if (!host.current) return;
    const complete = (ctx: CompletionContext) => {
      const w = ctx.matchBefore(/[A-Za-zµΩ_][A-Za-z0-9_']*/);
      if (!w || (w.from === w.to && !ctx.explicit)) return null;
      const names = [...varsRef.current.keys()].map((l) => ({ label: l, type: "variable" }));
      const fns = [...CIRCUIT_FNS, "sqrt", "sin", "cos", "tan", "atan", "atan2", "exp", "ln", "log", "abs", "mag", "ang", "db", "par", "pol", "re", "im", "conj", "min", "max", "round"].map((l) => ({ label: l, type: "function", apply: `${l}(` }));
      return { from: w.from, options: [...names, ...fns, ...(sessRef.current?.doc.parts.map((p) => ({ label: p.id, type: "constant" })) ?? [])] };
    };
    const exts: Extension[] = [
      history(),
      keymap.of([...defaultKeymap, ...historyKeymap]),
      theme,
      EditorView.lineWrapping,
      resultsField,
      autocompletion({ override: [complete], activateOnTyping: true }),
      placeholder(L("Escreva suas contas aqui, uma por linha.\n  Vs = 12\n  R1 = 2,2k\n  I = Vs / R1\nUse v(a), i(R1), p(R1) para ler o circuito.", "Write your calculations here, one per line.\n  Vs = 12\n  R1 = 2.2k\n  I = Vs / R1\nUse v(a), i(R1), p(R1) to read the circuit.")),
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
    // o placeholder só muda com o idioma: não vale recriar o editor
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nbKey]);

  // avalia a cada mudança de texto ou de circuito
  const { lines, vars } = useMemo(() => {
    const env = session?.env();
    const r = evalSheet(text, env?.ext, env?.raw ?? new Set(CIRCUIT_FNS), locked ? LOCKED : undefined);
    return r;
  }, [text, session, locked]);
  useEffect(() => {
    varsRef.current = vars;
    useSheetVars.getState().set(vars);
    const v = view.current;
    if (!v) return;
    const res = lines.map((l) => {
      if (l.kind === "error") return { text: `⚠ ${l.err?.[lang] ?? ""}`, bad: true };
      if (l.val) return { text: `= ${fmtCx(l.val, lang === "pt")}`, bad: false };
      return { text: "", bad: false };
    });
    v.dispatch({ effects: setResults.of(res) });
  }, [lines, vars, lang]);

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
  const clearAll = () => {
    if (!window.confirm(L("Apagar tudo o que está no caderno (texto e desenho)?", "Erase everything in the notebook (text and drawing)?"))) return;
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
          <InkLayer strokes={ink} onChange={setInk} active={mode !== "type"} tool={mode === "eraser" ? "eraser" : "pen"} width={width} color={color} height={h} />
        </div>
      </div>
    </div>
  );
}

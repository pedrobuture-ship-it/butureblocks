import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { cpp } from "@codemirror/lang-cpp";
import { python } from "@codemirror/lang-python";
import { pyCompletions } from "@/py/language";
import {
  HighlightStyle,
  bracketMatching,
  foldGutter,
  foldKeymap,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
} from "@codemirror/language";
import { lintGutter, setDiagnostics, type Diagnostic as CmDiag } from "@codemirror/lint";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { Compartment, EditorState, Prec, RangeSet, StateEffect, StateField, type Extension } from "@codemirror/state";
import { showMinimap } from "@replit/codemirror-minimap";
import {
  Decoration,
  EditorView,
  GutterMarker,
  WidgetType,
  drawSelection,
  gutter,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  type DecorationSet,
  type ViewUpdate,
} from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { useEffect, useMemo, useRef } from "react";
import { toggleBreakpoint } from "@/debug/session";
import type { Diagnostic } from "@/errors/diagnostics";
import { activeTab, useApp } from "@/store/app";
import { belongsToTab, liveEligible, pathOfTab, scheduleAutosave, scheduleLiveCheck, setDoc } from "@/store/actions";
import { useSettings } from "@/store/settings";
import { cCompletions } from "./completions";
import { sql, PostgreSQL } from "@codemirror/lang-sql";
import { sqlCompletions } from "@/sql/completions";
import { asmCompletions, asmHover, asmLanguage, regMid, regNarrow, regWide } from "@/asm/language";
import { setEditorView } from "./viewRef";
import { dropPending, flushEditor, markDirty, setFlushHandler, setSynced, syncedDoc } from "@/lib/editorSync";

const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.modifier, t.operatorKeyword], color: "var(--syn-keyword)", fontWeight: "700" },
  { tag: [t.typeName, t.standard(t.typeName)], color: "var(--syn-type)" },
  { tag: [t.string, t.special(t.string)], color: "var(--syn-string)" },
  { tag: [t.number, t.bool, t.null, t.character], color: "var(--syn-number)" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "var(--syn-comment)" },
  { tag: [t.processingInstruction, t.meta], color: "var(--syn-meta)" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "var(--syn-func)" },
  { tag: [t.operator, t.punctuation], color: "var(--ink-dim)" },
  { tag: t.invalid, color: "var(--red)" },
  { tag: regWide, color: "var(--syn-type)", fontWeight: "700" },
  { tag: regMid, color: "color-mix(in srgb, var(--syn-type) 60%, var(--syn-string))" },
  { tag: regNarrow, color: "color-mix(in srgb, var(--syn-type) 55%, var(--syn-func))" },
  { tag: t.variableName, color: "var(--ink)" },
]);

const theme = EditorView.theme(
  {
    "&": { height: "100%", color: "var(--ink)", backgroundColor: "transparent", fontSize: "var(--editor-font)" },
    ".cm-content": { fontFamily: "var(--font-mono)", caretColor: "var(--accent)", padding: "10px 0" },
    ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.6" },
    ".cm-cursor": { borderLeftColor: "var(--accent)", borderLeftWidth: "2px" },
    "&.cm-focused": { outline: "none" },
    ".cm-gutters": { backgroundColor: "var(--surface)", color: "var(--ink-faint)", border: "none" },
    ".cm-lineNumbers .cm-gutterElement": { padding: "0 10px 0 14px" },
    ".cm-activeLine": { backgroundColor: "var(--fill)" },
    ".cm-activeLineGutter": { backgroundColor: "var(--fill)", color: "var(--accent)" },
    ".cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": {
      backgroundColor: "color-mix(in srgb, var(--accent) 28%, transparent)",
    },
    ".cm-matchingBracket": { backgroundColor: "var(--peach)", outline: "1px solid var(--accent)", color: "inherit" },
    ".cm-tooltip": {
      backgroundColor: "color-mix(in srgb, var(--surface) 94%, transparent)",
      backdropFilter: "blur(28px) saturate(180%)",
      border: "1px solid var(--edge)",
      borderRadius: "16px",
      color: "var(--ink)",
      boxShadow: "var(--shadow-float)",
      overflow: "hidden",
    },
    ".cm-tooltip-autocomplete ul li": { borderRadius: "10px", margin: "2px 4px", padding: "2px 8px" },
    ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "var(--peach)", color: "var(--ink)" },
    ".cm-completionDetail": { color: "var(--ink-faint)", fontStyle: "normal", marginLeft: "0.8em" },
    ".cm-diagnostic": { padding: "8px 12px", borderLeft: "3px solid var(--accent)" },
    ".cm-diagnostic-error": { borderLeftColor: "var(--red)" },
    ".cm-diagnostic-warning": { borderLeftColor: "var(--yellow)" },
    ".cm-lintRange-error": { backgroundImage: "none", textDecoration: "underline wavy var(--red)", textUnderlineOffset: "3px" },
    ".cm-lintRange-warning": { backgroundImage: "none", textDecoration: "underline wavy var(--yellow)", textUnderlineOffset: "3px" },
    ".cm-panels": { backgroundColor: "var(--surface-2)", color: "var(--ink)", borderColor: "var(--sep)" },
    ".cm-panels input, .cm-panels button": { borderRadius: "999px", border: "none", backgroundColor: "var(--fill)", color: "var(--ink)", backgroundImage: "none", padding: "2px 10px" },
    ".cm-searchMatch": { backgroundColor: "color-mix(in srgb, var(--yellow) 35%, transparent)" },
    ".cm-foldPlaceholder": { backgroundColor: "var(--fill)", border: "none", color: "var(--accent)" },
    ".cm-bp-gutter": { width: "24px", cursor: "pointer" },
    ".cm-bp": {
      width: "20px", height: "12px", margin: "6px 0 0 2px", backgroundColor: "var(--accent)", fontSize: "0",
      clipPath: "polygon(0 12%, 76% 12%, 100% 50%, 76% 88%, 0 88%)",
    },
    ".cm-debug-line": { backgroundColor: "color-mix(in srgb, var(--green) 24%, transparent)" },
    ".cm-minimap-gutter": { backgroundColor: "transparent" },
  },
  { dark: false },
);

/* ── breakpoints ── */
class BpMarker extends GutterMarker {
  override toDOM(): Node {
    const el = document.createElement("div");
    el.className = "cm-bp";
    el.textContent = "●";
    return el;
  }
}
const bpMarker = new BpMarker();
const setBps = StateEffect.define<number[]>();
const bpField = StateField.define<RangeSet<GutterMarker>>({
  create: () => RangeSet.empty,
  update(v, tr) {
    for (const e of tr.effects) {
      if (e.is(setBps)) {
        const doc = tr.state.doc;
        const ranges = e.value
          .filter((n) => n >= 1 && n <= doc.lines)
          .map((n) => bpMarker.range(doc.line(n).from));
        return RangeSet.of(ranges, true);
      }
    }
    return tr.docChanged ? v.map(tr.changes) : v;
  },
});

/* ── mensagem de erro no fim da linha (como o Xcode) ── */
class InlineDiag extends WidgetType {
  constructor(readonly text: string, readonly sev: string) {
    super();
  }
  override eq(o: InlineDiag): boolean {
    return o.text === this.text && o.sev === this.sev;
  }
  override toDOM(): HTMLElement {
    const el = document.createElement("span");
    el.className = `cm-inline-diag ${this.sev}`;
    el.textContent = this.text;
    return el;
  }
  override ignoreEvent(): boolean {
    return true;
  }
}
interface InlineItem {
  line: number;
  text: string;
  sev: "error" | "warning";
}
/** Uma enxurrada de avisos no fim das linhas só atrapalha (e custa na digitação): mostra os primeiros. */
const MAX_INLINE = 12;
const setInline = StateEffect.define<InlineItem[]>();
const inlineField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(v, tr) {
    for (const e of tr.effects) {
      if (e.is(setInline)) {
        const doc = tr.state.doc;
        const seen = new Set<number>();
        const ranges = e.value
          .filter((i) => i.line >= 1 && i.line <= doc.lines && !seen.has(i.line) && seen.add(i.line))
          .sort((a, b) => a.line - b.line)
          .slice(0, MAX_INLINE)
          .map((i) => Decoration.widget({ widget: new InlineDiag(i.text.length > 110 ? `${i.text.slice(0, 109)}…` : i.text, i.sev), side: 1 }).range(doc.line(i.line).to));
        return Decoration.set(ranges, true);
      }
    }
    return v.map(tr.changes);
  },
  provide: (f) => EditorView.decorations.from(f),
});

/* ── minimapa: liga e desliga em qualquer aba, sem recriar o estado ── */
const MINIMAP_MAX_LINES = 400;
const minimapC = new Compartment();
/** Arquivos grandes ficam sem minimapa: ele redesenha a cada tecla e custava ~25 ms por tecla em 700 linhas. */
const minimapExt = (on: boolean, lines: number): Extension =>
  on && lines <= MINIMAP_MAX_LINES
    ? showMinimap.compute(["doc"], () => ({ create: () => ({ dom: document.createElement("div") }), displayText: "blocks", showOverlay: "mouse-over" }))
    : [];
const minimapLast = new WeakMap<EditorView, boolean>();
function syncMinimap(v: EditorView): void {
  const want = useSettings.getState().minimap && v.state.doc.lines <= MINIMAP_MAX_LINES;
  if (minimapLast.get(v) === want) return;
  minimapLast.set(v, want);
  v.dispatch({ effects: minimapC.reconfigure(minimapExt(useSettings.getState().minimap, v.state.doc.lines)) });
}

/* ── linha atual do depurador ── */
const setDebugLine = StateEffect.define<number | null>();
const debugLineField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(v, tr) {
    for (const e of tr.effects) {
      if (e.is(setDebugLine)) {
        if (e.value == null || e.value < 1 || e.value > tr.state.doc.lines) return Decoration.none;
        return Decoration.set([Decoration.line({ class: "cm-debug-line" }).range(tr.state.doc.line(e.value).from)]);
      }
    }
    return v.map(tr.changes);
  },
  provide: (f) => EditorView.decorations.from(f),
});

function toCm(view: EditorView, ds: Diagnostic[]): CmDiag[] {
  const doc = view.state.doc;
  return ds
    .filter((d) => d.line >= 1 && d.line <= doc.lines)
    .map((d) => {
      const ln = doc.line(d.line);
      const from = Math.min(ln.from + Math.max(d.col - 1, 0), ln.to);
      const rest = ln.text.slice(from - ln.from);
      const word = /^[A-Za-z_#]\w*|^\S/.exec(rest)?.[0].length ?? 0;
      const to = word > 0 ? from + word : ln.to;
      const friendly = d.friendly;
      return {
        from,
        to: Math.max(to, from + 1 <= ln.to ? from + 1 : from),
        severity: d.severity,
        message: friendly?.title ?? d.message,
        renderMessage: () => {
          const box = document.createElement("div");
          const title = document.createElement("div");
          title.textContent = friendly?.title ?? d.message;
          title.style.fontWeight = "600";
          box.appendChild(title);
          if (friendly?.tip) {
            const tip = document.createElement("div");
            tip.textContent = friendly.tip;
            tip.style.marginTop = "4px";
            box.appendChild(tip);
          }
          if (friendly) {
            const raw = document.createElement("div");
            raw.textContent = d.message;
            raw.style.cssText = "margin-top:6px;opacity:.55;font-size:.85em";
            box.appendChild(raw);
          }
          return box;
        },
      };
    });
}

function stateFor(tabId: string, doc: string): EditorState {
  const tmode = useApp.getState().tabs.find((x) => x.id === tabId)?.mode;
  const asm = tmode === "asm";
  const py = tmode === "py";
  const sqlm = tmode === "sql" && !/\.mer$/i.test(useApp.getState().tabs.find((x) => x.id === tabId)?.name ?? "");
  const bpGutter = gutter({
    class: "cm-bp-gutter",
    markers: (v) => v.state.field(bpField),
    initialSpacer: () => bpMarker,
    domEventHandlers: {
      mousedown(view, block) {
        const line = view.state.doc.lineAt(block.from).number;
        const tab = useApp.getState().tabs.find((x) => x.id === tabId);
        toggleBreakpoint(tabId, tab ? pathOfTab(tab) : null, line);
        return true;
      },
    },
  });
  const extensions: Extension[] = [
    lineNumbers(),
    bpGutter,
    foldGutter(),
    lintGutter(),
    highlightActiveLineGutter(),
    history(),
    drawSelection({ cursorBlinkRate: 0 }),
    indentOnInput(),
    bracketMatching(),
    closeBrackets(),
    highlightActiveLine(),
    highlightSelectionMatches(),
    indentUnit.of("    "),
    EditorState.tabSize.of(4),
    ...(asm ? [asmLanguage, asmHover] : py ? [python()] : sqlm ? [sql({ dialect: PostgreSQL })] : [cpp()]),
    syntaxHighlighting(highlight),
    autocompletion({ override: [asm ? asmCompletions : py ? pyCompletions : sqlm ? sqlCompletions : cCompletions], activateOnTyping: true, icons: false }),
    ...(sqlm ? [Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => (void import("@/sql/actions").then((m) => m.runSql("stmt")), true) }]))] : []),
    keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...foldKeymap, ...completionKeymap, indentWithTab]),
    bpField,
    debugLineField,
    inlineField,
    minimapC.of(minimapExt(useSettings.getState().minimap, doc.split("\n").length)),
    theme,
    EditorView.updateListener.of((u) => {
      // nada de store/React por tecla: só marca e agenda
      if (u.docChanged) {
        remapBreakpoints(tabId, u);
        markDirty(tabId, u.view);
        // cruzou o limite de linhas do minimapa: liga/desliga depois da transação atual
        const want = useSettings.getState().minimap && u.state.doc.lines <= MINIMAP_MAX_LINES;
        if (minimapLast.get(u.view) !== undefined && minimapLast.get(u.view) !== want) queueMicrotask(() => syncMinimap(u.view));
      }
      if (u.selectionSet || u.docChanged) scheduleCursor(u.view);
    }),
  ];
  setSynced(tabId, doc);
  return EditorState.create({ doc, extensions });
}

/** Os breakpoints são guardados por número de linha: acompanha inserções, remoções e formatação. */
function remapBreakpoints(tabId: string, u: ViewUpdate): void {
  const cur = useApp.getState().breakpoints[tabId];
  if (!cur?.length) return;
  const next = [
    ...new Set(
      cur
        .filter((n) => n >= 1 && n <= u.startState.doc.lines)
        .map((n) => u.state.doc.lineAt(u.changes.mapPos(u.startState.doc.line(n).from, 1)).number),
    ),
  ].sort((a, b) => a - b);
  if (next.length !== cur.length || next.some((n, i) => n !== cur[i])) {
    useApp.getState().set({ breakpoints: { ...useApp.getState().breakpoints, [tabId]: next } });
  }
}

// posição do cursor na barra de status: no máximo uma atualização por frame
let cursorRaf = 0;
function scheduleCursor(view: EditorView): void {
  if (cursorRaf) return;
  cursorRaf = requestAnimationFrame(() => {
    cursorRaf = 0;
    const head = view.state.selection.main.head;
    const ln = view.state.doc.lineAt(head);
    const cur = useApp.getState().cursor;
    const col = head - ln.from + 1;
    if (cur.line !== ln.number || cur.col !== col) useApp.getState().set({ cursor: { line: ln.number, col } });
  });
}

setFlushHandler((tabId, doc) => {
  setDoc(tabId, doc);
  scheduleAutosave();
  scheduleLiveCheck();
});

export function Editor() {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const states = useRef(new Map<string, EditorState>());
  const current = useRef<string>("");

  const tabs = useApp((s) => s.tabs);
  const activeId = useApp((s) => s.activeId);
  const diagnostics = useApp((s) => s.diagnostics);
  const liveTabId = useApp((s) => s.live?.tabId);
  const liveDiags = useApp((s) => s.live?.diags);
  const bps = useApp((s) => s.breakpoints);
  const dbg = useApp((s) => s.debug);
  const fontSize = useSettings((s) => s.fontSize);
  const minimap = useSettings((s) => s.minimap);
  const gotoReq = useApp((s) => s.goto);
  const tab = useMemo(() => activeTab({ tabs, activeId }), [tabs, activeId]);

  // cria a view uma vez
  useEffect(() => {
    if (!host.current) return;
    const first = activeTab(useApp.getState());
    const v = new EditorView({ state: stateFor(first.id, first.doc), parent: host.current });
    view.current = v;
    setEditorView(v);
    current.current = first.id;
    return () => {
      v.destroy();
      view.current = null;
      setEditorView(null);
    };
  }, []);

  // trocar de aba ou mudança externa do texto
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    if (current.current !== tab.id) {
      flushEditor(); // texto pendente da aba anterior vai para o store antes de trocar
      states.current.set(current.current, v.state);
      const saved = states.current.get(tab.id);
      v.setState(saved && saved.doc.toString() === tab.doc ? saved : stateFor(tab.id, tab.doc));
      minimapLast.delete(v);
      syncMinimap(v);
      current.current = tab.id;
      v.focus();
    } else if (tab.doc !== syncedDoc(tab.id)) {
      // o store mudou o texto por fora (modelo, missão, recarga): ele vence
      dropPending(tab.id);
      setSynced(tab.id, tab.doc);
      if (v.state.doc.toString() !== tab.doc) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: tab.doc } });
    }
  }, [tab.id, tab.doc]);

  // diagnósticos
  useEffect(() => {
    const v = view.current;
    if (!v || current.current !== tab.id) return;
    const t = { id: tab.id, path: tab.path, name: tab.name };
    const useLive = liveEligible(t) && liveDiags && liveTabId === tab.id;
    const src = useLive ? liveDiags : diagnostics.filter((d) => belongsToTab(t, d));
    v.dispatch(setDiagnostics(v.state, toCm(v, src)));
    v.dispatch({
      effects: setInline.of(src.filter((d) => d.line >= 1).map((d) => ({ line: d.line, text: d.friendly?.title ?? d.message, sev: d.severity }))),
    });
  }, [tab.id, tab.path, tab.name, diagnostics, liveTabId, liveDiags]);

  // minimapa: aplica a configuração à aba atual (as outras recebem ao serem abertas)
  useEffect(() => {
    const v = view.current;
    if (v) {
      minimapLast.delete(v);
      syncMinimap(v);
    }
  }, [minimap]);

  // breakpoints e linha de depuração
  useEffect(() => {
    const v = view.current;
    if (!v || current.current !== tab.id) return;
    v.dispatch({ effects: setBps.of(bps[tab.id] ?? []) });
  }, [bps, tab.id]);

  useEffect(() => {
    const v = view.current;
    if (!v || current.current !== tab.id) return;
    const line = dbg.status === "paused" && dbg.tabId === tab.id ? dbg.line : null;
    v.dispatch({ effects: setDebugLine.of(line) });
    if (line && line <= v.state.doc.lines) {
      v.dispatch({ effects: EditorView.scrollIntoView(v.state.doc.line(line).from, { y: "center" }) });
    }
  }, [dbg.status, dbg.line, dbg.tabId, tab.id]);

  useEffect(() => {
    const v = view.current;
    if (!v || !gotoReq || gotoReq.tabId !== tab.id || current.current !== tab.id) return;
    const ln = v.state.doc.line(Math.min(Math.max(gotoReq.line, 1), v.state.doc.lines));
    const pos = Math.min(ln.from + Math.max(gotoReq.col - 1, 0), ln.to);
    v.dispatch({ selection: { anchor: pos }, effects: EditorView.scrollIntoView(pos, { y: "center" }) });
    v.focus();
  }, [gotoReq, tab.id]);

  return <div ref={host} className="editor-host" style={{ ["--editor-font" as string]: `${fontSize}px` }} />;
}

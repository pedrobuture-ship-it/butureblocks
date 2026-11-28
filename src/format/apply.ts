import { getEditorView } from "@/editor/viewRef";
import { translate } from "@/lib/i18n";
import { activeTab, useApp } from "@/store/app";
import { useSettings } from "@/store/settings";
import { diffToEdits } from "./diff";
import { formatAsm } from "@/asm/format";
import { formatCode } from "./formatter";
import { findProjectStyle } from "./style";

export type FormatResult = "changed" | "same" | "skipped" | "error";

const tr = (k: Parameters<typeof translate>[1]) => translate(useSettings.getState().lang, k);
let busy = false;

/** Formata o documento aberto (ou só a seleção). Vira UM passo de desfazer e preserva cursor e breakpoints. */
export async function formatDocument(silent = false): Promise<FormatResult> {
  const view = getEditorView();
  const app = useApp.getState();
  const tab = activeTab(app);
  if (!view || busy || !/\.(c|h|s|asm)$/i.test(tab.name)) return "skipped";
  busy = true;
  try {
    const doc = view.state.doc;
    const sel = view.state.selection.main;
    let lines: [number, number] | undefined;
    if (!sel.empty) {
      const a = doc.lineAt(sel.from).number;
      let b = doc.lineAt(sel.to).number;
      if (b > a && doc.line(b).from === sel.to) b--; // seleção que termina no começo de uma linha não a inclui
      lines = [a, b];
    }
    const src = doc.toString();
    if (tab.mode === "asm") {
      const outAsm = formatAsm(src);
      const editsAsm = diffToEdits(src, outAsm);
      if (editsAsm.length === 0) {
        if (!silent) app.toast(tr("fmt.nothing"));
        return "same";
      }
      view.dispatch({ changes: editsAsm, userEvent: "format" });
      if (!silent) app.toast(tr("fmt.done"), "good");
      return "changed";
    }
    const projectStyle = await findProjectStyle(tab.path, app.project?.dir ?? null);
    const out = await formatCode(src, useSettings.getState().formatStyle, { projectStyle, lines });
    // o aluno continuou digitando durante o await: não aplica edição velha
    if (view.state.doc.toString() !== src) return "skipped";
    const edits = diffToEdits(src, out);
    if (edits.length === 0) {
      if (!silent) app.toast(tr("fmt.nothing"));
      return "same";
    }
    view.dispatch({ changes: edits, userEvent: "format" });
    if (!silent) app.toast(tr("fmt.done"), "good");
    return "changed";
  } catch (e) {
    app.toast(`${tr("fmt.error")}: ${e instanceof Error ? e.message : String(e)}`, "bad");
    return "error";
  } finally {
    busy = false;
  }
}

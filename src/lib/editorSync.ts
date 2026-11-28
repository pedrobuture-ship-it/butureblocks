// Sincroniza o texto do editor com o store SEM fazer isso a cada tecla.
// O CodeMirror é a fonte da verdade enquanto se digita; o store recebe o texto
// 200 ms depois da última tecla, ou na hora quando alguém precisa (compilar, salvar…).
import type { EditorView } from "@codemirror/view";

let pending: { tabId: string; view: EditorView } | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let handler: (tabId: string, doc: string) => void = () => undefined;
const synced = new Map<string, string>();

export function setFlushHandler(fn: (tabId: string, doc: string) => void): void {
  handler = fn;
}

export function markDirty(tabId: string, view: EditorView): void {
  pending = { tabId, view };
  clearTimeout(timer);
  timer = setTimeout(flushEditor, 200);
}

/** Empurra para o store o texto ainda não sincronizado. Chame antes de ler `tab.doc`. */
export function flushEditor(): void {
  clearTimeout(timer);
  if (!pending) return;
  const { tabId, view } = pending;
  pending = null;
  const doc = view.state.doc.toString();
  synced.set(tabId, doc);
  handler(tabId, doc);
}

/** Descarta edição pendente (quando o store muda o texto por fora, ele vence). */
export function dropPending(tabId: string): void {
  if (pending?.tabId === tabId) {
    pending = null;
    clearTimeout(timer);
  }
}

export const syncedDoc = (tabId: string): string | undefined => synced.get(tabId);
export const setSynced = (tabId: string, doc: string): void => void synced.set(tabId, doc);
export const forgetTab = (tabId: string): void => void synced.delete(tabId);

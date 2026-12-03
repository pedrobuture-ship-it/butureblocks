// Atalhos de teclado. Dois esquemas: o do ButureBlocks (F9, F5, F8…) e o estilo Xcode (com Ctrl no lugar de ⌘).
import type { KeyScheme } from "@/store/settings";

export type Action =
  | "run" | "build" | "stop" | "debug" | "continue" | "stepOver" | "stepInto" | "stepOut" | "format"
  | "save" | "saveAs" | "open" | "openFolder" | "new" | "close" | "settings" | "help"
  | "navigator" | "debugArea" | "inspector" | "quickOpen" | "toggleBreakpoint" | "termFullscreen" | "library";

export interface Binding {
  /** `e.key` em minúsculas */
  key?: string;
  /** `e.code`, para teclas que mudam com Alt/Shift */
  code?: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
}

const k = (key: string, o: Omit<Binding, "key"> = {}): Binding => ({ key, ...o });
const c = (code: string, o: Omit<Binding, "code"> = {}): Binding => ({ code, ...o });

/** Valem nos dois esquemas. */
const COMMON: Partial<Record<Action, Binding[]>> = {
  save: [k("s", { ctrl: true })],
  saveAs: [k("s", { ctrl: true, shift: true })],
  open: [k("o", { ctrl: true })],
  new: [k("n", { ctrl: true })],
  close: [k("w", { ctrl: true })],
  settings: [k(",", { ctrl: true })],
  help: [k("f1")],
  navigator: [c("Digit0", { ctrl: true })],
  inspector: [c("Digit0", { ctrl: true, alt: true })],
  debugArea: [k("y", { ctrl: true, shift: true })],
  quickOpen: [k("p", { ctrl: true })],
  library: [k("l", { ctrl: true, shift: true })],
  toggleBreakpoint: [c("Backslash", { ctrl: true })],
  format: [c("KeyF", { alt: true, shift: true })],
};

export const SCHEMES: Record<KeyScheme, Partial<Record<Action, Binding[]>>> = {
  buture: {
    ...COMMON,
    run: [k("f9")],
    build: [k("f8")],
    stop: [k("f5", { shift: true })],
    debug: [k("f5")],
    stepOver: [k("f10")],
    stepInto: [k("f11")],
    stepOut: [k("f11", { shift: true })],
    // F11 é "passo para dentro" do depurador neste esquema
    termFullscreen: [k("enter", { ctrl: true, shift: true })],
    openFolder: [k("o", { ctrl: true, shift: true })],
    navigator: [c("Digit0", { ctrl: true }), k("b", { ctrl: true })],
  },
  xcode: {
    ...COMMON,
    run: [k("r", { ctrl: true })],
    build: [k("b", { ctrl: true })],
    stop: [k(".", { ctrl: true })],
    debug: [k("f5")],
    continue: [k("y", { ctrl: true, alt: true })],
    stepOver: [k("f6")],
    stepInto: [k("f7")],
    stepOut: [k("f8")],
    termFullscreen: [k("f11")],
    // Ctrl+Shift+O abre pasta (o Xcode usa ⌘⇧O para "Abrir rapidamente", que aqui é Ctrl+P)
    openFolder: [k("o", { ctrl: true, shift: true })],
  },
};

export function matches(e: Pick<KeyboardEvent, "key" | "code" | "ctrlKey" | "metaKey" | "shiftKey" | "altKey">, b: Binding): boolean {
  const ctrl = e.ctrlKey || e.metaKey;
  if (!!b.ctrl !== ctrl || !!b.shift !== e.shiftKey || !!b.alt !== e.altKey) return false;
  if (b.code) return e.code === b.code;
  return !!b.key && e.key.toLowerCase() === b.key;
}

export function actionFor(e: Parameters<typeof matches>[0], scheme: KeyScheme): Action | null {
  const table = SCHEMES[scheme];
  for (const [action, list] of Object.entries(table) as [Action, Binding[]][]) {
    if (list.some((b) => matches(e, b))) return action;
  }
  return null;
}

const KEY_NAME: Record<string, string> = { backslash: "\\", digit0: "0", keyf: "F" };

export function bindingLabel(b: Binding): string {
  const main = b.code ? (KEY_NAME[b.code.toLowerCase()] ?? b.code.replace(/^Key|^Digit/, "")) : (b.key ?? "").length === 1 ? (b.key ?? "").toUpperCase() : (b.key ?? "").toUpperCase();
  return [b.ctrl ? "Ctrl" : "", b.alt ? "Alt" : "", b.shift ? "⇧" : "", main].filter(Boolean).join("+");
}

/** O atalho principal de uma ação, para mostrar nos menus. */
export function labelFor(scheme: KeyScheme, action: Action): string | undefined {
  const b = SCHEMES[scheme][action]?.[0];
  return b ? bindingLabel(b) : undefined;
}

import type { EditorView } from "@codemirror/view";

let view: EditorView | null = null;
/** View ativa do editor (usada por formatação e pelo autoteste). */
export const setEditorView = (v: EditorView | null): void => {
  view = v;
};
export const getEditorView = (): EditorView | null => view;

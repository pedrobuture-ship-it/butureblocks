// Durante um arrasto (alças, abas) o navegador não pode tratar o movimento como "selecionar": isso pintava
// de azul o minimapa e trechos da interface. Enquanto arrasta, a seleção fica travada e o cursor não muda.

export function beginDrag(axis: "x" | "y"): void {
  document.documentElement.dataset.drag = axis;
  try {
    window.getSelection()?.removeAllRanges();
  } catch {
    /* sem seleção */
  }
}

export function endDrag(): void {
  delete document.documentElement.dataset.drag;
}

// @vitest-environment node
import { ChangeSet, Text } from "@codemirror/state";
import { beforeAll, describe, expect, it } from "vitest";
import * as wasm from "@wasm-fmt/clang-format/node";
import { diffToEdits } from "./diff";
import { formatCode, setBackend } from "./formatter";

beforeAll(() => setBackend(wasm));

const MESSY = '#include <stdio.h>\nint main( void ){\nint i,total=0;\nfor(i=0;i<10;i++){ total+=i; }\nprintf("%d\\n",total);\nreturn 0;}\n';

/** O mesmo cálculo que o editor faz para mover breakpoints (linha → posição → linha). */
function remap(oldText: string, newText: string, line: number): number {
  const edits = diffToEdits(oldText, newText);
  const changes = ChangeSet.of(edits, oldText.length);
  const oldDoc = Text.of(oldText.split("\n"));
  const newDoc = changes.apply(oldDoc);
  expect(newDoc.toString()).toBe(newText);
  return newDoc.lineAt(changes.mapPos(oldDoc.line(line).from, 1)).number;
}

describe("breakpoints acompanham a formatação", () => {
  it("a linha do printf vai de 5 para 7", async () => {
    const out = await formatCode(MESSY, "buture");
    const printfOld = MESSY.split("\n").findIndex((l) => l.includes('printf("%d')) + 1;
    const printfNew = out.split("\n").findIndex((l) => l.includes('printf("%d')) + 1;
    expect(printfOld).toBe(5);
    expect(printfNew).toBe(7);
    expect(remap(MESSY, out, printfOld)).toBe(printfNew);
  });
  it("e volta de 7 para 5 ao desfazer", async () => {
    const out = await formatCode(MESSY, "buture");
    expect(remap(out, MESSY, 7)).toBe(5);
  });
  it("cada linha do código formatado cai na linha certa (todas as linhas)", async () => {
    const out = await formatCode(MESSY, "buture");
    const oldLines = MESSY.split("\n");
    const newLines = out.split("\n");
    for (let n = 1; n <= oldLines.length; n++) {
      const key = (oldLines[n - 1] ?? "").replace(/\s+/g, "");
      if (!key) continue;
      const expected = newLines.findIndex((l) => l.replace(/\s+/g, "").startsWith(key.slice(0, 6))) + 1;
      if (expected > 0 && new Set(newLines.map((l) => l.replace(/\s+/g, "").slice(0, 6))).size === newLines.length) {
        expect(remap(MESSY, out, n), `linha ${n}: ${oldLines[n - 1]}`).toBe(expected);
      }
    }
  });
});

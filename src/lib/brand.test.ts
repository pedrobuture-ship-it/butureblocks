import { execSync } from "node:child_process";
import { describe, expect, it } from "vitest";

/** O app se chama ButureBlocks. "C-Buture" só pode aparecer onde o nome antigo é o assunto. */
describe("nome do produto", () => {
  it("não sobrou o nome antigo no código do app", () => {
    const out = execSync("grep -rnI -e 'C-Buture' -e 'c_buture' src src-tauri/src src-tauri/tauri.conf.json index.html || true", { encoding: "utf8" });
    const left = out
      .split("\n")
      .filter(Boolean)
      .filter((l) => !/brand\.test\.ts|updater\.test\.ts/.test(l));
    expect(left).toEqual([]);
  });
});

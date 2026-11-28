// Só para testes: roda um executável com a entrada vinda de ARQUIVO.
// Passar `input` por pipe dá EPIPE quando o programa termina sem ler o stdin.
import { execFileSync } from "node:child_process";
import { closeSync, openSync, writeFileSync } from "node:fs";

export function runWithInput(exe: string, input: string): string {
  const file = `${exe}.in`;
  writeFileSync(file, input);
  const fd = openSync(file, "r");
  try {
    return execFileSync(exe, { stdio: [fd, "pipe", "pipe"], timeout: 5000 }).toString();
  } finally {
    closeSync(fd);
  }
}

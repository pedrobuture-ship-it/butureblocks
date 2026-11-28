// Registradores, flags, pilha e memória vistos pelo GDB/MI (modo Assembly). Funções puras, fáceis de testar.
import { asList, asObject, asString, type MiRecord } from "./mi";
import { parseEflags, type Flags } from "@/asm/isa";
import type { Lang } from "@/lib/i18n";

export const GP_REGS = ["rax", "rbx", "rcx", "rdx", "rsi", "rdi", "rbp", "rsp", "r8", "r9", "r10", "r11", "r12", "r13", "r14", "r15", "rip"] as const;

export type RegFormat = "hex" | "dec" | "udec" | "bin" | "chr";

export function parseRegisterNames(r: MiRecord): string[] {
  return asList(r.data?.["register-names"]).map(asString);
}

/** nome → valor em hexadecimal sem `0x` (zeros à esquerda removidos) */
export function parseRegisterValues(r: MiRecord, names: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const item of asList(r.data?.["register-values"])) {
    const o = asObject(item);
    const idx = Number(asString(o.number));
    const name = names[idx];
    const v = asString(o.value);
    if (name && /^0x[0-9a-f]+$/i.test(v)) out[name] = v.slice(2).toLowerCase();
  }
  return out;
}

export const big = (hex: string | undefined): bigint => (hex ? BigInt(`0x${hex}`) : 0n);

export function flagsOf(regs: Record<string, string>): Flags | null {
  return regs.eflags ? parseEflags(big(regs.eflags)) : null;
}

export function fmtValue(hex: string | undefined, f: RegFormat): string {
  const v = big(hex);
  switch (f) {
    case "hex":
      return `0x${v.toString(16).padStart(16, "0")}`;
    case "dec":
      return BigInt.asIntN(64, v).toString();
    case "udec":
      return v.toString();
    case "bin": {
      const b = v.toString(2).padStart(64, "0");
      return b.replace(/(.{8})(?=.)/g, "$1 ").replace(/^(0{8} )+/, "…").trim();
    }
    case "chr": {
      const c = Number(v & 0xffn);
      return c >= 32 && c < 127 ? `'${String.fromCharCode(c)}'` : `0x${c.toString(16).padStart(2, "0")}`;
    }
  }
}

export interface MemBytes {
  begin: bigint;
  bytes: number[];
}

export function parseMemoryBytes(r: MiRecord): MemBytes | null {
  const m = asObject(asList(r.data?.memory)[0]);
  const contents = asString(m.contents);
  const begin = asString(m.begin);
  if (!contents || !begin) return null;
  const bytes: number[] = [];
  for (let i = 0; i + 1 < contents.length; i += 2) bytes.push(parseInt(contents.slice(i, i + 2), 16));
  return { begin: BigInt(begin), bytes };
}

export function qwords(bytes: number[]): bigint[] {
  const out: bigint[] = [];
  for (let i = 0; i + 8 <= bytes.length; i += 8) {
    let v = 0n;
    for (let k = 7; k >= 0; k--) v = (v << 8n) | BigInt(bytes[i + k] ?? 0);
    out.push(v);
  }
  return out;
}

export interface Insn {
  addr: string;
  text: string;
}

export function parseDisassembly(r: MiRecord): Insn[] {
  return asList(r.data?.asm_insns)
    .map(asObject)
    .map((o) => ({ addr: asString(o.address), text: asString(o.inst).replace(/\s+/g, " ").trim() }));
}

export interface StackSlot {
  addr: bigint;
  value: bigint;
  tags: string[];
}

/** Monta as linhas do visualizador de pilha a partir de `rsp` e `rbp`. */
export function stackSlots(mem: MemBytes, regs: Record<string, string>, insn: string | null): StackSlot[] {
  const rsp = big(regs.rsp);
  const rbp = big(regs.rbp);
  const isRet = !!insn && /^ret\b/.test(insn);
  return qwords(mem.bytes).map((value, i) => {
    const addr = mem.begin + BigInt(i * 8);
    const tags: string[] = [];
    if (addr === rsp) tags.push("rsp");
    if (addr === rbp) tags.push("rbp");
    if (isRet && addr === rsp) tags.push("ret");
    return { addr, value, tags };
  });
}

/** Rótulos definidos em seções de dados (.data, .bss, .rodata), para escolher na visão de memória. */
export function dataLabels(doc: string): { name: string; section: string }[] {
  const out: { name: string; section: string }[] = [];
  let section = "text";
  for (const raw of doc.split("\n")) {
    const line = raw.replace(/#.*$/, "").trim();
    const sec = /^\.(text|data|bss)\b/.exec(line) ?? /^\.section\s+\.?(\w+)/.exec(line);
    if (sec) {
      section = (sec[1] ?? "text").toLowerCase();
      continue;
    }
    const lab = /^([A-Za-z_][\w$]*):/.exec(line);
    if (lab?.[1] && section !== "text") out.push({ name: lab[1], section });
  }
  return out;
}

/** Tradução do pior momento do iniciante: o programa quebrou. `insn` é a instrução onde parou. */
export function crashHint(signal: string, insn: string | null, regs: Record<string, string>, inUserCode: boolean, lang: Lang): string | null {
  const pt = lang === "pt";
  const rsp = big(regs.rsp);
  const op = insn?.split(" ")[0] ?? "";
  if (signal === "SIGSEGV") {
    if (/^(movaps|movdqa|movups|movapd|vmovaps|vmovdqa)$/.test(op) && rsp % 16n !== 0n)
      return pt
        ? "SIGSEGV em uma instrução que exige alinhamento de 16 bytes: a pilha está desalinhada. Antes de um `call` para a libc, rsp precisa ser múltiplo de 16."
        : "SIGSEGV on an instruction that requires 16-byte alignment: the stack is misaligned. Before a `call` into libc, rsp must be a multiple of 16.";
    if (op === "ret")
      return pt
        ? "O `ret` tentou voltar para um endereço inválido. Provavelmente há `push` sem `pop` (ou o contrário) antes do `ret`."
        : "`ret` tried to return to an invalid address. Probably a `push` without `pop` (or the reverse) before `ret`.";
    if (big(regs.rip) < 0x1000n)
      return pt ? "O programa pulou para um endereço inválido (quase zero). Confira o `call`/`jmp` e o endereço de retorno." : "The program jumped to an invalid address (near zero). Check the `call`/`jmp` and the return address.";
    if (!inUserCode)
      return pt
        ? "O erro aconteceu dentro de uma função da biblioteca. Quase sempre é um argumento inválido (ponteiro nulo ou lixo em rdi/rsi) ou a pilha desalinhada antes do `call`."
        : "The crash happened inside a library function. Almost always an invalid argument (null pointer or garbage in rdi/rsi) or a misaligned stack before the `call`.";
    return pt
      ? "O programa acessou um endereço de memória inválido. Veja o operando entre colchetes na instrução atual e os registradores que ele usa."
      : "The program accessed an invalid memory address. Look at the bracketed operand in the current instruction and the registers it uses.";
  }
  if (signal === "SIGILL")
    return pt
      ? "Instrução inválida: o programa provavelmente passou do fim de `main`. Termine a função com `ret`."
      : "Invalid instruction: the program probably ran past the end of `main`. End the function with `ret`.";
  if (signal === "SIGFPE")
    return pt
      ? "Divisão inválida: divisão por zero, ou o quociente não coube em rax. Antes de `idiv`, use `cqo` e confira o divisor."
      : "Invalid division: divide by zero, or the quotient did not fit in rax. Before `idiv`, use `cqo` and check the divisor.";
  return null;
}

// Tabela de instruções x86-64 (sintaxe Intel) que o iniciante realmente usa, com explicação em PT/EN.
import type { Lang } from "@/lib/i18n";

export type Group = "dados" | "aritmetica" | "logica" | "desvio" | "pilha" | "funcao" | "outros";

export interface Instr {
  op: string;
  syntax: string;
  pt: string;
  en: string;
  /** Flags alteradas ("—" quando nenhuma). */
  flags: string;
  group: Group;
}

const I = (op: string, syntax: string, pt: string, en: string, flags: string, group: Group): Instr => ({ op, syntax, pt, en, flags, group });
const ARI = "CF OF SF ZF AF PF";

export const INSTRUCTIONS: Instr[] = [
  I("mov", "mov destino, origem", "Copia o valor de origem para destino. A origem não muda.", "Copies the source value into the destination. The source is unchanged.", "—", "dados"),
  I("movzx", "movzx destino, origem", "Copia um valor menor para um registrador maior, completando com zeros.", "Copies a smaller value into a bigger register, filling with zeros.", "—", "dados"),
  I("movsx", "movsx destino, origem", "Copia um valor menor para um maior mantendo o sinal (estende o bit de sinal).", "Copies a smaller value into a bigger one keeping the sign.", "—", "dados"),
  I("movsxd", "movsxd destino, origem", "Estende um valor de 32 bits com sinal para 64 bits.", "Sign-extends a 32-bit value to 64 bits.", "—", "dados"),
  I("lea", "lea destino, [endereço]", "Calcula o endereço entre colchetes e guarda o próprio endereço (não lê a memória).", "Computes the address in brackets and stores the address itself (no memory read).", "—", "dados"),
  I("xchg", "xchg a, b", "Troca os valores de a e b.", "Swaps the values of a and b.", "—", "dados"),
  I("add", "add destino, origem", "destino = destino + origem.", "destination = destination + source.", ARI, "aritmetica"),
  I("sub", "sub destino, origem", "destino = destino − origem.", "destination = destination − source.", ARI, "aritmetica"),
  I("inc", "inc destino", "Soma 1 ao destino.", "Adds 1 to the destination.", "OF SF ZF AF PF (não mexe em CF)", "aritmetica"),
  I("dec", "dec destino", "Subtrai 1 do destino.", "Subtracts 1 from the destination.", "OF SF ZF AF PF (não mexe em CF)", "aritmetica"),
  I("neg", "neg destino", "Troca o sinal: destino = −destino.", "Negates: destination = −destination.", ARI, "aritmetica"),
  I("imul", "imul destino, origem", "Multiplicação com sinal: destino = destino × origem.", "Signed multiply: destination = destination × source.", "CF OF (o resto é indefinido)", "aritmetica"),
  I("mul", "mul origem", "Multiplicação sem sinal: rdx:rax = rax × origem.", "Unsigned multiply: rdx:rax = rax × source.", "CF OF", "aritmetica"),
  I("idiv", "idiv divisor", "Divisão com sinal de rdx:rax pelo divisor: quociente em rax, resto em rdx. Antes, use cqo.", "Signed divide rdx:rax by the divisor: quotient in rax, remainder in rdx. Use cqo first.", "indefinidas", "aritmetica"),
  I("div", "div divisor", "Divisão sem sinal de rdx:rax pelo divisor: quociente em rax, resto em rdx. Antes, zere rdx.", "Unsigned divide rdx:rax by the divisor: quotient in rax, remainder in rdx. Zero rdx first.", "indefinidas", "aritmetica"),
  I("cqo", "cqo", "Estende o sinal de rax para rdx:rax. Obrigatório antes de idiv.", "Sign-extends rax into rdx:rax. Required before idiv.", "—", "aritmetica"),
  I("cdq", "cdq", "Estende o sinal de eax para edx:eax (versão de 32 bits do cqo).", "Sign-extends eax into edx:eax (32-bit cqo).", "—", "aritmetica"),
  I("adc", "adc destino, origem", "Soma com o “vai um”: destino = destino + origem + CF.", "Add with carry: destination = destination + source + CF.", ARI, "aritmetica"),
  I("sbb", "sbb destino, origem", "Subtrai com o “empresta um”: destino = destino − origem − CF.", "Subtract with borrow: destination = destination − source − CF.", ARI, "aritmetica"),
  I("and", "and destino, origem", "E bit a bit. Serve para mascarar bits.", "Bitwise AND. Used to mask bits.", "SF ZF PF (CF e OF viram 0)", "logica"),
  I("or", "or destino, origem", "OU bit a bit. Serve para ligar bits.", "Bitwise OR. Used to set bits.", "SF ZF PF (CF e OF viram 0)", "logica"),
  I("xor", "xor destino, origem", "OU exclusivo bit a bit. xor reg, reg zera o registrador.", "Bitwise XOR. xor reg, reg clears the register.", "SF ZF PF (CF e OF viram 0)", "logica"),
  I("not", "not destino", "Inverte todos os bits.", "Inverts every bit.", "—", "logica"),
  I("shl", "shl destino, n", "Desloca n bits para a esquerda (multiplica por 2ⁿ).", "Shifts left by n bits (multiplies by 2ⁿ).", "CF SF ZF PF", "logica"),
  I("shr", "shr destino, n", "Desloca n bits para a direita, entrando zeros (divide sem sinal por 2ⁿ).", "Shifts right by n bits, zeros come in (unsigned divide by 2ⁿ).", "CF SF ZF PF", "logica"),
  I("sar", "sar destino, n", "Desloca n bits para a direita mantendo o sinal (divide com sinal por 2ⁿ).", "Shifts right by n bits keeping the sign (signed divide by 2ⁿ).", "CF SF ZF PF", "logica"),
  I("rol", "rol destino, n", "Gira os bits para a esquerda: o que sai de um lado entra do outro.", "Rotates bits left: what leaves one side enters the other.", "CF OF", "logica"),
  I("ror", "ror destino, n", "Gira os bits para a direita.", "Rotates bits right.", "CF OF", "logica"),
  I("test", "test a, b", "Faz a E bit a bit só para atualizar as flags, sem guardar o resultado. test rax, rax confere se é zero.", "ANDs bitwise only to update flags, discarding the result. test rax, rax checks for zero.", "SF ZF PF (CF e OF viram 0)", "logica"),
  I("cmp", "cmp a, b", "Compara a com b fazendo a − b, sem guardar o resultado. Só as flags mudam; o salto seguinte decide.", "Compares a with b by computing a − b, discarding the result. Only flags change; the next jump decides.", ARI, "desvio"),
  I("jmp", "jmp rótulo", "Pula sempre para o rótulo.", "Always jumps to the label.", "—", "desvio"),
  I("je", "je rótulo", "Pula se igual (ZF=1). Mesmo que jz.", "Jumps if equal (ZF=1). Same as jz.", "—", "desvio"),
  I("jne", "jne rótulo", "Pula se diferente (ZF=0). Mesmo que jnz.", "Jumps if not equal (ZF=0). Same as jnz.", "—", "desvio"),
  I("jz", "jz rótulo", "Pula se o resultado foi zero (ZF=1).", "Jumps if the result was zero (ZF=1).", "—", "desvio"),
  I("jnz", "jnz rótulo", "Pula se o resultado não foi zero (ZF=0).", "Jumps if the result was not zero (ZF=0).", "—", "desvio"),
  I("jl", "jl rótulo", "Pula se menor, COM sinal (SF≠OF).", "Jumps if less, SIGNED (SF≠OF).", "—", "desvio"),
  I("jle", "jle rótulo", "Pula se menor ou igual, com sinal.", "Jumps if less or equal, signed.", "—", "desvio"),
  I("jg", "jg rótulo", "Pula se maior, com sinal.", "Jumps if greater, signed.", "—", "desvio"),
  I("jge", "jge rótulo", "Pula se maior ou igual, com sinal.", "Jumps if greater or equal, signed.", "—", "desvio"),
  I("jb", "jb rótulo", "Pula se menor, SEM sinal (CF=1). Mesmo que jc.", "Jumps if below, UNSIGNED (CF=1). Same as jc.", "—", "desvio"),
  I("jbe", "jbe rótulo", "Pula se menor ou igual, sem sinal.", "Jumps if below or equal, unsigned.", "—", "desvio"),
  I("ja", "ja rótulo", "Pula se maior, sem sinal.", "Jumps if above, unsigned.", "—", "desvio"),
  I("jae", "jae rótulo", "Pula se maior ou igual, sem sinal (CF=0).", "Jumps if above or equal, unsigned (CF=0).", "—", "desvio"),
  I("js", "js rótulo", "Pula se o resultado foi negativo (SF=1).", "Jumps if the result was negative (SF=1).", "—", "desvio"),
  I("jns", "jns rótulo", "Pula se o resultado não foi negativo (SF=0).", "Jumps if the result was not negative (SF=0).", "—", "desvio"),
  I("jo", "jo rótulo", "Pula se houve estouro com sinal (OF=1).", "Jumps on signed overflow (OF=1).", "—", "desvio"),
  I("loop", "loop rótulo", "Subtrai 1 de rcx e pula se rcx ainda não for zero.", "Decrements rcx and jumps if rcx is not zero.", "—", "desvio"),
  I("sete", "sete destino8", "Guarda 1 em um registrador de 8 bits se ZF=1, senão 0. Existe uma versão para cada condição (setl, setg…).", "Stores 1 in an 8-bit register if ZF=1, else 0. There is a version per condition (setl, setg…).", "—", "desvio"),
  I("cmove", "cmove destino, origem", "Copia só se igual (ZF=1), sem precisar de salto. Existe para cada condição (cmovl, cmovg…).", "Copies only if equal (ZF=1), no jump needed. Exists per condition (cmovl, cmovg…).", "—", "desvio"),
  I("push", "push origem", "Diminui rsp em 8 e guarda o valor no topo da pilha.", "Decrements rsp by 8 and stores the value on top of the stack.", "—", "pilha"),
  I("pop", "pop destino", "Lê o topo da pilha para o destino e aumenta rsp em 8.", "Reads the top of the stack into the destination and adds 8 to rsp.", "—", "pilha"),
  I("pushfq", "pushfq", "Empilha o registrador de flags.", "Pushes the flags register.", "—", "pilha"),
  I("popfq", "popfq", "Desempilha para o registrador de flags.", "Pops into the flags register.", "todas", "pilha"),
  I("call", "call rótulo", "Empilha o endereço da próxima instrução e pula para a função.", "Pushes the next instruction's address and jumps to the function.", "—", "funcao"),
  I("ret", "ret", "Desempilha o endereço de retorno e pula para ele (volta para quem chamou).", "Pops the return address and jumps to it (back to the caller).", "—", "funcao"),
  I("leave", "leave", "Desfaz o quadro da função: mov rsp, rbp e pop rbp.", "Undoes the function frame: mov rsp, rbp then pop rbp.", "—", "funcao"),
  I("nop", "nop", "Não faz nada.", "Does nothing.", "—", "outros"),
  I("syscall", "syscall", "Chama o kernel do Linux (número em rax). Não existe no Windows.", "Calls the Linux kernel (number in rax). Not available on Windows.", "—", "outros"),
  I("int3", "int3", "Para o programa (breakpoint) quando está no depurador.", "Stops the program (breakpoint) in the debugger.", "—", "outros"),
  I("movss", "movss xmm, origem", "Copia um float de 32 bits (SSE).", "Copies a 32-bit float (SSE).", "—", "outros"),
  I("movsd", "movsd xmm, origem", "Copia um double de 64 bits (SSE).", "Copies a 64-bit double (SSE).", "—", "outros"),
  I("addsd", "addsd xmm1, xmm2", "Soma dois doubles.", "Adds two doubles.", "—", "outros"),
  I("subsd", "subsd xmm1, xmm2", "Subtrai dois doubles.", "Subtracts two doubles.", "—", "outros"),
  I("mulsd", "mulsd xmm1, xmm2", "Multiplica dois doubles.", "Multiplies two doubles.", "—", "outros"),
  I("divsd", "divsd xmm1, xmm2", "Divide dois doubles.", "Divides two doubles.", "—", "outros"),
  I("cvtsi2sd", "cvtsi2sd xmm, r64", "Converte um inteiro em double.", "Converts an integer to a double.", "—", "outros"),
  I("cvttsd2si", "cvttsd2si r64, xmm", "Converte um double em inteiro (trunca).", "Converts a double to an integer (truncates).", "—", "outros"),
  I("comisd", "comisd xmm1, xmm2", "Compara doubles e coloca o resultado em ZF/CF/PF (use ja, jb, je).", "Compares doubles and sets ZF/CF/PF (use ja, jb, je).", "ZF PF CF", "outros"),
];

const BY_OP = new Map(INSTRUCTIONS.map((i) => [i.op, i]));
export const instrOf = (op: string): Instr | undefined => BY_OP.get(op.toLowerCase());
export const MNEMONICS: string[] = [...new Set([...INSTRUCTIONS.map((i) => i.op), "jc", "jnc", "jnb", "jnae", "jna", "jnbe", "jnl", "jnge", "jng", "jnle", "jp", "jnp", "setne", "setl", "setg", "setle", "setge", "seta", "setb", "cmovne", "cmovl", "cmovg", "cmovle", "cmovge", "movabs", "stosb", "movsb", "rep", "cld", "std", "hlt", "bswap", "popcnt", "bsf", "bsr", "sqrtsd", "pxor", "paddd", "psubd", "movdqu", "movdqa", "movaps", "movups", "pshufd", "movd", "movq", "cvtsd2si", "ucomisd", "andpd", "xorps", "sqrtss", "cvtss2sd", "cvtsd2ss"])];

export const GROUP_LABEL: Record<Group, { pt: string; en: string }> = {
  dados: { pt: "Mover dados", en: "Move data" },
  aritmetica: { pt: "Aritmética", en: "Arithmetic" },
  logica: { pt: "Lógica e bits", en: "Logic and bits" },
  desvio: { pt: "Comparar e saltar", en: "Compare and jump" },
  pilha: { pt: "Pilha", en: "Stack" },
  funcao: { pt: "Funções", en: "Functions" },
  outros: { pt: "Outras", en: "Other" },
};

/* ───────────── registradores ───────────── */

const LEGACY: Record<string, [string, string, string, string]> = {
  rax: ["rax", "eax", "ax", "al"], rbx: ["rbx", "ebx", "bx", "bl"], rcx: ["rcx", "ecx", "cx", "cl"], rdx: ["rdx", "edx", "dx", "dl"],
  rsi: ["rsi", "esi", "si", "sil"], rdi: ["rdi", "edi", "di", "dil"], rbp: ["rbp", "ebp", "bp", "bpl"], rsp: ["rsp", "esp", "sp", "spl"],
};

export interface RegInfo {
  family: string;
  bits: 8 | 16 | 32 | 64;
  /** Os nomes da família do maior para o menor (ex.: rax, eax, ax, al). */
  parts: string[];
}

const REG_TABLE = new Map<string, RegInfo>();
for (const [fam, names] of Object.entries(LEGACY)) {
  const bitsOf = [64, 32, 16, 8] as const;
  const parts = [...names];
  names.forEach((n, i) => REG_TABLE.set(n, { family: fam, bits: bitsOf[i] as RegInfo["bits"], parts }));
  if (["rax", "rbx", "rcx", "rdx"].includes(fam)) {
    const hi = fam[1] + "h";
    REG_TABLE.set(hi, { family: fam, bits: 8, parts: [...names, hi] });
  }
}
for (let n = 8; n <= 15; n++) {
  const parts = [`r${n}`, `r${n}d`, `r${n}w`, `r${n}b`];
  const bitsOf = [64, 32, 16, 8] as const;
  parts.forEach((p, i) => REG_TABLE.set(p, { family: `r${n}`, bits: bitsOf[i] as RegInfo["bits"], parts }));
}
REG_TABLE.set("rip", { family: "rip", bits: 64, parts: ["rip"] });
for (let n = 0; n < 16; n++) REG_TABLE.set(`xmm${n}`, { family: `xmm${n}`, bits: 64, parts: [`xmm${n}`] });

export const regInfo = (name: string): RegInfo | undefined => REG_TABLE.get(name.toLowerCase());
export const REGISTER_NAMES: string[] = [...REG_TABLE.keys()];

/** Papel de cada registrador nas convenções de chamada (dica na tela). */
export function regRole(fam: string, lang: Lang): string | undefined {
  const pt: Record<string, string> = {
    rax: "Resultado das funções e operações de multiplicação/divisão.",
    rbx: "Uso livre. Quem usar precisa restaurar (preservado entre chamadas).",
    rcx: "Contador de laços; 4º argumento no Linux (1º no Windows).",
    rdx: "Parte alta de multiplicação/divisão; 3º argumento no Linux.",
    rsi: "2º argumento no Linux.",
    rdi: "1º argumento no Linux.",
    rbp: "Base do quadro da função. Preservado entre chamadas.",
    rsp: "Topo da pilha. push/pop/call/ret mexem nele.",
    r8: "5º argumento no Linux.",
    r9: "6º argumento no Linux.",
    rip: "Endereço da próxima instrução a executar.",
  };
  const en: Record<string, string> = {
    rax: "Function result and multiply/divide operations.",
    rbx: "General use. Whoever uses it must restore it (preserved across calls).",
    rcx: "Loop counter; 4th argument on Linux (1st on Windows).",
    rdx: "High half of multiply/divide; 3rd argument on Linux.",
    rsi: "2nd argument on Linux.",
    rdi: "1st argument on Linux.",
    rbp: "Base of the function frame. Preserved across calls.",
    rsp: "Top of the stack. push/pop/call/ret change it.",
    r8: "5th argument on Linux.",
    r9: "6th argument on Linux.",
    rip: "Address of the next instruction to run.",
  };
  const x = (lang === "pt" ? pt : en)[fam];
  if (x) return x;
  if (/^r1[2-5]$/.test(fam)) return lang === "pt" ? "Uso livre. Preservado entre chamadas." : "General use. Preserved across calls.";
  if (/^r1[01]$/.test(fam)) return lang === "pt" ? "Temporário: pode ser alterado por qualquer função." : "Scratch: any function may change it.";
  return undefined;
}

/* ───────────── flags e saltos condicionais ───────────── */

export interface Flags {
  CF: boolean;
  PF: boolean;
  AF: boolean;
  ZF: boolean;
  SF: boolean;
  DF: boolean;
  OF: boolean;
}

/** Lê os bits do registrador eflags. */
export function parseEflags(v: number | bigint): Flags {
  const n = Number(BigInt(v) & 0xfffn);
  const bit = (i: number) => ((n >> i) & 1) === 1;
  return { CF: bit(0), PF: bit(2), AF: bit(4), ZF: bit(6), SF: bit(7), DF: bit(10), OF: bit(11) };
}

const COND: Record<string, (f: Flags) => boolean> = {
  e: (f) => f.ZF, z: (f) => f.ZF,
  ne: (f) => !f.ZF, nz: (f) => !f.ZF,
  l: (f) => f.SF !== f.OF, nge: (f) => f.SF !== f.OF,
  ge: (f) => f.SF === f.OF, nl: (f) => f.SF === f.OF,
  le: (f) => f.ZF || f.SF !== f.OF, ng: (f) => f.ZF || f.SF !== f.OF,
  g: (f) => !f.ZF && f.SF === f.OF, nle: (f) => !f.ZF && f.SF === f.OF,
  b: (f) => f.CF, c: (f) => f.CF, nae: (f) => f.CF,
  ae: (f) => !f.CF, nb: (f) => !f.CF, nc: (f) => !f.CF,
  be: (f) => f.CF || f.ZF, na: (f) => f.CF || f.ZF,
  a: (f) => !f.CF && !f.ZF, nbe: (f) => !f.CF && !f.ZF,
  s: (f) => f.SF, ns: (f) => !f.SF,
  o: (f) => f.OF, no: (f) => !f.OF,
  p: (f) => f.PF, np: (f) => !f.PF,
};

export interface Jump {
  mnemonic: string;
  target: string;
  taken: boolean;
  /** Por que, em palavras ("ZF=1, então je pula"). */
  why: { pt: string; en: string };
}

const WHY: Record<string, [string, string, string, string]> = {
  e: ["ZF", "igualdade", "equal", "ZF=1"], z: ["ZF", "igualdade", "equal", "ZF=1"],
  ne: ["ZF", "diferença", "not equal", "ZF=0"], nz: ["ZF", "diferença", "not equal", "ZF=0"],
  l: ["SF,OF", "menor com sinal", "signed less", "SF≠OF"], ge: ["SF,OF", "maior ou igual com sinal", "signed greater/equal", "SF=OF"],
  le: ["ZF,SF,OF", "menor ou igual com sinal", "signed less/equal", "ZF=1 ou SF≠OF"], g: ["ZF,SF,OF", "maior com sinal", "signed greater", "ZF=0 e SF=OF"],
  b: ["CF", "menor sem sinal", "unsigned below", "CF=1"], ae: ["CF", "maior ou igual sem sinal", "unsigned above/equal", "CF=0"],
  be: ["CF,ZF", "menor ou igual sem sinal", "unsigned below/equal", "CF=1 ou ZF=1"], a: ["CF,ZF", "maior sem sinal", "unsigned above", "CF=0 e ZF=0"],
  s: ["SF", "negativo", "negative", "SF=1"], ns: ["SF", "não negativo", "not negative", "SF=0"],
  o: ["OF", "estouro", "overflow", "OF=1"], no: ["OF", "sem estouro", "no overflow", "OF=0"],
  c: ["CF", "vai-um", "carry", "CF=1"], nc: ["CF", "sem vai-um", "no carry", "CF=0"],
};

/** Dada a linha de código atual e as flags, diz se o salto será tomado. `null` quando não é um jcc/jmp. */
export function predictJump(line: string, flags: Flags): Jump | null {
  const text = line.replace(/[#;].*$/, "").replace(/^\s*[\w.$]+:\s*/, "").trim();
  const m = /^j(mp|[a-z]{1,3})\s+(\S+)/i.exec(text);
  if (!m) return null;
  const cond = (m[1] ?? "").toLowerCase();
  const target = m[2] ?? "";
  if (cond === "mp") return { mnemonic: "jmp", target, taken: true, why: { pt: "jmp sempre pula.", en: "jmp always jumps." } };
  const fn = COND[cond];
  if (!fn) return null;
  const taken = fn(flags);
  const w = WHY[cond] ?? WHY[{ z: "e", nz: "ne", nge: "l", nl: "ge", ng: "le", nle: "g", nae: "b", nb: "ae", na: "be", nbe: "a" }[cond] ?? ""];
  const op = `j${cond}`;
  const rule = w?.[3] ?? "";
  const why = {
    pt: `${op} pula quando ${rule}. Agora ${taken ? "a condição vale" : "a condição não vale"}: ${taken ? "vai pular" : "não vai pular"}.`,
    en: `${op} jumps when ${rule}. The condition ${taken ? "holds" : "does not hold"}: it ${taken ? "will jump" : "will not jump"}.`,
  };
  return { mnemonic: op, target, taken, why };
}

export const FLAG_HELP: Record<keyof Flags, { pt: string; en: string }> = {
  ZF: { pt: "Zero: o último resultado foi 0 (ou a comparação deu igual).", en: "Zero: the last result was 0 (or the compare was equal)." },
  SF: { pt: "Sinal: o último resultado foi negativo (bit mais alto = 1).", en: "Sign: the last result was negative (top bit = 1)." },
  CF: { pt: "Carry: vai-um em números sem sinal (ou o primeiro era menor no cmp).", en: "Carry: carry-out for unsigned numbers (or the first was smaller in cmp)." },
  OF: { pt: "Overflow: o resultado não coube, considerando o sinal.", en: "Overflow: the result did not fit, considering the sign." },
  PF: { pt: "Paridade: número par de bits 1 no byte baixo.", en: "Parity: even number of 1 bits in the low byte." },
  AF: { pt: "Ajuste: vai-um entre o 3º e o 4º bit (BCD).", en: "Adjust: carry between bit 3 and 4 (BCD)." },
  DF: { pt: "Direção das instruções de cadeia (movsb…). Normalmente 0.", en: "Direction of string instructions (movsb…). Normally 0." },
};

/* ───────────── utilidades de texto ───────────── */

export interface ParsedLine {
  label?: string;
  op?: string;
  operands: string[];
  comment?: string;
}

/** Divide uma linha em rótulo, mnemônico, operandos e comentário (`#`). Respeita aspas. */
export function parseLine(line: string): ParsedLine {
  let code = line;
  let comment: string | undefined;
  let q = "";
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === "\\") i++;
      else if (c === q) q = "";
    } else if (c === '"' || c === "'") q = c ?? "";
    else if (c === "#") {
      code = line.slice(0, i);
      comment = line.slice(i);
      break;
    }
  }
  let rest = code.trim();
  let label: string | undefined;
  const lm = /^([A-Za-z_.$][\w.$]*):\s*/.exec(rest);
  if (lm) {
    label = lm[1];
    rest = rest.slice(lm[0].length);
  }
  if (!rest) return { label, operands: [], comment };
  const om = /^(\S+)\s*(.*)$/.exec(rest);
  const op = om?.[1];
  const tail = om?.[2] ?? "";
  const operands: string[] = [];
  let depth = 0;
  let cur = "";
  let qq = "";
  for (const c of tail) {
    if (qq) {
      cur += c;
      if (c === qq) qq = "";
    } else if (c === '"' || c === "'") {
      qq = c;
      cur += c;
    } else if (c === "[") {
      depth++;
      cur += c;
    } else if (c === "]") {
      depth--;
      cur += c;
    } else if (c === "," && depth === 0) {
      operands.push(cur.trim());
      cur = "";
    } else cur += c;
  }
  if (cur.trim()) operands.push(cur.trim());
  return { label, op, operands, comment };
}

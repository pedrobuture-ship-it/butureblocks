// @vitest-environment node
import { execFileSync, spawnSync } from "node:child_process";
import { closeSync, mkdirSync, mkdtempSync, openSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sameOutput } from "../check";
import { ITEMS } from "../tracks";
import { val, type Item, type Program } from "../types";
import { asmNeedsCompose, composeAsm, countInstructions } from "./compose";
import { ASM_ITEMS } from "../tracks";
import { SOL } from "./solutions";

// Estes testes montam com o GCC do Linux (a biblioteca do Windows é testada pelo `cargo test` no CI).
const LINUX = process.platform === "linux";
const dir = mkdtempSync(join(tmpdir(), "cbuture-asm-learn-"));
const AS = "-Wa,-msyntax=intel,-mnaked-reg,--noexecstack,--fatal-warnings";

if (LINUX) {
  const RUNTIME = readFileSync(join(__dirname, "../../../src-tauri/runtime/rt_linux.s"), "utf8");
  mkdirSync(join(dir, "run"), { recursive: true });
  writeFileSync(join(dir, "rt.s"), RUNTIME);
  execFileSync("gcc", ["-c", AS, join(dir, "rt.s"), "-o", join(dir, "rt.o")]);
}

/** Monta e liga com as mesmas opções do app. */
function build(p: Program | null, user: string, tag: string): string {
  const files: string[] = [];
  const made = p && asmNeedsCompose(p) ? composeAsm(p, user) : user;
  if (typeof made === "string") {
    const f = join(dir, `${tag}.s`);
    writeFileSync(f, made);
    files.push(f);
  } else {
    for (const m of made) {
      const f = join(dir, `${tag}-${m.name}`);
      writeFileSync(f, m.content);
      files.push(f);
    }
  }
  const exe = join(dir, tag);
  // arquivos .c são compilados à parte (as opções de assembly Intel não valem para o C)
  const inputs = files.map((f) => {
    if (!f.endsWith(".c")) return f;
    const o = f.replace(/\.c$/, ".o");
    execFileSync("gcc", ["-c", "-g", "-O0", "-w", f, "-o", o], { stdio: ["ignore", "pipe", "pipe"] });
    return o;
  });
  execFileSync("gcc", ["-g", "-O0", "-w", "-no-pie", AS, ...inputs, join(dir, "rt.o"), "-Wl,--wrap=main", "-o", exe, "-lm"], { stdio: ["ignore", "pipe", "pipe"] });
  return exe;
}

function run(exe: string, input: string, ms = 5000): string | null {
  const f = `${exe}.in`;
  writeFileSync(f, input);
  const fd = openSync(f, "r");
  try {
    const r = spawnSync(exe, { stdio: [fd, "pipe", "pipe"], timeout: ms, cwd: join(dir, "run") });
    if (r.error) return null;
    return r.stdout.toString();
  } finally {
    closeSync(fd);
  }
}

const programs = ASM_ITEMS.filter((i): i is Program => i.kind === "program");

describe("trilhas de assembly: conteúdo", () => {
  it("ids únicos (em todos os modos) e campos obrigatórios", () => {
    const ids = ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const x of ASM_ITEMS) {
      expect(x.title.length, x.id).toBeGreaterThan(0);
      expect(x.xp, x.id).toBeGreaterThan(0);
      if (x.kind === "lesson") expect(x.body.length, x.id).toBeGreaterThan(120);
      if (x.kind === "program") {
        expect(x.brief.length, x.id).toBeGreaterThan(20);
        expect(x.hint.length, x.id).toBeGreaterThan(5);
        // exercícios de função rodam vários casos em um único teste
        expect(x.tests.length, x.id).toBeGreaterThanOrEqual(x.asm?.main ? 1 : 3);
        expect(SOL[x.id], `solução de ${x.id}`).toBeTruthy();
      }
      if (x.kind === "quiz") {
        expect(x.questions.length, x.id).toBeGreaterThanOrEqual(4);
        for (const q of x.questions) {
          expect(q.explain.length, x.id).toBeGreaterThan(5);
          if (q.type === "choice") expect(q.answer).toBeLessThan(q.options.length);
        }
      }
    }
  });
  it("conta de itens", () => {
    const by = (k: Item["kind"]) => ASM_ITEMS.filter((i) => i.kind === k).length;
    console.log(`assembly: ${ASM_ITEMS.length} itens (aulas ${by("lesson")}, exercícios ${by("program")}, quizzes ${by("quiz")})`);
    expect(ASM_ITEMS.length).toBeGreaterThan(0);
  });
});

describe.skipIf(!LINUX)("assembly: a solução de referência passa em todos os testes", () => {
  for (const p of programs) {
    it(p.id, () => {
      const exe = build(p, SOL[p.id] ?? "", p.id);
      for (const t of p.tests) {
        const input = val(t.input);
        const out = run(exe, input);
        const expected = val(t.expected);
        expect(out !== null && sameOutput(out, expected), `${p.id} entrada=${JSON.stringify(input.slice(0, 60))} esperado=${JSON.stringify(expected.slice(0, 80))} obtido=${JSON.stringify((out ?? "TIMEOUT").slice(0, 80))}`).toBe(true);
      }
      if (p.asm?.maxInsns) expect(countInstructions(SOL[p.id] ?? ""), `${p.id}: a solução tem mais instruções que o limite`).toBeLessThanOrEqual(p.asm.maxInsns);
    });
  }
});

describe.skipIf(!LINUX)("assembly: o código inicial não passa sozinho", () => {
  for (const p of programs) {
    it(p.id, () => {
      const passesAll = (() => {
        try {
          const exe = build(p, p.starter, `${p.id}-starter`);
          return p.tests.every((t) => {
            const out = run(exe, val(t.input));
            return out !== null && sameOutput(out, val(t.expected));
          });
        } catch {
          return false;
        }
      })();
      expect(passesAll, `${p.id}: o código inicial já resolve`).toBe(false);
    });
  }
});

describe.skipIf(!LINUX)("assembly: respostas numéricas dos quizzes batem com a execução real", () => {
  for (const x of ASM_ITEMS) {
    if (x.kind !== "quiz") continue;
    x.questions.forEach((q, i) => {
      if (q.type !== "num" || !q.verify) return;
      it(`${x.id} #${i + 1}`, () => {
        const src = `    .globl main\n    .data\nbuf:    .zero 64\n    .text\nmain:\n${q.verify}\n    mov rdi, rax\n    call print_int\n    xor eax, eax\n    ret\n`;
        const exe = build(null, src, `${x.id}-q${i}`);
        expect(Number(run(exe, "")?.trim())).toBe(q.answer);
      });
    });
  }
});

describe.skipIf(!LINUX)("assembly: todo exemplo ```asm das aulas monta e roda", () => {
  const blocks: { id: string; n: number; code: string }[] = [];
  for (const x of ASM_ITEMS) {
    if (x.kind !== "lesson") continue;
    const re = /```asm\n([\s\S]*?)```/g;
    let n = 0;
    for (let m = re.exec(x.body); m; m = re.exec(x.body)) blocks.push({ id: x.id, n: n++, code: m[1] ?? "" });
  }
  it("há exemplos", () => expect(blocks.length).toBeGreaterThan(8));
  for (const b of blocks) {
    it(`${b.id} #${b.n}`, () => {
      const exe = build(null, b.code, `${b.id}-ex${b.n}`);
      const f = `${exe}.in`;
      writeFileSync(f, "5\n3\n");
      const fd = openSync(f, "r");
      const r = spawnSync(exe, { stdio: [fd, "pipe", "pipe"], timeout: 5000 });
      closeSync(fd);
      expect(r.status, `${b.id}: ${r.stderr.toString()}`).toBe(0);
      expect(r.stdout.toString().length).toBeGreaterThan(0);
    });
  }
});

// Parser do Python (descida recursiva). Entende o subconjunto que o tradutor sabe levar para C
// e diz com clareza, em português ou inglês, o que ainda não é suportado.
import { PyError, type CmpOp, type Expr, type FPart, type Msg, type Param, type Pos, type Stmt } from "./ast";
import { tokenize, unescape, type Tok, type TokKind } from "./lexer";

const KEYWORDS = new Set([
  "False", "None", "True", "and", "as", "assert", "async", "await", "break", "class", "continue", "def", "del", "elif", "else",
  "except", "finally", "for", "from", "global", "if", "import", "in", "is", "lambda", "nonlocal", "not", "or", "pass", "raise",
  "return", "try", "while", "with", "yield",
]);

/** Construções que existem no Python mas ainda não no tradutor: o aviso diz o que usar no lugar. */
const UNSUPPORTED: Record<string, Msg> = {
  try: { pt: "try/except ainda não é suportado. Verifique o valor antes (por exemplo, com .isdigit()).", en: "try/except is not supported yet. Check the value first (for example with .isdigit())." },
  with: { pt: "O comando with ainda não é suportado (arquivos ainda não existem neste modo).", en: "The with statement is not supported yet (files do not exist in this mode yet)." },
  lambda: { pt: "lambda ainda não é suportado. Escreva uma função com def.", en: "lambda is not supported yet. Write a function with def." },
  yield: { pt: "Geradores (yield) ainda não são suportados.", en: "Generators (yield) are not supported yet." },
  async: { pt: "async/await não é suportado.", en: "async/await is not supported." },
  await: { pt: "async/await não é suportado.", en: "async/await is not supported." },
  nonlocal: { pt: "nonlocal não é suportado (funções dentro de funções ainda não existem).", en: "nonlocal is not supported (nested functions do not exist yet)." },
  match: { pt: "match/case ainda não é suportado. Use if/elif.", en: "match/case is not supported yet. Use if/elif." },
};

const CMP_WORDS = new Set(["in", "not", "is"]);

export function parseProgram(src: string): Stmt[] {
  return new Parser(tokenize(src), 0).program();
}

class Parser {
  private p = 0;

  constructor(
    private toks: Tok[],
    private lineBase: number,
  ) {}

  private get tok(): Tok {
    return this.toks[this.p] as Tok;
  }
  private kind(): TokKind {
    return this.tok.kind;
  }
  private peek(k = 1): Tok {
    return (this.toks[Math.min(this.p + k, this.toks.length - 1)] ?? this.tok) as Tok;
  }
  private pos(t: Tok = this.tok): Pos {
    return { line: t.line + this.lineBase, col: t.col };
  }
  private next(): Tok {
    const t = this.tok;
    if (t.kind !== "eof") this.p++;
    return t;
  }
  private isOp(s: string): boolean {
    return this.tok.kind === "op" && this.tok.text === s;
  }
  private isKw(s: string): boolean {
    return this.tok.kind === "name" && this.tok.text === s;
  }
  private fail(msg: Msg, at: Pos = this.pos(), hint?: Msg): never {
    throw new PyError(at, msg, hint);
  }
  private eatOp(s: string): boolean {
    if (this.isOp(s)) {
      this.p++;
      return true;
    }
    return false;
  }
  private eatKw(s: string): boolean {
    if (this.isKw(s)) {
      this.p++;
      return true;
    }
    return false;
  }
  private expectOp(s: string, why?: Msg): Tok {
    if (!this.isOp(s)) {
      this.fail(
        why ?? { pt: `Esperava "${s}"${this.found()}.`, en: `Expected "${s}"${this.foundEn()}.` },
        this.pos(),
      );
    }
    return this.next();
  }
  private found(): string {
    const t = this.tok;
    if (t.kind === "newline" || t.kind === "eof") return " no fim da linha";
    if (t.kind === "indent") return " (indentação inesperada)";
    return ` mas encontrei "${t.kind === "str" ? "texto" : t.text}"`;
  }
  private foundEn(): string {
    const t = this.tok;
    if (t.kind === "newline" || t.kind === "eof") return " at the end of the line";
    if (t.kind === "indent") return " (unexpected indent)";
    return ` but found "${t.kind === "str" ? "string" : t.text}"`;
  }
  private expectName(): Tok {
    if (this.tok.kind !== "name" || KEYWORDS.has(this.tok.text)) {
      this.fail({ pt: `Esperava um nome${this.found()}.`, en: `Expected a name${this.foundEn()}.` });
    }
    return this.next();
  }

  /* ───────────── comandos ───────────── */

  program(): Stmt[] {
    const out: Stmt[] = [];
    while (this.tok.kind !== "eof") {
      if (this.tok.kind === "newline") {
        this.p++;
        continue;
      }
      if (this.tok.kind === "indent") this.fail({ pt: "Indentação inesperada.", en: "Unexpected indent." });
      out.push(...this.statement());
    }
    return out;
  }

  private statement(): Stmt[] {
    const t = this.tok;
    if (t.kind === "name") {
      switch (t.text) {
        case "if":
          return [this.ifStmt()];
        case "while":
          return [this.whileStmt()];
        case "for":
          return [this.forStmt()];
        case "def":
          return [this.defStmt([])];
        case "class":
          return [this.classStmt([])];
        case "else":
        case "elif":
          this.fail({ pt: `"${t.text}" sem um "if" antes.`, en: `"${t.text}" without a matching "if".` });
          break;
        case "except":
        case "finally":
          this.fail(UNSUPPORTED.try as Msg);
          break;
        case "match":
          if (this.peek().kind !== "op" || !["=", ".", "(", ")", ",", "+", "-"].includes(this.peek().text)) {
            if (this.peek().kind === "name" || this.peek().kind === "int" || this.peek().kind === "str") this.fail(UNSUPPORTED.match as Msg);
          }
          break;
        default: {
          const u = UNSUPPORTED[t.text];
          if (u && t.text !== "match") this.fail(u);
        }
      }
    }
    if (this.isOp("@")) return [this.decorated()];
    return this.simpleLine();
  }

  /** Um ou mais comandos simples na mesma linha, separados por ";". */
  private simpleLine(): Stmt[] {
    const out: Stmt[] = [this.simple()];
    while (this.eatOp(";")) {
      if (this.tok.kind === "newline") break;
      out.push(this.simple());
    }
    if (this.tok.kind !== "newline" && this.tok.kind !== "eof") {
      this.fail({ pt: `Não entendi o que vem depois${this.found()}.`, en: `I did not understand what comes next${this.foundEn()}.` });
    }
    if (this.tok.kind === "newline") this.p++;
    return out;
  }

  private simple(): Stmt {
    const t = this.tok;
    const at = this.pos();
    if (t.kind === "name") {
      switch (t.text) {
        case "pass":
          this.p++;
          return { t: "pass", ...at };
        case "break":
          this.p++;
          return { t: "break", ...at };
        case "continue":
          this.p++;
          return { t: "continue", ...at };
        case "return": {
          this.p++;
          const value = this.atEnd() ? undefined : this.testList();
          return { t: "return", value, ...at };
        }
        case "global": {
          this.p++;
          const names = [this.expectName().text];
          while (this.eatOp(",")) names.push(this.expectName().text);
          return { t: "global", names, ...at };
        }
        case "import": {
          this.p++;
          const mods: { name: string; as?: string }[] = [];
          do {
            let name = this.expectName().text;
            while (this.eatOp(".")) name += "." + this.expectName().text;
            const as = this.eatKw("as") ? this.expectName().text : undefined;
            mods.push({ name, as });
          } while (this.eatOp(","));
          return { t: "import", mods, ...at };
        }
        case "from": {
          this.p++;
          let mod = this.expectName().text;
          while (this.eatOp(".")) mod += "." + this.expectName().text;
          if (!this.eatKw("import")) this.fail({ pt: 'Esperava "import" depois do nome do módulo.', en: 'Expected "import" after the module name.' });
          if (this.isOp("*")) this.fail({ pt: "from … import * não é suportado: liste os nomes.", en: "from … import * is not supported: list the names." });
          const names: { name: string; as?: string }[] = [];
          const paren = this.eatOp("(");
          do {
            if (paren && this.isOp(")")) break;
            const name = this.expectName().text;
            const as = this.eatKw("as") ? this.expectName().text : undefined;
            names.push({ name, as });
          } while (this.eatOp(","));
          if (paren) this.expectOp(")");
          return { t: "from", mod, names, ...at };
        }
        case "del": {
          this.p++;
          const target = this.test();
          if (target.t !== "index") this.fail({ pt: "O del só apaga um item: del lista[i] ou del dicionario[chave].", en: "del only deletes an item: del list[i] or del dict[key]." });
          return { t: "del", target, ...at };
        }
        case "assert": {
          this.p++;
          const test = this.test();
          const msg = this.eatOp(",") ? this.test() : undefined;
          return { t: "assert", test, msg, ...at };
        }
        case "raise": {
          this.p++;
          const exc = this.atEnd() ? undefined : this.test();
          if (this.isKw("from")) this.fail({ pt: '"raise … from …" não é suportado.', en: '"raise … from …" is not supported.' });
          return { t: "raise", exc, ...at };
        }
        default: {
          const u = UNSUPPORTED[t.text];
          if (u && !(t.text === "match")) this.fail(u);
        }
      }
    }
    return this.exprStatement();
  }

  private atEnd(): boolean {
    return this.tok.kind === "newline" || this.tok.kind === "eof" || this.isOp(";");
  }

  private exprStatement(): Stmt {
    const at = this.pos();
    const first = this.testList();
    if (this.isOp(":")) {
      // x: int = 5
      this.p++;
      if (first.t !== "name" && !(first.t === "attr" && first.obj.t === "name")) this.fail({ pt: "Só dá para anotar o tipo de uma variável simples ou de um campo (self.x: int = 0).", en: "Only a simple variable or a field (self.x: int = 0) can have a type annotation." }, at);
      const ann = this.test();
      const value = this.eatOp("=") ? this.testList() : undefined;
      return { t: "ann", target: first, ann, value, ...at };
    }
    if (this.tok.kind === "op") {
      const op = this.tok.text;
      if (["+=", "-=", "*=", "/=", "//=", "%=", "**=", "&=", "|=", "^=", "<<=", ">>="].includes(op)) {
        this.p++;
        this.checkTarget(first, false);
        const value = this.testList();
        return { t: "aug", target: first, op: op.slice(0, -1), value, ...at };
      }
      if (op === "=") {
        const targets: Expr[] = [first];
        let value: Expr = first;
        while (this.eatOp("=")) {
          value = this.testList();
          if (this.isOp("=")) targets.push(value);
        }
        for (const tg of targets) this.checkTarget(tg, true);
        return { t: "assign", targets, value, ...at };
      }
      if (op === ":=") this.fail({ pt: 'O operador ":=" ainda não é suportado.', en: 'The ":=" operator is not supported yet.' });
    }
    return { t: "expr", e: first, ...at };
  }

  private checkTarget(e: Expr, allowTuple: boolean): void {
    if (e.t === "name" || e.t === "index" || e.t === "attr") return;
    if (e.t === "tuple" && allowTuple) {
      for (const x of e.elts) this.checkTarget(x, false);
      return;
    }
    this.fail({ pt: "Isso não pode receber um valor: o lado esquerdo do = precisa ser uma variável ou um item de lista.", en: "That cannot be assigned to: the left side of = must be a variable or a list item." }, e);
  }

  private block(): Stmt[] {
    this.expectOp(":", { pt: `Faltou ":" no fim da linha${this.tok.kind === "newline" ? "" : this.found()}.`, en: `Missing ":" at the end of the line${this.tok.kind === "newline" ? "" : this.foundEn()}.` });
    if (this.kind() !== "newline") return this.simpleLine();
    this.p++;
    if (this.kind() !== "indent") this.fail({ pt: "Esperava um bloco indentado aqui.", en: "Expected an indented block here." });
    this.p++;
    const body: Stmt[] = [];
    while (this.kind() !== "dedent" && this.kind() !== "eof") {
      if (this.kind() === "newline") {
        this.p++;
        continue;
      }
      if (this.kind() === "indent") this.fail({ pt: "Indentação inesperada.", en: "Unexpected indent." });
      body.push(...this.statement());
    }
    if (this.kind() === "dedent") this.p++;
    return body;
  }

  private ifStmt(): Stmt {
    const at = this.pos();
    this.p++; // if / elif
    const test = this.test();
    const body = this.block();
    let orelse: Stmt[] = [];
    if (this.isKw("elif")) {
      const el = this.ifStmt() as Stmt & { t: "if" };
      el.elif = true;
      orelse = [el];
    } else if (this.isKw("else")) {
      this.p++;
      orelse = this.block();
    }
    return { t: "if", test, body, orelse, ...at };
  }

  private whileStmt(): Stmt {
    const at = this.pos();
    this.p++;
    const test = this.test();
    const body = this.block();
    if (this.isKw("else")) this.fail({ pt: "while … else ainda não é suportado.", en: "while … else is not supported yet." });
    return { t: "while", test, body, ...at };
  }

  private forStmt(): Stmt {
    const at = this.pos();
    this.p++;
    const target = this.targetList();
    if (!this.eatKw("in")) this.fail({ pt: 'Esperava "in" depois da variável do for.', en: 'Expected "in" after the for variable.' });
    const iter = this.testList();
    const body = this.block();
    if (this.isKw("else")) this.fail({ pt: "for … else ainda não é suportado.", en: "for … else is not supported yet." });
    return { t: "for", target, iter, body, ...at };
  }

  private targetList(): Expr {
    const at = this.pos();
    const first = this.targetAtom();
    if (!this.isOp(",")) return first;
    const elts = [first];
    while (this.eatOp(",")) {
      if (this.isKw("in")) break;
      elts.push(this.targetAtom());
    }
    return { t: "tuple", elts, ...at };
  }

  private targetAtom(): Expr {
    const at = this.pos();
    if (this.eatOp("(")) {
      const inner = this.targetList();
      this.expectOp(")");
      return inner;
    }
    const nm = this.expectName();
    return { t: "name", id: nm.text, ...at };
  }

  /** Decoradores aceitos: @staticmethod, @classmethod, @property, @nome.setter e @dataclass. */
  private decorated(): Stmt {
    const decos: string[] = [];
    while (this.isOp("@")) {
      this.p++;
      const at = this.pos();
      let name = this.expectName().text;
      while (this.eatOp(".")) name += "." + this.expectName().text;
      if (this.isOp("(") && name === "dataclass") {
        // @dataclass(frozen=True, order=True): só opções True/False
        this.p++;
        const opts: string[] = [];
        while (!this.isOp(")")) {
          const k = this.expectName().text;
          this.expectOp("=");
          const v = this.next().text;
          if (!["eq", "order", "frozen"].includes(k) || (v !== "True" && v !== "False")) this.fail({ pt: "O @dataclass aceita só eq=, order= e frozen= com True ou False.", en: "@dataclass only accepts eq=, order= and frozen= with True or False." }, at);
          opts.push(`${k}=${v}`);
          if (!this.eatOp(",")) break;
        }
        this.expectOp(")");
        decos.push(...opts.map((o) => `dataclass:${o}`));
      } else if (this.isOp("(")) this.fail({ pt: "Decoradores com argumentos ainda não são suportados.", en: "Decorators with arguments are not supported yet." });
      if (!["staticmethod", "classmethod", "property", "dataclass"].includes(name) && !/^[A-Za-z_]\w*\.setter$/.test(name)) {
        this.fail({ pt: `O decorador @${name} não é suportado. Os que existem: @property (e @nome.setter), @staticmethod, @classmethod e @dataclass.`, en: `The decorator @${name} is not supported. Available: @property (and @name.setter), @staticmethod, @classmethod and @dataclass.` }, at);
      }
      decos.push(name);
      if (this.kind() !== "newline") this.fail({ pt: "O decorador precisa ficar sozinho na linha.", en: "The decorator must be alone on its line." });
      this.p++;
      while (this.kind() === "newline") this.p++;
    }
    if (this.isKw("def")) return this.defStmt(decos);
    if (this.isKw("class")) return this.classStmt(decos);
    return this.fail({ pt: "Um decorador precisa vir logo antes de um def ou de uma class.", en: "A decorator must come right before a def or a class." });
  }

  private classStmt(decos: string[]): Stmt {
    const at = this.pos();
    this.p++;
    const name = this.expectName().text;
    let base: string | undefined;
    if (this.eatOp("(")) {
      if (!this.isOp(")")) {
        const b = this.expectName();
        if (b.text !== "object") base = b.text;
        if (this.isOp(",")) this.fail({ pt: "Herança múltipla não é suportada: uma classe tem uma só base.", en: "Multiple inheritance is not supported: a class has a single base." });
        if (this.isOp(".")) this.fail({ pt: "A base precisa ser o nome de uma classe do seu programa.", en: "The base must be the name of a class in your program." });
        if (this.isOp("=")) this.fail({ pt: "Argumentos de classe (como metaclass=) não são suportados.", en: "Class arguments (such as metaclass=) are not supported." });
      }
      this.expectOp(")");
    }
    const body = this.block();
    const prev = this.toks[this.p - 1] as Tok;
    return { t: "class", name, base, body, decos, endLine: Math.max(at.line, prev.line + this.lineBase), ...at };
  }

  private defStmt(decos: string[]): Stmt {
    const at = this.pos();
    this.p++;
    const name = this.expectName().text;
    this.expectOp("(");
    const params: Param[] = [];
    while (!this.isOp(")")) {
      if (this.isOp("*") || this.isOp("**")) this.fail({ pt: "Parâmetros *args e **kwargs ainda não são suportados.", en: "*args and **kwargs parameters are not supported yet." });
      const pn = this.expectName();
      const pp = this.pos(pn);
      const ann = this.eatOp(":") ? this.test() : undefined;
      const def = this.eatOp("=") ? this.test() : undefined;
      params.push({ name: pn.text, ann, def, pos: pp });
      if (!this.eatOp(",")) break;
    }
    this.expectOp(")");
    const ret = this.eatOp("->") ? this.test() : undefined;
    const body = this.block();
    // fim da função: o token anterior ao próximo comando (aproximação: a última linha do corpo)
    const prev = this.toks[this.p - 1] as Tok;
    return { t: "def", name, params, ret, body, decos, endLine: Math.max(at.line, prev.line + this.lineBase), ...at };
  }

  /* ───────────── expressões ───────────── */

  /** expr, expr, … (vira tupla se houver vírgula) */
  private testList(): Expr {
    const at = this.pos();
    const first = this.test();
    if (!this.isOp(",")) return first;
    const elts = [first];
    while (this.eatOp(",")) {
      if (this.atEnd() || this.isOp("=") || this.isOp(")") || this.isOp(":")) break;
      elts.push(this.test());
    }
    return { t: "tuple", elts, ...at };
  }

  test(): Expr {
    const at = this.pos();
    if (this.isKw("lambda")) this.fail(UNSUPPORTED.lambda as Msg);
    const a = this.orTest();
    if (this.isKw("if")) {
      this.p++;
      const test = this.orTest();
      if (!this.eatKw("else")) this.fail({ pt: 'Faltou o "else" na expressão "a if condição else b".', en: 'Missing "else" in the "a if condition else b" expression.' });
      const b = this.test();
      return { t: "ifexp", test, a, b, ...at };
    }
    return a;
  }

  private orTest(): Expr {
    const at = this.pos();
    const first = this.andTest();
    if (!this.isKw("or")) return first;
    const vals = [first];
    while (this.eatKw("or")) vals.push(this.andTest());
    return { t: "boolop", op: "or", vals, ...at };
  }

  private andTest(): Expr {
    const at = this.pos();
    const first = this.notTest();
    if (!this.isKw("and")) return first;
    const vals = [first];
    while (this.eatKw("and")) vals.push(this.notTest());
    return { t: "boolop", op: "and", vals, ...at };
  }

  private notTest(): Expr {
    const at = this.pos();
    if (this.isKw("not")) {
      this.p++;
      return { t: "unary", op: "not", e: this.notTest(), ...at };
    }
    return this.comparison();
  }

  private cmpOp(): CmpOp | null {
    const t = this.tok;
    if (t.kind === "op" && ["<", ">", "<=", ">=", "==", "!="].includes(t.text)) {
      this.p++;
      return t.text as CmpOp;
    }
    if (t.kind === "name" && CMP_WORDS.has(t.text)) {
      if (t.text === "in") {
        this.p++;
        return "in";
      }
      if (t.text === "is") {
        this.p++;
        return this.eatKw("not") ? "is not" : "is";
      }
      if (t.text === "not" && this.peek().kind === "name" && this.peek().text === "in") {
        this.p += 2;
        return "not in";
      }
    }
    return null;
  }

  private comparison(): Expr {
    const at = this.pos();
    const first = this.bitOr();
    const ops: CmpOp[] = [];
    const rest: Expr[] = [];
    for (let op = this.cmpOp(); op; op = this.cmpOp()) {
      ops.push(op);
      rest.push(this.bitOr());
    }
    return ops.length ? { t: "cmp", first, ops, rest, ...at } : first;
  }

  private binLevel(next: () => Expr, ops: string[]): Expr {
    let l = next();
    while (this.tok.kind === "op" && ops.includes(this.tok.text)) {
      const at = this.pos();
      const op = this.next().text;
      l = { t: "bin", op, l, r: next(), ...at };
    }
    return l;
  }

  private bitOr(): Expr {
    return this.binLevel(() => this.bitXor(), ["|"]);
  }
  private bitXor(): Expr {
    return this.binLevel(() => this.bitAnd(), ["^"]);
  }
  private bitAnd(): Expr {
    return this.binLevel(() => this.shift(), ["&"]);
  }
  private shift(): Expr {
    return this.binLevel(() => this.arith(), ["<<", ">>"]);
  }
  private arith(): Expr {
    return this.binLevel(() => this.term(), ["+", "-"]);
  }
  private term(): Expr {
    return this.binLevel(() => this.factor(), ["*", "/", "//", "%", "@"]);
  }

  private factor(): Expr {
    const at = this.pos();
    if (this.tok.kind === "op" && ["-", "+", "~"].includes(this.tok.text)) {
      const op = this.next().text as "-" | "+" | "~";
      return { t: "unary", op, e: this.factor(), ...at };
    }
    return this.power();
  }

  private power(): Expr {
    const at = this.pos();
    const base = this.postfix();
    if (this.isOp("**")) {
      this.p++;
      return { t: "bin", op: "**", l: base, r: this.factor(), ...at };
    }
    return base;
  }

  private postfix(): Expr {
    let e = this.atom();
    for (;;) {
      const at = this.pos();
      if (this.isOp("(")) {
        this.p++;
        const args: Expr[] = [];
        const kw: { name: string; v: Expr }[] = [];
        while (!this.isOp(")")) {
          if (this.isOp("*") || this.isOp("**")) this.fail({ pt: "Argumentos com * ou ** ainda não são suportados.", en: "Arguments with * or ** are not supported yet." });
          if (this.tok.kind === "name" && this.peek().kind === "op" && this.peek().text === "=" && !KEYWORDS.has(this.tok.text)) {
            const name = this.next().text;
            this.p++;
            kw.push({ name, v: this.test() });
          } else {
            if (kw.length) this.fail({ pt: "Argumento sem nome depois de um com nome.", en: "Positional argument after a keyword argument." });
            const a = this.test();
            // sum(x * x for x in xs): uma expressão geradora como único argumento vira uma compreensão de lista
            if (this.isKw("for")) {
              if (args.length > 0) this.fail({ pt: "Expressões geradoras só são aceitas como único argumento: sum(x for x in …).", en: "Generator expressions are only accepted as the only argument: sum(x for x in …)." });
              args.push(this.compTail(a, { line: a.line, col: a.col }));
              break;
            }
            args.push(a);
          }
          if (!this.eatOp(",")) break;
        }
        this.expectOp(")", { pt: 'Faltou fechar o parêntese ")".', en: 'Missing closing parenthesis ")".' });
        e = { t: "call", fn: e, args, kw, ...at };
      } else if (this.isOp("[")) {
        this.p++;
        const idx = this.subscript();
        this.expectOp("]", { pt: 'Faltou fechar o colchete "]".', en: 'Missing closing bracket "]".' });
        e = { t: "index", obj: e, idx, ...at };
      } else if (this.isOp(".")) {
        this.p++;
        const name = this.expectName().text;
        e = { t: "attr", obj: e, name, ...at };
      } else return e;
    }
  }

  private subscript(): Expr {
    const at = this.pos();
    let lo: Expr | undefined;
    if (!this.isOp(":")) {
      lo = this.test();
      if (this.isOp(",")) {
        // m[i, j] / tuple[int, str]: os valores separados por vírgula formam uma tupla
        const elts: Expr[] = [lo];
        while (this.eatOp(",")) {
          if (this.isOp("]")) break;
          elts.push(this.test());
        }
        return { t: "tuple", elts, ...at };
      }
      if (!this.isOp(":")) return lo;
    }
    this.p++; // :
    let hi: Expr | undefined;
    let step: Expr | undefined;
    if (!this.isOp("]") && !this.isOp(":")) hi = this.test();
    if (this.eatOp(":") && !this.isOp("]")) step = this.test();
    return { t: "slice", lo, hi, step, ...at };
  }

  private atom(): Expr {
    const t = this.tok;
    const at = this.pos();
    switch (t.kind) {
      case "int":
      case "float":
        this.p++;
        return { t: "num", v: t.text.replace(/_/g, ""), float: t.kind === "float", ...at };
      case "str":
        return this.strings();
      case "name":
        if (t.text === "True" || t.text === "False") {
          this.p++;
          return { t: "bool", v: t.text === "True", ...at };
        }
        if (t.text === "None") {
          this.p++;
          return { t: "none", ...at };
        }
        if (KEYWORDS.has(t.text)) {
          const u = UNSUPPORTED[t.text];
          if (u) this.fail(u);
          this.fail({ pt: `A palavra "${t.text}" não pode ser usada aqui${this.prevHint()}.`, en: `The word "${t.text}" cannot be used here.` });
        }
        this.p++;
        return { t: "name", id: t.text, ...at };
      case "op":
        if (t.text === "(") return this.paren();
        if (t.text === "[") return this.listDisplay();
        if (t.text === "{") return this.braceDisplay();
        if (t.text === "...") this.fail({ pt: 'O "..." (Ellipsis) não é suportado. Use pass.', en: 'The "..." (Ellipsis) is not supported. Use pass.' });
        break;
      default:
    }
    this.fail({ pt: `Esperava um valor${this.found()}.`, en: `Expected a value${this.foundEn()}.` });
  }

  private prevHint(): string {
    return "";
  }

  /** `for alvo in iterável [if cond]…`, depois de o primeiro elemento já ter sido lido. */
  /** `{}`, `{k: v, …}`, `{a, b}` e as compreensões `{k: v for …}` / `{x for …}` (viram dict([...]) e set([...])). */
  private braceDisplay(): Expr {
    const at = this.pos();
    this.p++;
    const close = { pt: 'Faltou fechar a chave "}".', en: 'Missing closing brace "}".' };
    if (this.eatOp("}")) return { t: "dict", keys: [], vals: [], ...at };
    const first = this.test();
    if (this.eatOp(":")) {
      const v0 = this.test();
      if (this.isKw("for")) {
        const comp = this.compTail({ t: "tuple", elts: [first, v0], ...at }, at);
        this.expectOp("}", close);
        return { t: "call", fn: { t: "name", id: "dict", ...at }, args: [comp], kw: [], ...at };
      }
      const keys = [first];
      const vals = [v0];
      while (this.eatOp(",")) {
        if (this.isOp("}")) break;
        keys.push(this.test());
        this.expectOp(":", { pt: 'Faltou o ":" entre a chave e o valor.', en: 'Missing ":" between the key and the value.' });
        vals.push(this.test());
      }
      this.expectOp("}", close);
      return { t: "dict", keys, vals, ...at };
    }
    if (this.isKw("for")) {
      const comp = this.compTail(first, at);
      this.expectOp("}", close);
      return { t: "call", fn: { t: "name", id: "set", ...at }, args: [comp], kw: [], ...at };
    }
    const elts = [first];
    while (this.eatOp(",")) {
      if (this.isOp("}")) break;
      elts.push(this.test());
    }
    this.expectOp("}", close);
    return { t: "set", elts, ...at };
  }

  private compTail(first: Expr, at: Pos): Expr {
    this.p++;
    const target = this.targetList();
    if (!this.eatKw("in")) this.fail({ pt: 'Esperava "in" na compreensão de lista.', en: 'Expected "in" in the list comprehension.' });
    const iter = this.orTest();
    const conds: Expr[] = [];
    while (this.isKw("if")) {
      this.p++;
      conds.push(this.orTest());
    }
    if (this.isKw("for")) this.fail({ pt: "Compreensões com dois for ainda não são suportadas. Use dois for normais.", en: "Comprehensions with two for loops are not supported yet. Use two regular for loops." });
    return { t: "listcomp", elt: first, target, iter, conds, ...at };
  }

  private paren(): Expr {
    const at = this.pos();
    this.p++;
    if (this.eatOp(")")) return { t: "tuple", elts: [], ...at };
    const first = this.test();
    if (this.isKw("for")) this.fail({ pt: "Expressões geradoras ainda não são suportadas. Use uma lista.", en: "Generator expressions are not supported yet. Use a list." });
    if (this.isOp(",")) {
      const elts = [first];
      while (this.eatOp(",")) {
        if (this.isOp(")")) break;
        elts.push(this.test());
      }
      this.expectOp(")", { pt: 'Faltou fechar o parêntese ")".', en: 'Missing closing parenthesis ")".' });
      return { t: "tuple", elts, ...at };
    }
    this.expectOp(")", { pt: 'Faltou fechar o parêntese ")".', en: 'Missing closing parenthesis ")".' });
    return first;
  }

  private listDisplay(): Expr {
    const at = this.pos();
    this.p++;
    if (this.eatOp("]")) return { t: "list", elts: [], ...at };
    const first = this.test();
    if (this.isKw("for")) {
      const comp = this.compTail(first, at);
      this.expectOp("]", { pt: 'Faltou fechar o colchete "]".', en: 'Missing closing bracket "]".' });
      return comp;
    }
    const elts = [first];
    while (this.eatOp(",")) {
      if (this.isOp("]")) break;
      elts.push(this.test());
    }
    this.expectOp("]", { pt: 'Faltou fechar o colchete "]".', en: 'Missing closing bracket "]".' });
    return { t: "list", elts, ...at };
  }

  /** Textos vizinhos ("a" "b") viram um só; se algum for f-string, o resultado é uma f-string. */
  private strings(): Expr {
    const at = this.pos();
    const parts: FPart[] = [];
    let anyF = false;
    while (this.tok.kind === "str") {
      const t = this.next();
      const tp = this.pos(t);
      if (t.bytes) this.fail({ pt: "Textos de bytes (b'…') não são suportados.", en: "Bytes strings (b'…') are not supported." }, tp);
      const body = t.body ?? "";
      if (t.f) {
        anyF = true;
        parts.push(...this.fstringParts(body, tp, !!t.raw));
      } else parts.push({ lit: t.raw ? body : unescape(body, tp) });
    }
    if (!anyF) return { t: "str", v: parts.map((x) => ("lit" in x ? x.lit : "")).join(""), ...at };
    // junta literais vizinhos
    const merged: FPart[] = [];
    for (const x of parts) {
      const last = merged[merged.length - 1];
      if ("lit" in x && last && "lit" in last) last.lit += x.lit;
      else merged.push(x);
    }
    return { t: "fstr", parts: merged, ...at };
  }

  private fstringParts(body: string, at: Pos, raw: boolean): FPart[] {
    const parts: FPart[] = [];
    let lit = "";
    const flush = (): void => {
      if (lit) parts.push({ lit: raw ? lit : unescape(lit, at) });
      lit = "";
    };
    let i = 0;
    while (i < body.length) {
      const c = body[i] as string;
      if (c === "{") {
        if (body[i + 1] === "{") {
          lit += "{";
          i += 2;
          continue;
        }
        // acha o "}" que fecha, respeitando colchetes, parênteses e textos dentro da expressão
        let depth = 0;
        let j = i + 1;
        let quote = "";
        let specAt = -1;
        let convAt = -1;
        for (; j < body.length; j++) {
          const d = body[j] as string;
          if (quote) {
            if (d === quote) quote = "";
            continue;
          }
          if (d === "'" || d === '"') quote = d;
          else if ("([{".includes(d)) depth++;
          else if (")]".includes(d)) depth--;
          else if (d === "}") {
            if (depth === 0) break;
            depth--;
          } else if (depth === 0 && d === "!" && body[j + 1] !== "=" && convAt < 0 && specAt < 0) convAt = j;
          else if (depth === 0 && d === ":" && specAt < 0) specAt = j;
        }
        if (j >= body.length) this.fail({ pt: 'Faltou fechar a chave "}" da f-string.', en: 'Missing closing brace "}" in the f-string.' }, at);
        const exprEnd = convAt >= 0 ? convAt : specAt >= 0 ? specAt : j;
        const exprSrc = body.slice(i + 1, exprEnd);
        let conv: string | undefined;
        if (convAt >= 0) conv = body.slice(convAt + 1, specAt >= 0 ? specAt : j);
        const spec = specAt >= 0 ? body.slice(specAt + 1, j) : "";
        if (spec.includes("{")) this.fail({ pt: "Chaves dentro do formato da f-string ainda não são suportadas.", en: "Braces inside an f-string format are not supported yet." }, at);
        if (!exprSrc.trim()) this.fail({ pt: "Chaves vazias na f-string: coloque uma expressão dentro.", en: "Empty braces in the f-string: put an expression inside." }, at);
        if (/=\s*$/.test(exprSrc) && !/[=!<>]=\s*$/.test(exprSrc)) this.fail({ pt: 'O formato {x=} da f-string ainda não é suportado.', en: 'The {x=} f-string format is not supported yet.' }, at);
        flush();
        const sub = new Parser(tokenize(exprSrc.trim()), at.line - 1);
        const e = sub.test();
        if (sub.tok.kind !== "newline" && sub.tok.kind !== "eof") sub.fail({ pt: "Expressão inválida dentro da f-string.", en: "Invalid expression inside the f-string." }, at);
        parts.push({ e: relocate(e, at), spec, conv });
        i = j + 1;
        continue;
      }
      if (c === "}") {
        if (body[i + 1] === "}") {
          lit += "}";
          i += 2;
          continue;
        }
        this.fail({ pt: 'Chave "}" sozinha na f-string (use "}}" para um "}" de verdade).', en: 'Single "}" in the f-string (use "}}" for a literal "}").' }, at);
      }
      lit += c;
      i++;
    }
    flush();
    return parts;
  }
}

/** As expressões de dentro de uma f-string herdam a linha do texto (a coluna exata não importa). */
function relocate(e: Expr, at: Pos): Expr {
  const walk = (x: Expr): void => {
    x.line = at.line;
    x.col = at.col;
    switch (x.t) {
      case "unary":
        walk(x.e);
        break;
      case "bin":
        walk(x.l);
        walk(x.r);
        break;
      case "boolop":
        x.vals.forEach(walk);
        break;
      case "cmp":
        walk(x.first);
        x.rest.forEach(walk);
        break;
      case "call":
        walk(x.fn);
        x.args.forEach(walk);
        x.kw.forEach((k) => walk(k.v));
        break;
      case "attr":
        walk(x.obj);
        break;
      case "index":
        walk(x.obj);
        walk(x.idx);
        break;
      case "slice":
        [x.lo, x.hi, x.step].forEach((y) => y && walk(y));
        break;
      case "list":
      case "tuple":
        x.elts.forEach(walk);
        break;
      case "ifexp":
        walk(x.test);
        walk(x.a);
        walk(x.b);
        break;
      case "listcomp":
        walk(x.elt);
        walk(x.target);
        walk(x.iter);
        x.conds.forEach(walk);
        break;
      case "fstr":
        x.parts.forEach((p) => "e" in p && walk(p.e));
        break;
      default:
    }
  };
  walk(e);
  return e;
}

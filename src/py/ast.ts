// Árvore do subconjunto de Python que o tradutor entende.

export interface Pos {
  line: number;
  col: number;
}

export interface Msg {
  pt: string;
  en: string;
}

/** Erro de tradução: mensagem nos dois idiomas, com a posição no Python. */
export class PyError extends Error {
  constructor(
    public pos: Pos,
    public msg: Msg,
    public hint?: Msg,
  ) {
    super(msg.en);
  }
}

export type CmpOp = "<" | ">" | "<=" | ">=" | "==" | "!=" | "in" | "not in" | "is" | "is not";

export type FPart = { lit: string } | { e: Expr; spec: string; conv?: string };

export type Expr = (
  | { t: "num"; v: string; float: boolean }
  | { t: "str"; v: string }
  | { t: "fstr"; parts: FPart[] }
  | { t: "bool"; v: boolean }
  | { t: "none" }
  | { t: "name"; id: string }
  | { t: "unary"; op: "-" | "+" | "not" | "~"; e: Expr }
  | { t: "bin"; op: string; l: Expr; r: Expr }
  | { t: "boolop"; op: "and" | "or"; vals: Expr[] }
  | { t: "cmp"; first: Expr; ops: CmpOp[]; rest: Expr[] }
  | { t: "call"; fn: Expr; args: Expr[]; kw: { name: string; v: Expr }[] }
  | { t: "attr"; obj: Expr; name: string }
  | { t: "index"; obj: Expr; idx: Expr }
  | { t: "slice"; lo?: Expr; hi?: Expr; step?: Expr }
  | { t: "list"; elts: Expr[] }
  | { t: "tuple"; elts: Expr[] }
  | { t: "dict"; keys: Expr[]; vals: Expr[] }
  | { t: "set"; elts: Expr[] }
  | { t: "ifexp"; test: Expr; a: Expr; b: Expr }
  | { t: "listcomp"; elt: Expr; target: Expr; iter: Expr; conds: Expr[] }
) &
  Pos;

export interface Param {
  name: string;
  ann?: Expr;
  def?: Expr;
  pos: Pos;
}

export type Stmt = (
  | { t: "expr"; e: Expr }
  | { t: "assign"; targets: Expr[]; value: Expr }
  | { t: "aug"; target: Expr; op: string; value: Expr }
  | { t: "ann"; target: Expr; ann: Expr; value?: Expr }
  | { t: "if"; test: Expr; body: Stmt[]; orelse: Stmt[]; elif?: boolean }
  | { t: "while"; test: Expr; body: Stmt[] }
  | { t: "for"; target: Expr; iter: Expr; body: Stmt[] }
  | { t: "def"; name: string; params: Param[]; ret?: Expr; body: Stmt[]; endLine: number; decos?: string[] }
  | { t: "class"; name: string; base?: string; body: Stmt[]; endLine: number; decos?: string[] }
  | { t: "return"; value?: Expr }
  | { t: "break" }
  | { t: "continue" }
  | { t: "pass" }
  | { t: "global"; names: string[] }
  | { t: "import"; mods: { name: string; as?: string }[] }
  | { t: "from"; mod: string; names: { name: string; as?: string }[] }
  | { t: "assert"; test: Expr; msg?: Expr }
  | { t: "del"; target: Expr }
  | { t: "raise"; exc?: Expr }
) &
  Pos;

// Tradutor Python → C: lê um subconjunto de Python, descobre o tipo de cada variável e escreve C legível.
// Cada linha de C sai ligada à linha de Python que a produziu (`#line`), então o depurador, os erros
// de execução e a visão de assembly falam sempre do SEU arquivo .py.
import type { CmpOp, Expr, FPart, Msg, Param, Pos, Stmt } from "./ast";
import { PyError } from "./ast";
import { parseProgram } from "./parser";
import RUNTIME from "./buture_py.h?raw";

export type Lang = "pt" | "en";

/* ───────────── tipos ───────────── */

type Prim = "int" | "float" | "bool" | "str";
/** O nome do tipo dos elementos de uma lista no C (`list_<nome>`): os quatro básicos e as listas de listas (`li` = lista de list[int]…). */
type Elem = Prim | "li" | "lf" | "lb" | "ls" | `t${string}` | `c${string}`;
/** Uma tupla é `tup:` + um código por campo: i int, f float, b bool, s str, I/F/B/S lista de int/float/bool/str. Ex.: `tup:is` = (int, str). */
export type Ty = Prim | `obj:${string}` | `tup:${string}` | `dict:${string}` | `set:${string}` | "none" | "list:int" | "list:float" | "list:bool" | "list:str" | "list:li" | "list:lf" | "list:lb" | "list:ls" | "list:?";

const isList = (t: Ty | undefined): boolean => t != null && t.startsWith("list:");
const elemOf = (t: Ty | undefined): Elem | undefined => (t && t.startsWith("list:") && t !== "list:?" ? (t.slice(5) as Elem) : undefined);
const listOf = (e: Elem | undefined): Ty => (e ? (`list:${e}` as Ty) : "list:?");
const TUP_CODE: Record<string, Ty> = { i: "int", f: "float", b: "bool", s: "str", I: "list:int", F: "list:float", B: "list:bool", S: "list:str" };
const TY_CODE: Record<string, string> = { int: "i", float: "f", bool: "b", str: "s", "list:int": "I", "list:float": "F", "list:bool": "B", "list:str": "S" };
const isTup = (t: Ty | undefined): boolean => t != null && t.startsWith("tup:");
const isDict = (t: Ty | undefined): boolean => t != null && t.startsWith("dict:");
const isSet = (t: Ty | undefined): boolean => t != null && t.startsWith("set:");
const isMap = (t: Ty | undefined): boolean => isDict(t) || isSet(t);
/** Dicionário com chaves `k` e valores `v` (nomes de elemento: int, str, li, tis…). */
const dictOf = (k: Elem, v: Elem): Ty => `dict:${k}|${v}` as Ty;
const setOf = (k: Elem): Ty => `set:${k}` as Ty;
/** O nome do elemento das chaves (dict e set) e dos valores (dict). */
const mapKey = (t: Ty): Elem => (isSet(t) ? t.slice(4) : t.slice(5).split("|")[0]) as Elem;
const dictVal = (t: Ty): Elem => t.slice(5).split("|")[1] as Elem;
/** O nome C do tipo (um conjunto é um dicionário cujo valor é bool). */
const mapC = (t: Ty): string => (isSet(t) ? `dict_${mapKey(t)}_bool` : `dict_${mapKey(t)}_${dictVal(t)}`);
/** Pode ser chave de dicionário ou item de conjunto? (números, textos e tuplas sem listas) */
const hashableElem = (e: Elem): boolean => e === "int" || e === "float" || e === "bool" || e === "str" || e.startsWith("c") || (e.startsWith("t") && !/[IFBS]/.test(e.slice(1)));
/** Os tipos dos campos de uma tupla. */
const tupFields = (t: Ty): Ty[] => [...t.slice(4)].map((c) => TUP_CODE[c] as Ty);
/** O tipo tupla com estes campos (undefined se algum campo não cabe numa tupla). */
const tupOf = (tys: (Ty | undefined)[]): Ty | undefined => {
  const codes = tys.map((t) => (t ? TY_CODE[t] : undefined));
  return codes.every((c) => c !== undefined) && codes.length >= 2 && codes.length <= 4 ? (`tup:${codes.join("")}` as Ty) : undefined;
};
const FIXED_ELEM: Record<string, Ty> = { int: "int", float: "float", bool: "bool", str: "str", li: "list:int", lf: "list:float", lb: "list:bool", ls: "list:str" };
/** O tipo de um elemento da lista, a partir do nome dele (`li` → `list[int]`, `tis` → `(int, str)`). */
const tyOfElem = (e: Elem): Ty => FIXED_ELEM[e] ?? (e.startsWith("c") ? objOf(e.slice(1)) : (`tup:${e.slice(1)}` as Ty));
/** O contrário: `int` → `int`, `list[int]` → `li`, `(int, str)` → `tis`. Undefined para o que não pode ser elemento (None, lista de lista de lista…). */
const elemNameOf = (t: Ty | undefined): Elem | undefined => {
  if (t && isObj(t) && t !== "obj:?") return `c${objName(t)}` as Elem;
  switch (t) {
    case "int":
    case "float":
    case "bool":
    case "str":
      return t;
    case "list:int":
      return "li";
    case "list:float":
      return "lf";
    case "list:bool":
      return "lb";
    case "list:str":
      return "ls";
    default:
      return t && isTup(t) ? (`t${t.slice(4)}` as Elem) : undefined;
  }
};
/* objetos: `obj:Pessoa` é um ponteiro para a struct Pessoa (pode ser NULL = None); `obj:?` é o None ainda sem classe */
const isObj = (t: Ty | undefined): boolean => t != null && t.startsWith("obj:");
const objName = (t: Ty): string => t.slice(4);
const objOf = (name: string): Ty => `obj:${name}` as Ty;
/** classe → base (preenchida pelo tradutor): serve para unify/assignable saberem quem herda de quem */
let CLASS_BASE = new Map<string, string | undefined>();
const isSubclass = (a: string, b: string): boolean => {
  for (let c: string | undefined = a, n = 0; c !== undefined && n < 64; c = CLASS_BASE.get(c), n++) if (c === b) return true;
  return false;
};
/** a classe mais próxima que as duas têm em comum (undefined se não há) */
const commonBase = (a: string, b: string): string | undefined => {
  for (let c: string | undefined = a, n = 0; c !== undefined && n < 64; c = CLASS_BASE.get(c), n++) if (isSubclass(b, c)) return c;
  return undefined;
};
const isNum = (t: Ty | undefined): boolean => t === "int" || t === "float" || t === "bool";
const isIntLike = (t: Ty | undefined): boolean => t === "int" || t === "bool";

/** Junta dois tipos: int e float viram float, bool e int viram int, lista sem tipo aceita o tipo da outra. */
function unify(a: Ty, b: Ty): Ty | null {
  if (a === b) return a;
  if (isObj(a) || isObj(b)) {
    if (!isObj(a) || !isObj(b)) return null;
    if (a === "obj:?") return b;
    if (b === "obj:?") return a;
    const c = commonBase(objName(a), objName(b));
    return c !== undefined ? objOf(c) : null;
  }
  if (isTup(a) || isTup(b)) return null;
  if ((a === "dict:?" && isDict(b)) || (b === "dict:?" && isDict(a))) return a === "dict:?" ? b : a;
  if ((a === "set:?" && isSet(b)) || (b === "set:?" && isSet(a))) return a === "set:?" ? b : a;
  if (isNum(a) && isNum(b)) return a === "float" || b === "float" ? "float" : "int";
  if (isList(a) && isList(b)) {
    if (a === "list:?") return b;
    if (b === "list:?") return a;
  }
  return null;
}

/** Dá para guardar um valor do tipo `from` numa variável do tipo `to`? */
function assignable(to: Ty, from: Ty): boolean {
  if (to === from) return true;
  if (isObj(to)) return isObj(from) && (from === "obj:?" || (to !== "obj:?" && isSubclass(objName(from), objName(to))));
  if (to === "float") return isNum(from);
  if (to === "int") return from === "bool";
  if (isList(to) && from === "list:?") return true;
  if ((isDict(to) && from === "dict:?") || (isSet(to) && from === "set:?")) return true;
  return false;
}

const TY_NAME: Record<string, string> = { int: "int", float: "float", bool: "bool", str: "str", none: "None", "obj:?": "None", "list:int": "list[int]", "list:float": "list[float]", "list:bool": "list[bool]", "list:str": "list[str]", "list:li": "list[list[int]]", "list:lf": "list[list[float]]", "list:lb": "list[list[bool]]", "list:ls": "list[list[str]]", "list:?": "list" };
const tyName = (t: Ty | undefined): string => (t ? (isObj(t) && t !== "obj:?" ? objName(t) : isDict(t) ? (t === "dict:?" ? "dict" : `dict[${tyName(tyOfElem(mapKey(t)))}, ${tyName(tyOfElem(dictVal(t)))}]`) : isSet(t) ? (t === "set:?" ? "set" : `set[${tyName(tyOfElem(mapKey(t)))}]`) : isTup(t) ? `tuple[${tupFields(t).map(tyName).join(", ")}]` : TY_NAME[t] ?? (isList(t) && elemOf(t) ? `list[${tyName(tyOfElem(elemOf(t) as Elem))}]` : t)) : "?");

const C_TYPE: Record<string, string> = {
  int: "long long",
  float: "double",
  bool: "bool",
  str: "const char *",
  none: "void",
  "list:int": "list_int *",
  "list:float": "list_float *",
  "list:bool": "list_bool *",
  "list:str": "list_str *",
  "list:li": "list_li *",
  "list:lf": "list_lf *",
  "list:lb": "list_lb *",
  "list:ls": "list_ls *",
  "list:?": "void *",
  "obj:?": "void *",
  "dict:?": "void *",
  "set:?": "void *",
};
const ZERO_T: Record<string, string> = { int: "0", float: "0.0", bool: "false", str: '""', none: "", "list:int": "NULL", "list:float": "NULL", "list:bool": "NULL", "list:str": "NULL", "list:li": "NULL", "list:lf": "NULL", "list:lb": "NULL", "list:ls": "NULL", "list:?": "NULL" };
const ctype = (t: Ty): string => (isObj(t) && t !== "obj:?" ? `${objName(t)} *` : isMap(t) && !t.endsWith(":?") ? `${mapC(t)} *` : isTup(t) ? `tup_${t.slice(4)}` : t.startsWith("list:") && t !== "list:?" ? `list_${t.slice(5)} *` : (C_TYPE[t] as string));
const zero = (t: Ty): string => (isTup(t) ? `(${ctype(t)}){0}` : t.startsWith("list:") || isMap(t) || isObj(t) ? "NULL" : (ZERO_T[t] as string));
const declare = (ty: Ty, name: string): string => (ctype(ty).endsWith("*") ? `${ctype(ty)}${name}` : `${ctype(ty)} ${name}`);

/* ───────────── resultado ───────────── */

export interface PyDiag {
  line: number;
  col: number;
  message: string;
  severity: "error" | "warning";
}

export interface PyLine {
  /** linha do Python que originou esta linha de C (null para cabeçalho e declarações) */
  py: number | null;
  text: string;
}

export interface PyResult {
  ok: boolean;
  errors: PyDiag[];
  warnings: PyDiag[];
  lines: PyLine[];
  /** C que o programa precisa antes do código dele (tipos das tuplas e as listas delas); vem depois da biblioteca. */
  prelude?: string[];
}

/* ───────────── tuplas: o C que elas precisam ───────────── */

const FIELD_C: Record<string, string> = { i: "long long", f: "double", b: "bool", s: "const char *", I: "list_int *", F: "list_float *", B: "list_bool *", S: "list_str *" };
const FIELD_LIST: Record<string, string> = { I: "int", F: "float", B: "bool", S: "str" };
const fieldEq = (c: string, a: string, b: string): string => (c === "s" ? `BT_EQ_STR(${a}, ${b})` : FIELD_LIST[c] ? `list_${FIELD_LIST[c]}_eq(${a}, ${b})` : `BT_EQ_NUM(${a}, ${b})`);
const fieldLt = (c: string, a: string, b: string): string => (c === "s" ? `BT_LT_STR(${a}, ${b})` : FIELD_LIST[c] ? `list_${FIELD_LIST[c]}_lt(${a}, ${b})` : `BT_LT_NUM(${a}, ${b})`);
const fieldPut = (c: string, a: string): string => (c === "s" ? `BT_PUT_S(${a})` : c === "i" ? `BT_PUT_LL(${a})` : c === "f" ? `BT_PUT_D(${a})` : c === "b" ? `BT_PUT_B(${a})` : `list_${FIELD_LIST[c]}_put(${a})`);

/** O C das tuplas usadas: o struct, ==, <, a impressão, e a lista de tuplas (com ordenação por chave). */
function tuplePrelude(codesUsed: Set<string>): string[] {
  const out: string[] = [];
  for (const codes of [...codesUsed].sort()) {
    const T = `tup_${codes}`;
    const N = `t${codes}`;
    const cs = [...codes];
    const fields = cs.map((c, i) => `${FIELD_C[c]} f${i};`).join(" ");
    const hashable = !/[IFBS]/.test(codes);
    out.push(`typedef struct { ${fields} } ${T};`);
    out.push(`BT_FN bool ${T}_eq(${T} a, ${T} b);`, `BT_FN bool ${T}_lt(${T} a, ${T} b);`, `BT_FN void ${T}_put(${T} a);`);
    if (hashable) out.push(`BT_FN unsigned long long ${T}_hash(${T} a);`, `BT_FN const char *${T}_repr(${T} a);`);
    out.push(`BT_LIST_DECL(${N}, ${T})`);
    for (const [y, yt] of [["int", "long long"], ["float", "double"], ["bool", "bool"], ["str", "const char *"]]) out.push(`BT_XLIST_DECL(${N}, ${T}, ${y}, ${yt})`);
    out.push("#ifndef BT_DECLS_ONLY");
    out.push(`BT_FN bool ${T}_eq(${T} a, ${T} b) { return ${cs.map((c, i) => fieldEq(c, `a.f${i}`, `b.f${i}`)).join(" && ")}; }`);
    out.push(`BT_FN bool ${T}_lt(${T} a, ${T} b) {`);
    cs.forEach((c, i) => {
      if (i < cs.length - 1) out.push(`    if (!${fieldEq(c, `a.f${i}`, `b.f${i}`)}) return ${fieldLt(c, `a.f${i}`, `b.f${i}`)};`);
      else out.push(`    return ${fieldLt(c, `a.f${i}`, `b.f${i}`)};`);
    });
    out.push("}");
    out.push(`BT_FN void ${T}_put(${T} a) {`, '    fputs("(", stdout);');
    cs.forEach((c, i) => out.push(`    ${i ? 'fputs(", ", stdout); ' : ""}${fieldPut(c, `a.f${i}`)};`));
    out.push('    fputs(")", stdout);', "}");
    if (hashable) {
      out.push(`BT_FN unsigned long long ${T}_hash(${T} a) {`, "    unsigned long long h = 1469598103934665603ULL;");
      cs.forEach((c, i) => out.push(`    h = (h ^ ${c === "s" ? "BT_HASH_STR" : c === "f" ? "BT_HASH_D" : "BT_HASH_NUM"}(a.f${i})) * 1099511628211ULL;`));
      out.push("    return h;", "}");
      const reprs = cs.map((c, k) => `${c === "s" ? "bt_repr_s" : c === "f" ? "bt_repr_d" : c === "b" ? "BT_REPR_B" : "bt_str_ll"}(a.f${k})`);
      out.push(`BT_FN const char *${T}_repr(${T} a) {`, `    return bt_join_n(${cs.length * 2 + 1}, "(", ${reprs.join(', ", ", ')}, ")");`, "}");
    }
    out.push(`#define BT_LT_${N}(a, b) ${T}_lt((a), (b))`, `#define BT_EQ_${N}(a, b) ${T}_eq((a), (b))`, `#define BT_PUT_${N}(x) ${T}_put(x)`);
    if (hashable) out.push(`#define BT_HASH_${N}(x) ${T}_hash(x)`);
    out.push(`BT_LIST_IMPL(${N}, ${T}, BT_LT_${N}, BT_EQ_${N}, BT_PUT_${N}, 0)`);
    for (const [y, yt, lt] of [["int", "long long", "BT_LT_NUM"], ["float", "double", "BT_LT_NUM"], ["bool", "bool", "BT_LT_NUM"], ["str", "const char *", "BT_LT_STR"]]) out.push(`BT_XLIST_IMPL(${N}, ${T}, ${y}, ${yt}, ${lt})`);
    out.push("#endif");
  }
  return out;
}

/** Como um elemento (int, str, li, tis…) aparece nos macros de dicionário. */
function elemInfo(el: string): { c: string; eq: string; put: string; hash: string; repr: string } {
  switch (el) {
    case "int":
      return { c: "long long", eq: "BT_EQ_NUM", put: "BT_PUT_LL", hash: "BT_HASH_NUM", repr: "bt_str_ll" };
    case "float":
      return { c: "double", eq: "BT_EQ_NUM", put: "BT_PUT_D", hash: "BT_HASH_D", repr: "bt_repr_d" };
    case "bool":
      return { c: "bool", eq: "BT_EQ_NUM", put: "BT_PUT_B", hash: "BT_HASH_NUM", repr: "BT_REPR_B" };
    case "str":
      return { c: "const char *", eq: "BT_EQ_STR", put: "BT_PUT_S", hash: "BT_HASH_STR", repr: "bt_repr_s" };
    case "li":
    case "lf":
    case "lb":
    case "ls":
      return { c: `bt_row_${el}`, eq: `BT_EQ_${el.toUpperCase()}`, put: `BT_PUT_${el.toUpperCase()}`, hash: "0", repr: "" };
    default:
      if (el.startsWith("c")) return { c: `${el.slice(1)}_ref`, eq: `BT_EQ_${el}`, put: `BT_PUT_${el}`, hash: `BT_HASH_${el}`, repr: `BT_REPR_${el}` };
      return { c: `tup_${el.slice(1)}`, eq: `BT_EQ_${el}`, put: `BT_PUT_${el}`, hash: `BT_HASH_${el}`, repr: `tup_${el.slice(1)}_repr` };
  }
}

const dictRe = (classes: string[]): RegExp => {
  const cls = classes.length ? "|c(?:" + [...classes].sort((a, b) => b.length - a.length).join("|") + ")" : "";
  return new RegExp(`\\bdict_(int|float|bool|str|t[ifbsIFBS]{2,4}${cls})_(int|float|bool|str|li|lf|lb|ls|t[ifbsIFBS]{2,4}${cls})(?![A-Za-z0-9])`, "g");
};
const TUP_RE = /\b(?:tup_|list_t)([ifbsIFBS]{2,4})(?![A-Za-z0-9])/g;

/**
 * O C de tudo que o programa precisa antes do código dele: as tuplas, os dicionários e os conjuntos usados.
 * `post` são as listas e dicionários de objetos: dependem das funções da classe, então vão depois dos protótipos.
 */
function buildPrelude(lines: PyLine[], classes: string[]): { pre: string[]; post: string[] } {
  const text = lines.map((l) => l.text).join("\n");
  const tuples = new Set<string>();
  for (const m of text.matchAll(TUP_RE)) tuples.add(m[1] as string);
  const dicts = new Map<string, [string, string]>();
  for (const m of text.matchAll(dictRe(classes))) dicts.set(`${m[1]}_${m[2]}`, [m[1] as string, m[2] as string]);
  const objLists = new Set<string>();
  if (classes.length) {
    const re = new RegExp(`\\blist_c(${[...classes].sort((a, b) => b.length - a.length).join("|")})(?![A-Za-z0-9])`, "g");
    for (const m of text.matchAll(re)) objLists.add(m[1] as string);
  }
  for (const [, [k, v]] of dicts) for (const el of [k, v]) if (el.startsWith("c")) objLists.add(el.slice(1));
  const pairCodes = (k: string, v: string): string | undefined => {
    const kc = TY_CODE[FIXED_ELEM[k] ?? ""];
    const vc = TY_CODE[FIXED_ELEM[v] ?? ""];
    return kc && vc ? kc + vc : undefined;
  };
  const usesPairs = new Set<string>();
  for (const [name, [k, v]] of dicts) {
    for (const el of [k, v]) if (el.startsWith("t")) tuples.add(el.slice(1));
    if (new RegExp(`\\bdict_${name}_(?:items|frompairs)(?![A-Za-z0-9])`).test(text)) {
      const pc = pairCodes(k, v);
      if (pc) {
        tuples.add(pc);
        usesPairs.add(name);
      }
    }
  }
  const out: string[] = [];
  const post: string[] = [];
  for (const c of classes) out.push(`typedef struct ${c} ${c};`);
  for (const c of [...objLists].sort()) out.push(`typedef ${c} *${c}_ref;  /* o ponteiro, com nome, para as listas e tabelas */`);
  out.push(...tuplePrelude(tuples));
  for (const c of [...objLists].sort()) {
    out.push(`BT_LIST_DECL(c${c}, ${c}_ref)`);
    for (const [y, yt] of [["int", "long long"], ["float", "double"], ["bool", "bool"], ["str", "const char *"]]) out.push(`BT_XLIST_DECL(c${c}, ${c}_ref, ${y}, ${yt})`);
  }
  for (const c of [...objLists].sort()) {
    post.push(`BT_LIST_IMPL(c${c}, ${c}_ref, BT_LT_c${c}, BT_EQ_c${c}, BT_PUT_c${c}, 0)`);
    for (const [y, yt, lt] of [["int", "long long", "BT_LT_NUM"], ["float", "double", "BT_LT_NUM"], ["bool", "bool", "BT_LT_NUM"], ["str", "const char *", "BT_LT_STR"]]) post.push(`BT_XLIST_IMPL(c${c}, ${c}_ref, ${y}, ${yt}, ${lt})`);
  }
  for (const [name, [k, v]] of dicts) {
    const K = elemInfo(k);
    const V = elemInfo(v);
    const N = name;
    const pc = usesPairs.has(name) ? pairCodes(k, v) : undefined;
    const objDict = k.startsWith("c") || v.startsWith("c");
    out.push(`BT_DICT_DECL(${N}, ${K.c}, ${V.c}, ${k}, ${v})`);
    if (pc) {
      out.push(`BT_FN list_t${pc} *dict_${N}_items(dict_${N} *d);`, `BT_FN dict_${N} *dict_${N}_frompairs(list_t${pc} *l);`);
    }
    const body: string[] = [];
    body.push(`BT_DICT_IMPL(${N}, ${K.c}, ${V.c}, ${k}, ${v}, ${K.hash}, ${K.eq}, ${K.repr}, ${K.put}, ${V.put}, ${V.eq})`);
    if (pc) {
      body.push(`BT_FN list_t${pc} *dict_${N}_items(dict_${N} *d) {`, `    list_t${pc} *r = list_t${pc}_new();`, "    for (long long e = 0; e < d->n; e++)", `        if (!d->dead[e]) list_t${pc}_append(r, (tup_${pc}){d->ks[e], d->vs[e]});`, "    return r;", "}");
      body.push(`BT_FN dict_${N} *dict_${N}_frompairs(list_t${pc} *l) {`, `    dict_${N} *d = dict_${N}_new();`, "    for (long long i = 0; i < l->n; i++)", `        dict_${N}_set(d, l->v[i].f0, l->v[i].f1);`, "    return d;", "}");
    }
    if (objDict) post.push(...body);
    else out.push("#ifndef BT_DECLS_ONLY", ...body, "#endif");
  }
  return { pre: out, post };
}

/* ───────────── nomes ───────────── */

const C_RESERVED = new Set(
  (
    "auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while " +
    "main bool true false NULL stdin stdout stderr errno EOF " +
    "abs labs llabs div index rindex time clock rand srand exit abort atexit system getenv malloc calloc realloc free qsort bsearch " +
    "printf scanf puts gets putchar getchar fopen fclose fread fwrite fgets fputs fprintf sprintf snprintf sscanf remove rename tmpfile " +
    "strlen strcpy strcat strcmp strstr strchr strrchr strtok strdup memcpy memset memmove memcmp " +
    "isalpha isdigit isspace isupper islower toupper tolower " +
    "sqrt pow exp log log2 log10 sin cos tan asin acos atan atan2 floor ceil round trunc fabs fmod fmin fmax hypot cbrt rint " +
    "INFINITY NAN RAND_MAX BUFSIZ j0 j1 jn y0 y1 yn gamma signal raise kill read write open close pipe sleep select link unlink"
  ).split(" "),
);

const C_KEYWORDS = new Set(("auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while bool true false NULL stdin stdout stderr errno EOF").split(" "));
const OBJ_MARK = "/*@objetos*/";
/** métodos que o Python chama sozinho (print, ==, <, +, len, if obj:) */
const IMPLICIT = new Set(["__str__", "__repr__", "__eq__", "__ne__", "__lt__", "__le__", "__gt__", "__ge__", "__add__", "__sub__", "__mul__", "__truediv__", "__floordiv__", "__mod__", "__pow__", "__radd__", "__rsub__", "__rmul__", "__neg__", "__pos__", "__len__", "__bool__", "__getitem__", "__setitem__", "__contains__", "__hash__"]);
const CMP_DUNDERS = new Set(["__eq__", "__ne__", "__lt__", "__le__", "__gt__", "__ge__"]);
const BIN_DUNDER: Record<string, string> = { "+": "add", "-": "sub", "*": "mul", "/": "truediv", "//": "floordiv", "%": "mod", "**": "pow" };
const cname = (id: string): string => (C_RESERVED.has(id) || id.startsWith("bt_") || id.startsWith("list_") || /^[0-9]/.test(id) ? `${id}_` : id);

/** Texto entre aspas em C (UTF-8 passa direto; o resto vira escape). */
function cstr(s: string): string {
  let out = '"';
  for (const ch of s) {
    const cp = ch.codePointAt(0) as number;
    if (ch === "\\") out += "\\\\";
    else if (ch === '"') out += '\\"';
    else if (ch === "\n") out += "\\n";
    else if (ch === "\t") out += "\\t";
    else if (ch === "\r") out += "\\r";
    else if (ch === "?") out += "?"; // sem trigrafos: "??/" não aparece porque "?" vem sozinho depois
    else if (cp < 0x20 || cp === 0x7f) out += "\\" + cp.toString(8).padStart(3, "0");
    else if (cp >= 0xd800 && cp <= 0xdfff) out += "�";
    else out += ch;
  }
  return out + '"';
}

const INT_MAX = 2147483647n;
const LL_MAX = 9223372036854775807n;

/* ───────────── estruturas internas ───────────── */

/** Expressão já traduzida: o C, o tipo e a precedência (para pôr parênteses só onde precisa). */
interface R {
  c: string;
  ty: Ty | undefined;
  p: number;
  /** o C sabe que isto é `long long` (para o printf) */
  ll?: boolean;
  lit?: { k: "int"; v: string } | { k: "str"; v: string } | { k: "bool"; v: boolean };
  /** `[]` ainda sem tipo de elemento */
  empty?: boolean;
  /** sem efeitos nem chamadas: pode aparecer duas vezes */
  pure?: boolean;
}

const smallLit = (x: R): boolean => x.lit?.k === "int" && Math.abs(Number(x.lit.v)) < 2 ** 31;

/** Esta conta de inteiros precisa da conferência de estouro de 64 bits? */
function needsCheck(ty: Ty, l: R, r: R, mul: boolean): boolean {
  if (ty !== "int" || l.ty === "bool" || r.ty === "bool") return false;
  if (mul) return !(smallLit(l) && smallLit(r));
  return !smallLit(l) && !smallLit(r);
}

const P = { atom: 100, post: 90, un: 80, mul: 70, add: 60, shift: 55, rel: 50, eq: 45, band: 40, bxor: 38, bor: 36, land: 30, lor: 20, cond: 10 };

const wrap = (r: R, p: number): string => (r.p < p ? `(${r.c})` : r.c);

interface FnParam {
  name: string;
  ann?: Ty;
  ty?: Ty;
  def?: Expr;
  pos: Pos;
}

interface FieldInfo {
  ty?: Ty;
  ann?: Ty;
  at: Pos;
}

interface ClassInfo {
  name: string;
  node: Stmt & { t: "class" };
  base?: ClassInfo;
  fields: Map<string, FieldInfo>;
  /** campos criados no __init__ desta classe, na ordem */
  own: string[];
  methods: Map<string, Fn>;
  /** @property: o método que lê e o que escreve (@nome.setter) */
  props: Map<string, { get?: Fn; set?: Fn }>;
  /** atributos da classe (contador = 0): viram variáveis globais do C chamadas Classe_nome */
  attrs: Map<string, { ty?: Ty; value?: Expr; ann?: Ty; at: Pos; c: string; lit: string }>;
  dataclass?: { eq: boolean; order: boolean; frozen: boolean };
}

interface Fn {
  name: string;
  /** nome para as mensagens: `soma` ou `Pessoa.aniversario` */
  label: string;
  /** nome no Python (o do def) */
  pyName: string;
  cls?: ClassInfo;
  /** o retorno veio de outra versão do método (esta só tem raise/pass) */
  stubRet?: boolean;
  /** método de instância (padrão), @staticmethod, @classmethod ou o getter/setter de uma @property */
  kind?: "method" | "static" | "class" | "get" | "set";
  /** nome do primeiro parâmetro de um @classmethod (a classe em si; não vira parâmetro no C) */
  clsParam?: string;
  node: Stmt & { t: "def" };
  params: FnParam[];
  ret?: Ty;
  retAnn?: Ty;
  called: boolean;
  scope: Scope;
}

type DeclKind = "inline" | "hoist" | "for" | "global";

interface Scope {
  fn: Fn | null;
  vars: Map<string, Ty | undefined>;
  annotated: Map<string, Ty>;
  locals: Set<string> | null;
  declKind: Map<string, DeclKind>;
  declared: Set<string>;
  overlay: Map<string, Ty | undefined>[];
}

type Unknown = { unknown: true };
const UNKNOWN: Unknown = { unknown: true };

/* ───────────── análises sobre a árvore ───────────── */

function assignedTargets(t: Expr, out: Set<string>): void {
  if (t.t === "name") out.add(t.id);
  else if (t.t === "tuple") t.elts.forEach((x) => assignedTargets(x, out));
}

/** Nomes que recebem valor dentro dos comandos (sem entrar em funções). */
function assignedNames(stmts: Stmt[], out = new Set<string>()): Set<string> {
  for (const s of stmts) {
    switch (s.t) {
      case "assign":
        s.targets.forEach((t) => assignedTargets(t, out));
        break;
      case "aug":
      case "ann":
        assignedTargets(s.target, out);
        break;
      case "for":
        assignedTargets(s.target, out);
        assignedNames(s.body, out);
        break;
      case "if":
        assignedNames(s.body, out);
        assignedNames(s.orelse, out);
        break;
      case "while":
        assignedNames(s.body, out);
        break;
      default:
    }
  }
  return out;
}

const MUTATORS = new Set(["append", "pop", "insert", "remove", "clear", "extend"]);

function walkExpr(e: Expr, f: (x: Expr) => void): void {
  f(e);
  switch (e.t) {
    case "unary":
      walkExpr(e.e, f);
      break;
    case "bin":
      walkExpr(e.l, f);
      walkExpr(e.r, f);
      break;
    case "boolop":
      e.vals.forEach((x) => walkExpr(x, f));
      break;
    case "cmp":
      walkExpr(e.first, f);
      e.rest.forEach((x) => walkExpr(x, f));
      break;
    case "call":
      walkExpr(e.fn, f);
      e.args.forEach((x) => walkExpr(x, f));
      e.kw.forEach((k) => walkExpr(k.v, f));
      break;
    case "attr":
      walkExpr(e.obj, f);
      break;
    case "index":
      walkExpr(e.obj, f);
      walkExpr(e.idx, f);
      break;
    case "slice":
      [e.lo, e.hi, e.step].forEach((x) => x && walkExpr(x, f));
      break;
    case "list":
    case "tuple":
    case "set":
      e.elts.forEach((x) => walkExpr(x, f));
      break;
    case "dict":
      e.keys.forEach((x) => walkExpr(x, f));
      e.vals.forEach((x) => walkExpr(x, f));
      break;
    case "ifexp":
      walkExpr(e.test, f);
      walkExpr(e.a, f);
      walkExpr(e.b, f);
      break;
    case "listcomp":
      walkExpr(e.elt, f);
      walkExpr(e.target, f);
      walkExpr(e.iter, f);
      e.conds.forEach((x) => walkExpr(x, f));
      break;
    case "fstr":
      e.parts.forEach((p) => "e" in p && walkExpr(p.e, f));
      break;
    default:
  }
}

/** Visita todas as expressões de um comando (e dos blocos dentro dele). */
function walkStmtExprs(s: Stmt, f: (x: Expr) => void): void {
  const w = (e: Expr | undefined): void => {
    if (e) walkExpr(e, f);
  };
  switch (s.t) {
    case "expr":
      w(s.e);
      break;
    case "assign":
      s.targets.forEach(w);
      w(s.value);
      break;
    case "aug":
      w(s.target);
      w(s.value);
      break;
    case "ann":
      w(s.target);
      w(s.value);
      break;
    case "if":
      w(s.test);
      s.body.forEach((x) => walkStmtExprs(x, f));
      s.orelse.forEach((x) => walkStmtExprs(x, f));
      break;
    case "while":
      w(s.test);
      s.body.forEach((x) => walkStmtExprs(x, f));
      break;
    case "for":
      w(s.target);
      w(s.iter);
      s.body.forEach((x) => walkStmtExprs(x, f));
      break;
    case "def":
    case "class":
      s.body.forEach((x) => walkStmtExprs(x, f));
      break;
    case "return":
      w(s.value);
      break;
    case "assert":
      w(s.test);
      w(s.msg);
      break;
    case "raise":
      w(s.exc);
      break;
    case "del":
      w(s.target);
      break;
    default:
  }
}

function bodyMutates(body: Stmt[], name: string): boolean {
  if (assignedNames(body).has(name)) return true;
  let hit = false;
  for (const s of body)
    walkStmtExprs(s, (e) => {
      if (e.t === "call" && e.fn.t === "attr" && e.fn.obj.t === "name" && e.fn.obj.id === name && MUTATORS.has(e.fn.name)) hit = true;
    });
  return hit;
}

function bodyCallsUser(body: Stmt[], userFns: Map<string, Fn>): boolean {
  let hit = false;
  for (const s of body)
    walkStmtExprs(s, (e) => {
      if (e.t === "call" && e.fn.t === "name" && userFns.has(e.fn.id)) hit = true;
    });
  return hit;
}

function hasValueReturn(stmts: Stmt[]): boolean {
  for (const s of stmts) {
    if (s.t === "return" && s.value && s.value.t !== "none") return true;
    if (s.t === "if" && (hasValueReturn(s.body) || hasValueReturn(s.orelse))) return true;
    if ((s.t === "while" || s.t === "for") && hasValueReturn(s.body)) return true;
  }
  return false;
}

/** Percorre os nomes de um corpo dizendo, para cada um, quais variáveis de `for` o cercam. */
function walkNames(stmts: Stmt[], visit: (name: string, bound: Set<string>, top: number) => void, topOf: number | null = null): void {
  const nameSet = (e: Expr, bound: Set<string>, top: number): void => {
    const skip = new Set<string>();
    walkExpr(e, (x) => {
      if (x.t === "listcomp") assignedTargets(x.target, skip);
    });
    walkExpr(e, (x) => {
      if (x.t === "name" && !skip.has(x.id)) visit(x.id, bound, top);
    });
  };
  const go = (list: Stmt[], bound: Set<string>, top: number | null): void => {
    list.forEach((s, i) => {
      const t = top ?? i;
      const ex = (e: Expr | undefined, b: Set<string> = bound): void => {
        if (e) nameSet(e, b, t);
      };
      switch (s.t) {
        case "expr":
          ex(s.e);
          break;
        case "assign":
          s.targets.forEach((x) => ex(x));
          ex(s.value);
          break;
        case "aug":
        case "ann":
          ex(s.target);
          ex(s.value);
          break;
        case "if":
          ex(s.test);
          go(s.body, bound, t);
          go(s.orelse, bound, t);
          break;
        case "while":
          ex(s.test);
          go(s.body, bound, t);
          break;
        case "for": {
          const names = new Set<string>();
          assignedTargets(s.target, names);
          const inner = new Set([...bound, ...names]);
          ex(s.iter);
          ex(s.target, inner);
          go(s.body, inner, t);
          break;
        }
        case "return":
          ex(s.value);
          break;
        case "assert":
          ex(s.test);
          ex(s.msg);
          break;
        case "raise":
          ex(s.exc);
          break;
        default:
      }
    });
  };
  go(stmts, new Set(), topOf);
}

/* ───────────── o tradutor ───────────── */

const MODULES = new Set(["math", "random", "heapq"]);

/** A última linha de código de um bloco (a chave de fechamento da função aponta para ela, para o depurador não "andar" para outra linha). */
function lastLineOf(body: Stmt[], fallback: number): number {
  const last = body[body.length - 1];
  if (!last) return fallback;
  let n = last.line;
  if (last.t === "if") n = Math.max(n, lastLineOf(last.body, n), lastLineOf(last.orelse, n));
  else if (last.t === "while" || last.t === "for") n = Math.max(n, lastLineOf(last.body, n));
  return n;
}

class Translator {
  private funcs = new Map<string, Fn>();
  private classes = new Map<string, ClassInfo>();
  /** o programa usa None (então ler um campo de um objeto confere se ele não é None) */
  private usesNone = false;
  /** variáveis tratadas como uma subclasse dentro de um if isinstance(...) */
  private narrowed: Map<string, Ty>[] = [];
  /** os nomes de todos os métodos das classes (chamar um deles pode ter efeito) */
  private userMethods = new Set<string>();
  private mod: Scope = this.newScope(null, null);
  private globalsUsed = new Set<string>();
  private modules = new Set<string>();
  private fromNames = new Map<string, { mod: string; name: string }>();
  private moduleBody: Stmt[] = [];

  private emitMode = false;
  private hoistMap = new Map<Expr, { name: string; ty: Ty }>();
  /** chamadas com efeito calculadas antes do comando, na ordem do Python (esquerda para direita) */
  private callHoist = new Map<Expr, { name: string; ty: Ty }>();
  private hoistN = 0;
  private changed = false;
  private lines: PyLine[] = [];
  private ind = 0;
  private curPy = 1;
  private lastLine = 1;
  private warnings: PyDiag[] = [];
  private warned = new Set<string>();

  constructor(
    private prog: Stmt[],
    private lang: Lang,
    src: string,
  ) {
    this.lastLine = Math.max(1, src.replace(/\n+$/, "").split("\n").length);
    CLASS_BASE = new Map();
  }

  /* ----- mensagens ----- */

  private m(pt: string, en: string): Msg {
    return { pt, en };
  }
  private fail(at: Pos, pt: string, en: string, hint?: Msg): never {
    throw new PyError(at, { pt, en }, hint);
  }
  private warn(at: Pos, pt: string, en: string): void {
    const key = `${at.line}:${pt}`;
    if (this.warned.has(key)) return;
    this.warned.add(key);
    this.warnings.push({ line: at.line, col: at.col, message: this.lang === "pt" ? pt : en, severity: "warning" });
  }
  private unknown(at: Pos, what?: string): never {
    if (!this.emitMode) throw UNKNOWN;
    this.fail(
      at,
      `Não consegui descobrir o tipo ${what ? `de "${what}"` : "desta expressão"}. Anote o tipo, por exemplo: x: int = …`,
      `I could not work out the type ${what ? `of "${what}"` : "of this expression"}. Add a type annotation, for example: x: int = …`,
    );
  }

  /* ----- escopos ----- */

  private newScope(fn: Fn | null, locals: Set<string> | null): Scope {
    return { fn, vars: new Map(), annotated: new Map(), locals, declKind: new Map(), declared: new Set(), overlay: [] };
  }

  private storeFor(sc: Scope, name: string): Map<string, Ty | undefined> {
    for (let i = sc.overlay.length - 1; i >= 0; i--) {
      const o = sc.overlay[i] as Map<string, Ty | undefined>;
      if (o.has(name)) return o;
    }
    if (sc.fn && sc.locals?.has(name)) return sc.vars;
    return this.mod.vars;
  }

  private lookup(sc: Scope, name: string): { ty: Ty | undefined } | null {
    const store = this.storeFor(sc, name);
    if (store.has(name)) return { ty: store.get(name) };
    return null;
  }

  private annotatedOf(sc: Scope, name: string): Ty | undefined {
    if (sc.fn && sc.locals?.has(name)) return sc.annotated.get(name);
    return this.mod.annotated.get(name);
  }

  private setVar(sc: Scope, name: string, ty: Ty | undefined, at: Pos, store?: Map<string, Ty | undefined>): void {
    if (ty === undefined || ty === "none") return;
    const st = store ?? this.storeFor(sc, name);
    const ann = store ? undefined : this.annotatedOf(sc, name);
    if (ann) {
      if (!assignable(ann, ty)) {
        this.fail(
          at,
          `"${name}" foi declarada como ${tyName(ann)}, mas recebe ${tyName(ty)}.`,
          `"${name}" was declared as ${tyName(ann)}, but is assigned ${tyName(ty)}.`,
        );
      }
      if (st.get(name) === undefined) {
        st.set(name, ann);
        this.changed = true;
      }
      return;
    }
    const cur = st.get(name);
    if (cur === undefined) {
      st.set(name, ty);
      this.changed = true;
      return;
    }
    const u = unify(cur, ty);
    if (u === null) {
      this.fail(
        at,
        `A variável "${name}" já era ${tyName(cur)} e agora recebe ${tyName(ty)}. Em C cada variável tem um tipo só: use outro nome para o novo valor.`,
        `The variable "${name}" was ${tyName(cur)} and now receives ${tyName(ty)}. In C each variable has one type only: use another name for the new value.`,
      );
    }
    if (u !== cur) {
      st.set(name, u);
      this.changed = true;
    }
  }

  private varTy(sc: Scope, name: string): Ty | undefined {
    return this.lookup(sc, name)?.ty;
  }

  /* ----- preparação: funções, variáveis, módulos ----- */

  private collect(): void {
    const top: Stmt[] = [];
    for (const s of this.prog) if (s.t === "class") this.registerClass(s);
    for (const ci of this.classes.values()) this.linkClass(ci);
    for (const s of this.prog) {
      if (s.t === "def") this.registerFn(s);
      else if (s.t === "class") this.registerMethods(this.classes.get(s.name) as ClassInfo);
      else top.push(s);
    }
    this.usesNone = this.scanNone();
    for (const ci of this.classes.values()) {
      for (const [k, m] of ci.methods) {
        this.userMethods.add(k);
        if (IMPLICIT.has(k)) m.called = true; // quem chama é o próprio Python: print, ==, <, +, len…
        const other = m.params[1];
        if (CMP_DUNDERS.has(k) && other && !other.ann && other.ty === undefined) other.ty = objOf(ci.name);
      }
    }
    for (const ci of this.classes.values()) this.scanFields(ci);
    // `if __name__ == "__main__":` roda como o resto do programa
    this.moduleBody = top.flatMap((s) => (this.isMainGuard(s) ? (s as Stmt & { t: "if" }).body : [s]));
    this.checkNoNestedDefs(this.moduleBody, true);
    for (const s of this.moduleBody) this.collectImports(s);
    for (const name of assignedNames(this.moduleBody)) this.mod.vars.set(name, undefined);
    for (const fn of this.funcs.values()) {
      this.checkNoNestedDefs(fn.node.body, false);
      const globalsDecl = new Set<string>();
      const scanGlobals = (list: Stmt[]): void => {
        for (const s of list) {
          if (s.t === "global") s.names.forEach((n) => globalsDecl.add(n));
          if (s.t === "if") {
            scanGlobals(s.body);
            scanGlobals(s.orelse);
          }
          if (s.t === "while" || s.t === "for") scanGlobals(s.body);
        }
      };
      scanGlobals(fn.node.body);
      const locals = new Set<string>(fn.params.map((p) => p.name));
      for (const n of assignedNames(fn.node.body)) if (!globalsDecl.has(n)) locals.add(n);
      fn.scope.locals = locals;
      for (const g of globalsDecl) {
        if (!this.mod.vars.has(g)) this.mod.vars.set(g, undefined);
        this.globalsUsed.add(g);
      }
      for (const s of fn.node.body) this.collectImports(s);
    }
    // nomes de módulo lidos dentro das funções (precisam virar variáveis globais do C)
    for (const fn of this.funcs.values()) {
      for (const s of fn.node.body) {
        walkStmtExprs(s, (e) => {
          if (e.t === "name" && !fn.scope.locals?.has(e.id) && this.mod.vars.has(e.id)) this.globalsUsed.add(e.id);
        });
      }
    }
    for (const fn of this.funcs.values()) {
      if (fn.retAnn === undefined && !hasValueReturn(fn.node.body)) fn.ret = "none";
      else if (fn.retAnn) fn.ret = fn.retAnn;
    }
    for (const fn of this.funcs.values()) this.analyzeDecls(fn.scope, fn.node.body, new Set(fn.params.map((p) => p.name)));
    this.analyzeDecls(this.mod, this.moduleBody, new Set());
  }

  private isMainGuard(s: Stmt): boolean {
    if (s.t !== "if" || s.orelse.length > 0) return false;
    const t = s.test;
    return t.t === "cmp" && t.ops.length === 1 && t.ops[0] === "==" && t.first.t === "name" && t.first.id === "__name__" && t.rest[0]?.t === "str" && t.rest[0].v === "__main__";
  }

  private checkNoNestedDefs(stmts: Stmt[], module: boolean): void {
    for (const s of stmts) {
      if (s.t === "def") {
        this.fail(s, module ? "Defina as funções no começo do arquivo, fora de if/while/for." : "Funções dentro de funções ainda não são suportadas.", module ? "Define functions at the top level of the file, outside if/while/for." : "Functions inside functions are not supported yet.");
      }
      if (s.t === "class") {
        this.fail(s, module ? "Defina as classes no começo do arquivo, fora de if/while/for." : "Classes dentro de funções ainda não são suportadas.", module ? "Define classes at the top level of the file, outside if/while/for." : "Classes inside functions are not supported yet.");
      }
      if (s.t === "if") {
        this.checkNoNestedDefs(s.body, module);
        this.checkNoNestedDefs(s.orelse, module);
      }
      if (s.t === "while" || s.t === "for") this.checkNoNestedDefs(s.body, module);
    }
  }

  private collectImports(s: Stmt): void {
    if (s.t === "import") {
      for (const m of s.mods) {
        if (!MODULES.has(m.name)) this.badModule(s, m.name);
        if (m.as && m.as !== m.name) this.fail(s, '"import … as …" ainda não é suportado para módulos.', '"import … as …" is not supported for modules yet.');
        this.modules.add(m.name);
      }
    } else if (s.t === "from") {
      if (s.mod === "typing" || s.mod === "__future__" || s.mod === "dataclasses") return; // só serve para anotações: o tradutor já as entende
      if (!MODULES.has(s.mod)) this.badModule(s, s.mod);
      this.modules.add(s.mod);
      for (const n of s.names) this.fromNames.set(n.as ?? n.name, { mod: s.mod, name: n.name });
    } else if (s.t === "if") {
      s.body.forEach((x) => this.collectImports(x));
      s.orelse.forEach((x) => this.collectImports(x));
    } else if (s.t === "while" || s.t === "for") s.body.forEach((x) => this.collectImports(x));
  }

  private badModule(at: Pos, name: string): never {
    this.fail(at, `O módulo "${name}" não está disponível neste modo. Os que existem: math, random e heapq.`, `The module "${name}" is not available in this mode. Available: math, random and heapq.`);
  }

  /** Um tipo de campo ou de elemento escrito na anotação: int, list[int], tuple[int, str]… */
  private annType(a: Expr, depth: number): Ty | undefined {
    if (a.t === "name" && ["int", "float", "str", "bool"].includes(a.id)) return a.id as Ty;
    if (a.t === "name" && this.classes.has(a.id)) return objOf(a.id);
    if (a.t === "str" && this.classes.has(a.v)) return objOf(a.v); // "Pessoa" entre aspas (referência à própria classe)
    // Pessoa | None  e  Optional[Pessoa]: todo objeto pode ser None
    if (a.t === "bin" && a.op === "|") {
      const l = a.l.t === "none" ? undefined : this.annType(a.l, depth);
      const r = a.r.t === "none" ? undefined : this.annType(a.r, depth);
      const o = l ?? r;
      if ((a.l.t === "none" || a.r.t === "none") && o && isObj(o)) return o;
      return undefined;
    }
    if (a.t === "index" && a.obj.t === "name" && a.obj.id === "Optional") {
      const o = this.annType(a.idx, depth);
      return o && isObj(o) ? o : undefined;
    }
    if (a.t === "index" && a.obj.t === "name") {
      const head = a.obj.id;
      if (["list", "List"].includes(head)) {
        if (a.idx.t === "name" && ["int", "float", "str", "bool"].includes(a.idx.id)) return listOf(a.idx.id as Elem);
        if (a.idx.t === "name" && this.classes.has(a.idx.id)) return listOf(`c${a.idx.id}` as Elem);
        if (depth > 0) return undefined;
        const inner = this.annType(a.idx, depth + 1);
        const el = elemNameOf(inner);
        return inner && el ? listOf(el) : undefined;
      }
      if (["dict", "Dict"].includes(head)) {
        if (depth > 1) return undefined;
        const parts = a.idx.t === "tuple" ? a.idx.elts : [];
        if (parts.length !== 2) return undefined;
        const k = elemNameOf(this.annType(parts[0] as Expr, 1));
        const v = elemNameOf(this.annType(parts[1] as Expr, 1));
        return k && v && hashableElem(k) ? dictOf(k, v) : undefined;
      }
      if (["set", "Set"].includes(head)) {
        if (depth > 1) return undefined;
        const k = elemNameOf(this.annType(a.idx, 1));
        return k && hashableElem(k) ? setOf(k) : undefined;
      }
      if (["tuple", "Tuple"].includes(head)) {
        const parts = a.idx.t === "tuple" ? a.idx.elts : [a.idx];
        return tupOf(parts.map((x) => this.annType(x, 1)));
      }
    }
    return undefined;
  }

  private typeFromAnn(a: Expr, what: "param" | "ret" | "var"): Ty {
    const bad = (): never =>
      this.fail(
        a,
        `Não entendi este tipo. Use int, float, str, bool, list[int], list[float], list[str], list[bool], list[list[int]], tuple[int, str], dict[str, int], set[int] ou o nome de uma classe sua (Pessoa, Pessoa | None)${what === "ret" ? ", ou None" : ""}.`,
        `I did not understand this type. Use int, float, str, bool, list[int], list[float], list[str], list[bool], list[list[int]], tuple[int, str], dict[str, int], set[int] or the name of one of your classes (Person, Person | None)${what === "ret" ? ", or None" : ""}.`,
      );
    if (a.t === "none") return what === "ret" ? "none" : bad();
    if (a.t === "str" && this.classes.has(a.v)) return objOf(a.v);
    if (a.t === "name") {
      if (["int", "float", "str", "bool"].includes(a.id)) return a.id as Ty;
      if (this.classes.has(a.id)) return objOf(a.id);
      if (a.id === "list" || a.id === "List") return "list:?";
      if (a.id === "dict" || a.id === "Dict") return "dict:?";
      if (a.id === "set" || a.id === "Set") return "set:?";
      return bad();
    }
    return this.annType(a, 0) ?? bad();
  }

  private registerFn(s: Stmt & { t: "def" }, cls?: ClassInfo, kind: "method" | "static" | "class" | "get" | "set" = "method"): void {
    const cName = cls ? `${cls.name}_${kind === "set" ? "set_" : ""}${s.name.replace(/^__(\w+)__$/, "$1")}` : s.name;
    if (this.funcs.has(cName) || this.classes.has(cName)) {
      if (cls) this.fail(s, `O método "${s.name}" já foi definido em ${cls.name}.`, `The method "${s.name}" was already defined in ${cls.name}.`);
      this.fail(s, `A função "${s.name}" já foi definida antes.`, `The function "${s.name}" was already defined.`);
    }
    if (!cls && this.classes.has(s.name)) this.fail(s, `"${s.name}" já é o nome de uma classe.`, `"${s.name}" is already the name of a class.`);
    const fn: Fn = { name: cName, label: cls ? `${cls.name}.${s.name}` : s.name, pyName: s.name, cls, node: s, params: [], called: false, scope: this.newScope(null, null), kind: cls ? kind : undefined };
    fn.scope.fn = fn;
    const seen = new Set<string>();
    (s.params as Param[]).forEach((p, i) => {
      if (seen.has(p.name)) this.fail(p.pos, `O parâmetro "${p.name}" aparece duas vezes.`, `The parameter "${p.name}" appears twice.`);
      seen.add(p.name);
      if (cls && kind === "class" && i === 0) {
        fn.clsParam = p.name;
        return;
      }
      if (cls && kind !== "static" && i === 0) {
        fn.params.push({ name: p.name, ann: objOf(cls.name), ty: objOf(cls.name), pos: p.pos });
        return;
      }
      const ann = p.ann ? this.typeFromAnn(p.ann, "param") : undefined;
      fn.params.push({ name: p.name, ann, ty: ann, def: p.def, pos: p.pos });
    });
    if (s.ret) fn.retAnn = this.typeFromAnn(s.ret, "ret");
    this.funcs.set(cName, fn);
    if (cls && (kind === "method" || kind === "static" || kind === "class")) cls.methods.set(s.name, fn);
    if (cls && kind === "get") cls.props.set(s.name, { ...(cls.props.get(s.name) ?? {}), get: fn });
    if (cls && kind === "set") cls.props.set(s.name, { ...(cls.props.get(s.name) ?? {}), set: fn });
  }

  /* ----- classes ----- */

  private registerClass(s: Stmt & { t: "class" }): void {
    if (this.classes.has(s.name)) this.fail(s, `A classe "${s.name}" já foi definida antes.`, `The class "${s.name}" was already defined.`);
    if (C_RESERVED.has(s.name) || /^(bt_|list_|dict_|tup_)/.test(s.name) || ["int", "float", "str", "bool", "list", "dict", "set", "tuple", "object"].includes(s.name)) {
      this.fail(s, `"${s.name}" não pode ser nome de classe neste modo (já existe no C ou no Python). Escolha outro nome.`, `"${s.name}" cannot be a class name in this mode (it already exists in C or Python). Choose another name.`);
    }
    this.classes.set(s.name, { name: s.name, node: s, fields: new Map(), own: [], methods: new Map(), props: new Map(), attrs: new Map() });
  }

  private linkClass(ci: ClassInfo): void {
    const b = ci.node.base;
    if (b !== undefined) {
      const base = this.classes.get(b);
      if (!base) this.fail(ci.node, `A classe "${b}" não existe: a base de "${ci.name}" precisa ser uma classe do seu programa (definida antes).`, `The class "${b}" does not exist: the base of "${ci.name}" must be a class in your program (defined earlier).`);
      ci.base = base;
      CLASS_BASE.set(ci.name, b);
      let n = 0;
      for (let c: ClassInfo | undefined = base; c; c = c.base) if (c === ci || n++ > 64) this.fail(ci.node, "Uma classe não pode herdar dela mesma.", "A class cannot inherit from itself.");
    } else CLASS_BASE.set(ci.name, undefined);
    const decos = ci.node.decos ?? [];
    if (decos.some((d) => !d.startsWith("dataclass"))) this.fail(ci.node, "Na classe só o decorador @dataclass é suportado.", "On a class only the @dataclass decorator is supported.");
    if (decos.length) {
      const has = (o: string): boolean => decos.includes(`dataclass:${o}=True`);
      ci.dataclass = { eq: !decos.includes("dataclass:eq=False"), order: has("order"), frozen: has("frozen") };
    }
  }

  private registerMethods(ci: ClassInfo): void {
    const dc = ci.dataclass;
    if (dc) this.synthDataclass(ci);
    for (const st of ci.node.body) {
      if (st.t === "def") {
        const decos = st.decos ?? [];
        const first = st.params[0] as Param | undefined;
        const setter = decos.find((d) => d.endsWith(".setter"));
        const kind: "method" | "static" | "class" | "get" | "set" = decos.includes("staticmethod") ? "static" : decos.includes("classmethod") ? "class" : decos.includes("property") ? "get" : setter ? "set" : "method";
        if (decos.length > 1 || (decos.length === 1 && kind === "method")) this.fail(st, "Use um decorador só por método (@property, @nome.setter, @staticmethod ou @classmethod).", "Use only one decorator per method (@property, @name.setter, @staticmethod or @classmethod).");
        if (kind === "set" && setter?.split(".")[0] !== st.name) this.fail(st, `O setter de uma propriedade usa o mesmo nome: @${st.name}.setter.`, `A property setter uses the same name: @${st.name}.setter.`);
        if (kind !== "static") {
          const what = kind === "class" ? "cls" : "self";
          if (!first) this.fail(st, `O método "${st.name}" precisa do parâmetro ${what} (def ${st.name}(${what})).`, `The method "${st.name}" needs the ${what} parameter (def ${st.name}(${what})).`);
          if (first.def || first.ann) this.fail(first.pos, `O primeiro parâmetro de um método é o "${what}", sem tipo nem valor padrão.`, `The first parameter of a method is "${what}", with no type or default value.`);
        }
        if (kind === "get" && st.params.length !== 1) this.fail(st, "O método de uma @property só recebe o self.", "A @property method only takes self.");
        if (kind === "set" && st.params.length !== 2) this.fail(st, "O setter recebe o self e o novo valor: def nome(self, valor).", "A setter takes self and the new value: def name(self, value).");
        if (st.name === "new" || st.name === "init") this.fail(st, `O nome de método "${st.name}" é reservado neste modo (o C usa ${ci.name}_${st.name}). Escolha outro.`, `The method name "${st.name}" is reserved in this mode (C uses ${ci.name}_${st.name}). Choose another.`);
        this.registerFn(st, ci, kind);
      } else if (st.t === "pass") continue;
      else if (st.t === "expr" && st.e.t === "str") continue;
      else if (dc && st.t === "ann" && st.target.t === "name") continue; // campo do dataclass: já virou __init__
      else if ((st.t === "assign" && st.targets.length === 1 && st.targets[0]?.t === "name") || (st.t === "ann" && st.target.t === "name" && st.value)) {
        // atributo da classe: contador = 0
        const target = (st.t === "assign" ? st.targets[0] : st.target) as Expr & { t: "name" };
        const value = st.value as Expr;
        if (ci.attrs.has(target.id) || ci.methods.has(target.id)) this.fail(st, `O nome "${target.id}" já existe na classe ${ci.name}.`, `The name "${target.id}" already exists in the class ${ci.name}.`);
        const ann = st.t === "ann" ? this.typeFromAnn(st.ann, "var") : undefined;
        const litOk = value.t === "num" || value.t === "str" || value.t === "bool" || (value.t === "unary" && value.e.t === "num");
        if (!litOk) this.fail(value, "O valor de um atributo de classe precisa ser um número, texto ou True/False escrito no código. Listas e objetos devem nascer no __init__.", "The value of a class attribute must be a number, string or True/False written in the code. Lists and objects must be created in __init__.");
        const r = this.cx(value, this.mod);
        ci.attrs.set(target.id, { ty: ann ?? r.ty, value, ann, at: target, c: `${ci.name}_${target.id}`, lit: r.c });
      } else this.fail(st, "Dentro de uma classe só há métodos (def) e atributos simples (nome = valor). Os campos de cada objeto nascem no __init__, com self.nome = valor.", "Inside a class there are only methods (def) and simple attributes (name = value). Each object's fields are created in __init__, with self.name = value.");
    }
  }

  /** @dataclass: escreve o __init__, o __repr__ e o __eq__ (e os de ordem) como se o aluno os tivesse escrito. */
  private synthDataclass(ci: ClassInfo): void {
    const dc = ci.dataclass as NonNullable<ClassInfo["dataclass"]>;
    const at: Pos = ci.node;
    const P0 = (): Pos => ({ line: at.line, col: at.col });
    const nm = (id: string): Expr => ({ t: "name", id, ...P0() });
    const attr = (o: string, name: string): Expr => ({ t: "attr", obj: nm(o), name, ...P0() });
    const hasDef = (n: string): boolean => ci.node.body.some((st) => st.t === "def" && st.name === n);
    type DcField = { name: string; ann: Expr; def?: Expr; factory?: string };
    const fields: DcField[] = [];
    for (const st of ci.node.body) {
      if (st.t !== "ann" || st.target.t !== "name") continue;
      const f: DcField = { name: st.target.id, ann: st.ann, def: st.value };
      if (st.value && st.value.t === "call" && st.value.fn.t === "name" && st.value.fn.id === "field") {
        const k = st.value.kw.find((x) => x.name === "default_factory");
        if (!k || k.v.t !== "name" || !["list", "dict", "set"].includes(k.v.id) || st.value.args.length) this.fail(st, "No @dataclass, field() só aceita default_factory=list (ou dict, set).", "In @dataclass, field() only accepts default_factory=list (or dict, set).");
        f.def = undefined;
        f.factory = k.v.id;
      }
      fields.push(f);
    }
    const body = ci.node.body;
    const defStmt = (name: string, params: Param[], stmts: Stmt[], ret?: Expr): Stmt => ({ t: "def", name, params, body: stmts, ret, endLine: at.line, decos: [], ...P0() });
    const selfP: Param = { name: "self", pos: P0() };
    if (!hasDef("__init__")) {
      const params: Param[] = [selfP, ...fields.filter((f) => !f.factory).map((f) => ({ name: f.name, ann: f.ann, def: f.def, pos: P0() }))];
      const assigns: Stmt[] = fields.map((f) => {
        const value: Expr = f.factory ? (f.factory === "list" ? { t: "list", elts: [], ...P0() } : { t: "call", fn: nm(f.factory), args: [], kw: [], ...P0() }) : nm(f.name);
        const tgt = attr("self", f.name);
        return f.factory ? ({ t: "ann", target: tgt, ann: f.ann, value, ...P0() } as Stmt) : ({ t: "assign", targets: [tgt], value, ...P0() } as Stmt);
      });
      body.push(defStmt("__init__", params, assigns.length ? assigns : [{ t: "pass", ...P0() }]));
    }
    if (!hasDef("__repr__")) {
      const parts: FPart[] = [{ lit: `${ci.name}(` }];
      fields.forEach((f, i) => {
        parts.push({ lit: `${i ? ", " : ""}${f.name}=` });
        parts.push({ e: attr("self", f.name), spec: "", conv: "r" });
      });
      parts.push({ lit: ")" });
      body.push(defStmt("__repr__", [selfP], [{ t: "return", value: { t: "fstr", parts, ...P0() }, ...P0() }]));
    }
    const other: Param = { name: "other", pos: P0() };
    const cmpOf = (op: CmpOp, a: Expr, b: Expr): Expr => ({ t: "cmp", first: a, ops: [op], rest: [b], ...P0() });
    if (dc.eq && !hasDef("__eq__") && fields.length) {
      const cmps = fields.map((f) => cmpOf("==", attr("self", f.name), attr("other", f.name)));
      const value: Expr = cmps.length === 1 ? (cmps[0] as Expr) : { t: "boolop", op: "and", vals: cmps, ...P0() };
      body.push(defStmt("__eq__", [selfP, other], [{ t: "return", value, ...P0() }]));
      if (dc.frozen && !hasDef("__hash__")) {
        const tup: Expr = fields.length === 1 ? attr("self", (fields[0] as DcField).name) : { t: "tuple", elts: fields.map((f) => attr("self", f.name)), ...P0() };
        body.push(defStmt("__hash__", [selfP], [{ t: "return", value: { t: "call", fn: nm("hash"), args: [tup], kw: [], ...P0() }, ...P0() }]));
      }
    }
    if (dc.order && fields.length) {
      const tupOfName = (o: string): Expr => (fields.length === 1 ? attr(o, (fields[0] as DcField).name) : { t: "tuple", elts: fields.map((f) => attr(o, f.name)), ...P0() });
      for (const [dn, op] of [["__lt__", "<"], ["__le__", "<="], ["__gt__", ">"], ["__ge__", ">="]] as [string, CmpOp][]) {
        if (!hasDef(dn)) body.push(defStmt(dn, [selfP, other], [{ t: "return", value: cmpOf(op, tupOfName("self"), tupOfName("other")), ...P0() }]));
      }
    }
  }

  /** Os campos de uma classe: tudo que o __init__ dela atribui a `self.campo`. */
  private scanFields(ci: ClassInfo): void {
    const init = ci.methods.get("__init__");
    if (!init) return;
    const selfName = init.params[0]?.name as string;
    const visit = (stmts: Stmt[]): void => {
      for (const s of stmts) {
        const tg: Expr[] = s.t === "assign" ? s.targets : s.t === "ann" || s.t === "aug" ? [s.target] : [];
        for (const t of tg) {
          if (t.t === "attr" && t.obj.t === "name" && t.obj.id === selfName && s.t === "aug" && this.findAttr(ci, t.name)) {
            this.fail(t, `"${t.name}" é um atributo da classe: self.${t.name} += … criaria um campo novo só deste objeto (uma armadilha do Python). Para o contador da classe use ${ci.name}.${t.name} += ….`, `"${t.name}" is a class attribute: self.${t.name} += … would create a new field just for this object (a Python pitfall). For the class counter use ${ci.name}.${t.name} += ….`);
          }
          if (t.t === "attr" && t.obj.t === "name" && t.obj.id === selfName && !ci.fields.has(t.name)) {
            const fi: FieldInfo = { at: t };
            if (s.t === "ann") fi.ann = fi.ty = this.typeFromAnn(s.ann, "var");
            ci.fields.set(t.name, fi);
            ci.own.push(t.name);
          }
        }
        if (s.t === "if") {
          visit(s.body);
          visit(s.orelse);
        } else if (s.t === "while" || s.t === "for") visit(s.body);
      }
    };
    visit(init.node.body);
  }

  /** O programa usa None em algum lugar? (liga a conferência "None não tem atributos") */
  private scanNone(): boolean {
    let hit = false;
    const seeAnn = (a: Expr | undefined): void => {
      if (!a) return;
      walkExpr(a, (x) => {
        if (x.t === "none" || (x.t === "name" && x.id === "Optional")) hit = true;
      });
    };
    const scanBody = (stmts: Stmt[]): void => {
      for (const s of stmts) {
        walkStmtExprs(s, (x) => {
          if (x.t === "none") hit = true;
        });
        if (s.t === "ann") seeAnn(s.ann);
        if (s.t === "def") {
          s.params.forEach((p) => seeAnn(p.ann));
          seeAnn(s.ret);
        }
        if (s.t === "class") scanBody(s.body);
        if (s.t === "if") {
          scanBody(s.body);
          scanBody(s.orelse);
        } else if (s.t === "while" || s.t === "for" || s.t === "def") scanBody(s.body);
      }
    };
    scanBody(this.prog);
    return hit;
  }

  private findField(ci: ClassInfo | undefined, name: string): { ci: ClassInfo; f: FieldInfo } | null {
    for (let c = ci; c; c = c.base) {
      const f = c.fields.get(name);
      if (f) return { ci: c, f };
    }
    return null;
  }

  /** `Pessoa` (a classe em si) ou o `cls` de um @classmethod. */
  private classRef(e: Expr, sc: Scope): ClassInfo | null {
    if (e.t !== "name") return null;
    if (sc.fn?.clsParam === e.id && sc.fn.cls) return sc.fn.cls;
    if (this.classes.has(e.id) && !this.lookup(sc, e.id)) return this.classes.get(e.id) as ClassInfo;
    return null;
  }

  private findProp(ci: ClassInfo | undefined, name: string): { get?: Fn; set?: Fn } | null {
    for (let c = ci; c; c = c.base) {
      const p = c.props.get(name);
      if (p) return p;
    }
    return null;
  }

  private findAttr(ci: ClassInfo | undefined, name: string): { ty?: Ty; c: string; at: Pos } | null {
    for (let c = ci; c; c = c.base) {
      const a = c.attrs.get(name);
      if (a) return a;
    }
    return null;
  }

  private findMethod(ci: ClassInfo | undefined, name: string): Fn | null {
    for (let c = ci; c; c = c.base) {
      const m = c.methods.get(name);
      if (m) return m;
    }
    return null;
  }

  /** Os campos de ponta a ponta (os da base primeiro): é a ordem na struct. */
  private allFields(ci: ClassInfo): { ci: ClassInfo; name: string }[] {
    const chain: ClassInfo[] = [];
    for (let c: ClassInfo | undefined = ci; c; c = c.base) chain.unshift(c);
    return chain.flatMap((c) => c.own.map((name) => ({ ci: c, name })));
  }

  /** Decide onde cada variável é declarada: na primeira atribuição, no cabeçalho do for ou no topo da função. */
  private analyzeDecls(sc: Scope, body: Stmt[], params: Set<string>): void {
    const names = new Set<string>();
    if (sc.fn) for (const n of sc.locals ?? []) if (!params.has(n)) names.add(n);
    for (const n of sc === this.mod ? this.mod.vars.keys() : []) names.add(n);
    for (const v of names) {
      if (sc === this.mod && this.globalsUsed.has(v)) {
        sc.declKind.set(v, "global");
        continue;
      }
      let total = 0;
      let inFor = 0;
      let firstTop = -1;
      walkNames(body, (n, bound, top) => {
        if (n !== v) return;
        total++;
        if (bound.has(v)) inFor++;
        if (firstTop < 0 || top < firstTop) firstTop = top;
      });
      if (total === 0) {
        sc.declKind.set(v, "hoist");
        continue;
      }
      if (inFor === total) {
        sc.declKind.set(v, "for");
        continue;
      }
      const first = body[firstTop];
      let inline = false;
      if (first && first.t === "assign" && first.targets.length === 1 && first.targets[0]?.t === "name" && first.targets[0].id === v && first.value.t !== "listcomp") {
        let used = false;
        walkExpr(first.value, (x) => {
          if (x.t === "name" && x.id === v) used = true;
        });
        inline = !used;
      } else if (first && first.t === "ann" && first.target.t === "name" && first.target.id === v && first.value && first.value.t !== "listcomp") {
        let used = false;
        walkExpr(first.value, (x) => {
          if (x.t === "name" && x.id === v) used = true;
        });
        inline = !used;
      }
      sc.declKind.set(v, inline ? "inline" : "hoist");
    }
  }

  /* ----- saída ----- */

  private emit(text: string, py?: number | null): void {
    this.lines.push({ py: py === undefined ? this.curPy : py, text: "    ".repeat(this.ind) + text });
  }

  /* ----- programa ----- */

  run(): PyResult {
    this.collect();
    // inferência: roda o gerador até os tipos pararem de mudar
    this.emitMode = false;
    for (let pass = 0; pass < 12; pass++) {
      this.changed = false;
      this.genAll();
      if (!this.changed) break;
    }
    this.finalizeTypes();
    this.emitMode = true;
    this.genAll();
    const { pre: prelude, post } = buildPrelude(this.lines, [...this.classes.keys()]);
    this.fillObjBlock(post);
    if (prelude.length) {
      const tuples = prelude.filter((l) => l.startsWith("typedef struct {")).map((l) => /\} (tup_\w+);/.exec(l)?.[1] ?? "");
      const dicts = prelude.filter((l) => l.startsWith("BT_DICT_DECL(")).map((l) => `dict_${/^BT_DICT_DECL\((\w+),/.exec(l)?.[1] ?? ""}`);
      if (tuples.length) this.lines.unshift({ py: null, text: `/* tuplas viram structs: ${tuples.join(", ")} (campos f0, f1…) */` });
      if (dicts.length) this.lines.unshift({ py: null, text: `/* dicionários e conjuntos viram tabelas de espalhamento: ${dicts.join(", ")} */` });
    }
    return { ok: true, errors: [], warnings: this.warnings, lines: this.lines, prelude };
  }

  private finalizeTypes(): void {
    // parâmetros de funções nunca chamadas ganham int; só depois disso dá para inferir o que elas devolvem
    let assumed = false;
    for (const fn of this.funcs.values()) {
      for (const p of fn.params) {
        if (p.ty === undefined && !fn.called) {
          p.ty = "int";
          assumed = true;
          this.warn(p.pos, `O tipo de "${p.name}" foi assumido como int porque a função "${fn.label}" nunca é chamada. Anote o tipo: ${p.name}: int.`, `The type of "${p.name}" was assumed to be int because "${fn.label}" is never called. Annotate it: ${p.name}: int.`);
        }
      }
    }
    if (assumed) {
      for (let pass = 0; pass < 12; pass++) {
        this.changed = false;
        this.genAll();
        if (!this.changed) break;
      }
    }
    for (const fn of this.funcs.values()) if (fn.ret === undefined && !fn.called) fn.ret = "int";
  }

  private genAll(): void {
    this.lines = [];
    this.ind = 0;
    this.callHoist.clear();
    for (const fn of this.funcs.values()) fn.scope.declared = new Set();
    this.mod.declared = new Set();
    this.syncOverrides();
    // structs das classes
    const hier = [...this.classes.values()].filter((c) => this.isHier(c));
    if (hier.length) this.emit(`enum { ${hier.map((c, i) => `CLS_${c.name}${i === 0 ? " = 0" : ""}`).join(", ")} };  /* qual é a classe de verdade de cada objeto */`, hier[0]?.node.line);
    for (const ci of this.classes.values()) this.genStruct(ci);
    // atributos de classe
    for (const ci of this.classes.values()) {
      for (const a of ci.attrs.values()) {
        const ty = a.ty as Ty;
        this.emit(`${declare(ty, a.c)} = ${a.lit};`, a.at.line);
      }
    }
    // globais
    for (const name of this.globalsUsed) {
      const ty = this.mod.vars.get(name);
      if (ty === undefined) {
        if (this.emitMode) this.fail(this.firstUse(name), `Não consegui descobrir o tipo da variável global "${name}".`, `I could not work out the type of the global variable "${name}".`);
        continue;
      }
      this.checkConcrete(ty, name, this.firstUse(name));
      this.emit(`${declare(ty, cname(name))};`, null);
    }
    // protótipos
    for (const ci of this.classes.values()) {
      const sig = this.ctorSignature(ci);
      if (sig) this.emit(`${sig};`, ci.node.line);
    }
    for (const fn of this.funcs.values()) {
      const sig = this.signature(fn);
      if (sig) this.emit(`${sig};`, fn.node.line);
    }
    if (this.classes.size) this.emit(OBJ_MARK, null);
    for (const ci of this.classes.values()) this.genCtor(ci);
    for (const fn of this.funcs.values()) this.genFunc(fn);
    this.genMain();
  }

  /* ----- objetos: struct, construtor, texto ----- */

  /** O nome do campo no C (as palavras do C ganham um _ no fim). */
  private fieldC(name: string): string {
    return C_KEYWORDS.has(name) ? `${name}_` : name;
  }

  private genStruct(ci: ClassInfo): void {
    const fs = this.allFields(ci);
    this.emit(`struct ${ci.name} {`, ci.node.line);
    this.ind++;
    if (this.isHier(ci)) this.emit("int _cls;  /* a classe de verdade deste objeto */", ci.node.line);
    else if (fs.length === 0) this.emit("char unused;  /* uma classe sem campos */", ci.node.line);
    for (const { ci: owner, name } of fs) {
      const info = owner.fields.get(name) as FieldInfo;
      if (info.ty === undefined) {
        if (!this.emitMode) continue;
        this.fail(info.at, `Não consegui descobrir o tipo do campo "${name}" de ${owner.name}. Anote no __init__: self.${name}: int = …`, `I could not work out the type of the field "${name}" of ${owner.name}. Annotate it in __init__: self.${name}: int = …`);
      }
      this.checkConcrete(info.ty, `self.${name}`, info.at);
      this.emit(`${declare(info.ty, this.fieldC(name))};`, info.at.line);
    }
    this.ind--;
    this.emit("};", ci.node.line);
  }

  private ctorSignature(ci: ClassInfo): string | null {
    const init = this.findMethod(ci, "__init__");
    const ps: string[] = [];
    for (const p of init ? init.params.slice(1) : []) {
      if (p.ty === undefined) return null;
      ps.push(declare(p.ty, cname(p.name)));
    }
    return `${ci.name} *${ci.name}_new(${ps.length ? ps.join(", ") : "void"})`;
  }

  private genCtor(ci: ClassInfo): void {
    const sig = this.ctorSignature(ci);
    if (!sig) return;
    const init = this.findMethod(ci, "__init__");
    this.curPy = ci.node.line;
    this.emit(`${sig} {`, ci.node.line);
    this.ind++;
    this.emit(`${ci.name} *self = (${ci.name} *)bt_new(sizeof(${ci.name}));`, ci.node.line);
    if (this.isHier(ci)) this.emit(`self->_cls = CLS_${ci.name};`, ci.node.line);
    if (init) {
      const cast = init.cls === ci ? "self" : `(${init.cls?.name} *)self`;
      this.emit(`${cname(init.name)}(${[cast, ...init.params.slice(1).map((p) => cname(p.name))].join(", ")});`, ci.node.line);
    }
    this.emit("return self;", ci.node.line);
    this.ind--;
    this.emit("}", ci.node.line);
  }

  private rootOf(ci: ClassInfo): ClassInfo {
    let c = ci;
    while (c.base) c = c.base;
    return c;
  }

  /** O texto dos auxiliares que dependem de despachantes (para saber quais gerar). */
  private objHelperText(): string {
    const parts: string[] = [];
    for (const ci of this.classes.values()) {
      for (const n of ["__repr__", "__str__", "__eq__", "__lt__", "__bool__", "__len__"]) {
        const m = this.findMethod(ci, n);
        if (m && this.isVirtual(ci, m)) parts.push(`${cname(m.name)}_virtual`);
      }
    }
    return parts.join("\n");
  }

  /** Substitui a marca pelo C que faz objetos funcionarem em print, listas e dicionários. */
  private fillObjBlock(post: string[]): void {
    const at = this.lines.findIndex((l) => l.text === OBJ_MARK);
    if (at < 0) return;
    const text = this.lines.map((l) => l.text).join("\n");
    for (const ci of this.classes.values()) {
      if (this.findMethod(ci, "__lt__")) continue;
      const re = new RegExp(`\\blist_c${ci.name}_(?:sort|sorted|min|max|heappush|heappop|heapify|best_\\w+)\\(`);
      const hit = this.lines.find((l) => re.test(l.text));
      if (hit) this.fail({ line: hit.py ?? 1, col: 1 }, `Para ordenar ou achar o menor/maior dos objetos ${ci.name}, a classe precisa do método __lt__(self, outro) (ou use key= com uma função).`, `To sort or find the smallest/largest of the ${ci.name} objects, the class needs a __lt__(self, other) method (or use key= with a function).`);
    }
    const out: string[] = [];
    const used = (re: string): boolean => new RegExp(`\\b${re}(?![A-Za-z0-9])`).test(text) || post.some((l) => new RegExp(`\\b${re}(?![A-Za-z0-9])`).test(l));
    // despachantes: precisam existir antes de quem os usa (os auxiliares abaixo e os métodos)
    out.push(...this.virtualDispatchers(text + "\n" + this.objHelperText()));
    for (const ci of this.classes.values()) {
      const N = ci.name;
      if (used(`${N}_isinstance`)) {
        const ids = [ci, ...this.descendants(ci)].map((c) => `p->_cls == CLS_${c.name}`);
        out.push(`static bool ${N}_isinstance(${this.rootOf(ci).name} *p) {`, `    return p != NULL && (${ids.join(" || ")});`, "}");
      }
      if (used(`${N}_class_name`)) {
        out.push(`static const char *${N}_class_name(${N} *p) {`, "    switch (p->_cls) {");
        for (const c of [ci, ...this.descendants(ci)]) out.push(`    case CLS_${c.name}: return ${cstr(c.name)};`);
        out.push('    }', '    return "";', "}");
      }
    }
    for (const ci of this.classes.values()) {
      const N = ci.name;
      const repr = this.findMethod(ci, "__repr__");
      const str = this.findMethod(ci, "__str__");
      const anyMacro = used(`BT_(?:EQ|LT|PUT|REPR|HASH)_c${N}`);
      const wantRepr = anyMacro || used(`${N}_repr_of`) || used(`${N}_str_of`);
      const wantStr = used(`${N}_str_of`);
      if (wantRepr || wantStr) {
        out.push(`static const char *${N}_repr_of(${N} *p) {`);
        out.push("    if (p == NULL) return \"None\";");
        out.push(repr ? `    return ${this.objCall(ci, repr, "p")};` : `    return bt_default_repr(${cstr(N)}, p);`);
        out.push("}");
      }
      if (used(`${N}_truth`)) {
        const bm = this.findMethod(ci, "__bool__");
        const lm = bm ? null : this.findMethod(ci, "__len__");
        out.push(`static bool ${N}_truth(${N} *p) {`);
        out.push(`    return p != NULL && ${bm ? this.objCall(ci, bm, "p") : `${this.objCall(ci, lm as Fn, "p")} != 0`};`);
        out.push("}");
      }
      if (wantStr) {
        out.push(`static const char *${N}_str_of(${N} *p) {`);
        out.push("    if (p == NULL) return \"None\";");
        out.push(str ? `    return ${this.objCall(ci, str, "p")};` : `    return ${N}_repr_of(p);`);
        out.push("}");
      }
      if (!anyMacro) continue;
      const eq = this.findMethod(ci, "__eq__");
      const lt = this.findMethod(ci, "__lt__");
      out.push(`#define BT_EQ_c${N}(a, b) ${eq ? `((a) == (b) || ((a) && (b) && ${this.objCall(ci, eq, "(a)", ["(b)"])}))` : "((a) == (b))"}`);
      out.push(`#define BT_LT_c${N}(a, b) ${lt ? this.objCall(ci, lt, "(a)", ["(b)"]) : "((a) < (b))"}`);
      out.push(`#define BT_PUT_c${N}(x) fputs(${N}_repr_of(x), stdout)`);
      out.push(`#define BT_REPR_c${N}(x) ${N}_repr_of(x)`);
      const hm = this.findMethod(ci, "__hash__");
      out.push(`#define BT_HASH_c${N}(x) ${hm ? `(unsigned long long)${this.objCall(ci, hm, "(x)")}` : "bt_hash_ptr(x)"}`);
    }
    out.push("#ifndef BT_DECLS_ONLY", ...post, "#endif");
    this.lines.splice(at, 1, ...out.map((t) => ({ py: null, text: t })));
  }

  /** Todas as classes que herdam (direta ou indiretamente) de `ci`. */
  private descendants(ci: ClassInfo): ClassInfo[] {
    return [...this.classes.values()].filter((c) => c !== ci && isSubclass(c.name, ci.name));
  }

  /** A classe participa de uma hierarquia? (então o objeto carrega _cls, a classe de verdade) */
  private isHier(ci: ClassInfo): boolean {
    return ci.base !== undefined || this.descendants(ci).length > 0;
  }

  /** Algum descendente de `ci` troca (override) o método `m`? Então a chamada precisa escolher em tempo de execução. */
  private isVirtual(ci: ClassInfo, m: Fn): boolean {
    return this.descendants(ci).some((d) => this.findMethod(d, m.pyName) !== m);
  }

  /** O C de uma chamada de método: direta, ou (quando algum descendente a substitui) pelo despachante `X_metodo_virtual`. */
  private objCall(ci: ClassInfo, m: Fn, selfC: string, args: string[] = []): string {
    const virt = m.pyName !== "__init__" && this.isVirtual(ci, m);
    const self = m.cls && m.cls !== ci ? `(${m.cls.name} *)${selfC}` : selfC;
    return `${cname(m.name)}${virt ? "_virtual" : ""}(${[self, ...args].join(", ")})`;
  }

  /** `X_metodo_virtual(self, …)`: olha a classe de verdade do objeto e chama a versão dela. */
  private virtualDispatchers(text: string): string[] {
    const out: string[] = [];
    for (const m of this.funcs.values()) {
      if (!m.cls || m.pyName === "__init__") continue;
      if (!new RegExp(`\\b${cname(m.name)}_virtual(?![A-Za-z0-9_])`).test(text)) continue;
      const ps = m.params.map((p) => declare(p.ty as Ty, cname(p.name)));
      const ret = m.ret ?? "none";
      const args = m.params.slice(1).map((p) => cname(p.name));
      out.push(`static ${declare(ret, `${cname(m.name)}_virtual`)}(${ps.join(", ")}) {`);
      out.push("    switch (self->_cls) {");
      for (const d of this.descendants(m.cls)) {
        const impl = this.findMethod(d, m.pyName) as Fn;
        if (impl === m) continue;
        const call = `${cname(impl.name)}(${[`(${impl.cls?.name} *)self`, ...args].join(", ")})`;
        out.push(ret === "none" ? `    case CLS_${d.name}: ${call}; return;` : `    case CLS_${d.name}: return ${call};`);
      }
      out.push(ret === "none" ? `    default: ${cname(m.name)}(${["self", ...args].join(", ")}); return;` : `    default: return ${cname(m.name)}(${["self", ...args].join(", ")});`);
      out.push("    }", "}");
    }
    return out;
  }

  /** Os métodos de mesmo nome na hierarquia precisam concordar nos tipos: o que um aprende, os outros herdam. */
  private syncOverrides(): void {
    const groups = new Map<string, Fn[]>();
    for (const m of this.funcs.values()) {
      if (!m.cls || m.pyName === "__init__" || m.kind === "get" || m.kind === "set" || m.kind === "static" || m.kind === "class") continue;
      const root = (() => {
        let c: ClassInfo = m.cls;
        while (c.base && this.findMethod(c.base, m.pyName)) c = c.base;
        return c.name;
      })();
      const key = `${root}.${m.pyName}`;
      groups.set(key, [...(groups.get(key) ?? []), m]);
    }
    for (const g of groups.values()) {
      if (g.length < 2) continue;
      const n = Math.max(...g.map((m) => m.params.length));
      for (let i = 1; i < n; i++) {
        let u: Ty | undefined;
        for (const m of g) {
          const p = m.params[i];
          const t = p?.ann ?? p?.ty;
          if (!t || t === "list:?") continue;
          if (u === undefined) u = t;
          else {
            const j = unify(u, t);
            if (j === null) this.fail(p?.pos ?? m.node, `O parâmetro "${p?.name}" de ${m.label} é ${tyName(t)}, mas na outra versão do método é ${tyName(u)}. Todas as versões precisam receber o mesmo tipo.`, `The parameter "${p?.name}" of ${m.label} is ${tyName(t)}, but in the other version of the method it is ${tyName(u)}. All versions must take the same type.`);
            u = j;
          }
        }
        if (u === undefined) continue;
        for (const m of g) {
          const p = m.params[i];
          if (p && !p.ann && p.ty !== u) {
            p.ty = u;
            this.changed = true;
          }
        }
      }
      // o que devolvem: um método "de mentira" (só pass/raise) aceita o tipo da versão de verdade
      let rt: Ty | undefined;
      for (const m of g) {
        const t = m.retAnn ?? (m.ret !== "none" ? m.ret : undefined);
        if (!t) continue;
        if (rt === undefined) rt = t;
        else {
          const j = unify(rt, t);
          if (j === null) this.fail(m.node, `${m.label} devolve ${tyName(t)}, mas outra versão do método devolve ${tyName(rt)}. Todas as versões precisam devolver o mesmo tipo.`, `${m.label} returns ${tyName(t)}, but another version of the method returns ${tyName(rt)}. All versions must return the same type.`);
          rt = j;
        }
      }
      if (rt === undefined) continue;
      for (const m of g) {
        if (m.retAnn) continue;
        if (m.ret === "none") {
          const stub = m.node.body.every((st) => st.t === "pass" || st.t === "raise" || (st.t === "expr" && st.e.t === "str"));
          if (!stub) this.fail(m.node, `${m.label} não devolve valor, mas outra versão do método devolve ${tyName(rt)}.`, `${m.label} returns no value, but another version of the method returns ${tyName(rt)}.`);
          m.ret = rt;
          m.stubRet = true;
          this.changed = true;
        } else if (m.ret !== rt) {
          m.ret = rt;
          this.changed = true;
        }
      }
    }
  }

  private firstUse(name: string): Pos {
    let found: Pos | null = null;
    const visit = (s: Stmt): void => {
      walkStmtExprs(s, (e) => {
        if (!found && e.t === "name" && e.id === name) found = { line: e.line, col: e.col };
      });
    };
    this.moduleBody.forEach(visit);
    for (const fn of this.funcs.values()) fn.node.body.forEach(visit);
    return found ?? { line: 1, col: 1 };
  }

  private checkConcrete(ty: Ty, name: string, at: Pos): void {
    if (this.emitMode && (ty === "dict:?" || ty === "set:?")) {
      const ex = ty === "dict:?" ? `${name}: dict[str, int] = {}` : `${name}: set[int] = set()`;
      this.fail(at, `Não sei o tipo de "${name}". Anote: ${ex}.`, `I do not know the type of "${name}". Annotate it: ${ex}.`);
    }
    if (this.emitMode && ty === "obj:?") {
      this.fail(at, `Só vi None em "${name}": não sei de que classe é o objeto. Anote: ${name}: Pessoa | None = None.`, `I only saw None in "${name}": I do not know which class the object is. Annotate it: ${name}: Person | None = None.`);
    }
    if (this.emitMode && ty === "list:?") {
      this.fail(at, `Não sei o tipo dos elementos de "${name}". Anote: ${name}: list[int] = [] (ou list[str], list[float]…).`, `I do not know the element type of "${name}". Annotate it: ${name}: list[int] = [] (or list[str], list[float]…).`);
    }
  }

  private signature(fn: Fn): string | null {
    const ps = fn.params.map((p) => {
      if (p.ty === undefined) {
        if (!this.emitMode) return null;
        this.fail(p.pos, `Não consegui descobrir o tipo do parâmetro "${p.name}" de "${fn.label}". Anote: def ${fn.pyName}(${p.name}: int).`, `I could not work out the type of parameter "${p.name}" of "${fn.label}". Annotate it: def ${fn.pyName}(${p.name}: int).`);
      }
      this.checkConcrete(p.ty, p.name, p.pos);
      return declare(p.ty, cname(p.name));
    });
    if (ps.includes(null)) return null;
    if (fn.ret === undefined) {
      if (!this.emitMode) return `${declare("int", cname(fn.name))}(${ps.length ? ps.join(", ") : "void"})`;
      this.fail(fn.node, `Não consegui descobrir o que a função "${fn.label}" devolve. Anote: def ${fn.pyName}(…) -> int.`, `I could not work out what "${fn.label}" returns. Annotate it: def ${fn.pyName}(…) -> int.`);
    }
    return `${declare(fn.ret, cname(fn.name))}(${ps.length ? ps.join(", ") : "void"})`;
  }

  private hoisted(sc: Scope, py: number, skip: Set<string>): void {
    for (const [name, kind] of sc.declKind) {
      if (kind !== "hoist" || skip.has(name)) continue;
      const ty = sc.fn ? sc.vars.get(name) : this.mod.vars.get(name);
      if (ty === undefined) {
        if (this.emitMode) this.unknown(this.firstUse(name), name);
        continue;
      }
      this.checkConcrete(ty, name, this.firstUse(name));
      this.emit(`${declare(ty, cname(name))} = ${zero(ty)};`, py);
      sc.declared.add(name);
    }
  }

  private genFunc(fn: Fn): void {
    const sig = this.signature(fn);
    if (!sig) return;
    const sc = fn.scope;
    for (const p of fn.params) sc.vars.set(p.name, p.ty);
    this.curPy = fn.node.line;
    this.hoistN = 0;
    this.emit(`${sig} {`, fn.node.line);
    this.ind++;
    this.hoisted(sc, fn.node.line, new Set(fn.params.map((p) => p.name)));
    this.genStmts(fn.node.body, sc);
    if (fn.stubRet && fn.ret && fn.ret !== "none") this.emit(`return ${zero(fn.ret)};`, lastLineOf(fn.node.body, fn.node.line));
    this.ind--;
    this.emit("}", lastLineOf(fn.node.body, fn.node.line));
  }

  private genMain(): void {
    const sc = this.mod;
    const first = this.moduleBody[0]?.line ?? 1;
    this.curPy = first;
    this.hoistN = 0;
    this.emit("int main(void) {", first);
    this.ind++;
    if (this.modules.has("random")) this.emit("bt_seed();", first);
    this.hoisted(sc, first, new Set());
    this.genStmts(this.moduleBody, sc);
    this.emit("return 0;", this.lastLine);
    this.ind--;
    this.emit("}", this.lastLine);
  }

  /* ----- comandos ----- */

  private genStmts(stmts: Stmt[], sc: Scope): void {
    for (const s of stmts) {
      try {
        this.genStmt(s, sc);
      } catch (e) {
        if (e === UNKNOWN) continue;
        if (!this.emitMode && e instanceof PyError) continue;
        throw e;
      }
    }
  }

  private block(stmts: Stmt[], sc: Scope, closePy: number): void {
    this.ind++;
    this.genStmts(stmts, sc);
    this.ind--;
    this.emit("}", closePy);
  }

  /** Compreensões que ficam no meio de uma expressão: calcula cada uma antes do comando e guarda numa variável temporária (`bt_h0`). */
  private hoistComps(roots: (Expr | undefined)[], skipTop: Expr | undefined, sc: Scope): void {
    const found: (Expr & { t: "listcomp" })[] = [];
    const nested = new Set<Expr>();
    for (const root of roots) {
      if (!root) continue;
      walkExpr(root, (x) => {
        if (x.t !== "listcomp") return;
        if (x !== skipTop) found.push(x);
        const inner = (y: Expr): void => {
          if (y.t === "listcomp" && y !== x) nested.add(y);
        };
        walkExpr(x.elt, inner);
        walkExpr(x.iter, inner);
        x.conds.forEach((c) => walkExpr(c, inner));
      });
    }
    for (const c of found) {
      if (nested.has(c)) continue;
      const mk = this.listcompBlock(c, sc);
      if (!mk) continue;
      const name = `bt_h${this.hoistN++}`;
      this.emit(`${declare(mk.ty, name)} = NULL;`, c.line);
      this.emit("{", c.line);
      this.ind++;
      for (const l of mk.lines) this.lines.push({ py: l.py, text: "    ".repeat(this.ind) + l.text });
      this.emit(`${name} = bt_c;`, c.line);
      this.ind--;
      this.emit("}", c.line);
      this.hoistMap.set(c, { name, ty: mk.ty });
    }
  }

  private impureMemo = new Map<string, boolean>();

  /** A função tem efeitos (mostra algo, lê, sorteia, mexe em global ou em lista)? As puras, como fib(n-1) + fib(n-2), não precisam de ordem. */
  private funcImpure(name: string): boolean {
    const known = this.impureMemo.get(name);
    if (known !== undefined) return known;
    this.impureMemo.set(name, false);
    const fn = this.funcs.get(name);
    let impure = false;
    const MUT = new Set(["append", "extend", "insert", "pop", "remove", "sort", "reverse", "clear", "add", "discard", "update", "setdefault", "popitem"]);
    const scan = (st: Stmt): void => {
      if (impure) return;
      if (st.t === "global") impure = true;
      if ((st.t === "assign" && st.targets.some((t) => t.t === "index" || (t.t === "attr" && fn?.pyName !== "__init__"))) || ((st.t === "aug" || st.t === "ann") && (st.target.t === "index" || (st.target.t === "attr" && fn?.pyName !== "__init__")))) impure = true;
      if (st.t === "if") [...st.body, ...st.orelse].forEach(scan);
      if (st.t === "while" || st.t === "for") st.body.forEach(scan);
      walkStmtExprs(st, (x) => {
        if (x.t !== "call") return;
        if (x.fn.t === "name") {
          if (["print", "input"].includes(x.fn.id) || (this.funcs.has(x.fn.id) && this.funcImpure(x.fn.id))) impure = true;
          const kc = this.classes.get(x.fn.id);
          const ki = kc ? this.findMethod(kc, "__init__") : null;
          if (ki && this.funcImpure(ki.name)) impure = true;
        } else if (x.fn.t === "attr") {
          if (MUT.has(x.fn.name) || this.methodImpure(x.fn.name) || (x.fn.obj.t === "name" && this.modules.has(x.fn.obj.id) && x.fn.obj.id !== "math")) impure = true;
        }
      });
    };
    fn?.node.body.forEach(scan);
    this.impureMemo.set(name, impure);
    return impure;
  }

  /** Algum método com este nome tem efeitos (mostra algo, muda campos…)? */
  private methodImpure(name: string): boolean {
    if (!this.userMethods.has(name)) return false;
    for (const f of this.funcs.values()) if (f.cls && f.pyName === name && this.funcImpure(f.name)) return true;
    return false;
  }

  /** Esta chamada pode mudar algo ou ler algo que muda (input, sorteio, .pop(), função sua)? */
  private isImpureCall(x: Expr & { t: "call" }): boolean {
    const fn = x.fn;
    if (fn.t === "name" && this.classes.has(fn.id)) {
      const init = this.findMethod(this.classes.get(fn.id), "__init__");
      return !!init && this.funcImpure(init.name);
    }
    if (fn.t === "name") return (this.funcs.has(fn.id) && this.funcImpure(fn.id)) || fn.id === "input" || (this.fromNames.has(fn.id) && this.fromNames.get(fn.id)?.mod !== "math");
    if (fn.t === "attr") {
      if (fn.obj.t === "name" && this.modules.has(fn.obj.id)) return fn.obj.id !== "math";
      return fn.name === "pop" || fn.name === "popitem" || fn.name === "setdefault" || this.methodImpure(fn.name);
    }
    return false;
  }

  /**
   * O C não garante a ordem em que avalia os argumentos; o Python garante (esquerda para direita).
   * Quando um comando tem duas ou mais chamadas com efeito (input(), random, uma função sua…),
   * todas menos a última são calculadas antes, em variáveis temporárias, na ordem certa.
   */
  private hoistCalls(roots: (Expr | undefined)[], sc: Scope): void {
    const out: (Expr & { t: "call" })[] = [];
    let bail = false;
    const hasImpure = (x: Expr): boolean => {
      let f = false;
      walkExpr(x, (y) => {
        if (y.t === "call" && this.isImpureCall(y)) f = true;
      });
      return f;
    };
    const visit = (x: Expr | undefined): void => {
      if (!x || bail) return;
      switch (x.t) {
        case "boolop":
          visit(x.vals[0]);
          if (x.vals.slice(1).some(hasImpure)) bail = true;
          return;
        case "ifexp":
          visit(x.test);
          if (hasImpure(x.a) || hasImpure(x.b)) bail = true;
          return;
        case "listcomp":
          if (hasImpure(x)) bail = true;
          return;
        case "unary":
          return visit(x.e);
        case "bin":
          visit(x.l);
          return visit(x.r);
        case "cmp":
          visit(x.first);
          return x.rest.forEach(visit);
        case "call": {
          visit(x.fn);
          // com uma chamada com efeito entre os argumentos, os outros argumentos (que podem ler o que ela muda) também vão em ordem
          const isLit = (a: Expr): boolean => a.t === "num" || a.t === "str" || a.t === "bool" || a.t === "none" || (a.t === "unary" && a.e.t === "num") || (a.t === "name" && !this.lookup(sc, a.id));
          const force = x.args.length >= 2 && x.args.some(hasImpure) && x.args.filter((a) => !isLit(a)).length >= 2;
          for (const a of x.args) {
            visit(a);
            if (force && !isLit(a) && !out.includes(a as Expr & { t: "call" })) out.push(a as Expr & { t: "call" });
          }
          x.kw.forEach((k) => visit(k.v));
          if (this.isImpureCall(x) && !out.includes(x)) out.push(x);
          return;
        }
        case "attr":
          return visit(x.obj);
        case "index":
          visit(x.obj);
          return visit(x.idx);
        case "slice":
          return [x.lo, x.hi, x.step].forEach(visit);
        case "list":
        case "tuple":
          return x.elts.forEach(visit);
        case "fstr": {
          const es = x.parts.flatMap((p) => ("e" in p ? [p.e] : []));
          const litF = (a: Expr): boolean => a.t === "num" || a.t === "str" || a.t === "bool" || (a.t === "unary" && a.e.t === "num");
          const forceF = es.some(hasImpure) && es.filter((a) => !litF(a)).length >= 2;
          for (const a of es) {
            visit(a);
            if (forceF && !litF(a) && !out.includes(a as Expr & { t: "call" })) out.push(a as Expr & { t: "call" });
          }
          return;
        }
        default:
      }
    };
    for (const r of roots) visit(r);
    if (bail || out.length < 2) return;
    for (const c of out.slice(0, -1)) {
      let r: R;
      try {
        r = this.cx(c, sc);
      } catch (err) {
        if (err === UNKNOWN) return;
        throw err;
      }
      if (r.ty === undefined || r.ty === "none" || r.empty) continue;
      const name = `bt_h${this.hoistN++}`;
      this.emit(`${declare(r.ty, name)} = ${r.c};`, c.line);
      this.callHoist.set(c, { name, ty: r.ty });
    }
  }

  private genStmt(s: Stmt, sc: Scope): void {
    this.curPy = s.line;
    switch (s.t) {
      case "expr":
        this.hoistCalls([s.e], sc);
        this.hoistComps([s.e], undefined, sc);
        break;
      case "assign":
        this.hoistCalls([s.value], sc);
        this.hoistComps([s.value, ...s.targets], s.value, sc);
        break;
      case "aug":
        this.hoistCalls([s.value], sc);
        this.hoistComps([s.value], undefined, sc);
        break;
      case "ann":
        this.hoistCalls([s.value], sc);
        this.hoistComps([s.value], s.value, sc);
        break;
      case "return":
        this.hoistCalls([s.value], sc);
        this.hoistComps([s.value], s.value, sc);
        break;
      case "if":
        this.hoistComps([s.test], undefined, sc);
        break;
      case "for":
        this.hoistComps([s.iter], undefined, sc);
        break;
      case "assert":
        this.hoistComps([s.test, s.msg], undefined, sc);
        break;
      default:
    }
    switch (s.t) {
      case "pass":
      case "global":
      case "import":
      case "from":
        return;
      case "def":
      case "class":
        return;
      case "expr":
        return this.genExprStmt(s.e, sc);
      case "assign":
        return this.genAssign(s, sc);
      case "aug":
        return this.genAug(s, sc);
      case "del":
        return this.genDel(s, sc);
      case "ann":
        return this.genAnn(s, sc);
      case "if":
        return this.genIf(s, sc, false);
      case "while": {
        this.emit(`while (${this.cond(s.test, sc)}) {`);
        this.block(s.body, sc, s.line);
        return;
      }
      case "for":
        return this.genFor(s, sc);
      case "return":
        return this.genReturn(s, sc);
      case "break":
        this.emit("break;");
        return;
      case "continue":
        this.emit("continue;");
        return;
      case "assert": {
        const c = this.cond(s.test, sc);
        const msg = s.msg ? this.cx(s.msg, sc) : null;
        if (msg && msg.ty !== "str" && msg.ty !== undefined) this.fail(s.msg as Expr, "A mensagem do assert precisa ser um texto.", "The assert message must be a string.");
        this.emit(`if (!(${c})) bt_fail("AssertionError", ${msg ? msg.c : '""'}, __LINE__);`);
        return;
      }
      case "raise": {
        let kind = "Exception";
        let msg = '""';
        const e = s.exc;
        if (e) {
          if (e.t === "name") kind = e.id;
          else if (e.t === "call" && e.fn.t === "name") {
            kind = e.fn.id;
            if (e.args[0]) {
              const r = this.cx(e.args[0], sc);
              msg = r.ty === "str" ? r.c : r.ty === "int" ? `bt_str_ll(${r.c})` : '""';
            }
          } else this.fail(e, "Use raise NomeDoErro(\"mensagem\").", 'Use raise ErrorName("message").');
        }
        this.emit(`bt_fail(${cstr(kind)}, ${msg}, __LINE__);`);
        return;
      }
      default:
    }
  }

  private genExprStmt(e: Expr, sc: Scope): void {
    if (e.t === "str" || e.t === "num" || e.t === "bool" || e.t === "none" || e.t === "name") {
      if (e.t === "name") this.cx(e, sc); // NameError em tempo de tradução
      return; // texto solto é comentário (docstring)
    }
    if (e.t === "call") {
      const r = this.callExpr(e, sc, true);
      if (r) this.emit(`${r.c};`);
      return;
    }
    this.cx(e, sc);
  }

  private genIf(s: Stmt & { t: "if" }, sc: Scope, isElif: boolean): void {
    this.curPy = s.line;
    let test = "0";
    try {
      test = this.cond(s.test, sc);
    } catch (e) {
      // na inferência, uma condição ainda sem tipo não impede de olhar os blocos (que podem revelar o tipo)
      if (this.emitMode || !(e === UNKNOWN || e instanceof PyError)) throw e;
    }
    this.emit(`${isElif ? "else if" : "if"} (${test}) {`, s.line);
    this.ind++;
    this.withNarrow(this.narrowOf(s.test, sc), () => this.genStmts(s.body, sc));
    this.ind--;
    const closePy = lastLine(s.body) ?? s.line;
    this.emit("}", closePy);
    if (s.orelse.length === 1 && (s.orelse[0] as Stmt & { t: "if" }).t === "if" && (s.orelse[0] as Stmt & { t: "if" }).elif) {
      this.genIf(s.orelse[0] as Stmt & { t: "if" }, sc, true);
    } else if (s.orelse.length > 0) {
      this.emit("else {", firstLine(s.orelse) ?? s.line);
      this.block(s.orelse, sc, lastLine(s.orelse) ?? s.line);
    }
  }

  private genReturn(s: Stmt & { t: "return" }, sc: Scope): void {
    const fn = sc.fn;
    if (!fn) this.fail(s, 'O "return" só pode ficar dentro de uma função.', 'A "return" can only be inside a function.');
    if (!s.value || s.value.t === "none") {
      if (fn.ret && fn.ret !== "none") this.emit(`return ${zero(fn.ret)};`);
      else this.emit("return;");
      return;
    }
    let r: R;
    let blockLines: PyLine[] | null = null;
    if (s.value.t === "listcomp") {
      const mk = this.listcompBlock(s.value, sc, fn.retAnn);
      if (!mk) return;
      r = { c: "bt_c", ty: mk.ty, p: P.atom };
      blockLines = mk.lines;
    } else r = this.cx(s.value, sc);
    if (r.ty === undefined) {
      if (!this.emitMode) return;
      this.unknown(s.value);
    }
    if (r.ty === "none") this.fail(s.value, "Esta função não devolve valor.", "This function does not return a value.");
    if (fn.retAnn) {
      if (!assignable(fn.retAnn, r.ty)) this.fail(s.value, `A função "${fn.label}" devolve ${tyName(fn.retAnn)}, mas aqui sai ${tyName(r.ty)}.`, `The function "${fn.label}" returns ${tyName(fn.retAnn)}, but this returns ${tyName(r.ty)}.`);
    } else if (fn.ret === undefined) {
      fn.ret = r.ty;
      this.changed = true;
    } else {
      const u = unify(fn.ret, r.ty);
      if (u === null) this.fail(s.value, `A função "${fn.label}" já devolvia ${tyName(fn.ret)} e agora devolve ${tyName(r.ty)}. Em C uma função devolve um tipo só.`, `The function "${fn.label}" already returned ${tyName(fn.ret)} and now returns ${tyName(r.ty)}. In C a function returns one type only.`);
      if (u !== fn.ret) {
        fn.ret = u;
        this.changed = true;
      }
    }
    if (blockLines) {
      this.emit("{");
      this.ind++;
      for (const l of blockLines) this.lines.push({ py: l.py, text: "    ".repeat(this.ind) + l.text });
      this.emit("return bt_c;");
      this.ind--;
      this.emit("}");
      return;
    }
    this.emit(`return ${this.useAs(r, fn.ret ?? r.ty, s.value)};`);
  }

  /** O C de `r`, usando `target` como tipo quando é uma lista vazia `[]`. */
  private useAs(r: R, target: Ty | undefined, at: Pos): string {
    if (r.empty && isMap(r.ty) && isMap(target) && !(target as Ty).endsWith(":?")) return `${mapC(target as Ty)}_new()`;
    if (r.empty && isMap(r.ty)) {
      if (!this.emitMode) return "NULL";
      this.fail(at, "Não sei o tipo desta coleção vazia. Anote: d: dict[str, int] = {} (ou s: set[int] = set()).", "I do not know the type of this empty collection. Annotate it: d: dict[str, int] = {} (or s: set[int] = set()).");
    }
    if (r.empty) {
      if (!isList(target) || target === "list:?") {
        if (!this.emitMode) return "NULL";
        this.fail(at, 'Não sei o tipo dos elementos desta lista vazia. Anote: xs: list[int] = [].', "I do not know the element type of this empty list. Annotate it: xs: list[int] = [].");
      }
      return `list_${elemOf(target)}_new()`;
    }
    if (isObj(r.ty) && isObj(target) && r.ty !== target && r.ty !== "obj:?" && target !== "obj:?") return `(${ctype(target as Ty)})${wrap(r, P.un)}`;
    return r.c;
  }

  private genAnn(s: Stmt & { t: "ann" }, sc: Scope): void {
    if (s.target.t === "attr") {
      if (!s.value) this.fail(s, "Um campo anotado precisa de um valor: self.x: int = 0.", "An annotated field needs a value: self.x: int = 0.");
      this.assignAttr(s.target, s.value, sc, s);
      return;
    }
    const name = (s.target as Expr & { t: "name" }).id;
    const ty = this.typeFromAnn(s.ann, "var");
    const store = this.storeFor(sc, name);
    const annMap = sc.fn && sc.locals?.has(name) ? sc.annotated : this.mod.annotated;
    if (!annMap.has(name)) {
      annMap.set(name, ty);
      this.changed = true;
    }
    if (store.get(name) === undefined || (store.get(name) === "list:?" && ty !== "list:?")) store.set(name, ty);
    if (s.value) {
      this.assignTo(name, s.value, sc, s, ty);
    } else if (sc.declKind.get(name) === "inline" && !sc.declared.has(name)) {
      this.emit(`${declare(ty, cname(name))} = ${zero(ty)};`);
      sc.declared.add(name);
    }
  }

  private genAssign(s: Stmt & { t: "assign" }, sc: Scope): void {
    const first = s.targets[0] as Expr;
    if (s.targets.length > 1) {
      // a = b = valor: só com variáveis
      for (const t of s.targets) if (t.t !== "name") this.fail(t, "Atribuição encadeada só funciona com variáveis simples.", "Chained assignment only works with plain variables.");
      const names = s.targets.map((t) => (t as Expr & { t: "name" }).id);
      this.assignTo(names[0] as string, s.value, sc, s);
      for (const n of names.slice(1)) {
        const src = this.cx({ t: "name", id: names[0] as string, line: s.line, col: s.col }, sc);
        this.assignR(n, src, sc, s);
      }
      return;
    }
    if (first.t === "name") return this.assignTo(first.id, s.value, sc, s);
    if (first.t === "attr") return this.assignAttr(first, s.value, sc, s);
    if (first.t === "index") return this.assignIndex(first, s.value, sc, s);
    if (first.t === "tuple") return this.assignTuple(first, s.value, sc, s);
  }

  private assignTo(name: string, value: Expr, sc: Scope, at: Pos, annTy?: Ty): void {
    if (value.t === "listcomp") {
      this.listcompAssign(name, value, sc, at);
      return;
    }
    const r = this.cx(value, sc);
    this.assignR(name, r, sc, at, annTy, value);
  }

  private assignR(name: string, r: R, sc: Scope, at: Pos, annTy?: Ty, valueNode?: Expr): void {
    const where = valueNode ?? at;
    if (r.ty === "none") this.fail(where, "Isto não devolve nenhum valor para guardar em uma variável.", "This does not return a value to store in a variable.");
    if (r.ty === undefined) {
      if (!this.emitMode) return;
      this.unknown(where, name);
    }
    const known = annTy ?? this.varTy(sc, name);
    const ty: Ty = r.empty && isMap(r.ty) ? (known && isMap(known) && !known.endsWith(":?") ? known : (r.ty as Ty)) : r.empty ? (known && isList(known) && known !== "list:?" ? known : "list:?") : (r.ty as Ty);
    this.setVar(sc, name, ty, at);
    const final = this.varTy(sc, name) ?? ty;
    if (this.emitMode) this.checkConcrete(final, name, at);
    const code = this.useAs(r, final, where);
    const kind = sc.declKind.get(name);
    if (kind === "inline" && !sc.declared.has(name)) {
      sc.declared.add(name);
      this.emit(`${declare(final, cname(name))} = ${code};`);
    } else this.emit(`${cname(name)} = ${code};`);
  }

  /** `obj.campo = valor`: o campo já existe (criado no __init__); o tipo do valor precisa combinar. */
  private assignAttr(t: Expr & { t: "attr" }, value: Expr, sc: Scope, at: Pos): void {
    if (t.obj.t === "name" && this.modules.has(t.obj.id) && !this.lookup(sc, t.obj.id)) this.fail(t, "Não dá para mudar o valor de um módulo.", "You cannot change the value of a module.");
    const kref = this.classRef(t.obj, sc);
    if (kref) {
      const a = this.findAttr(kref, t.name);
      if (!a) this.fail(t, `A classe ${kref.name} não tem o atributo "${t.name}".`, `The class ${kref.name} has no attribute "${t.name}".`);
      const v = this.cx(value, sc);
      if (v.ty === undefined) {
        if (!this.emitMode) return;
        this.unknown(value);
      }
      if (!assignable((a as { ty: Ty }).ty, v.ty)) this.fail(value, `O atributo "${t.name}" é ${tyName((a as { ty: Ty }).ty)}, mas recebe ${tyName(v.ty)}.`, `The attribute "${t.name}" is ${tyName((a as { ty: Ty }).ty)}, but is assigned ${tyName(v.ty)}.`);
      this.emit(`${(a as { c: string }).c} = ${v.c};`);
      return;
    }
    const o = this.cx(t.obj, sc);
    if (o.ty === undefined) {
      if (!this.emitMode) return;
      this.unknown(t.obj);
    }
    if (isObj(o.ty) && o.ty !== "obj:?") {
      const ci0 = this.classes.get(objName(o.ty as Ty)) as ClassInfo;
      const pr = !this.findField(ci0, t.name) ? this.findProp(ci0, t.name) : null;
      if (pr) {
        if (!pr.set) this.fail(t, `A propriedade "${t.name}" não tem setter: ela é só de leitura (falta @${t.name}.setter).`, `The property "${t.name}" has no setter: it is read-only (@${t.name}.setter is missing).`);
        const set = pr.set as Fn;
        const selfC = this.deref(o, t.obj, t.name, sc);
        const call: Expr = { t: "call", fn: t, args: [value], kw: [], line: t.line, col: t.col };
        const r = this.callUser(set, call, sc, true, { recv: set.cls !== ci0 ? `(${set.cls?.name} *)${selfC}` : selfC });
        if (r) this.emit(`${r.c};`);
        return;
      }
      const frozen = (() => {
        for (let c: ClassInfo | undefined = ci0; c; c = c.base) if (c.dataclass?.frozen) return c;
        return null;
      })();
      if (frozen && !(sc.fn?.pyName === "__init__" && sc.fn.cls === frozen)) this.fail(t, `${frozen.name} é um dataclass "frozen": os campos não podem mudar depois de criados.`, `${frozen.name} is a "frozen" dataclass: fields cannot change after creation.`);
    }
    if (!isObj(o.ty)) this.fail(t, `Só dá para atribuir a um campo de um objeto de uma classe sua, não a ${tyName(o.ty)}.`, `Only a field of an object of your own class can be assigned to, not ${tyName(o.ty)}.`);
    if (value.t === "listcomp") {
      const { f } = this.fieldOf(o, t);
      const mk = this.listcompBlock(value, sc, f.ann ?? f.ty);
      if (!mk) return;
      this.emit("{");
      this.ind++;
      for (const l of mk.lines) this.lines.push({ py: l.py, text: "    ".repeat(this.ind) + l.text });
      this.storeField(t, o, { c: "bt_c", ty: mk.ty, p: P.atom }, value, sc, at);
      this.ind--;
      this.emit("}");
      return;
    }
    const v = this.cx(value, sc);
    this.storeField(t, o, v, value, sc, at);
  }

  private storeField(t: Expr & { t: "attr" }, o: R, v: R, valueNode: Expr, sc: Scope, at: Pos): void {
    const { ci, f } = this.fieldOf(o, t);
    if (v.ty === "none") this.fail(valueNode, "Isto não devolve nenhum valor para guardar no campo.", "This does not return a value to store in the field.");
    if (v.ty === undefined) {
      if (!this.emitMode) return;
      this.unknown(valueNode);
    }
    const known = f.ann ?? f.ty;
    const ty: Ty = v.empty && isMap(v.ty) ? (known && isMap(known) && !known.endsWith(":?") ? known : (v.ty as Ty)) : v.empty ? (known && isList(known) && known !== "list:?" ? known : "list:?") : (v.ty as Ty);
    if (f.ann) {
      if (!assignable(f.ann, ty) && !v.empty) this.fail(valueNode, `O campo "${t.name}" de ${ci.name} foi declarado como ${tyName(f.ann)}, mas recebe ${tyName(ty)}.`, `The field "${t.name}" of ${ci.name} was declared as ${tyName(f.ann)}, but is assigned ${tyName(ty)}.`);
    } else if (f.ty === undefined) {
      f.ty = ty;
      this.changed = true;
    } else {
      const u = unify(f.ty, ty);
      if (u === null) this.fail(valueNode, `O campo "${t.name}" de ${ci.name} já era ${tyName(f.ty)} e agora recebe ${tyName(ty)}. Em C cada campo tem um tipo só.`, `The field "${t.name}" of ${ci.name} was ${tyName(f.ty)} and now receives ${tyName(ty)}. In C each field has one type only.`);
      if (u !== f.ty) {
        f.ty = u;
        this.changed = true;
      }
    }
    void at;
    void sc;
    this.emit(`${this.deref(o, t.obj, t.name, sc)}->${this.fieldC(t.name)} = ${this.useAs(v, f.ty ?? f.ann, valueNode)};`);
  }

  private assignIndex(t: Expr & { t: "index" }, value: Expr, sc: Scope, at: Pos): void {
    if (t.idx.t === "slice") this.fail(t, "Atribuir a uma fatia ainda não é suportado.", "Assigning to a slice is not supported yet.");
    const obj = this.cx(t.obj, sc);
    if (isObj(obj.ty) && obj.ty !== "obj:?") {
      if (!this.findMethod(this.classes.get(objName(obj.ty as Ty)), "__setitem__")) this.fail(t, `Um objeto ${tyName(obj.ty)} não aceita obj[i] = …: a classe precisa do método __setitem__.`, `A ${tyName(obj.ty)} object does not accept obj[i] = …: the class needs a __setitem__ method.`);
      const call = this.dunderCall(t.obj, "__setitem__", [t.idx as Expr, value], t, sc, true);
      if (call) this.emit(`${call.c};`);
      return;
    }
    if (obj.ty === "str") this.fail(t, "Textos não podem ser alterados letra por letra (são imutáveis). Monte um texto novo.", "Strings cannot be changed letter by letter (they are immutable). Build a new string.");
    const idx = this.cx(t.idx, sc);
    const v = this.cx(value, sc);
    if (obj.ty === undefined || v.ty === undefined) {
      if (!this.emitMode) return;
      this.unknown(t);
    }
    if (isDict(obj.ty) || isSet(obj.ty)) return this.storeAt(t, obj, idx, v, value, sc);
    if (!isList(obj.ty)) this.fail(t, "Só dá para atribuir a um item de lista ou de dicionário.", "Only a list or dictionary item can be assigned to.");
    if (!isIntLike(idx.ty)) this.fail(t.idx, "O índice da lista precisa ser um número inteiro.", "The list index must be an integer.");
    let lt: Ty = obj.ty;
    if (lt === "list:?") {
      lt = this.refineList(t.obj, sc, v.ty);
    }
    const e = elemOf(lt);
    if (!e) this.fail(t, "Não sei o tipo desta lista.", "I do not know the type of this list.");
    if (!assignable(tyOfElem(e), v.ty) && !v.empty) this.fail(value, `Esta lista guarda ${tyName(tyOfElem(e))}, mas o valor é ${tyName(v.ty)}.`, `This list holds ${tyName(tyOfElem(e))}, but the value is ${tyName(v.ty)}.`);
    void at;
    this.emit(`list_${e}_set(${obj.c}, ${idx.c}, ${this.useAs(v, tyOfElem(e), value)}, __LINE__);`);
  }

  /** `xs = []` seguido de `xs.append(1)`: descobre o tipo dos elementos pela primeira inserção. */
  private refineList(objExpr: Expr, sc: Scope, elemTy: Ty | undefined): Ty {
    const e = elemNameOf(elemTy);
    if (objExpr.t === "attr" && e) {
      const o = this.cx(objExpr.obj, sc);
      if (isObj(o.ty) && o.ty !== "obj:?") {
        const found = this.findField(this.classes.get(objName(o.ty as Ty)), objExpr.name);
        if (found && found.f.ty === "list:?") {
          found.f.ty = listOf(e);
          this.changed = true;
          return listOf(e);
        }
      }
    }
    if (objExpr.t === "name" && e) {
      this.setVar(sc, objExpr.id, listOf(e), objExpr);
      return this.varTy(sc, objExpr.id) ?? listOf(e);
    }
    return listOf(e);
  }

  /** `a, b = f()` / `a, b = xs`: desempacota uma tupla (ou uma lista, conferindo o tamanho). */
  private unpackInto(t: Expr & { t: "tuple" }, value: Expr, sc: Scope, at: Pos): void {
    const r = this.cx(value, sc);
    if (r.ty === undefined) {
      if (!this.emitMode) return;
      this.unknown(value);
    }
    const n = t.elts.length;
    const fromList = isList(r.ty);
    if (!fromList && !isTup(r.ty)) this.fail(value, `Não dá para desempacotar ${tyName(r.ty)} em ${n} variáveis. Use uma tupla ou uma lista.`, `Cannot unpack ${tyName(r.ty)} into ${n} variables. Use a tuple or a list.`);
    let fields: Ty[];
    if (fromList) {
      const el = elemOf(r.ty);
      if (!el) this.fail(value, "Não sei o tipo dos elementos desta lista.", "I do not know the element type of this list.");
      fields = Array.from({ length: n }, () => tyOfElem(el as Elem));
    } else {
      fields = tupFields(r.ty as Ty);
      if (fields.length !== n) this.fail(value, `A tupla tem ${fields.length} valores, mas há ${n} variáveis à esquerda.`, `The tuple has ${fields.length} values, but there are ${n} variables on the left.`);
    }
    t.elts.forEach((target, i) => {
      if (target.t === "name") this.setVar(sc, target.id, fields[i] as Ty, at);
      else if (target.t !== "index") this.fail(target, "Desempacote em variáveis ou itens de lista: a, b = f().", "Unpack into variables or list items: a, b = f().");
    });
    // as variáveis novas nascem fora do bloco, para continuarem existindo depois dele
    t.elts.forEach((target, i) => {
      if (target.t !== "name") return;
      const final = this.varTy(sc, target.id) ?? (fields[i] as Ty);
      if (sc.declKind.get(target.id) === "inline" && !sc.declared.has(target.id)) {
        sc.declared.add(target.id);
        this.emit(`${declare(final, cname(target.id))} = ${zero(final)};`);
      }
    });
    this.emit("{");
    this.ind++;
    this.emit(`${declare(r.ty as Ty, "bt_u")} = ${r.c};`);
    if (fromList) this.emit(`bt_unpack_check(bt_u->n, ${n}, __LINE__);`);
    t.elts.forEach((target, i) => {
      const src = fromList ? `bt_u->v[${i}]` : `bt_u.f${i}`;
      if (target.t === "name") {
        this.emit(`${cname(target.id)} = ${src};`);
      } else if (target.t === "index") {
        this.storeAt(target, this.cx(target.obj, sc), this.cx(target.idx, sc), { c: src, ty: fields[i] as Ty, p: P.post }, value, sc);
      }
    });
    this.ind--;
    this.emit("}");
  }

  private assignTuple(t: Expr & { t: "tuple" }, value: Expr, sc: Scope, at: Pos): void {
    if (value.t !== "tuple") return this.unpackInto(t, value, sc, at);
    if (value.elts.length !== t.elts.length) {
      this.fail(value, "Só dá para desempacotar quando os dois lados têm a mesma quantidade de valores, como em: a, b = b, a.", "Unpacking only works when both sides have the same number of values, as in: a, b = b, a.");
    }
    const rs = value.elts.map((x) => this.cx(x, sc));
    for (const r of rs) {
      if (r.ty === undefined) {
        if (!this.emitMode) return;
        this.unknown(value);
      }
    }
    const temps: string[] = [];
    rs.forEach((r, i) => {
      const target = t.elts[i] as Expr;
      if (target.t === "name") this.setVar(sc, target.id, r.ty, at);
      temps.push(`bt_t${i}`);
    });
    this.emit("{");
    this.ind++;
    rs.forEach((r, i) => {
      const ty = r.ty as Ty;
      this.emit(`${declare(ty, `bt_t${i}`)} = ${this.useAs(r, ty, value)};`);
    });
    t.elts.forEach((target, i) => {
      const r = rs[i] as R;
      if (target.t === "name") {
        this.emit(`${cname(target.id)} = bt_t${i};`);
      } else if (target.t === "index") {
        this.storeAt(target, this.cx(target.obj, sc), this.cx(target.idx, sc), { c: `bt_t${i}`, ty: r.ty, p: P.atom }, value.t === "tuple" ? (value.elts[i] as Expr) : value, sc);
      }
      void r;
    });
    this.ind--;
    this.emit("}");
    void temps;
  }

  private genAug(s: Stmt & { t: "aug" }, sc: Scope): void {
    const t = s.target;
    if (t.t === "name") {
      const lookup = this.lookup(sc, t.id);
      if (!lookup) this.fail(t, `A variável "${t.id}" ainda não existe: dê um valor a ela antes de usar ${s.op}=.`, `The variable "${t.id}" does not exist yet: give it a value before using ${s.op}=.`);
      const cur = this.cx(t, sc);
      const val = this.cx(s.value, sc);
      const op = s.op;
      const compound = ["+", "-", "*", "&", "|", "^", "<<", ">>"].includes(op) && isNum(cur.ty) && isNum(val.ty) && !(cur.ty === "int" && val.ty === "float");
      if (cur.ty === undefined || val.ty === undefined) {
        if (!this.emitMode) return;
        this.unknown(s);
      }
      // inteiros que precisam da conferência de 64 bits viram `x = bt_add(x, v, …)` em vez de `x += v`
      const checked = cur.ty === "int" && val.ty === "int" && (op === "+" || op === "-" || op === "*" || op === "<<") && (op === "<<" || needsCheck("int", cur, val, op === "*"));
      if (compound && !(cur.ty === "bool") && !checked) {
        if (["&", "|", "^", "<<", ">>"].includes(op) && (cur.ty === "float" || val.ty === "float")) this.fail(s, "Operações de bits só funcionam com números inteiros.", "Bit operations only work with integers.");
        this.emit(`${cname(t.id)} ${op}= ${wrap(val, P.cond + 1)};`);
        return;
      }
      if (cur.ty && isList(cur.ty) && op === "+") {
        if (!isList(val.ty)) this.fail(s.value, "Só dá para juntar uma lista a outra lista com +=. Para um item só use .append().", "Only a list can be added to a list with +=. For a single item use .append().");
        const e = elemOf(cur.ty) ?? elemOf(val.ty);
        if (!e) this.fail(s, "Não sei o tipo desta lista.", "I do not know the type of this list.");
        this.emit(`list_${e}_extend(${cur.c}, ${val.c});`);
        return;
      }
      const r = this.binary({ t: "bin", op, l: t, r: s.value, line: s.line, col: s.col }, sc);
      this.assignR(t.id, r, sc, s);
      return;
    }
    if (t.t === "index") {
      const obj = this.cx(t.obj, sc);
      if (!t.idx || t.idx.t === "slice" || !this.isPure(t.idx) || !this.isPure(t.obj)) this.fail(t, "Em x[i] += …, o índice precisa ser uma variável ou número simples.", "In x[i] += …, the index must be a plain variable or number.");
      if (isDict(obj.ty) && obj.ty !== "dict:?") {
        const subD = this.binary({ t: "bin", op: s.op, l: t, r: s.value, line: s.line, col: s.col }, sc);
        if (subD.ty === undefined) {
          if (!this.emitMode) return;
          this.unknown(s);
        }
        const idxD = this.cx(t.idx, sc);
        this.storeAt(t, obj, idxD, subD, s.value, sc);
        return;
      }
      const e = elemOf(obj.ty);
      if (!e) this.unknown(t);
      const sub = this.binary({ t: "bin", op: s.op, l: t, r: s.value, line: s.line, col: s.col }, sc);
      if (sub.ty === undefined) {
        if (!this.emitMode) return;
        this.unknown(s);
      }
      const idx = this.cx(t.idx, sc);
      this.emit(`list_${e}_set(${obj.c}, ${idx.c}, ${sub.c}, __LINE__);`);
      return;
    }
    if (t.t === "attr") {
      if (!this.isPure(t.obj)) this.fail(t, "Em obj.campo += …, o objeto precisa ser uma variável simples.", "In obj.field += …, the object must be a plain variable.");
      const o = this.classRef(t.obj, sc) ? ({ c: "", ty: undefined, p: 0 } as R) : this.cx(t.obj, sc);
      if (o.ty === undefined && !this.classRef(t.obj, sc)) {
        if (!this.emitMode) return;
        this.unknown(t.obj);
      }
      if (o.ty !== undefined && !isObj(o.ty)) this.fail(t, `Só dá para mudar um campo de um objeto de uma classe sua, não de ${tyName(o.ty)}.`, `Only a field of an object of your own class can be changed, not of ${tyName(o.ty)}.`);
      void o;
      this.assignAttr(t, { t: "bin", op: s.op, l: t, r: s.value, line: s.line, col: s.col }, sc, s);
      return;
    }
    this.fail(s, "Alvo inválido para esta atribuição.", "Invalid target for this assignment.");
  }

  private isPure(e: Expr): boolean {
    let pure = true;
    walkExpr(e, (x) => {
      if (x.t === "call" || x.t === "listcomp") pure = false;
    });
    return pure;
  }

  /* ----- laços ----- */

  private loopVarKind(sc: Scope, name: string, overlay: boolean): "decl" | "assign" {
    if (overlay) return "decl";
    return sc.declKind.get(name) === "for" ? "decl" : "assign";
  }

  private genFor(s: Stmt & { t: "for" }, sc: Scope): void {
    // uma variável que só existe dentro de laços "for" (kind "for") pode ter tipo diferente em cada laço
    const names = new Set<string>();
    assignedTargets(s.target, names);
    const local = [...names].every((n) => sc.declKind.get(n) === "for");
    if (!local) {
      this.genLoop(s.target, s.iter, s.body, sc, false, s.line, () => this.genStmts(s.body, sc));
      return;
    }
    sc.overlay.push(new Map());
    try {
      this.genLoop(s.target, s.iter, s.body, sc, true, s.line, () => this.genStmts(s.body, sc));
    } finally {
      sc.overlay.pop();
    }
  }

  /**
   * Gera um laço sobre `iter`. `overlay` = a variável só existe dentro do laço (compreensão de lista).
   * `body` emite o corpo (já indentado).
   */
  private genLoop(target: Expr, iter: Expr, bodyStmts: Stmt[], sc: Scope, overlay: boolean, py: number, body: () => void): void {
    const setLoopVar = (name: string, ty: Ty, at: Pos): void => {
      if (overlay) {
        const top = sc.overlay[sc.overlay.length - 1] as Map<string, Ty | undefined>;
        top.set(name, ty);
      } else this.setVar(sc, name, ty, at);
    };
    const varTypeFinal = (name: string, fallback: Ty): Ty => (overlay ? ((sc.overlay[sc.overlay.length - 1] as Map<string, Ty | undefined>).get(name) ?? fallback) : (this.varTy(sc, name) ?? fallback));
    const names = (t: Expr): string[] => (t.t === "name" ? [t.id] : t.t === "tuple" ? t.elts.map((x) => (x.t === "name" ? x.id : "")) : []);
    const assignedInBody = (name: string): boolean => assignedNames(bodyStmts).has(name);

    // ---- range ----
    if (iter.t === "call" && iter.fn.t === "name" && iter.fn.id === "range" && !this.funcs.has("range")) {
      if (target.t !== "name") this.fail(target, "O for com range usa uma variável só.", "A for loop over range uses a single variable.");
      if (iter.kw.length || iter.args.length < 1 || iter.args.length > 3) this.fail(iter, "range aceita de 1 a 3 números: range(fim), range(início, fim) ou range(início, fim, passo).", "range takes 1 to 3 numbers: range(stop), range(start, stop) or range(start, stop, step).");
      const rs = iter.args.map((a) => this.cx(a, sc));
      for (let i = 0; i < rs.length; i++) {
        const r = rs[i] as R;
        if (r.ty === undefined) {
          if (!this.emitMode) return;
          this.unknown(iter.args[i] as Expr);
        }
        if (!isIntLike(r.ty)) this.fail(iter.args[i] as Expr, "range só aceita números inteiros. Use int(...) ou //.", "range only accepts integers. Use int(...) or //.");
      }
      const startR = rs.length >= 2 ? (rs[0] as R) : null;
      const stopR = (rs.length === 1 ? rs[0] : rs[1]) as R;
      let step = 1;
      if (rs.length === 3) {
        const sr = rs[2] as R;
        if (!sr.lit || sr.lit.k !== "int") this.fail(iter.args[2] as Expr, "O passo do range precisa ser um número escrito no código (como 2 ou -1).", "The range step must be a number written in the code (like 2 or -1).");
        step = Number(sr.lit.v);
        if (step === 0) this.fail(iter.args[2] as Expr, "O passo do range não pode ser zero.", "The range step cannot be zero.");
      }
      const v = (target as Expr & { t: "name" }).id;
      setLoopVar(v, "int", target);
      const vc = cname(v);
      const start = startR ? startR.c : "0";
      const decl = this.loopVarKind(sc, v, overlay) === "decl";
      const stable = this.stableStop(iter.args[rs.length === 1 ? 0 : 1] as Expr, bodyStmts, sc) && !assignedInBody(v);
      const cmp = step > 0 ? "<" : ">";
      const inc = step === 1 ? `${vc}++` : step === -1 ? `${vc}--` : step > 0 ? `${vc} += ${step}` : `${vc} -= ${-step}`;
      const stopC = wrap(stopR, P.rel + 1);
      if (!assignedInBody(v)) {
        if (stable) {
          this.emit(`for (${decl ? "long long " : ""}${vc} = ${start}; ${vc} ${cmp} ${stopC}; ${inc}) {`, py);
          this.ind++;
          body();
          this.ind--;
          this.emit("}", py);
        } else {
          this.emit("{", py);
          this.ind++;
          this.emit(`long long bt_stop = ${stopR.c};`, py);
          this.emit(`for (${decl ? "long long " : ""}${vc} = ${start}; ${vc} ${cmp} bt_stop; ${inc}) {`, py);
          this.ind++;
          body();
          this.ind--;
          this.emit("}", py);
          this.ind--;
          this.emit("}", py);
        }
      } else {
        // o corpo muda a variável do for: em Python isso não afeta o laço, então o C usa um contador escondido
        const binc = step === 1 ? "bt_i++" : step === -1 ? "bt_i--" : step > 0 ? `bt_i += ${step}` : `bt_i -= ${-step}`;
        this.emit("{", py);
        this.ind++;
        this.emit(`long long bt_stop = ${stopR.c};`, py);
        this.emit(`for (long long bt_i = ${start}; bt_i ${cmp} bt_stop; ${binc}) {`, py);
        this.ind++;
        this.emit(`${decl ? "long long " : ""}${vc} = bt_i;`, py);
        body();
        this.ind--;
        this.emit("}", py);
        this.ind--;
        this.emit("}", py);
      }
      return;
    }

    // ---- enumerate / zip ----
    if (iter.t === "call" && iter.fn.t === "name" && (iter.fn.id === "enumerate" || iter.fn.id === "zip") && !this.funcs.has(iter.fn.id)) {
      const isEnum = iter.fn.id === "enumerate";
      const tn = names(target);
      if (target.t !== "tuple" || tn.length !== 2 || tn.includes("")) this.fail(target, `Com ${iter.fn.id} escreva duas variáveis: for ${isEnum ? "i, x" : "a, b"} in ${iter.fn.id}(…).`, `With ${iter.fn.id} write two variables: for ${isEnum ? "i, x" : "a, b"} in ${iter.fn.id}(…).`);
      if (iter.kw.length) this.fail(iter, "Argumentos com nome não são suportados aqui.", "Keyword arguments are not supported here.");
      const srcs = isEnum ? [iter.args[0]] : iter.args;
      if ((isEnum && (iter.args.length < 1 || iter.args.length > 2)) || (!isEnum && iter.args.length !== 2) || srcs.some((x) => !x)) this.fail(iter, isEnum ? "enumerate(lista) ou enumerate(lista, início)." : "zip(lista_a, lista_b) com duas listas.", isEnum ? "enumerate(list) or enumerate(list, start)." : "zip(list_a, list_b) with two lists.");
      const rs = (srcs as Expr[]).map((x) => this.cx(x, sc));
      for (let i = 0; i < rs.length; i++) {
        const r = rs[i] as R;
        if (r.ty === undefined) {
          if (!this.emitMode) return;
          this.unknown(srcs[i] as Expr);
        }
        if (!isList(r.ty) || elemOf(r.ty) === undefined) this.fail(srcs[i] as Expr, `${iter.fn.id} só funciona com listas (de tipo conhecido) neste modo.`, `${iter.fn.id} only works with lists (of known type) in this mode.`);
      }
      const startR = isEnum && iter.args[1] ? this.cx(iter.args[1], sc) : null;
      const [n0, n1] = tn as [string, string];
      const e0 = isEnum ? "int" : tyOfElem(elemOf((rs[0] as R).ty) as Elem);
      const e1 = tyOfElem(elemOf((isEnum ? rs[0] : rs[1])?.ty) as Elem);
      setLoopVar(n0, e0, target);
      setLoopVar(n1, e1, target);
      const lnames = rs.map((_, i) => `bt_l${i}`);
      this.emit("{", py);
      this.ind++;
      rs.forEach((r, i) => this.emit(`${declare(r.ty as Ty, lnames[i] as string)} = ${r.c};`, py));
      const lim = rs.map((_, i) => `bt_i < ${lnames[i]}->n`).join(" && ");
      this.emit(`for (long long bt_i = 0; ${lim}; bt_i++) {`, py);
      this.ind++;
      const d0 = this.loopVarKind(sc, n0, overlay) === "decl";
      const d1 = this.loopVarKind(sc, n1, overlay) === "decl";
      const t0 = varTypeFinal(n0, e0);
      const t1 = varTypeFinal(n1, e1);
      this.emit(`${d0 ? declare(t0, cname(n0)) : cname(n0)} = ${isEnum ? (startR ? `bt_i + ${wrap(startR, P.add + 1)}` : "bt_i") : "bt_l0->v[bt_i]"};`, py);
      this.emit(`${d1 ? declare(t1, cname(n1)) : cname(n1)} = ${isEnum ? "bt_l0->v[bt_i]" : "bt_l1->v[bt_i]"};`, py);
      body();
      this.ind--;
      this.emit("}", py);
      this.ind--;
      this.emit("}", py);
      return;
    }

    // ---- lista de tuplas: for a, b in pares ----
    if (target.t === "tuple") {
      const tn = names(target);
      const rr = this.cx(iter, sc);
      if (rr.ty === undefined) {
        if (!this.emitMode) return;
        this.unknown(iter);
      }
      const et = isList(rr.ty) && elemOf(rr.ty) ? tyOfElem(elemOf(rr.ty) as Elem) : undefined;
      if (!et || !isTup(et) || tupFields(et).length !== tn.length || tn.includes("")) this.fail(target, "Para desempacotar no for, percorra uma lista de tuplas e use uma variável para cada campo: for nome, idade in pessoas.", "To unpack in a for, walk a list of tuples and use one variable per field: for name, age in people.");
      const fields = tupFields(et);
      tn.forEach((n, i) => setLoopVar(n, fields[i] as Ty, target));
      const directT = iter.t === "name" && !assignedInBody(iter.id) && !(this.globalsUsed.has(iter.id) && bodyCallsUser(bodyStmts, this.funcs));
      let lnT: string;
      if (directT) lnT = rr.c;
      else {
        lnT = "bt_l";
        this.emit("{", py);
        this.ind++;
        this.emit(`${declare(rr.ty as Ty, "bt_l")} = ${rr.c};`, py);
      }
      this.emit(`for (long long bt_i = 0; bt_i < ${lnT}->n; bt_i++) {`, py);
      this.ind++;
      this.emit(`${declare(et, "bt_u")} = ${lnT}->v[bt_i];`, py);
      tn.forEach((n, i) => {
        const dk = this.loopVarKind(sc, n, overlay) === "decl";
        const tv = varTypeFinal(n, fields[i] as Ty);
        this.emit(`${dk ? declare(tv, cname(n)) : cname(n)} = bt_u.f${i};`, py);
      });
      body();
      this.ind--;
      this.emit("}", py);
      if (!directT) {
        this.ind--;
        this.emit("}", py);
      }
      return;
    }

    // ---- lista ou texto ----
    if (target.t !== "name") this.fail(target, "Para percorrer uma lista use uma variável só: for x in lista. (Com índice: for i, x in enumerate(lista).)", "To walk a list use a single variable: for x in list. (With an index: for i, x in enumerate(list).)");
    const v = target.id;
    let r = this.cx(iter, sc);
    if (r.ty === undefined) {
      if (!this.emitMode) return;
      this.unknown(iter);
    }
    const decl = this.loopVarKind(sc, v, overlay) === "decl";
    const vc = cname(v);
    if (r.ty === "str") {
      setLoopVar(v, "str", target);
      this.emit(`for (const char *bt_p = ${r.c}; *bt_p; bt_p += bt_clen(bt_p)) {`, py);
      this.ind++;
      this.emit(`${decl ? "const char *" : ""}${vc} = bt_dup(bt_p, bt_clen(bt_p));`, py);
      body();
      this.ind--;
      this.emit("}", py);
      return;
    }
    let mapKeys = false;
    if (isMap(r.ty)) {
      r = this.keysOf(r, iter, false);
      mapKeys = true;
    }
    if (!isList(r.ty)) this.fail(iter, `Não dá para percorrer ${tyName(r.ty)} com for. Use uma lista, um texto, um dicionário ou range(...).`, `A ${tyName(r.ty)} cannot be walked with for. Use a list, a string, a dictionary or range(...).`);
    const e = elemOf(r.ty);
    if (!e) {
      if (!this.emitMode) return;
      this.fail(iter, "Não sei o tipo dos elementos desta lista.", "I do not know the element type of this list.");
    }
    setLoopVar(v, tyOfElem(e), target);
    const direct = !mapKeys && iter.t === "name" && !assignedInBody(iter.id) && !(this.globalsUsed.has(iter.id) && bodyCallsUser(bodyStmts, this.funcs));
    let ln: string;
    if (direct) ln = r.c;
    else {
      ln = "bt_l";
      this.emit("{", py);
      this.ind++;
      this.emit(`${declare(r.ty as Ty, "bt_l")} = ${r.c};`, py);
    }
    this.emit(`for (long long bt_i = 0; bt_i < ${ln}->n; bt_i++) {`, py);
    this.ind++;
    const tv = varTypeFinal(v, tyOfElem(e));
    this.emit(`${decl ? declare(tv, vc) : vc} = ${ln}->v[bt_i];`, py);
    body();
    this.ind--;
    this.emit("}", py);
    if (!direct) {
      this.ind--;
      this.emit("}", py);
    }
  }

  /** O limite do range pode ser escrito direto no `for` (não muda durante o laço)? */
  private stableStop(e: Expr, body: Stmt[], sc: Scope): boolean {
    let ok = true;
    const callsUser = bodyCallsUser(body, this.funcs);
    const check = (x: Expr): void => {
      switch (x.t) {
        case "num":
          return;
        case "name": {
          if (bodyMutates(body, x.id)) ok = false;
          const isGlobal = this.mod.vars.has(x.id) && !(sc.fn && sc.locals?.has(x.id));
          if (isGlobal && this.globalsUsed.has(x.id) && callsUser) ok = false;
          return;
        }
        case "unary":
          check(x.e);
          return;
        case "bin":
          if (["+", "-", "*", "//"].includes(x.op)) {
            check(x.l);
            check(x.r);
          } else ok = false;
          return;
        case "call":
          if (x.fn.t === "name" && x.fn.id === "len" && x.args.length === 1 && x.args[0]?.t === "name") check(x.args[0]);
          else ok = false;
          return;
        default:
          ok = false;
      }
    };
    check(e);
    return ok;
  }

  /* ----- compreensões de lista ----- */

  /** `xs = [f(x) for x in … if …]`: um bloco com um laço que vai enchendo uma lista nova. */
  private listcompAssign(name: string, e: Expr & { t: "listcomp" }, sc: Scope, at: Pos): void {
    const make = this.listcompBlock(e, sc, (sc.fn && sc.locals?.has(name) ? sc.annotated : this.mod.annotated).get(name));
    if (!make) return;
    const { ty, lines } = make;
    this.setVar(sc, name, ty, at);
    const final = this.varTy(sc, name) ?? ty;
    this.checkConcrete(final, name, at);
    const kind = sc.declKind.get(name);
    if (kind === "inline" && !sc.declared.has(name)) {
      sc.declared.add(name);
      this.emit(`${declare(final, cname(name))} = ${zero(final)};`);
    }
    this.emit("{");
    this.ind++;
    for (const l of lines) this.lines.push({ py: l.py, text: "    ".repeat(this.ind) + l.text });
    this.emit(`${cname(name)} = bt_c;`);
    this.ind--;
    this.emit("}");
  }

  private listcompBlock(e: Expr & { t: "listcomp" }, sc: Scope, want?: Ty): { ty: Ty; lines: PyLine[] } | null {
    const saveLines = this.lines;
    const saveInd = this.ind;
    this.lines = [];
    this.ind = 0;
    let elemTy: Ty | undefined;
    sc.overlay.push(new Map());
    let failed: unknown = null;
    try {
      // o tipo do elemento só é conhecido depois de a variável do laço ter tipo: gera o laço e descobre ali dentro
      const targetName = e.target.t === "name" ? e.target.id : "";
      if (!targetName && e.target.t !== "name") this.fail(e.target, "A compreensão de lista usa uma variável só.", "A list comprehension uses a single variable.");
      this.genLoop(e.target, e.iter, [], sc, true, e.line, () => {
        const body = (): void => {
          // compreensões dentro desta (matrizes: [[... for i in ...] for j in ...]) são calculadas a cada volta, aqui dentro
          this.hoistComps([e.elt], undefined, sc);
          let r = this.cx(e.elt, sc);
          // [[] for _ in range(n)]: a lista vazia de dentro pega o tipo anotado (list[list[int]])
          if (r.empty && want && want !== "list:?" && want.startsWith("list:l")) {
            const inner = tyOfElem(elemOf(want) as Elem);
            r = { c: `list_${elemOf(inner)}_new()`, ty: inner, p: P.post };
          }
          if (r.ty === undefined) {
            if (!this.emitMode) throw UNKNOWN;
            this.unknown(e.elt);
          }
          if (r.empty) this.fail(e.elt, "Não sei o tipo dos elementos desta lista vazia. Anote: xs: list[list[int]] = [[] for _ in range(n)].", "I do not know the element type of this empty list. Annotate it: xs: list[list[int]] = [[] for _ in range(n)].");
          const el = elemNameOf(r.ty);
          if (!el) this.fail(e.elt, r.ty === "none" ? "Isto não tem valor para guardar na lista." : "Listas de listas de listas ainda não são suportadas.", r.ty === "none" ? "This has no value to keep in the list." : "Lists of lists of lists are not supported yet.");
          elemTy = r.ty;
          this.emit(`list_${el}_append(bt_c, ${r.c});`, e.line);
        };
        if (e.conds.length) {
          const c = e.conds.map((x) => `(${this.cond(x, sc)})`).join(" && ");
          this.emit(`if (${e.conds.length === 1 ? this.cond(e.conds[0] as Expr, sc) : c}) {`, e.line);
          this.ind++;
          body();
          this.ind--;
          this.emit("}", e.line);
        } else body();
      });
    } catch (err) {
      failed = err;
    }
    sc.overlay.pop();
    const loopLines = this.lines;
    this.lines = saveLines;
    this.ind = saveInd;
    if (failed) throw failed;
    if (elemTy === undefined) return null;
    const el = elemNameOf(elemTy) as Elem;
    const out: PyLine[] = [{ py: e.line, text: `list_${el} *bt_c = list_${el}_new();` }, ...loopLines];
    return { ty: listOf(el), lines: out };
  }

  /* ----- expressões ----- */

  private condR(e: Expr, sc: Scope): R {
    return this.toBool(this.cx(e, sc, true), e);
  }

  private cond(e: Expr, sc: Scope): string {
    return this.condR(e, sc).c;
  }

  private toBool(r: R, at: Pos): R {
    if (r.ty === undefined) {
      if (!this.emitMode) throw UNKNOWN;
      this.unknown(at);
    }
    if (r.empty) return { c: "false", ty: "bool", p: P.atom };
    if (isObj(r.ty)) {
      if (r.ty === "obj:?") return { c: "false", ty: "bool", p: P.atom };
      const ci = this.classes.get(objName(r.ty as Ty));
      const bm = this.findMethod(ci, "__bool__");
      const lm = bm ? null : this.findMethod(ci, "__len__");
      const m = bm ?? lm;
      if (ci && m) {
        return { c: `${ci.name}_truth(${r.c})`, ty: "bool", p: P.post };
      }
      return { c: `${wrap(r, P.eq + 1)} != NULL`, ty: "bool", p: P.eq };
    }
    if (isMap(r.ty) && String(r.ty).endsWith(":?") && !this.emitMode) throw UNKNOWN;
    if (isMap(r.ty) && !String(r.ty).endsWith(":?")) return { c: `${wrap(r, P.post)}->live > 0`, ty: "bool", p: P.rel };
    switch (r.ty) {
      case "bool":
        return r;
      case "int":
      case "float":
        return { c: `${wrap(r, P.rel + 1)} != 0`, ty: "bool", p: P.eq };
      case "str":
        return { c: `${wrap(r, P.post)}[0] != '\\0'`, ty: "bool", p: P.eq };
      case "none":
        return this.fail(at, "Isto não tem valor para testar.", "This has no value to test.");
      default:
        return { c: `${wrap(r, P.post)}->n > 0`, ty: "bool", p: P.rel };
    }
  }

  private numLit(e: Expr & { t: "num" }): R {
    if (e.float) return { c: e.v, ty: "float", p: P.atom, pure: true };
    let v: bigint;
    try {
      v = BigInt(e.v);
    } catch {
      return this.fail(e, `Número inválido: ${e.v}.`, `Invalid number: ${e.v}.`);
    }
    if (v > LL_MAX) this.fail(e, "Este número é grande demais: neste modo os inteiros têm 64 bits (até 9223372036854775807).", "This number is too big: integers have 64 bits in this mode (up to 9223372036854775807).");
    return { c: v.toString(), ty: "int", p: P.atom, ll: v > INT_MAX, lit: { k: "int", v: v.toString() }, pure: true };
  }

  cx(e: Expr, sc: Scope, asCond = false): R {
    const hc = this.callHoist.get(e);
    if (hc) return { c: hc.name, ty: hc.ty, p: P.atom, ll: hc.ty === "int" };
    switch (e.t) {
      case "num":
        return this.numLit(e);
      case "str":
        return { c: cstr(e.v), ty: "str", p: P.atom, lit: { k: "str", v: e.v }, pure: true };
      case "bool":
        return { c: e.v ? "true" : "false", ty: "bool", p: P.atom, lit: { k: "bool", v: e.v }, pure: true };
      case "none":
        return { c: "NULL", ty: "obj:?", p: P.atom, pure: true };
      case "name":
        return this.nameExpr(e, sc);
      case "fstr":
        return this.fstring(e, sc);
      case "unary":
        return this.unaryExpr(e, sc);
      case "bin":
        return this.binary(e, sc);
      case "boolop":
        return this.boolop(e, sc, asCond);
      case "cmp":
        return this.compare(e, sc);
      case "call": {
        const r = this.callExpr(e, sc, false);
        if (!r) return this.fail(e, "Esta chamada não devolve valor.", "This call does not return a value.");
        return r;
      }
      case "attr":
        return this.attrExpr(e, sc);
      case "index":
        return this.indexExpr(e, sc);
      case "slice":
        return this.fail(e, "Fatias só podem ser usadas dentro de [ ].", "Slices can only be used inside [ ].");
      case "list":
        return this.listLiteral(e, sc);
      case "tuple":
        return this.tupleLiteral(e, sc);
      case "dict":
        return this.dictLiteral(e, sc);
      case "set":
        return this.setLiteral(e, sc);
      case "ifexp": {
        const c = this.condR(e.test, sc);
        const a = this.cx(e.a, sc);
        const b = this.cx(e.b, sc);
        if (a.ty === undefined || b.ty === undefined) {
          if (!this.emitMode) throw UNKNOWN;
          this.unknown(e);
        }
        const u = unify(a.ty, b.ty);
        if (u === null) this.fail(e, `Os dois lados do "se" têm tipos diferentes: ${tyName(a.ty)} e ${tyName(b.ty)}.`, `The two sides of the conditional expression have different types: ${tyName(a.ty)} and ${tyName(b.ty)}.`);
        return { c: `${wrap(c, P.lor)} ? ${wrap(a, P.cond + 1)} : ${wrap(b, P.cond)}`, ty: u, p: P.cond, ll: a.ll && b.ll };
      }
      case "listcomp": {
        // compreensão no meio de uma expressão (len([...]), " ".join([...])): foi calculada antes do comando, numa variável temporária
        const h = this.hoistMap.get(e);
        if (h) return { c: h.name, ty: h.ty, p: P.atom };
        if (!this.emitMode) throw UNKNOWN;
        return this.fail(e, "A compreensão de lista só pode ficar do lado direito de uma atribuição, num return, ou dentro de um comando simples (print, if, atribuição…).", "A list comprehension can only be on the right side of an assignment, in a return, or inside a simple statement (print, if, assignment…).");
      }
      default:
        return this.fail(e, "Expressão não suportada.", "Unsupported expression.");
    }
  }

  private nameExpr(e: Expr & { t: "name" }, sc: Scope): R {
    const found = this.lookup(sc, e.id);
    if (!found) {
      if (this.funcs.has(e.id)) this.fail(e, `"${e.id}" é uma função: use ${e.id}(…) para chamá-la.`, `"${e.id}" is a function: use ${e.id}(…) to call it.`);
      if (this.classes.has(e.id)) this.fail(e, `"${e.id}" é uma classe: use ${e.id}(…) para criar um objeto.`, `"${e.id}" is a class: use ${e.id}(…) to create an object.`);
      if (this.modules.has(e.id)) this.fail(e, `"${e.id}" é um módulo: use ${e.id}.nome para usar algo dele.`, `"${e.id}" is a module: use ${e.id}.name to use something from it.`);
      const fromN = this.fromNames.get(e.id);
      if (fromN) return this.moduleConst(fromN.mod, fromN.name, e);
      this.fail(e, `O nome "${e.id}" não existe. Ele precisa receber um valor antes de ser usado.`, `The name "${e.id}" does not exist. It needs a value before it is used.`);
    }
    // variável local lida antes de receber valor numa função
    if (found.ty === undefined) {
      if (!this.emitMode) throw UNKNOWN;
      this.unknown(e, e.id);
    }
    for (let i = this.narrowed.length - 1; i >= 0; i--) {
      const nt = this.narrowed[i]?.get(e.id);
      if (nt) return { c: `((${ctype(nt)})${cname(e.id)})`, ty: nt, p: P.un, pure: true };
    }
    return { c: cname(e.id), ty: found.ty, p: P.atom, ll: found.ty === "int", pure: true };
  }

  private moduleConst(mod: string, name: string, at: Pos): R {
    if (mod === "math") {
      if (name === "pi") return { c: "3.141592653589793", ty: "float", p: P.atom, pure: true };
      if (name === "e") return { c: "2.718281828459045", ty: "float", p: P.atom, pure: true };
      if (name === "inf") return { c: "INFINITY", ty: "float", p: P.atom, pure: true };
      if (name === "nan") return { c: "NAN", ty: "float", p: P.atom, pure: true };
    }
    return this.fail(at, `O módulo ${mod} não tem "${name}" neste modo (ou é uma função: use ${name}(…)).`, `The module ${mod} has no "${name}" in this mode (or it is a function: use ${name}(…)).`);
  }

  private attrExpr(e: Expr & { t: "attr" }, sc: Scope): R {
    if (e.obj.t === "name" && this.modules.has(e.obj.id) && !this.lookup(sc, e.obj.id)) return this.moduleConst(e.obj.id, e.name, e);
    const kref = this.classRef(e.obj, sc);
    if (kref) {
      const a = this.findAttr(kref, e.name);
      if (!a) this.fail(e, `A classe ${kref.name} não tem o atributo "${e.name}".`, `The class ${kref.name} has no attribute "${e.name}".`);
      return { c: (a as { c: string }).c, ty: (a as { ty?: Ty }).ty, p: P.atom, ll: (a as { ty?: Ty }).ty === "int", pure: true };
    }
    if (e.name === "__name__") {
      const inner = e.obj.t === "call" && e.obj.fn.t === "name" && e.obj.fn.id === "type" && e.obj.args.length === 1 ? e.obj.args[0] : e.obj.t === "attr" && e.obj.name === "__class__" ? e.obj.obj : undefined;
      if (inner) {
        const x = this.cx(inner, sc);
        if (x.ty === undefined) {
          if (!this.emitMode) throw UNKNOWN;
          this.unknown(inner);
        }
        const lit = (v: string): R => ({ c: cstr(v), ty: "str", p: P.atom, lit: { k: "str", v } });
        if (isObj(x.ty) && x.ty !== "obj:?") {
          const ci = this.classes.get(objName(x.ty as Ty)) as ClassInfo;
          return this.isHier(ci) ? { c: `${ci.name}_class_name(${x.c})`, ty: "str", p: P.post } : lit(ci.name);
        }
        return lit(x.ty === "obj:?" ? "NoneType" : isList(x.ty) ? "list" : isDict(x.ty) ? "dict" : isSet(x.ty) ? "set" : isTup(x.ty) ? "tuple" : (x.ty as string));
      }
    }
    if (!(e.obj.t === "name" && this.classes.has(e.obj.id) && !this.lookup(sc, e.obj.id))) {
      const o = this.cx(e.obj, sc);
      if (o.ty === undefined) {
        if (!this.emitMode) throw UNKNOWN;
        this.unknown(e.obj);
      }
      if (isObj(o.ty) && o.ty !== "obj:?" && !this.findField(this.classes.get(objName(o.ty as Ty)), e.name)) {
        const ci = this.classes.get(objName(o.ty as Ty)) as ClassInfo;
        const pr = this.findProp(ci, e.name);
        if (pr) {
          if (!pr.get) this.fail(e, `A propriedade "${e.name}" só tem setter: não dá para ler.`, `The property "${e.name}" only has a setter: it cannot be read.`);
          const selfC = this.deref(o, e.obj, e.name, sc);
          const get = pr.get as Fn;
          const call: Expr = { t: "call", fn: e, args: [], kw: [], line: e.line, col: e.col };
          return this.callUser(get, call, sc, false, { recv: get.cls !== ci ? `(${get.cls?.name} *)${selfC}` : selfC }) as R;
        }
        const ca = this.findAttr(ci, e.name);
        if (ca) return { c: ca.c, ty: ca.ty, p: P.atom, ll: ca.ty === "int", pure: true };
      }
      if (isObj(o.ty)) {
        const { ci, f } = this.fieldOf(o, e);
        void ci;
        if (f.ty === undefined) {
          if (!this.emitMode) throw UNKNOWN;
          this.unknown(e, e.name);
        }
        return { c: `${this.deref(o, e.obj, e.name, sc)}->${this.fieldC(e.name)}`, ty: f.ty, p: P.post, ll: f.ty === "int" };
      }
    }
    return this.fail(e, `Atributos (.${e.name}) ainda não são suportados. Métodos de lista e de texto, sim: use ${"." + e.name}(…) se for um método.`, `Attributes (.${e.name}) are not supported yet. List and string methods are: use .${e.name}(…) if it is a method.`);
  }

  /** O campo `obj.nome` de um objeto: erro claro se não existe. */
  private fieldOf(o: R, e: Expr & { t: "attr" }): { ci: ClassInfo; f: FieldInfo } {
    if (o.ty === "obj:?") this.fail(e, `None não tem o atributo "${e.name}".`, `None has no attribute "${e.name}".`);
    const ci = this.classes.get(objName(o.ty as Ty)) as ClassInfo;
    const found = this.findField(ci, e.name);
    if (!found) {
      const isMethod = this.findMethod(ci, e.name);
      if (isMethod) this.fail(e, `"${e.name}" é um método de ${ci.name}: chame com parênteses, ${e.name}(…).`, `"${e.name}" is a method of ${ci.name}: call it with parentheses, ${e.name}(…).`);
      this.fail(e, `Um objeto ${ci.name} não tem o campo "${e.name}". Os campos nascem no __init__ (self.${e.name} = …).`, `A ${ci.name} object has no field "${e.name}". Fields are created in __init__ (self.${e.name} = …).`);
    }
    return found as { ci: ClassInfo; f: FieldInfo };
  }

  /** O ponteiro do objeto, pronto para `->`: com conferência de None quando o programa usa None (menos o próprio self). */
  private deref(o: R, objExpr: Expr, attr: string, sc: Scope): string {
    const isSelf = objExpr.t === "name" && !!sc.fn?.cls && objExpr.id === sc.fn.params[0]?.name;
    if (!this.usesNone || isSelf) return wrap(o, P.post);
    return `BT_AT(${objName(o.ty as Ty)}, ${o.c}, ${cstr(attr)}, __LINE__)`;
  }

  /** Os tipos de vários valores juntos (todos iguais, ou números que se unem). */
  private uniteTypes(rs: R[], nodes: Expr[], what: string, whatEn: string): Ty {
    let ty: Ty | undefined;
    rs.forEach((r, i) => {
      if (r.ty === undefined) {
        if (!this.emitMode) throw UNKNOWN;
        this.unknown(nodes[i] as Expr);
      }
      if (r.empty) this.fail(nodes[i] as Expr, "Não sei o tipo desta coleção vazia dentro de outra. Guarde-a antes numa variável anotada.", "I do not know the type of this empty collection inside another. Store it first in an annotated variable.");
      if (ty === undefined) ty = r.ty;
      else {
        const u = unify(ty, r.ty as Ty);
        if (u === null) this.fail(nodes[i] as Expr, `${what} mistura ${tyName(ty)} e ${tyName(r.ty)}. Em C cada um guarda um tipo só.`, `${whatEn} mixes ${tyName(ty)} and ${tyName(r.ty)}. In C each one holds a single type.`);
        ty = u as Ty;
      }
    });
    return ty as Ty;
  }

  private keyElem(ty: Ty, at: Pos): Elem {
    const k = elemNameOf(ty);
    if (!k || !hashableElem(k)) this.fail(at, `${tyName(ty)} não pode ser chave de dicionário nem item de conjunto. Use números, textos ou tuplas.`, `${tyName(ty)} cannot be a dictionary key or a set item. Use numbers, strings or tuples.`);
    if (isObj(ty) && ty !== "obj:?") {
      const ci = this.classes.get(objName(ty)) as ClassInfo;
      if (this.findMethod(ci, "__eq__") && !this.findMethod(ci, "__hash__")) this.fail(at, `Objetos ${ci.name} não podem ser chave de dicionário nem item de conjunto: a classe define __eq__ mas não __hash__ (unhashable).`, `${ci.name} objects cannot be dictionary keys or set items: the class defines __eq__ but not __hash__ (unhashable).`);
    }
    return k as Elem;
  }

  private dictLiteral(e: Expr & { t: "dict" }, sc: Scope): R {
    if (e.keys.length === 0) return { c: "NULL", ty: "dict:?", p: P.atom, empty: true };
    const ks = e.keys.map((x) => this.cx(x, sc));
    const vs = e.vals.map((x) => this.cx(x, sc));
    const kt = this.uniteTypes(ks, e.keys, "O dicionário (as chaves)", "The dictionary (the keys)");
    const vt = this.uniteTypes(vs, e.vals, "O dicionário (os valores)", "The dictionary (the values)");
    const k = this.keyElem(kt, e);
    const v = elemNameOf(vt);
    if (!v) this.fail(e, "Este tipo não pode ser valor de dicionário.", "This type cannot be a dictionary value.");
    const ty = dictOf(k, v as Elem);
    return { c: `${mapC(ty)}_from(${ks.length}, (${ctype(kt)}[]){${ks.map((r) => r.c).join(", ")}}, (${ctype(vt)}[]){${vs.map((r) => r.c).join(", ")}})`, ty, p: P.post };
  }

  private setLiteral(e: Expr & { t: "set" }, sc: Scope): R {
    const rs = e.elts.map((x) => this.cx(x, sc));
    const t = this.uniteTypes(rs, e.elts, "O conjunto", "The set");
    const k = this.keyElem(t, e);
    const ty = setOf(k);
    return { c: `${mapC(ty)}_from(${rs.length}, (${ctype(t)}[]){${rs.map((r) => r.c).join(", ")}}, (bool[]){${rs.map(() => "true").join(", ")}})`, ty, p: P.post };
  }

  /** `(a, b)`: vira um struct `tup_<campos>` com os campos f0, f1… */
  private tupleLiteral(e: Expr & { t: "tuple" }, sc: Scope): R {
    if (e.elts.length < 2 || e.elts.length > 4) this.fail(e, "Neste modo uma tupla tem de 2 a 4 valores, como em (nome, idade).", "In this mode a tuple has 2 to 4 values, as in (name, age).");
    const rs = e.elts.map((x) => this.cx(x, sc));
    for (let i = 0; i < rs.length; i++) {
      const r = rs[i] as R;
      if (r.ty === undefined) {
        if (!this.emitMode) throw UNKNOWN;
        this.unknown(e.elts[i] as Expr);
      }
      if (r.empty) this.fail(e.elts[i] as Expr, "Não sei o tipo desta lista vazia dentro da tupla. Guarde-a numa variável anotada antes: xs: list[int] = [].", "I do not know the type of this empty list inside the tuple. Store it in an annotated variable first: xs: list[int] = [].");
    }
    const ty = tupOf(rs.map((r) => r.ty));
    if (!ty) this.fail(e, "Uma tupla só guarda números, textos, bool e listas (list[int]…) neste modo.", "A tuple only holds numbers, strings, bool and lists (list[int]…) in this mode.");
    return { c: `(${ctype(ty as Ty)}){${rs.map((r) => r.c).join(", ")}}`, ty: ty as Ty, p: P.post };
  }

  /** Um dicionário (ou conjunto) visto como lista das chaves, em sorted(), list(), min(), max() e no for. */
  private keysOf(r: R, at: Pos, forSorted: boolean): R {
    if (r.ty === "str") return { c: `bt_chars(${r.c})`, ty: "list:str", p: P.post };
    if (isDict(r.ty) || isSet(r.ty)) {
      if (r.ty === "dict:?" || r.ty === "set:?") {
        if (!this.emitMode) throw UNKNOWN;
        this.fail(at, "Não sei o tipo desta coleção vazia.", "I do not know the type of this empty collection.");
      }
      if (isSet(r.ty) && !forSorted) this.fail(at, "A ordem dos itens de um conjunto não é definida (nem no Python). Use sorted(conjunto) para percorrê-lo em ordem.", "The order of a set's items is not defined (not even in Python). Use sorted(set) to walk it in order.");
      return { c: `${mapC(r.ty as Ty)}_keys(${r.c})`, ty: listOf(mapKey(r.ty as Ty)), p: P.post };
    }
    return r;
  }

  /** `d = {}` seguido de `d[k] = v`: o primeiro uso decide o tipo. */
  private refineMap(objExpr: Expr, sc: Scope, ty: Ty): Ty {
    if (objExpr.t === "name") {
      this.setVar(sc, objExpr.id, ty, objExpr);
      return this.varTy(sc, objExpr.id) ?? ty;
    }
    return ty;
  }

  /** `alvo[i] = valor` quando o alvo é um item de lista ou de dicionário (já avaliados em `obj` e `idx`). */
  private storeAt(target: Expr & { t: "index" }, obj: R, idx: R, val: R, valNode: Expr, sc: Scope): void {
    if (isDict(obj.ty)) {
      let ty = obj.ty as Ty;
      if (ty === "dict:?") {
        const k = this.keyElem(idx.ty as Ty, target.idx);
        const ve = elemNameOf(val.ty);
        if (val.empty || !ve) {
          if (!this.emitMode) throw UNKNOWN;
          this.fail(valNode, val.empty ? "Não sei o tipo desta lista vazia. Anote o dicionário: d: dict[str, list[int]] = {}." : "Este tipo não pode ser valor de dicionário.", val.empty ? "I do not know the type of this empty list. Annotate the dictionary: d: dict[str, list[int]] = {}." : "This type cannot be a dictionary value.");
        }
        ty = this.refineMap(target.obj, sc, dictOf(k, ve as Elem));
      }
      const kt = tyOfElem(mapKey(ty));
      const vt = tyOfElem(dictVal(ty));
      if (!assignable(kt, idx.ty as Ty)) this.fail(target.idx, `As chaves deste dicionário são ${tyName(kt)}, mas aqui a chave é ${tyName(idx.ty)}.`, `This dictionary's keys are ${tyName(kt)}, but the key here is ${tyName(idx.ty)}.`);
      if (!assignable(vt, val.ty as Ty)) this.fail(valNode, `Este dicionário guarda ${tyName(vt)}, mas o valor é ${tyName(val.ty)}.`, `This dictionary holds ${tyName(vt)}, but the value is ${tyName(val.ty)}.`);
      this.emit(`${mapC(ty)}_set(${obj.c}, ${idx.c}, ${this.useAs(val, vt, valNode)});`);
      return;
    }
    if (isSet(obj.ty)) this.fail(target, "Um conjunto não tem posições. Use .add(x) para incluir e .remove(x) para tirar.", "A set has no positions. Use .add(x) to add and .remove(x) to remove.");
    const e = elemOf(obj.ty);
    if (!e || !isIntLike(idx.ty)) this.fail(target, "Só dá para atribuir a um item de lista com índice inteiro.", "Only a list item with an integer index can be assigned to.");
    this.emit(`list_${e}_set(${obj.c}, ${idx.c}, ${this.useAs(val, tyOfElem(e as Elem), valNode)}, __LINE__);`);
  }

  private genDel(s: Stmt & { t: "del" }, sc: Scope): void {
    const t = s.target as Expr & { t: "index" };
    if (t.idx.t === "slice") this.fail(t, "O del de uma fatia ainda não é suportado.", "del of a slice is not supported yet.");
    const obj = this.cx(t.obj, sc);
    const idx = this.cx(t.idx, sc);
    if (obj.ty === undefined || idx.ty === undefined) {
      if (!this.emitMode) return;
      this.unknown(t);
    }
    if (isDict(obj.ty)) {
      if (!assignable(tyOfElem(mapKey(obj.ty as Ty)), idx.ty as Ty)) this.fail(t.idx, `As chaves deste dicionário são ${tyName(tyOfElem(mapKey(obj.ty as Ty)))}, mas aqui a chave é ${tyName(idx.ty)}.`, `This dictionary's keys are ${tyName(tyOfElem(mapKey(obj.ty as Ty)))}, but the key here is ${tyName(idx.ty)}.`);
      this.emit(`${mapC(obj.ty as Ty)}_del(${obj.c}, ${idx.c}, __LINE__);`);
      return;
    }
    const e = elemOf(obj.ty);
    if (!e || !isIntLike(idx.ty)) this.fail(t, "O del funciona com dicionário[chave] ou lista[posição].", "del works with dict[key] or list[position].");
    this.emit(`(void)list_${e}_pop(${obj.c}, ${idx.c}, __LINE__);`);
  }

  /** Métodos de dicionário e de conjunto. */
  private mapMethod(e: Expr & { t: "call" }, fn: Expr & { t: "attr" }, recv0: R, sc: Scope, asStmt: boolean): R | null {
    const name = fn.name;
    let recv = recv0;
    const post = (c: string, ty: Ty, ll?: boolean): R => ({ c, ty, p: P.post, ll });
    const arg = (i: number): R => this.argR(e, i, sc);
    const stmtOnly = (r: R): R | null => {
      if (!asStmt) return this.fail(e, `${name}() não devolve valor (ele altera a coleção).`, `${name}() does not return a value (it changes the collection).`);
      return r;
    };
    // coleção vazia sem tipo: o primeiro uso decide
    if (recv.ty === "set:?" && (name === "add" || name === "update")) {
      const a = arg(0);
      const k = isList(a.ty) || isSet(a.ty) ? (isList(a.ty) ? elemOf(a.ty) : mapKey(a.ty as Ty)) : elemNameOf(a.ty);
      if (k) recv = { ...recv, ty: this.refineMap(fn.obj, sc, setOf(this.keyElem(tyOfElem(k), e.args[0] as Expr))) };
    }
    if (recv.ty === "dict:?" && (name === "setdefault" || name === "get" || name === "update")) {
      if (name === "setdefault") {
        const a = arg(0);
        const b = arg(1);
        const ve = elemNameOf(b.ty);
        if (a.ty && ve) recv = { ...recv, ty: this.refineMap(fn.obj, sc, dictOf(this.keyElem(a.ty, e.args[0] as Expr), ve)) };
      }
    }
    if (recv.ty === "dict:?" || recv.ty === "set:?") {
      if (!this.emitMode) throw UNKNOWN;
      this.fail(fn.obj, `Não sei o tipo desta coleção vazia. Anote: ${fn.obj.t === "name" ? fn.obj.id : "d"}: ${recv.ty === "dict:?" ? "dict[str, int] = {}" : "set[int] = set()"}.`, `I do not know the type of this empty collection. Annotate it: ${fn.obj.t === "name" ? fn.obj.id : "d"}: ${recv.ty === "dict:?" ? "dict[str, int] = {}" : "set[int] = set()"}.`);
    }
    const ty = recv.ty as Ty;
    const C = mapC(ty);
    const k = mapKey(ty);
    const kt = tyOfElem(k);
    const key = (i: number): R => {
      const r = arg(i);
      if (!assignable(kt, r.ty as Ty)) this.fail(e.args[i] as Expr, `${name}() espera ${tyName(kt)}, mas recebeu ${tyName(r.ty)}.`, `${name}() expects ${tyName(kt)}, but received ${tyName(r.ty)}.`);
      return r;
    };
    if (isDict(ty)) {
      const v = dictVal(ty);
      const vt = tyOfElem(v);
      const val = (i: number): string => {
        const r = arg(i);
        if (!assignable(vt, r.ty as Ty) && !r.empty) this.fail(e.args[i] as Expr, `${name}() espera ${tyName(vt)}, mas recebeu ${tyName(r.ty)}.`, `${name}() expects ${tyName(vt)}, but received ${tyName(r.ty)}.`);
        return this.useAs(r, vt, e.args[i] as Expr);
      };
      switch (name) {
        case "get":
          if (e.args.length === 1) this.fail(e, "d.get(chave) devolveria None quando falta; aqui escreva d.get(chave, valor_padrão).", "d.get(key) would return None when the key is missing; here write d.get(key, default).");
          this.nargs(e, name, 2, 2, ".get(chave, valor_padrão)");
          return post(`${C}_get_or(${recv.c}, ${key(0).c}, ${val(1)})`, vt, v === "int");
        case "pop":
          this.nargs(e, name, 1, 2, ".pop(chave) ou .pop(chave, valor_padrão)");
          return e.args.length === 1 ? post(`${C}_pop(${recv.c}, ${key(0).c}, __LINE__)`, vt, v === "int") : post(`${C}_pop_or(${recv.c}, ${key(0).c}, ${val(1)})`, vt, v === "int");
        case "setdefault":
          this.nargs(e, name, 2, 2, ".setdefault(chave, valor_padrão)");
          return post(`${C}_setdefault(${recv.c}, ${key(0).c}, ${val(1)})`, vt, v === "int");
        case "keys":
          this.nargs(e, name, 0, 0, ".keys()");
          return post(`${C}_keys(${recv.c})`, listOf(k));
        case "values":
          this.nargs(e, name, 0, 0, ".values()");
          return post(`${C}_values(${recv.c})`, listOf(v));
        case "items": {
          this.nargs(e, name, 0, 0, ".items()");
          const pair = tupOf([kt, vt]);
          if (!pair) this.fail(e, "Neste modo .items() só funciona quando a chave e o valor são números, textos, bool ou listas simples.", "In this mode .items() only works when the key and value are numbers, strings, bool or simple lists.");
          return post(`${C}_items(${recv.c})`, listOf(elemNameOf(pair)));
        }
        case "clear":
          this.nargs(e, name, 0, 0, ".clear()");
          return stmtOnly(post(`${C}_clear(${recv.c})`, "none"));
        case "copy":
          this.nargs(e, name, 0, 0, ".copy()");
          return post(`${C}_copy(${recv.c})`, ty);
        case "update": {
          this.nargs(e, name, 1, 1, ".update(outro_dicionario)");
          const o = arg(0);
          if (o.ty !== ty && !o.empty) this.fail(e.args[0] as Expr, `update() precisa de outro dicionário do mesmo tipo (${tyName(ty)}).`, `update() needs another dictionary of the same type (${tyName(ty)}).`);
          if (o.empty) return stmtOnly(post("(void)0", "none"));
          return stmtOnly(post(`${C}_update(${recv.c}, ${o.c})`, "none"));
        }
        default:
          return this.fail(fn, `O dicionário não tem o método .${name}() neste modo. Disponíveis: get, pop, setdefault, keys, values, items, clear, copy, update.`, `Dictionaries have no method .${name}() in this mode. Available: get, pop, setdefault, keys, values, items, clear, copy, update.`);
      }
    }
    // conjunto
    const other = (i: number): R => {
      const o = arg(i);
      if (isList(o.ty) && elemOf(o.ty) === k) return post(`dict_${k}_bool_fromkeys(${o.c}, true)`, ty);
      if (o.ty !== ty) this.fail(e.args[i] as Expr, `${name}() precisa de outro conjunto do mesmo tipo (${tyName(ty)}).`, `${name}() needs another set of the same type (${tyName(ty)}).`);
      return o;
    };
    switch (name) {
      case "add":
        this.nargs(e, name, 1, 1, ".add(item)");
        return stmtOnly(post(`${C}_set(${recv.c}, ${key(0).c}, true)`, "none"));
      case "remove":
        this.nargs(e, name, 1, 1, ".remove(item)");
        return stmtOnly(post(`${C}_del(${recv.c}, ${key(0).c}, __LINE__)`, "none"));
      case "discard":
        this.nargs(e, name, 1, 1, ".discard(item)");
        return stmtOnly(post(`${C}_discard(${recv.c}, ${key(0).c})`, "none"));
      case "clear":
        this.nargs(e, name, 0, 0, ".clear()");
        return stmtOnly(post(`${C}_clear(${recv.c})`, "none"));
      case "copy":
        this.nargs(e, name, 0, 0, ".copy()");
        return post(`${C}_copy(${recv.c})`, ty);
      case "update":
        this.nargs(e, name, 1, 1, ".update(outro_conjunto)");
        return stmtOnly(post(`${C}_update(${recv.c}, ${other(0).c})`, "none"));
      case "union":
      case "intersection":
      case "difference":
      case "symmetric_difference": {
        this.nargs(e, name, 1, 1, `.${name}(outro_conjunto)`);
        const f = { union: "union", intersection: "inter", difference: "diff", symmetric_difference: "symdiff" }[name] as string;
        return post(`${C}_${f}(${recv.c}, ${other(0).c})`, ty);
      }
      case "issubset":
        this.nargs(e, name, 1, 1, ".issubset(outro_conjunto)");
        return post(`${C}_subset(${recv.c}, ${other(0).c})`, "bool");
      case "issuperset":
        this.nargs(e, name, 1, 1, ".issuperset(outro_conjunto)");
        return post(`${C}_subset(${other(0).c}, ${recv.c})`, "bool");
      case "isdisjoint":
        this.nargs(e, name, 1, 1, ".isdisjoint(outro_conjunto)");
        return { c: `${C}_inter(${recv.c}, ${other(0).c})->live == 0`, ty: "bool", p: P.eq };
      default:
        return this.fail(fn, `O conjunto não tem o método .${name}() neste modo. Disponíveis: add, remove, discard, clear, copy, update, union, intersection, difference, symmetric_difference, issubset, issuperset, isdisjoint.`, `Sets have no method .${name}() in this mode. Available: add, remove, discard, clear, copy, update, union, intersection, difference, symmetric_difference, issubset, issuperset, isdisjoint.`);
    }
  }

  private listLiteral(e: Expr & { t: "list" }, sc: Scope): R {
    if (e.elts.length === 0) return { c: "NULL", ty: "list:?", p: P.atom, empty: true };
    const rs = e.elts.map((x) => this.cx(x, sc));
    let ty: Ty | undefined;
    for (let i = 0; i < rs.length; i++) {
      const r = rs[i] as R;
      if (r.ty === undefined) {
        if (!this.emitMode) throw UNKNOWN;
        this.unknown(e.elts[i] as Expr);
      }
      if (r.ty === "none" || (isList(r.ty) && elemOf(r.ty) === undefined && !r.empty) || (isList(r.ty) && r.ty !== "list:?" && elemNameOf(r.ty) === undefined)) this.fail(e.elts[i] as Expr, r.ty === "none" ? "Isto não tem valor para guardar na lista." : "Listas de listas de listas ainda não são suportadas.", r.ty === "none" ? "This has no value to keep in the list." : "Lists of lists of lists are not supported yet.");
      if (r.empty) {
        // [[], [1, 2]]: a lista vazia pega o tipo das outras
        continue;
      }
      if (ty === undefined) ty = r.ty;
      else {
        const u = unify(ty, r.ty);
        if (u === null) this.fail(e.elts[i] as Expr, `A lista mistura ${tyName(ty)} e ${tyName(r.ty)}. Em C uma lista guarda um tipo só.`, `The list mixes ${tyName(ty)} and ${tyName(r.ty)}. In C a list holds one type only.`);
        ty = u;
      }
    }
    // bool com int vira int; bool sozinho continua bool
    const el = elemNameOf(ty);
    if (!el) return this.fail(e, "Não sei o tipo dos elementos desta lista. Anote: xs: list[int] = [...].", "I do not know the element type of this list. Annotate it: xs: list[int] = [...].");
    const ct = ctype(tyOfElem(el));
    const items = rs.map((r, i) => (r.empty ? `list_${elemOf(ty) ?? "int"}_new()` : isObj(r.ty) ? this.useAs(r, tyOfElem(el), e.elts[i] as Expr) : r.c));
    return { c: `list_${el}_from(${rs.length}, (${ct}[]){${items.join(", ")}})`, ty: listOf(el), p: P.post };
  }

  private fstring(e: Expr & { t: "fstr" }, sc: Scope): R {
    const pieces: string[] = [];
    const lits: string[] = [];
    let anyExpr = false;
    for (const part of e.parts) {
      if ("lit" in part) {
        pieces.push(cstr(part.lit));
        lits.push(part.lit);
        continue;
      }
      anyExpr = true;
      const r = this.cx(part.e, sc);
      if (r.ty === undefined) {
        if (!this.emitMode) throw UNKNOWN;
        this.unknown(part.e);
      }
      const spec = part.spec;
      if (isList(r.ty)) this.fail(part.e, "Listas dentro de f-string ainda não são suportadas. Use print(lista).", "Lists inside f-strings are not supported yet. Use print(list).");
      if (r.ty === "none") this.fail(part.e, "Isto não tem valor para mostrar.", "This has no value to show.");
      let c: string;
      if (isObj(r.ty)) {
        const N = r.ty === "obj:?" ? "" : objName(r.ty as Ty);
        c = r.ty === "obj:?" ? '"None"' : part.conv === "r" ? `${N}_repr_of(${r.c})` : `${N}_str_of(${r.c})`;
      } else if (spec) {
        const sp = cstr(spec);
        if (r.ty === "str") c = `bt_fmt_s(${r.c}, ${sp})`;
        else if (r.ty === "float") c = `bt_fmt_d(${r.c}, ${sp})`;
        else if (r.ty === "int" || r.ty === "bool") c = `bt_fmt_ll(${r.c}, ${sp})`;
        else c = r.c;
      } else if (part.conv === "r" && r.ty === "str") c = `bt_repr_s(${r.c})`;
      else if (r.ty === "str") c = r.c;
      else if (r.ty === "int") c = `bt_str_ll(${r.c})`;
      else if (r.ty === "float") c = `bt_str_d(${r.c})`;
      else c = `bt_str_b(${r.c})`;
      pieces.push(c);
    }
    if (!anyExpr) {
      const v = lits.join("");
      return { c: cstr(v), ty: "str", p: P.atom, lit: { k: "str", v }, pure: true };
    }
    if (pieces.length === 1) return { c: pieces[0] as string, ty: "str", p: P.atom };
    return { c: `bt_join_n(${pieces.length}, ${pieces.join(", ")})`, ty: "str", p: P.post };
  }

  /** Um método chamado pelo próprio operador: `a + b` vira `a.__add__(b)`. */
  private dunderCall(obj: Expr, name: string, args: Expr[], at: Pos, sc: Scope, asStmt = false): R | null {
    const fn: Expr = { t: "attr", obj, name, line: at.line, col: at.col };
    return this.callExpr({ t: "call", fn, args, kw: [], line: at.line, col: at.col }, sc, asStmt);
  }

  private objBinary(e: Expr & { t: "bin" }, l: R, r: R, sc: Scope): R {
    const nm = BIN_DUNDER[e.op];
    const clsOf = (x: R): ClassInfo | undefined => (isObj(x.ty) && x.ty !== "obj:?" ? this.classes.get(objName(x.ty as Ty)) : undefined);
    const lc = clsOf(l);
    const rc = clsOf(r);
    if (nm && lc && this.findMethod(lc, `__${nm}__`)) return this.dunderCall(e.l, `__${nm}__`, [e.r], e, sc) as R;
    if (nm && rc && this.findMethod(rc, `__r${nm}__`)) return this.dunderCall(e.r, `__r${nm}__`, [e.l], e, sc) as R;
    return this.fail(e, `Não dá para usar ${e.op} entre ${tyName(l.ty)} e ${tyName(r.ty)}. ${lc ? `A classe ${lc.name} precisaria do método __${nm ?? "?"}__.` : ""}`, `Cannot use ${e.op} between ${tyName(l.ty)} and ${tyName(r.ty)}. ${lc ? `The class ${lc.name} would need a __${nm ?? "?"}__ method.` : ""}`);
  }

  private unaryExpr(e: Expr & { t: "unary" }, sc: Scope): R {
    if (e.op === "not") {
      const r = this.toBool(this.cx(e.e, sc, true), e.e);
      return { c: `!${wrap(r, P.un)}`, ty: "bool", p: P.un };
    }
    const r = this.cx(e.e, sc);
    if (r.ty === undefined) {
      if (!this.emitMode) throw UNKNOWN;
      this.unknown(e);
    }
    if (isObj(r.ty) && r.ty !== "obj:?" && (e.op === "-" || e.op === "+")) {
      const nm = e.op === "-" ? "__neg__" : "__pos__";
      if (this.findMethod(this.classes.get(objName(r.ty as Ty)), nm)) return this.dunderCall(e.e, nm, [], e, sc) as R;
    }
    if (!isNum(r.ty)) this.fail(e, `O sinal ${e.op} só funciona com números, não com ${tyName(r.ty)}.`, `The sign ${e.op} only works with numbers, not ${tyName(r.ty)}.`);
    if (e.op === "~") {
      if (r.ty === "float") this.fail(e, "O operador ~ só funciona com inteiros.", "The ~ operator only works with integers.");
      return { c: `~${wrap(r, P.un)}`, ty: "int", p: P.un, ll: r.ll };
    }
    const ty: Ty = r.ty === "bool" ? "int" : r.ty;
    if (e.op === "+") return { ...r, ty };
    if (r.lit && r.lit.k === "int") {
      const v = (-BigInt(r.lit.v)).toString();
      return { c: v, ty: "int", p: P.un, ll: r.ll, lit: { k: "int", v }, pure: true };
    }
    if (e.e.t === "num" && e.e.float) return { c: `-${r.c}`, ty: "float", p: P.un, pure: true };
    return { c: `-${wrap(r, P.un)}`, ty, p: P.un, ll: r.ll, pure: r.pure };
  }

  /** `isinstance(x, Gato)` dentro de um if: lá dentro, x é tratado como Gato (o C converte o ponteiro). */
  private narrowOf(test: Expr, sc: Scope): Map<string, Ty> | null {
    const out = new Map<string, Ty>();
    const visit = (x: Expr): void => {
      if (x.t === "boolop" && x.op === "and") return x.vals.forEach(visit);
      if (x.t === "call" && x.fn.t === "name" && x.fn.id === "isinstance" && x.args.length === 2 && x.args[0]?.t === "name" && x.args[1]?.t === "name") {
        const v = x.args[0].id;
        const ci = this.classes.get(x.args[1].id);
        const cur = this.lookup(sc, v)?.ty;
        if (ci && cur && isObj(cur) && cur !== "obj:?" && isSubclass(ci.name, objName(cur)) && ci.name !== objName(cur)) out.set(v, objOf(ci.name));
      }
    };
    visit(test);
    return out.size ? out : null;
  }

  private withNarrow<T>(m: Map<string, Ty> | null, f: () => T): T {
    if (!m) return f();
    this.narrowed.push(m);
    try {
      return f();
    } finally {
      this.narrowed.pop();
    }
  }

  private boolop(e: Expr & { t: "boolop" }, sc: Scope, asCond: boolean): R {
    const op = e.op === "and" ? "&&" : "||";
    const p = e.op === "and" ? P.land : P.lor;
    let pushed = 0;
    const parts = e.vals.map((v) => {
      const r = this.cx(v, sc, true);
      if (e.op === "and") {
        const nm = this.narrowOf(v, sc);
        if (nm) {
          this.narrowed.push(nm);
          pushed++;
        }
      }
      if (r.ty === undefined) {
        if (!this.emitMode) throw UNKNOWN;
        this.unknown(v);
      }
      if (!asCond && r.ty !== "bool") this.fail(v, `Neste modo "${e.op}" só combina condições (verdadeiro/falso). Aqui o valor é ${tyName(r.ty)}: escreva a comparação, por exemplo "x != 0".`, `In this mode "${e.op}" only combines conditions (true/false). Here the value is ${tyName(r.ty)}: write the comparison, for example "x != 0".`);
      return wrap(this.toBool(r, v), p + 1);
    });
    while (pushed-- > 0) this.narrowed.pop();
    return { c: parts.join(` ${op} `), ty: "bool", p };
  }

  private binary(e: Expr & { t: "bin" }, sc: Scope): R {
    const l = this.cx(e.l, sc);
    const r = this.cx(e.r, sc);
    if (l.ty === undefined || r.ty === undefined) {
      if (!this.emitMode) throw UNKNOWN;
      this.unknown(e);
    }
    if (isObj(l.ty) || isObj(r.ty)) return this.objBinary(e, l, r, sc);
    const op = e.op;
    const lt = l.ty;
    const rt = r.ty;
    const bad = (): never =>
      this.fail(e, `Não dá para usar ${op} entre ${tyName(lt)} e ${tyName(rt)}.`, `Cannot use ${op} between ${tyName(lt)} and ${tyName(rt)}.`, op === "+" && (lt === "str" || rt === "str") ? this.m("Para juntar um texto com um número, use f-string ou str(número).", "To join a string with a number, use an f-string or str(number).") : undefined);
    if (isMap(lt) || isMap(rt)) {
      const f = { "|": "union", "&": "inter", "-": "diff", "^": "symdiff" }[op];
      if (f && isSet(lt) && lt === rt && lt !== "set:?") return { c: `${mapC(lt as Ty)}_${f}(${l.c}, ${r.c})`, ty: lt, p: P.post };
      return bad();
    }
    // listas
    if (isList(lt) || isList(rt)) {
      if (op === "+" && isList(lt) && isList(rt)) {
        const ty = unify(lt, rt);
        const el = elemOf(ty ?? undefined);
        if (!ty || !el) {
          if (l.empty) return { c: r.c, ty: rt, p: P.post };
          if (r.empty) return { c: l.c, ty: lt, p: P.post };
          return bad();
        }
        return { c: `list_${el}_cat(${this.useAs(l, ty, e.l)}, ${this.useAs(r, ty, e.r)})`, ty, p: P.post };
      }
      if (op === "*" && isList(lt) && isIntLike(rt) && elemOf(lt)) return { c: `list_${elemOf(lt)}_repeat(${l.c}, ${r.c})`, ty: lt, p: P.post };
      if (op === "*" && isIntLike(lt) && isList(rt) && elemOf(rt)) return { c: `list_${elemOf(rt)}_repeat(${r.c}, ${l.c})`, ty: rt, p: P.post };
      return bad();
    }
    if (lt === "str" || rt === "str") {
      if (op === "+" && lt === "str" && rt === "str") return { c: `bt_cat(${l.c}, ${r.c})`, ty: "str", p: P.post };
      if (op === "*" && lt === "str" && isIntLike(rt)) return { c: `bt_repeat(${l.c}, ${r.c})`, ty: "str", p: P.post };
      if (op === "*" && isIntLike(lt) && rt === "str") return { c: `bt_repeat(${r.c}, ${l.c})`, ty: "str", p: P.post };
      if (op === "%") this.fail(e, 'A formatação com "%" não é suportada. Use uma f-string: f"valor: {x}".', 'The "%" string formatting is not supported. Use an f-string: f"value: {x}".');
      return bad();
    }
    if (!isNum(lt) || !isNum(rt)) return bad();
    const anyFloat = lt === "float" || rt === "float";
    const ll = !!(l.ll || r.ll);
    const ty: Ty = anyFloat ? "float" : "int";
    const line = "__LINE__";
    switch (op) {
      case "+":
      case "-":
        // inteiros: o C gerado confere se o resultado ainda cabe em 64 bits (o int do Python não tem limite).
        // Somar ou subtrair uma constante pequena (i + 1, n - 1) não precisa: só estoura se o outro lado já estava no limite.
        if (needsCheck(ty, l, r, false)) return { c: `${op === "+" ? "bt_add" : "bt_sub"}(${l.c}, ${r.c}, ${line})`, ty, p: P.post, ll: true };
        return { c: `${wrap(l, P.add)} ${op} ${wrap(r, P.add + 1)}`, ty, p: P.add, ll: !anyFloat && ll, pure: l.pure && r.pure };
      case "*":
        if (needsCheck(ty, l, r, true)) return { c: `bt_mul(${l.c}, ${r.c}, ${line})`, ty, p: P.post, ll: true };
        return { c: `${wrap(l, P.mul)} * ${wrap(r, P.mul + 1)}`, ty, p: P.mul, ll: !anyFloat && ll, pure: l.pure && r.pure };
      case "/": {
        if (r.lit && r.lit.k === "int" && r.lit.v !== "0" && !anyFloat) return { c: `(double)${wrap(l, P.un)} / ${wrap(r, P.mul + 1)}`, ty: "float", p: P.mul };
        if (e.r.t === "num" && e.r.float && Number(e.r.v) !== 0) return { c: `${wrap(l, P.mul)} / ${wrap(r, P.mul + 1)}`, ty: "float", p: P.mul };
        return { c: `bt_div(${l.c}, ${r.c}, ${line})`, ty: "float", p: P.post };
      }
      case "//":
        return anyFloat ? { c: `bt_fdiv(${l.c}, ${r.c}, ${line})`, ty: "float", p: P.post } : { c: `bt_idiv(${l.c}, ${r.c}, ${line})`, ty: "int", p: P.post, ll: true };
      case "%":
        return anyFloat ? { c: `bt_fmod(${l.c}, ${r.c}, ${line})`, ty: "float", p: P.post } : { c: `bt_imod(${l.c}, ${r.c}, ${line})`, ty: "int", p: P.post, ll: true };
      case "**": {
        if (anyFloat || (r.lit && r.lit.k === "int" && r.lit.v.startsWith("-"))) return { c: `pow(${l.c}, ${r.c})`, ty: "float", p: P.post };
        return { c: `bt_ipow(${l.c}, ${r.c}, ${line})`, ty: "int", p: P.post, ll: true };
      }
      case "&":
      case "|":
      case "^": {
        if (anyFloat) this.fail(e, "Operações de bits só funcionam com números inteiros.", "Bit operations only work with integers.");
        const pp = op === "&" ? P.band : op === "^" ? P.bxor : P.bor;
        return { c: `${wrap(l, pp)} ${op} ${wrap(r, pp + 1)}`, ty: "int", p: pp, ll };
      }
      case "<<":
      case ">>":
        if (anyFloat) this.fail(e, "Operações de bits só funcionam com números inteiros.", "Bit operations only work with integers.");
        if (op === "<<" && !(smallLit(l) && r.lit?.k === "int" && Number(r.lit.v) >= 0 && Number(r.lit.v) < 31)) return { c: `bt_shl(${l.c}, ${r.c}, ${line})`, ty: "int", p: P.post, ll: true };
        return { c: `${wrap(l, P.shift)} ${op} ${wrap(r, P.shift + 1)}`, ty: "int", p: P.shift, ll: l.ll };
      case "@":
        return this.fail(e, "O operador @ (matrizes) não é suportado.", "The @ (matrix) operator is not supported.");
      default:
        return bad();
    }
  }

  private compare(e: Expr & { t: "cmp" }, sc: Scope): R {
    const operands = [e.first, ...e.rest];
    const rs = operands.map((x) => this.cx(x, sc));
    const parts: R[] = [];
    for (let i = 0; i < e.ops.length; i++) {
      const op = e.ops[i] as CmpOp;
      parts.push(this.compareOne(op, rs[i] as R, rs[i + 1] as R, operands[i] as Expr, operands[i + 1] as Expr, e, sc));
    }
    if (parts.length === 1) return parts[0] as R;
    return { c: parts.map((x) => wrap(x, P.land + 1)).join(" && "), ty: "bool", p: P.land };
  }

  private compareOne(op: CmpOp, l: R, r: R, ln: Expr, rn: Expr, at: Pos, sc: Scope): R {
    const out = (c: string, p: number): R => ({ c, ty: "bool", p });
    if (l.ty === undefined || r.ty === undefined) {
      if (!this.emitMode) throw UNKNOWN;
      this.unknown(at);
    }
    const lt = l.ty;
    const rt = r.ty;
    const clash = (): never => this.fail(at, `Não dá para comparar ${tyName(lt)} com ${tyName(rt)}.`, `Cannot compare ${tyName(lt)} with ${tyName(rt)}.`);
    if (op === "is" || op === "is not") {
      const neg = op === "is not";
      if (isObj(lt) && isObj(rt)) return out(`${wrap(l, P.eq)} ${neg ? "!=" : "=="} ${wrap(r, P.eq + 1)}`, P.eq);
      if (ln.t === "none" || rn.t === "none") {
        // `x is None` com x que não é objeto: nunca é None
        return out(neg ? "true" : "false", P.atom);
      }
      this.fail(at, 'O "is" só compara objetos e None (x is None). Para valores, use == e !=.', 'The "is" operator only compares objects and None (x is None). For values, use == and !=.');
    }
    if ((isObj(lt) || isObj(rt)) && op !== "in" && op !== "not in") {
      if (!isObj(lt) || !isObj(rt)) {
        if (op === "==" || op === "!=") return out(op === "==" ? "false" : "true", P.atom);
        return clash();
      }
      if (op === "==" || op === "!=") {
        const oi = lt === "obj:?" ? rt : lt;
        const ci = oi === "obj:?" ? undefined : this.classes.get(objName(oi));
        const eqm = ci ? this.findMethod(ci, "__eq__") : null;
        if (!eqm || lt === "obj:?" || rt === "obj:?") return out(`${wrap(l, P.eq)} ${op} ${wrap(r, P.eq + 1)}`, P.eq);
        const call = `BT_EQ_c${objName(lt)}(${l.c}, ${r.c})`;
        return op === "==" ? out(call, P.post) : out(`!${call}`, P.un);
      }
      return this.compareObjOrder(op, l, r, ln, rn, at, sc);
    }
    if (op === "in" || op === "not in") {
      const neg = op === "not in";
      if (rt === "str") {
        if (lt !== "str") clash();
        return neg ? out(`!bt_contains(${r.c}, ${l.c})`, P.un) : out(`bt_contains(${r.c}, ${l.c})`, P.post);
      }
      if (isMap(rt)) {
        if (rt === "dict:?" || rt === "set:?") {
          if (!this.emitMode) throw UNKNOWN;
          this.fail(rn, "Não sei o tipo desta coleção vazia.", "I do not know the type of this empty collection.");
        }
        if (!assignable(tyOfElem(mapKey(rt as Ty)), lt as Ty)) clash();
        return neg ? out(`!${mapC(rt as Ty)}_has(${r.c}, ${l.c})`, P.un) : out(`${mapC(rt as Ty)}_has(${r.c}, ${l.c})`, P.post);
      }
      if (isList(rt)) {
        const el = elemOf(rt);
        if (!el) this.fail(rn, "Não sei o tipo dos elementos desta lista.", "I do not know the element type of this list.");
        if (!assignable(tyOfElem(el), lt)) clash();
        return neg ? out(`!list_${el}_contains(${r.c}, ${l.c})`, P.un) : out(`list_${el}_contains(${r.c}, ${l.c})`, P.post);
      }
      if (isObj(rt) && rt !== "obj:?" && this.findMethod(this.classes.get(objName(rt)), "__contains__")) {
        const c = this.dunderCall(rn, "__contains__", [ln], at, sc) as R;
        return neg ? out(`!${wrap(c, P.un)}`, P.un) : c;
      }
      return this.fail(rn, `O "in" precisa de uma lista ou de um texto do lado direito, não ${tyName(rt)}.`, `"in" needs a list or a string on the right side, not ${tyName(rt)}.`);
    }
    if (lt === "str" || rt === "str") {
      if (lt !== rt) return clash();
      if (op === "==") return out(`bt_eq(${l.c}, ${r.c})`, P.post);
      if (op === "!=") return out(`!bt_eq(${l.c}, ${r.c})`, P.un);
      return out(`bt_cmp(${l.c}, ${r.c}) ${op} 0`, P.rel);
    }
    if (isMap(lt) || isMap(rt)) {
      if (l.empty || r.empty) {
        if (op !== "==" && op !== "!=") return clash();
        const other = l.empty ? r : l;
        if (!isMap(other.ty) || (isMap(lt) !== isMap(rt) && !(l.empty && r.empty))) return clash();
        return out(`${wrap(other, P.post)}->live ${op} 0`, P.eq);
      }
      if (lt !== rt) return clash();
      const M = mapC(lt as Ty);
      if (lt === "dict:?" || lt === "set:?") return clash();
      if (op === "==") return out(`${M}_eq(${l.c}, ${r.c})`, P.post);
      if (op === "!=") return out(`!${M}_eq(${l.c}, ${r.c})`, P.un);
      if (!isSet(lt)) return clash();
      if (op === "<=") return out(`${M}_subset(${l.c}, ${r.c})`, P.post);
      if (op === ">=") return out(`${M}_subset(${r.c}, ${l.c})`, P.post);
      if (op === "<") return out(`${M}_subset(${l.c}, ${r.c}) && ${wrap(l, P.post)}->live < ${wrap(r, P.post)}->live`, P.land);
      return out(`${M}_subset(${r.c}, ${l.c}) && ${wrap(r, P.post)}->live < ${wrap(l, P.post)}->live`, P.land);
    }
    if (isTup(lt) || isTup(rt)) {
      if (lt !== rt) return clash();
      const T = ctype(lt as Ty);
      const L = this.useAs(l, lt, ln);
      const R_ = this.useAs(r, rt, rn);
      if (op === "==") return out(`${T}_eq(${L}, ${R_})`, P.post);
      if (op === "!=") return out(`!${T}_eq(${L}, ${R_})`, P.un);
      if (op === "<") return out(`${T}_lt(${L}, ${R_})`, P.post);
      if (op === ">") return out(`${T}_lt(${R_}, ${L})`, P.post);
      if (op === "<=") return out(`!${T}_lt(${R_}, ${L})`, P.un);
      return out(`!${T}_lt(${L}, ${R_})`, P.un);
    }
    if (isList(lt) || isList(rt)) {
      if (!(isList(lt) && isList(rt))) return clash();
      if (op !== "==" && op !== "!=") this.fail(at, "Listas só podem ser comparadas com == e !=.", "Lists can only be compared with == and !=.");
      const ty = unify(lt, rt);
      const el = elemOf(ty ?? undefined);
      if (!el) {
        // xs == [] : compara o tamanho
        if (l.empty || r.empty) return out(`${wrap(l.empty ? r : l, P.post)}->n ${op} 0`, P.eq);
        return clash();
      }
      const call = `list_${el}_eq(${this.useAs(l, ty ?? lt, ln)}, ${this.useAs(r, ty ?? rt, rn)})`;
      return op === "==" ? out(call, P.post) : out(`!${call}`, P.un);
    }
    if (!isNum(lt) || !isNum(rt)) return clash();
    const eq = op === "==" || op === "!=";
    const pp = eq ? P.eq : P.rel;
    return out(`${wrap(l, pp)} ${op} ${wrap(r, pp + 1)}`, pp);
  }

  private compareObjOrder(op: CmpOp, l: R, r: R, ln: Expr, rn: Expr, at: Pos, sc: Scope): R {
    const name: Record<string, string> = { "<": "__lt__", ">": "__gt__", "<=": "__le__", ">=": "__ge__" };
    const mirror: Record<string, string> = { "<": "__gt__", ">": "__lt__", "<=": "__ge__", ">=": "__le__" };
    const clsOf = (x: R): ClassInfo | undefined => (isObj(x.ty) && x.ty !== "obj:?" ? this.classes.get(objName(x.ty as Ty)) : undefined);
    const lc = clsOf(l);
    const rc = clsOf(r);
    if (lc && this.findMethod(lc, name[op] as string)) return this.dunderCall(ln, name[op] as string, [rn], at, sc) as R;
    if (rc && this.findMethod(rc, mirror[op] as string)) return this.dunderCall(rn, mirror[op] as string, [ln], at, sc) as R;
    return this.fail(at, `Não dá para comparar ${tyName(l.ty)} com ${tyName(r.ty)} usando ${op}: a classe precisa do método ${name[op]}.`, `Cannot compare ${tyName(l.ty)} with ${tyName(r.ty)} using ${op}: the class needs a ${name[op]} method.`);
  }

  private indexExpr(e: Expr & { t: "index" }, sc: Scope): R {
    const obj = this.cx(e.obj, sc);
    if (obj.ty === undefined) {
      if (!this.emitMode) throw UNKNOWN;
      this.unknown(e.obj);
    }
    if (isObj(obj.ty) && obj.ty !== "obj:?" && e.idx.t !== "slice") {
      if (!this.findMethod(this.classes.get(objName(obj.ty as Ty)), "__getitem__")) this.fail(e, `Um objeto ${tyName(obj.ty)} não aceita [ ]: a classe precisa do método __getitem__.`, `A ${tyName(obj.ty)} object does not accept [ ]: the class needs a __getitem__ method.`);
      return this.dunderCall(e.obj, "__getitem__", [e.idx], e, sc) as R;
    }
    if (e.idx.t === "slice") {
      const sl = e.idx;
      const part = (x: Expr | undefined, name: string): string => {
        if (!x) return "BT_NONE";
        const r = this.cx(x, sc);
        if (r.ty === undefined) {
          if (!this.emitMode) throw UNKNOWN;
          this.unknown(x);
        }
        if (!isIntLike(r.ty)) this.fail(x, `O ${name} da fatia precisa ser um número inteiro.`, `The ${name} of the slice must be an integer.`);
        return r.c;
      };
      const lo = part(sl.lo, "início");
      const hi = part(sl.hi, "fim");
      let step = "1";
      if (sl.step) {
        step = part(sl.step, "passo");
        const sr = this.cx(sl.step, sc);
        if (sr.lit && sr.lit.k === "int" && sr.lit.v === "0") this.fail(sl.step, "O passo da fatia não pode ser zero.", "The slice step cannot be zero.");
        if (!sr.lit) this.fail(sl.step, "O passo da fatia precisa ser um número escrito no código (como 2 ou -1).", "The slice step must be a number written in the code (like 2 or -1).");
      }
      if (obj.ty === "str") return { c: `bt_slice_s(${obj.c}, ${lo}, ${hi}, ${step})`, ty: "str", p: P.post };
      const el = elemOf(obj.ty);
      if (!el) this.fail(e, "Só dá para fatiar listas e textos.", "Only lists and strings can be sliced.");
      return { c: `list_${el}_slice(${obj.c}, ${lo}, ${hi}, ${step})`, ty: obj.ty, p: P.post };
    }
    const idx = this.cx(e.idx, sc);
    if (idx.ty === undefined) {
      if (!this.emitMode) throw UNKNOWN;
      this.unknown(e.idx);
    }
    if (isDict(obj.ty)) {
      if (obj.ty === "dict:?") {
        if (!this.emitMode) throw UNKNOWN;
        this.fail(e, "Não sei o tipo deste dicionário vazio. Anote: d: dict[str, int] = {}.", "I do not know the type of this empty dictionary. Annotate it: d: dict[str, int] = {}.");
      }
      const kt = tyOfElem(mapKey(obj.ty as Ty));
      if (!assignable(kt, idx.ty as Ty)) this.fail(e.idx, `As chaves deste dicionário são ${tyName(kt)}, mas aqui a chave é ${tyName(idx.ty)}.`, `This dictionary's keys are ${tyName(kt)}, but the key here is ${tyName(idx.ty)}.`);
      const v = dictVal(obj.ty as Ty);
      return { c: `${mapC(obj.ty as Ty)}_get(${obj.c}, ${idx.c}, __LINE__)`, ty: tyOfElem(v), p: P.post, ll: v === "int" };
    }
    if (isSet(obj.ty)) this.fail(e, "Um conjunto não tem posições (set[i]). Use sorted(conjunto)[i] ou 'x in conjunto'.", "A set has no positions (set[i]). Use sorted(set)[i] or 'x in set'.");
    if (!isIntLike(idx.ty)) this.fail(e.idx, `O índice precisa ser um número inteiro, não ${tyName(idx.ty)}.`, `The index must be an integer, not ${tyName(idx.ty)}.`);
    if (isTup(obj.ty)) {
      const fields = tupFields(obj.ty as Ty);
      if (!idx.lit || idx.lit.k !== "int") this.fail(e.idx, "O índice de uma tupla precisa ser um número escrito no código (t[0], t[1], t[-1]).", "A tuple index must be a number written in the code (t[0], t[1], t[-1]).");
      let k = Number(idx.lit?.v);
      if (k < 0) k += fields.length;
      if (k < 0 || k >= fields.length) this.fail(e.idx, "Este índice está fora da tupla.", "This index is outside the tuple.");
      return { c: `${wrap(obj, P.post)}.f${k}`, ty: fields[k] as Ty, p: P.post, ll: fields[k] === "int" };
    }
    if (obj.ty === "str") return { c: `bt_str_at(${obj.c}, ${idx.c}, __LINE__)`, ty: "str", p: P.post };
    const el = elemOf(obj.ty);
    if (!el) {
      if (obj.ty === "list:?") this.fail(e, "Não sei o tipo dos elementos desta lista.", "I do not know the element type of this list.");
      this.fail(e, `Só dá para usar [ ] com listas e textos, não com ${tyName(obj.ty)}.`, `[ ] only works with lists and strings, not ${tyName(obj.ty)}.`);
    }
    return { c: `list_${el}_get(${obj.c}, ${idx.c}, __LINE__)`, ty: tyOfElem(el), p: P.post, ll: el === "int" };
  }

  /* ----- chamadas ----- */

  /** Devolve null para chamadas que não têm valor (print, append…) quando `asStmt` é true e o C já está pronto em `c`. */
  private callExpr(e: Expr & { t: "call" }, sc: Scope, asStmt: boolean): R | null {
    const fn = e.fn;
    if (fn.t === "name") {
      const name = fn.id;
      const user = this.funcs.get(name);
      if (user && !user.cls) return this.callUser(user, e, sc, asStmt);
      const klass = this.classes.get(name);
      if (klass && !this.lookup(sc, name)) return this.callCtor(klass, e, sc);
      if (sc.fn?.clsParam === name && sc.fn.cls) {
        if (this.descendants(sc.fn.cls).length) this.fail(fn, "Um @classmethod que faz cls(...) numa classe com subclasses ainda não é suportado.", "A @classmethod that does cls(...) in a class with subclasses is not supported yet.");
        return this.callCtor(sc.fn.cls, e, sc);
      }
      const fromN = this.fromNames.get(name);
      if (fromN && !this.lookup(sc, name)) return this.moduleCall(fromN.mod, fromN.name, e, sc, asStmt);
      if (this.lookup(sc, name)) this.fail(fn, `"${name}" é uma variável, não uma função.`, `"${name}" is a variable, not a function.`);
      return this.builtinCall(name, e, sc, asStmt);
    }
    if (fn.t === "attr") {
      if (fn.obj.t === "name" && this.modules.has(fn.obj.id) && !this.lookup(sc, fn.obj.id)) return this.moduleCall(fn.obj.id, fn.name, e, sc, asStmt);
      return this.methodCall(e, fn, sc, asStmt);
    }
    return this.fail(e, "Só dá para chamar funções pelo nome.", "Only functions can be called by name.");
  }

  /** `Pessoa(...)`: cria o objeto com a função Pessoa_new, que chama o __init__. */
  private callCtor(ci: ClassInfo, e: Expr & { t: "call" }, sc: Scope): R {
    const init = this.findMethod(ci, "__init__");
    if (!init) {
      if (e.args.length || e.kw.length) this.fail(e, `${ci.name}() não recebe argumentos: a classe não tem __init__.`, `${ci.name}() takes no arguments: the class has no __init__.`);
      return { c: `${ci.name}_new()`, ty: objOf(ci.name), p: P.post };
    }
    return this.callUser(init, e, sc, false, { ctor: ci }) as R;
  }

  private callUser(fn: Fn, e: Expr & { t: "call" }, sc: Scope, asStmt: boolean, mode: { recv?: string; ctor?: ClassInfo; staticCls?: ClassInfo } = {}): R | null {
    fn.called = true;
    const params = mode.recv !== undefined || mode.ctor ? fn.params.slice(1) : fn.params;
    const bound: (Expr | null)[] = params.map(() => null);
    e.args.forEach((a, i) => {
      if (i >= params.length) this.fail(a, `A função "${fn.label}" recebe ${params.length} argumento(s), mas foram passados mais.`, `The function "${fn.label}" takes ${params.length} argument(s), but more were given.`);
      bound[i] = a;
    });
    for (const k of e.kw) {
      const i = params.findIndex((p) => p.name === k.name);
      if (i < 0) this.fail(k.v, `A função "${fn.label}" não tem o parâmetro "${k.name}".`, `The function "${fn.label}" has no parameter "${k.name}".`);
      if (bound[i]) this.fail(k.v, `O parâmetro "${k.name}" foi passado duas vezes.`, `The parameter "${k.name}" was passed twice.`);
      bound[i] = k.v;
    }
    const args: string[] = [];
    for (let i = 0; i < params.length; i++) {
      const p = params[i] as FnParam;
      const a = bound[i];
      let r: R;
      let at: Pos = e;
      if (a) {
        r = this.cx(a, sc);
        at = a;
      } else if (p.def) {
        r = this.cx(p.def, this.mod);
        const litDef = p.def.t === "num" || p.def.t === "str" || p.def.t === "bool" || p.def.t === "none" || (p.def.t === "unary" && p.def.e.t === "num");
        if (!r.lit && !litDef) this.fail(p.pos, `O valor padrão de "${p.name}" precisa ser um número, texto ou verdadeiro/falso.`, `The default value of "${p.name}" must be a number, string or True/False.`);
      } else return this.fail(e, `Faltou o argumento "${p.name}" na chamada de "${fn.label}".`, `The argument "${p.name}" is missing in the call to "${fn.label}".`);
      if (r.ty === undefined) {
        if (!this.emitMode) {
          // ainda dá para tipar os outros parâmetros
          args.push(r.c);
          continue;
        }
        this.unknown(at);
      }
      if (r.ty === "none") this.fail(at, "Isto não tem valor para passar à função.", "This has no value to pass to the function.");
      if (p.ann) {
        if (!assignable(p.ann, r.ty) && !r.empty) this.fail(at, `O parâmetro "${p.name}" de "${fn.label}" é ${tyName(p.ann)}, mas recebeu ${tyName(r.ty)}.`, `The parameter "${p.name}" of "${fn.label}" is ${tyName(p.ann)}, but received ${tyName(r.ty)}.`);
        if (p.ty === "list:?" && isList(r.ty) && r.ty !== "list:?") {
          p.ty = r.ty;
          this.changed = true;
        }
      } else if (p.ty === undefined) {
        if (!r.empty) {
          p.ty = r.ty;
          this.changed = true;
        }
      } else {
        const u = unify(p.ty, r.ty);
        if (u === null) this.fail(at, `O parâmetro "${p.name}" de "${fn.label}" já recebeu ${tyName(p.ty)} e agora recebe ${tyName(r.ty)}. Em C cada parâmetro tem um tipo só: anote o tipo ou use outra função.`, `The parameter "${p.name}" of "${fn.label}" already received ${tyName(p.ty)} and now receives ${tyName(r.ty)}. In C each parameter has one type only: annotate the type or use another function.`);
        if (u !== p.ty) {
          p.ty = u;
          this.changed = true;
        }
      }
      args.push(this.useAs(r, p.ty ?? p.ann, at));
    }
    if (mode.ctor) return { c: `${mode.ctor.name}_new(${args.join(", ")})`, ty: objOf(mode.ctor.name), p: P.post };
    if (mode.recv !== undefined) args.unshift(mode.recv);
    const virt = mode.staticCls !== undefined && fn.pyName !== "__init__" && this.isVirtual(mode.staticCls, fn);
    const call = `${cname(fn.name)}${virt ? "_virtual" : ""}(${args.join(", ")})`;
    if (fn.ret === "none") {
      if (asStmt) return { c: call, ty: "none", p: P.post };
      return this.fail(e, `A função "${fn.label}" não devolve valor, então não dá para usar o resultado.`, `The function "${fn.label}" does not return a value, so its result cannot be used.`);
    }
    if (fn.ret === undefined) {
      if (this.emitMode) this.fail(e, `Não consegui descobrir o que a função "${fn.label}" devolve. Anote: def ${fn.pyName}(…) -> int.`, `I could not work out what "${fn.label}" returns. Annotate it: def ${fn.pyName}(…) -> int.`);
      return { c: call, ty: undefined, p: P.post };
    }
    return { c: call, ty: fn.ret, p: P.post, ll: fn.ret === "int" };
  }

  private argR(e: Expr & { t: "call" }, i: number, sc: Scope): R {
    const a = e.args[i] as Expr;
    const r = this.cx(a, sc);
    if (r.ty === undefined) {
      if (!this.emitMode) throw UNKNOWN;
      this.unknown(a);
    }
    if (r.ty === "none") this.fail(a, "Isto não tem valor.", "This has no value.");
    return r;
  }

  private nargs(e: Expr & { t: "call" }, name: string, min: number, max: number, usage: string): void {
    if (e.kw.length) this.fail(e.kw[0]?.v ?? e, `${name} não aceita argumentos com nome aqui.`, `${name} does not accept keyword arguments here.`);
    if (e.args.length < min || e.args.length > max) this.fail(e, `${name} espera ${min === max ? min : `${min} a ${max}`} argumento(s): ${usage}.`, `${name} expects ${min === max ? min : `${min} to ${max}`} argument(s): ${usage}.`);
  }

  private builtinCall(name: string, e: Expr & { t: "call" }, sc: Scope, asStmt: boolean): R | null {
    const post = (c: string, ty: Ty, ll?: boolean): R => ({ c, ty, p: P.post, ll });
    switch (name) {
      case "print":
        if (!asStmt) this.fail(e, "print() mostra na tela e não devolve valor.", "print() shows on screen and does not return a value.");
        return this.printCall(e, sc);
      case "input": {
        this.nargs(e, "input", 0, 1, "input(mensagem)");
        const prompt = e.args[0] ? this.argR(e, 0, sc) : null;
        if (prompt && prompt.ty !== "str") this.fail(e.args[0] as Expr, "A mensagem do input precisa ser um texto.", "The input prompt must be a string.");
        return post(`bt_input(${prompt ? prompt.c : "NULL"}, __LINE__)`, "str");
      }
      case "int": {
        this.nargs(e, "int", 0, 1, "int(valor)");
        if (!e.args[0]) return { c: "0", ty: "int", p: P.atom, ll: false, lit: { k: "int", v: "0" } };
        const r = this.argR(e, 0, sc);
        if (r.ty === "str") return post(`bt_to_int(${r.c}, __LINE__)`, "int", true);
        if (r.ty === "float") return { c: `(long long)${wrap(r, P.un)}`, ty: "int", p: P.un, ll: true };
        if (isIntLike(r.ty)) return { c: r.c, ty: "int", p: r.p, ll: r.ll, lit: r.lit?.k === "int" ? r.lit : undefined, pure: r.pure };
        return this.fail(e, `int() não aceita ${tyName(r.ty)}.`, `int() does not accept ${tyName(r.ty)}.`);
      }
      case "float": {
        this.nargs(e, "float", 0, 1, "float(valor)");
        if (!e.args[0]) return { c: "0.0", ty: "float", p: P.atom };
        const r = this.argR(e, 0, sc);
        if (r.ty === "str") return post(`bt_to_float(${r.c}, __LINE__)`, "float");
        if (r.ty === "float") return r;
        if (isIntLike(r.ty)) return { c: `(double)${wrap(r, P.un)}`, ty: "float", p: P.un };
        return this.fail(e, `float() não aceita ${tyName(r.ty)}.`, `float() does not accept ${tyName(r.ty)}.`);
      }
      case "str": {
        this.nargs(e, "str", 0, 1, "str(valor)");
        if (!e.args[0]) return { c: '""', ty: "str", p: P.atom, lit: { k: "str", v: "" } };
        const r = this.argR(e, 0, sc);
        if (r.ty === "str") return r;
        if (r.ty === "int") return post(`bt_str_ll(${r.c})`, "str");
        if (r.ty === "float") return post(`bt_str_d(${r.c})`, "str");
        if (r.ty === "bool") return post(`bt_str_b(${r.c})`, "str");
        if (isObj(r.ty)) return r.ty === "obj:?" ? { c: '"None"', ty: "str", p: P.atom, lit: { k: "str", v: "None" } } : post(`${objName(r.ty as Ty)}_str_of(${r.c})`, "str");
        return this.fail(e, "str() de uma lista ainda não é suportado. Use print(lista).", "str() of a list is not supported yet. Use print(list).");
      }
      case "bool": {
        this.nargs(e, "bool", 0, 1, "bool(valor)");
        if (!e.args[0]) return { c: "false", ty: "bool", p: P.atom };
        return this.toBool(this.argR(e, 0, sc), e);
      }
      case "len": {
        this.nargs(e, "len", 1, 1, "len(valor)");
        const r = this.argR(e, 0, sc);
        if (r.ty === "str") return post(`bt_len_s(${r.c})`, "int", true);
        if (isObj(r.ty) && r.ty !== "obj:?" && this.findMethod(this.classes.get(objName(r.ty as Ty)), "__len__")) return this.dunderCall(e.args[0] as Expr, "__len__", [], e, sc) as R;
        if (isList(r.ty)) return { c: `${wrap(r, P.post)}->n`, ty: "int", p: P.post, ll: true };
        if (isTup(r.ty)) return { c: String(tupFields(r.ty as Ty).length), ty: "int", p: P.atom, ll: true };
        if (isMap(r.ty) && !String(r.ty).endsWith(":?")) return { c: `${wrap(r, P.post)}->live`, ty: "int", p: P.post, ll: true };
        if (isMap(r.ty) && !this.emitMode) throw UNKNOWN;
        return this.fail(e, `len() não funciona com ${tyName(r.ty)}.`, `len() does not work with ${tyName(r.ty)}.`);
      }
      case "abs": {
        this.nargs(e, "abs", 1, 1, "abs(número)");
        const r = this.argR(e, 0, sc);
        if (r.ty === "float") return post(`fabs(${r.c})`, "float");
        if (isIntLike(r.ty)) return post(`llabs(${r.c})`, "int", true);
        return this.fail(e, `abs() não funciona com ${tyName(r.ty)}.`, `abs() does not work with ${tyName(r.ty)}.`);
      }
      case "round": {
        this.nargs(e, "round", 1, 2, "round(número) ou round(número, casas)");
        const r = this.argR(e, 0, sc);
        if (!isNum(r.ty)) this.fail(e, `round() não funciona com ${tyName(r.ty)}.`, `round() does not work with ${tyName(r.ty)}.`);
        if (e.args.length === 1) return isIntLike(r.ty) ? { ...r, ty: "int" } : post(`bt_round(${r.c})`, "int", true);
        const n = this.argR(e, 1, sc);
        if (!isIntLike(n.ty)) this.fail(e.args[1] as Expr, "O número de casas do round precisa ser inteiro.", "The number of places in round must be an integer.");
        return post(`bt_round_n(${r.c}, ${n.c})`, "float");
      }
      case "pow": {
        this.nargs(e, "pow", 2, 2, "pow(base, expoente)");
        return this.binary({ t: "bin", op: "**", l: e.args[0] as Expr, r: e.args[1] as Expr, line: e.line, col: e.col }, sc);
      }
      case "min":
      case "max":
        return this.minMax(name, e, sc);
      case "sum": {
        this.nargs(e, "sum", 1, 1, "sum(lista)");
        const r = this.argR(e, 0, sc);
        if (r.ty === "list:int") return post(`list_int_sum(${r.c}, __LINE__)`, "int", true);
        if (r.ty === "list:float") return post(`list_float_sum(${r.c})`, "float");
        if (r.ty === "list:?") this.fail(e, "Não sei o tipo dos elementos desta lista.", "I do not know the element type of this list.");
        return this.fail(e, "sum() só soma listas de números (list[int] ou list[float]).", "sum() only adds lists of numbers (list[int] or list[float]).");
      }
      case "sorted": {
        if (e.args.length !== 1) this.fail(e, "sorted(lista) ou sorted(lista, reverse=True).", "sorted(list) or sorted(list, reverse=True).");
        const r = this.keysOf(this.argR(e, 0, sc), e, true);
        const el = elemOf(r.ty);
        if (!el) this.fail(e, "sorted() precisa de uma lista de tipo conhecido.", "sorted() needs a list of known type.");
        const o = this.sortOpts(e, sc, "sorted", r);
        if (o.key) return post(`list_${el}_sorted_key_${o.key.el}(${r.c}, ${o.key.c}, ${o.rev})`, r.ty as Ty);
        return post(`list_${el}_sorted(${r.c}, ${o.rev})`, r.ty as Ty);
      }
      case "list": {
        this.nargs(e, "list", 0, 1, "list(…)");
        if (!e.args[0]) return { c: "NULL", ty: "list:?", p: P.atom, empty: true };
        const a = e.args[0];
        if (a.t === "call" && a.fn.t === "name" && a.fn.id === "range") {
          if (a.args.length < 1 || a.args.length > 3 || a.kw.length) this.fail(a, "range aceita de 1 a 3 números.", "range takes 1 to 3 numbers.");
          const rs = a.args.map((_x, i) => this.argR(a, i, sc));
          for (const [i, r] of rs.entries()) if (!isIntLike(r.ty)) this.fail(a.args[i] as Expr, "range só aceita números inteiros.", "range only accepts integers.");
          const [x, y, z] = rs;
          const [s0, s1, s2] = rs.length === 1 ? ["0", (x as R).c, "1"] : [(x as R).c, (y as R).c, z ? z.c : "1"];
          return post(`list_int_range(${s0}, ${s1}, ${s2})`, "list:int");
        }
        const r0 = this.argR(e, 0, sc);
        const r = this.keysOf(r0, e, false);
        if (isList(r.ty) && elemOf(r.ty)) return post(isMap(r0.ty) || r0.ty === "str" ? r.c : `list_${elemOf(r.ty)}_copy(${r.c})`, r.ty as Ty);
        return this.fail(e, "list() só aceita outra lista, um dicionário ou range(...) neste modo.", "list() only accepts another list, a dictionary or range(...) in this mode.");
      }
      case "range":
        return this.fail(e, "range só pode ser usado em um for (for i in range(...)) ou em list(range(...)).", "range can only be used in a for loop (for i in range(...)) or in list(range(...)).");
      case "enumerate":
      case "zip":
        return this.fail(e, `${name} só pode ser usado em um for.`, `${name} can only be used in a for loop.`);
      case "chr": {
        this.nargs(e, "chr", 1, 1, "chr(número)");
        const r = this.argR(e, 0, sc);
        if (!isIntLike(r.ty)) this.fail(e, "chr() precisa de um número inteiro.", "chr() needs an integer.");
        return post(`bt_chr(${r.c}, __LINE__)`, "str");
      }
      case "ord": {
        this.nargs(e, "ord", 1, 1, "ord(letra)");
        const r = this.argR(e, 0, sc);
        if (r.ty !== "str") this.fail(e, "ord() precisa de um texto de uma letra.", "ord() needs a one-letter string.");
        return post(`bt_ord(${r.c}, __LINE__)`, "int", true);
      }
      case "exit":
      case "quit": {
        this.nargs(e, name, 0, 1, `${name}(código)`);
        if (!asStmt) this.fail(e, `${name}() encerra o programa e não devolve valor.`, `${name}() ends the program and does not return a value.`);
        const r = e.args[0] ? this.argR(e, 0, sc) : null;
        return { c: `exit(${r ? r.c : "0"})`, ty: "none", p: P.post };
      }
      case "isinstance": {
        this.nargs(e, "isinstance", 2, 2, "isinstance(valor, Classe)");
        const x = this.argR(e, 0, sc);
        const second = e.args[1] as Expr;
        const names = second.t === "tuple" ? second.elts : [second];
        const parts: string[] = [];
        for (const nm of names) {
          if (nm.t !== "name") return this.fail(nm, "O segundo argumento de isinstance precisa ser o nome de uma classe (ou int, str, float…).", "The second argument of isinstance must be a class name (or int, str, float…).");
          const ci = this.classes.get(nm.id);
          if (ci) {
            if (!isObj(x.ty)) parts.push("false");
            else if (x.ty === "obj:?") parts.push("false");
            else {
              const S = objName(x.ty as Ty);
              if (isSubclass(S, ci.name)) parts.push(`${wrap(x, P.eq + 1)} != NULL`);
              else if (isSubclass(ci.name, S)) parts.push(`${ci.name}_isinstance(${x.c})`);
              else parts.push("false");
            }
          } else if (["int", "float", "str", "bool", "list", "dict", "set", "tuple"].includes(nm.id)) {
            const t = x.ty as Ty;
            const yes = nm.id === "int" ? t === "int" || t === "bool" : nm.id === "list" ? isList(t) : nm.id === "dict" ? isDict(t) : nm.id === "set" ? isSet(t) : nm.id === "tuple" ? isTup(t) : t === nm.id;
            parts.push(yes ? "true" : "false");
          } else return this.fail(nm, `"${nm.id}" não é uma classe do programa nem int, float, str, bool, list, dict, set ou tuple.`, `"${nm.id}" is not a class of the program nor int, float, str, bool, list, dict, set or tuple.`);
        }
        const c = parts.length === 1 ? (parts[0] as string) : parts.join(" || ");
        return { c, ty: "bool", p: parts.length === 1 ? P.eq : P.lor };
      }
      case "type":
        return this.fail(e, "type() só funciona assim: type(x).__name__ (o nome da classe). Para testar a classe use isinstance(x, Classe).", "type() only works like this: type(x).__name__ (the class name). To test the class use isinstance(x, Class).");
      case "open":
        return this.fail(e, "Arquivos (open) ainda não são suportados neste modo.", "Files (open) are not supported in this mode yet.");
      case "set": {
        this.nargs(e, "set", 0, 1, "set() ou set(lista)");
        if (!e.args[0]) return { c: "NULL", ty: "set:?", p: P.atom, empty: true };
        const r0 = this.argR(e, 0, sc);
        const r = r0.ty === "str" ? this.keysOf(r0, e, true) : r0;
        const el = isList(r.ty) ? elemOf(r.ty) : isSet(r.ty) ? mapKey(r.ty as Ty) : undefined;
        if (!el) return this.fail(e, "set() só aceita uma lista (ou outro conjunto) neste modo.", "set() only accepts a list (or another set) in this mode.");
        this.keyElem(tyOfElem(el), e);
        if (isSet(r.ty)) return post(`${mapC(r.ty as Ty)}_copy(${r.c})`, r.ty as Ty);
        return post(`dict_${el}_bool_fromkeys(${r.c}, true)`, setOf(el));
      }
      case "dict": {
        this.nargs(e, "dict", 0, 1, "dict() ou dict(lista_de_pares)");
        if (!e.args[0]) return { c: "NULL", ty: "dict:?", p: P.atom, empty: true };
        const r = this.argR(e, 0, sc);
        if (isDict(r.ty)) return post(`${mapC(r.ty as Ty)}_copy(${r.c})`, r.ty as Ty);
        const pt = isList(r.ty) && elemOf(r.ty) ? tyOfElem(elemOf(r.ty) as Elem) : undefined;
        if (!pt || !isTup(pt) || tupFields(pt).length !== 2) return this.fail(e, "dict() só aceita outro dicionário ou uma lista de pares (chave, valor).", "dict() only accepts another dictionary or a list of (key, value) pairs.");
        const [kf, vf] = tupFields(pt) as [Ty, Ty];
        const k = this.keyElem(kf, e);
        const v = elemNameOf(vf) as Elem;
        return post(`dict_${k}_${v}_frompairs(${r.c})`, dictOf(k, v));
      }
      case "tuple":
      case "frozenset":
        return this.fail(e, `${name}() ainda não é suportado. Use listas.`, `${name}() is not supported yet. Use lists.`);
      case "any":
      case "all": {
        this.nargs(e, name, 1, 1, `${name}(lista)`);
        const r = this.argR(e, 0, sc);
        const el = elemOf(r.ty);
        if (!el || !(el === "int" || el === "float" || el === "bool" || el === "str")) return this.fail(e, `${name}() precisa de uma lista de números, textos ou bool.`, `${name}() needs a list of numbers, strings or bool.`);
        return post(`list_${el}_${name}(${r.c})`, "bool");
      }
      case "hash": {
        this.nargs(e, "hash", 1, 1, "hash(valor)");
        const r = this.argR(e, 0, sc);
        const t = r.ty as Ty;
        let c: string;
        if (t === "int" || t === "bool") c = `BT_HASH_NUM(${r.c})`;
        else if (t === "float") c = `BT_HASH_D(${r.c})`;
        else if (t === "str") c = `BT_HASH_STR(${r.c})`;
        else if (isTup(t) && !/[IFBS]/.test(t.slice(4))) c = `tup_${t.slice(4)}_hash(${r.c})`;
        else if (isObj(t) && t !== "obj:?") {
          const ci = this.classes.get(objName(t)) as ClassInfo;
          const hm = this.findMethod(ci, "__hash__");
          c = hm ? this.objCall(ci, hm, r.c) : `bt_hash_ptr(${r.c})`;
          return post(c, "int", true);
        } else return this.fail(e, `hash() não funciona com ${tyName(t)} (só números, textos, tuplas e objetos).`, `hash() does not work with ${tyName(t)} (only numbers, strings, tuples and objects).`);
        return post(`(long long)${c}`, "int", true);
      }
      case "repr": {
        this.nargs(e, "repr", 1, 1, "repr(valor)");
        const r = this.argR(e, 0, sc);
        if (r.ty === "str") return post(`bt_repr_s(${r.c})`, "str");
        if (r.ty === "int") return post(`bt_str_ll(${r.c})`, "str");
        if (r.ty === "float") return post(`bt_repr_d(${r.c})`, "str");
        if (r.ty === "bool") return post(`bt_str_b(${r.c})`, "str");
        if (r.ty === "obj:?") return { c: '"None"', ty: "str", p: P.atom, lit: { k: "str", v: "None" } };
        if (isObj(r.ty)) return post(`${objName(r.ty as Ty)}_repr_of(${r.c})`, "str");
        return this.fail(e, "repr() só funciona com números, textos, bool e objetos por enquanto. Use print(valor) para listas.", "repr() only works with numbers, strings, bool and objects for now. Use print(value) for lists.");
      }
      case "map": {
        this.nargs(e, "map", 2, 2, "map(função, lista)");
        const lst = this.argR(e, 1, sc);
        const m = this.mapList(e.args[0] as Expr, lst, e.args[1] as Expr, sc);
        return post(m.c, listOf(m.el));
      }
      case "filter":
      case "reversed":
      case "divmod":
      case "format":
      case "id":
      case "iter":
      case "next":
      case "vars":
      case "globals":
      case "locals":
      case "eval":
      case "exec":
        return this.fail(e, `${name}() ainda não é suportado neste modo.`, `${name}() is not supported in this mode yet.`);
      default:
        return this.fail(e.fn, `A função "${name}" não existe. Defina-a com def ${name}(…) antes de usar.`, `The function "${name}" does not exist. Define it with def ${name}(…) before using it.`);
    }
  }

  /** `f` aplicada a cada elemento da lista: serve para map(f, xs) e para key=f. `f` é int, float, str, len, abs ou uma função sua. */
  private mapList(f: Expr, lst: R, at: Pos, sc: Scope): { c: string; el: Elem } {
    const xe = elemOf(lst.ty);
    if (!xe) return this.fail(at, "Preciso de uma lista de tipo conhecido aqui.", "I need a list of known type here.");
    const xeTy = tyOfElem(xe);
    if (f.t === "attr" && f.name === "get" && f.obj.t === "name" && isDict(this.varTy(sc, f.obj.id))) {
      const dty = this.varTy(sc, f.obj.id) as Ty;
      if (dty !== "dict:?" && tyOfElem(mapKey(dty)) === xeTy) return { c: `${mapC(dty)}_getlist(${cname(f.obj.id)}, ${lst.c}, __LINE__)`, el: dictVal(dty) };
    }
    if (f.t !== "name") return this.fail(f, "Aqui a função precisa ser um nome: int, float, str, len, abs ou uma função sua (def).", "Here the function must be a name: int, float, str, len, abs or a function of yours (def).");
    const nm = f.id;
    const user = this.funcs.get(nm);
    if (user) {
      user.called = true;
      const p = user.params[0];
      if (user.params.length !== 1 || !p) return this.fail(f, `A função "${nm}" precisa ter um parâmetro só para ser usada assim.`, `The function "${nm}" must have exactly one parameter to be used this way.`);
      if (p.ty === undefined && !p.ann) {
        p.ty = xeTy;
        this.changed = true;
      }
      if (p.ty !== undefined && p.ty !== xeTy && this.emitMode) return this.fail(f, `A função "${nm}" recebe ${tyName(p.ty)}, mas os elementos são ${tyName(xeTy)}.`, `The function "${nm}" takes ${tyName(p.ty)}, but the elements are ${tyName(xeTy)}.`);
      const ret = user.retAnn ?? user.ret;
      if (ret === undefined) {
        if (!this.emitMode) throw UNKNOWN;
        return this.fail(f, `Não consegui descobrir o que a função "${nm}" devolve. Anote: def ${nm}(…) -> int.`, `I could not work out what "${nm}" returns. Annotate it: def ${nm}(…) -> int.`);
      }
      if (ret !== "int" && ret !== "float" && ret !== "bool" && ret !== "str") return this.fail(f, `A função "${nm}" devolve ${tyName(ret)}; aqui ela precisa devolver número, texto ou bool.`, `The function "${nm}" returns ${tyName(ret)}; here it must return a number, string or bool.`);
      return { c: `list_${xe}_map_${ret}(${lst.c}, ${cname(nm)})`, el: ret };
    }
    const wrong = (): never => this.fail(f, `${nm}() não serve para uma lista de ${tyName(xeTy)} aqui.`, `${nm}() does not work on a list of ${tyName(xeTy)} here.`);
    if (xe !== "int" && xe !== "float" && xe !== "bool" && xe !== "str") {
      if (nm === "len") return { c: `list_${xe}_map_int(${lst.c}, bt_len_${xe})`, el: "int" };
      if ((nm === "sum" || nm === "min" || nm === "max") && (xe === "li" || xe === "lf")) return { c: `list_${xe}_map_${xe === "li" ? "int" : "float"}(${lst.c}, bt_${nm}_${xe})`, el: xe === "li" ? "int" : "float" };
      return wrong();
    }
    switch (nm) {
      case "int":
        if (xe === "str") return { c: `bt_map_int_s(${lst.c}, __LINE__)`, el: "int" };
        if (xe === "float") return { c: `bt_map_int_f(${lst.c})`, el: "int" };
        if (xe === "bool") return { c: `bt_map_int_b(${lst.c})`, el: "int" };
        return { c: `list_int_copy(${lst.c})`, el: "int" };
      case "float":
        if (xe === "str") return { c: `bt_map_float_s(${lst.c}, __LINE__)`, el: "float" };
        if (xe === "int") return { c: `bt_map_float_i(${lst.c})`, el: "float" };
        if (xe === "float") return { c: `list_float_copy(${lst.c})`, el: "float" };
        return wrong();
      case "str":
        if (xe === "int") return { c: `bt_map_str_i(${lst.c})`, el: "str" };
        if (xe === "float") return { c: `bt_map_str_f(${lst.c})`, el: "str" };
        if (xe === "str") return { c: `list_str_copy(${lst.c})`, el: "str" };
        return wrong();
      case "len":
        if (xe === "str") return { c: `list_str_map_int(${lst.c}, bt_len_s)`, el: "int" };
        return wrong();
      case "abs":
        if (xe === "int") return { c: `list_int_map_int(${lst.c}, llabs)`, el: "int" };
        if (xe === "float") return { c: `list_float_map_float(${lst.c}, fabs)`, el: "float" };
        return wrong();
      default:
        return this.fail(f, `"${nm}" não existe ou não pode ser usada assim. Use int, float, str, len, abs ou uma função sua (def).`, `"${nm}" does not exist or cannot be used this way. Use int, float, str, len, abs or a function of yours (def).`);
    }
  }

  /** reverse= e key= de sorted(), .sort(), min() e max(). */
  private sortOpts(e: Expr & { t: "call" }, sc: Scope, who: string, lst: R): { rev: string; key: { c: string; el: Elem } | null } {
    let rev = "false";
    let key: { c: string; el: Elem } | null = null;
    for (const k of e.kw) {
      if (k.name === "reverse") {
        const rr = this.cx(k.v, sc);
        if (rr.ty !== "bool") this.fail(k.v, "reverse precisa ser True ou False.", "reverse must be True or False.");
        rev = rr.c;
      } else if (k.name === "key") {
        key = this.mapList(k.v, lst, k.v, sc);
        if (!["int", "float", "bool", "str"].includes(key.el)) this.fail(k.v, "A chave da ordenação precisa ser um número, um texto ou bool.", "The sort key must be a number, a string or bool.");
      } else this.fail(k.v, `${who}() não aceita "${k.name}" neste modo (só key e reverse).`, `${who}() does not accept "${k.name}" in this mode (only key and reverse).`);
    }
    return { rev, key };
  }

  private minMax(name: string, e: Expr & { t: "call" }, sc: Scope): R {
    if (e.kw.length && e.args.length === 1 && e.kw.length === 1 && e.kw[0]?.name === "key") {
      const r = this.keysOf(this.argR(e, 0, sc), e, false);
      const el = elemOf(r.ty);
      if (!el) return this.fail(e, `${name}() com um argumento precisa de uma lista de tipo conhecido.`, `${name}() with one argument needs a list of known type.`);
      const o = this.sortOpts(e, sc, name, r);
      return { c: `list_${el}_best_${(o.key as { el: Elem }).el}(${r.c}, ${(o.key as { c: string }).c}, ${name === "max"}, __LINE__)`, ty: tyOfElem(el), p: P.post, ll: el === "int" };
    }
    if (e.kw.length) this.fail(e.kw[0]?.v ?? e, `${name}() só aceita key= com uma lista (max(lista, key=len)).`, `${name}() only accepts key= with a list (max(list, key=len)).`);
    if (e.args.length === 0) this.fail(e, `${name}() precisa de argumentos.`, `${name}() needs arguments.`);
    const rs = e.args.map((_, i) => this.argR(e, i, sc));
    if (rs.length === 1) {
      const r = this.keysOf(rs[0] as R, e, false);
      const el = elemOf(r.ty);
      if (!el) return this.fail(e, `${name}() com um argumento precisa de uma lista de tipo conhecido.`, `${name}() with one argument needs a list of known type.`);
      return { c: `list_${el}_${name}(${r.c}, __LINE__)`, ty: tyOfElem(el), p: P.post, ll: el === "int" };
    }
    let ty: Ty = "int";
    for (const r of rs) {
      if (!isNum(r.ty)) this.fail(e, `${name}() com vários valores só funciona com números.`, `${name}() with several values only works with numbers.`);
      if (r.ty === "float") ty = "float";
    }
    const fnName = `bt_${name}_${ty === "float" ? "d" : "ll"}`;
    let c = (rs[0] as R).c;
    for (let i = 1; i < rs.length; i++) c = `${fnName}(${c}, ${(rs[i] as R).c})`;
    return { c, ty, p: P.post, ll: ty === "int" };
  }

  private intArg(e: Expr & { t: "call" }, i: number, sc: Scope, who: string): R {
    const r = this.argR(e, i, sc);
    if (!isIntLike(r.ty)) this.fail(e.args[i] as Expr, `${who} precisa de números inteiros.`, `${who} needs integers.`);
    return r;
  }

  private moduleCall(mod: string, name: string, e: Expr & { t: "call" }, sc: Scope, asStmt: boolean): R | null {
    const post = (c: string, ty: Ty, ll?: boolean): R => ({ c, ty, p: P.post, ll });
    const num = (i: number): R => {
      const r = this.argR(e, i, sc);
      if (!isNum(r.ty)) this.fail(e.args[i] as Expr, `${mod}.${name} precisa de números.`, `${mod}.${name} needs numbers.`);
      return r;
    };
    if (mod === "math") {
      const one = ["sqrt", "sin", "cos", "tan", "asin", "acos", "atan", "exp", "log10", "log2", "fabs"];
      if (one.includes(name)) {
        this.nargs(e, `math.${name}`, 1, 1, `math.${name}(x)`);
        return post(`${name}(${num(0).c})`, "float");
      }
      switch (name) {
        case "floor":
        case "ceil":
        case "trunc": {
          this.nargs(e, `math.${name}`, 1, 1, `math.${name}(x)`);
          const r = num(0);
          if (isIntLike(r.ty)) return { ...r, ty: "int" };
          return { c: `(long long)${name === "trunc" ? "trunc" : name}(${r.c})`, ty: "int", p: P.un, ll: true };
        }
        case "pow":
          this.nargs(e, "math.pow", 2, 2, "math.pow(x, y)");
          return post(`pow(${num(0).c}, ${num(1).c})`, "float");
        case "atan2":
        case "hypot":
          this.nargs(e, `math.${name}`, 2, 2, `math.${name}(y, x)`);
          return post(`${name}(${num(0).c}, ${num(1).c})`, "float");
        case "log":
          this.nargs(e, "math.log", 1, 2, "math.log(x) ou math.log(x, base)");
          return e.args.length === 1 ? post(`log(${num(0).c})`, "float") : post(`log(${num(0).c}) / log(${num(1).c})`, "float");
        case "degrees":
          this.nargs(e, "math.degrees", 1, 1, "math.degrees(x)");
          return { c: `${wrap(num(0), P.mul)} * 180.0 / 3.141592653589793`, ty: "float", p: P.mul };
        case "radians":
          this.nargs(e, "math.radians", 1, 1, "math.radians(x)");
          return { c: `${wrap(num(0), P.mul)} * 3.141592653589793 / 180.0`, ty: "float", p: P.mul };
        case "gcd": {
          this.nargs(e, "math.gcd", 2, 2, "math.gcd(a, b)");
          const a = num(0);
          const b = num(1);
          if (!isIntLike(a.ty) || !isIntLike(b.ty)) this.fail(e, "math.gcd precisa de inteiros.", "math.gcd needs integers.");
          return post(`bt_gcd(${a.c}, ${b.c})`, "int", true);
        }
        default:
      }
      return this.fail(e.fn, `math.${name} não existe neste modo.`, `math.${name} does not exist in this mode.`);
    }
    if (mod === "heapq") {
      const lst = (): R => {
        const r = this.argR(e, 0, sc);
        if (!isList(r.ty) || !elemOf(r.ty)) this.fail(e.args[0] as Expr, `heapq.${name} precisa de uma lista de tipo conhecido.`, `heapq.${name} needs a list of known type.`);
        if (!r.pure) this.fail(e.args[0] as Expr, "Guarde a lista em uma variável antes de usar heapq.", "Store the list in a variable before using heapq.");
        return r;
      };
      switch (name) {
        case "heappush": {
          this.nargs(e, "heapq.heappush", 2, 2, "heapq.heappush(fila, item)");
          const r0 = this.argR(e, 0, sc);
          const item = this.argR(e, 1, sc);
          if (r0.ty === "list:?" && item.ty) this.refineList(e.args[0] as Expr, sc, item.ty);
          const r = lst();
          const el = elemOf(r.ty) as Elem;
          if (!assignable(tyOfElem(el), item.ty as Ty)) this.fail(e.args[1] as Expr, `Esta fila guarda ${tyName(tyOfElem(el))}, mas o item é ${tyName(item.ty)}.`, `This queue holds ${tyName(tyOfElem(el))}, but the item is ${tyName(item.ty)}.`);
          return { c: `list_${el}_heappush(${r.c}, ${item.c})`, ty: "none", p: P.post };
        }
        case "heappop": {
          this.nargs(e, "heapq.heappop", 1, 1, "heapq.heappop(fila)");
          const r = lst();
          const el = elemOf(r.ty) as Elem;
          return post(`list_${el}_heappop(${r.c}, __LINE__)`, tyOfElem(el), el === "int");
        }
        case "heapify": {
          this.nargs(e, "heapq.heapify", 1, 1, "heapq.heapify(lista)");
          const r = lst();
          return { c: `list_${elemOf(r.ty)}_heapify(${r.c})`, ty: "none", p: P.post };
        }
        default:
          return this.fail(e.fn, `heapq.${name} não existe neste modo (use heappush, heappop ou heapify).`, `heapq.${name} does not exist in this mode (use heappush, heappop or heapify).`);
      }
    }
    // random
    switch (name) {
      case "randint": {
        this.nargs(e, "random.randint", 2, 2, "random.randint(a, b)");
        const a = this.intArg(e, 0, sc, "random.randint");
        const b = this.intArg(e, 1, sc, "random.randint");
        return post(`bt_randint(${a.c}, ${b.c}, __LINE__)`, "int", true);
      }
      case "randrange": {
        this.nargs(e, "random.randrange", 1, 3, "random.randrange(fim), (início, fim) ou (início, fim, passo)");
        const xs = e.args.map((_, i) => this.intArg(e, i, sc, "random.randrange"));
        if (xs.length === 1) return post(`bt_randrange(0, ${(xs[0] as R).c}, 1, __LINE__)`, "int", true);
        return post(`bt_randrange(${(xs[0] as R).c}, ${(xs[1] as R).c}, ${xs[2] ? xs[2].c : "1"}, __LINE__)`, "int", true);
      }
      case "random":
        this.nargs(e, "random.random", 0, 0, "random.random()");
        return post("bt_random()", "float");
      case "uniform": {
        this.nargs(e, "random.uniform", 2, 2, "random.uniform(a, b)");
        const a = num(0);
        const b = num(1);
        return post(`bt_uniform(${a.c}, ${b.c})`, "float");
      }
      case "gauss": {
        this.nargs(e, "random.gauss", 2, 2, "random.gauss(média, desvio)");
        return post(`bt_gauss(${num(0).c}, ${num(1).c})`, "float");
      }
      case "choice": {
        this.nargs(e, "random.choice", 1, 1, "random.choice(lista)");
        const r = this.argR(e, 0, sc);
        const el = elemOf(r.ty);
        if (!el) this.fail(e, "random.choice precisa de uma lista de tipo conhecido.", "random.choice needs a list of known type.");
        if (!r.pure) this.fail(e.args[0] as Expr, "Guarde a lista em uma variável antes de usar random.choice.", "Store the list in a variable before using random.choice.");
        return { c: `${wrap(r, P.post)}->v[bt_choice_index(${r.c}->n, __LINE__)]`, ty: tyOfElem(el as Elem), p: P.post, ll: el === "int" };
      }
      case "shuffle": {
        this.nargs(e, "random.shuffle", 1, 1, "random.shuffle(lista)");
        if (!asStmt) this.fail(e, "random.shuffle muda a lista e não devolve valor.", "random.shuffle changes the list and returns no value.");
        const r = this.argR(e, 0, sc);
        const el = elemOf(r.ty);
        if (!el) this.fail(e, "random.shuffle precisa de uma lista de tipo conhecido.", "random.shuffle needs a list of known type.");
        return { c: `list_${el}_shuffle(${r.c})`, ty: "none", p: P.post };
      }
      case "seed": {
        this.nargs(e, "random.seed", 0, 1, "random.seed(n)");
        if (!asStmt) this.fail(e, "random.seed não devolve valor.", "random.seed does not return a value.");
        if (e.args.length === 0) return { c: "bt_seed()", ty: "none", p: P.post };
        return { c: `bt_seed_n(${this.intArg(e, 0, sc, "random.seed").c})`, ty: "none", p: P.post };
      }
      default:
    }
    return this.fail(e.fn, `random.${name} não existe neste modo (use seed, random, randint, randrange, uniform, gauss, choice ou shuffle).`, `random.${name} does not exist in this mode (use seed, random, randint, randrange, uniform, gauss, choice or shuffle).`);
  }

  private objMethodCall(e: Expr & { t: "call" }, fn: Expr & { t: "attr" }, recv: R, sc: Scope, asStmt: boolean): R | null {
    if (recv.ty === "obj:?") this.fail(fn, `None não tem o método "${fn.name}".`, `None has no method "${fn.name}".`);
    const ci = this.classes.get(objName(recv.ty as Ty)) as ClassInfo;
    const m = this.findMethod(ci, fn.name);
    if (!m) {
      if (this.findField(ci, fn.name)) this.fail(fn, `"${fn.name}" é um campo de ${ci.name}, não um método: não use parênteses.`, `"${fn.name}" is a field of ${ci.name}, not a method: do not use parentheses.`);
      this.fail(fn, `Um objeto ${ci.name} não tem o método "${fn.name}".`, `A ${ci.name} object has no method "${fn.name}".`);
    }
    if (m.kind === "static" || m.kind === "class") return this.callUser(m, e, sc, asStmt);
    const selfC = this.deref(recv, fn.obj, fn.name, sc);
    const cast = m.cls && m.cls !== ci ? `(${m.cls.name} *)${selfC}` : selfC;
    return this.callUser(m, e, sc, asStmt, { recv: cast, staticCls: ci });
  }

  /** `super().metodo(...)`: chama a versão da classe base (sempre direto, sem escolher em tempo de execução). */
  private superCall(e: Expr & { t: "call" }, fn: Expr & { t: "attr" }, sc: Scope, asStmt: boolean): R | null {
    const cur = sc.fn?.cls;
    if (!cur || !cur.base) this.fail(fn, "super() só funciona dentro de um método de uma classe que herda de outra (class Filha(Base)).", "super() only works inside a method of a class that inherits from another (class Child(Base)).");
    const base = (cur as ClassInfo).base as ClassInfo;
    const m = this.findMethod(base, fn.name);
    if (!m) this.fail(fn, `A classe ${base.name} não tem o método "${fn.name}".`, `The class ${base.name} has no method "${fn.name}".`);
    const selfName = cname((sc.fn as Fn).params[0]?.name as string);
    const mm = m as Fn;
    return this.callUser(mm, e, sc, asStmt, { recv: mm.cls === cur ? selfName : `(${mm.cls?.name} *)${selfName}` });
  }

  private methodCall(e: Expr & { t: "call" }, fn: Expr & { t: "attr" }, sc: Scope, asStmt: boolean): R | null {
    if (fn.obj.t === "call" && fn.obj.fn.t === "name" && fn.obj.fn.id === "super" && !this.lookup(sc, "super")) return this.superCall(e, fn, sc, asStmt);
    const kc = this.classRef(fn.obj, sc);
    if (kc) {
      const m = this.findMethod(kc, fn.name);
      if (!m) this.fail(fn, `A classe ${kc.name} não tem o método "${fn.name}".`, `The class ${kc.name} has no method "${fn.name}".`);
      if ((m as Fn).kind !== "static" && (m as Fn).kind !== "class") this.fail(fn, `"${fn.name}" é um método de objeto: chame-o a partir de um objeto (obj.${fn.name}(…)), não da classe.`, `"${fn.name}" is an instance method: call it on an object (obj.${fn.name}(…)), not on the class.`);
      return this.callUser(m as Fn, e, sc, asStmt);
    }
    const name = fn.name;
    let recv = this.cx(fn.obj, sc);
    if (recv.ty === undefined) {
      if (!this.emitMode) throw UNKNOWN;
      this.unknown(fn.obj);
    }
    if (isObj(recv.ty)) return this.objMethodCall(e, fn, recv, sc, asStmt);
    const post = (c: string, ty: Ty, ll?: boolean): R => ({ c, ty, p: P.post, ll });
    const arg = (i: number): R => this.argR(e, i, sc);
    const want = (i: number, ty: Ty, what: string): R => {
      const r = arg(i);
      if (!assignable(ty, r.ty as Ty)) this.fail(e.args[i] as Expr, `${name}() espera ${what}, mas recebeu ${tyName(r.ty)}.`, `${name}() expects ${what}, but received ${tyName(r.ty)}.`);
      if (isObj(ty) && isObj(r.ty)) return { ...r, c: this.useAs(r, ty, e.args[i] as Expr), ty: r.ty };
      return r;
    };
    if (e.kw.length && !(name === "sort" && e.kw.every((k) => k.name === "reverse" || k.name === "key")) && !(name === "split")) this.fail(e.kw[0]?.v ?? e, `${name}() não aceita argumentos com nome neste modo.`, `${name}() does not accept keyword arguments in this mode.`);
    const stmtOnly = (r: R): R | null => {
      if (!asStmt) return this.fail(e, `${name}() não devolve valor (ele altera a lista).`, `${name}() does not return a value (it changes the list).`);
      return r;
    };

    if (recv.ty === "str") {
      const s = recv.c;
      switch (name) {
        case "upper":
        case "lower":
        case "strip":
        case "lstrip":
        case "rstrip":
        case "capitalize":
          this.nargs(e, name, 0, 0, `.${name}()`);
          return post(`bt_${name}(${s})`, "str");
        case "replace":
          this.nargs(e, name, 2, 2, ".replace(antigo, novo)");
          return post(`bt_replace(${s}, ${want(0, "str", "um texto").c}, ${want(1, "str", "um texto").c})`, "str");
        case "startswith":
        case "endswith":
          this.nargs(e, name, 1, 1, `.${name}(texto)`);
          return post(`bt_${name}(${s}, ${want(0, "str", "um texto").c})`, "bool");
        case "find":
          this.nargs(e, name, 1, 1, ".find(texto)");
          return post(`bt_find(${s}, ${want(0, "str", "um texto").c})`, "int", true);
        case "count":
          this.nargs(e, name, 1, 1, ".count(texto)");
          return post(`bt_count(${s}, ${want(0, "str", "um texto").c})`, "int", true);
        case "isdigit":
        case "isalpha":
        case "isalnum":
        case "isspace":
          this.nargs(e, name, 0, 0, `.${name}()`);
          return post(`bt_${name}(${s})`, "bool");
        case "split":
          if (e.kw.length) this.fail(e.kw[0]?.v ?? e, "split() não aceita argumentos com nome neste modo.", "split() does not accept keyword arguments in this mode.");
          this.nargs(e, name, 0, 1, ".split() ou .split(separador)");
          return post(`bt_split(${s}, ${e.args[0] ? want(0, "str", "um texto").c : "NULL"})`, "list:str");
        case "join": {
          this.nargs(e, name, 1, 1, "separador.join(lista_de_textos)");
          const r = arg(0);
          if (r.ty !== "list:str") this.fail(e.args[0] as Expr, `join() precisa de uma lista de textos (list[str]), não ${tyName(r.ty)}.`, `join() needs a list of strings (list[str]), not ${tyName(r.ty)}.`);
          return post(`bt_join(${s}, ${r.c})`, "str");
        }
        case "format":
          return this.fail(e, "O .format() não é suportado. Use uma f-string: f\"valor: {x}\".", 'The .format() method is not supported. Use an f-string: f"value: {x}".');
        default:
          return this.fail(fn, `O texto não tem o método .${name}() neste modo. Disponíveis: upper, lower, strip, lstrip, rstrip, replace, startswith, endswith, find, count, split, join, isdigit, isalpha, isalnum, isspace, capitalize.`, `Strings have no method .${name}() in this mode. Available: upper, lower, strip, lstrip, rstrip, replace, startswith, endswith, find, count, split, join, isdigit, isalpha, isalnum, isspace, capitalize.`);
      }
    }
    if (isMap(recv.ty)) return this.mapMethod(e, fn, recv, sc, asStmt);
    if (isList(recv.ty)) {
      let el = elemOf(recv.ty);
      const needsElem = ["append", "insert", "extend", "remove", "index", "count"].includes(name);
      if (!el && needsElem) {
        // lista ainda sem tipo: o primeiro valor inserido decide
        const probe = name === "extend" ? arg(0) : arg(name === "insert" ? 1 : 0);
        const probeTy = name === "extend" ? (elemOf(probe.ty) ? tyOfElem(elemOf(probe.ty) as Elem) : undefined) : probe.ty;
        if (elemNameOf(probeTy) !== undefined) {
          const nt = this.refineList(fn.obj, sc, probeTy);
          recv = { ...recv, ty: nt };
          el = elemOf(nt);
        }
      }
      if (!el) {
        if (!this.emitMode) throw UNKNOWN;
        this.fail(fn.obj, `Não sei o tipo dos elementos desta lista. Anote: ${fn.obj.t === "name" ? fn.obj.id : "xs"}: list[int] = [].`, `I do not know the element type of this list. Annotate it: ${fn.obj.t === "name" ? fn.obj.id : "xs"}: list[int] = [].`);
      }
      const L = `list_${el}`;
      const itemTy = tyOfElem(el);
      switch (name) {
        case "append": {
          this.nargs(e, name, 1, 1, ".append(valor)");
          return stmtOnly(post(`${L}_append(${recv.c}, ${want(0, itemTy, tyName(itemTy)).c})`, "none"));
        }
        case "extend": {
          this.nargs(e, name, 1, 1, ".extend(outra_lista)");
          const r = arg(0);
          if (!isList(r.ty) || (elemOf(r.ty) !== undefined && elemOf(r.ty) !== el)) this.fail(e.args[0] as Expr, `extend() precisa de uma lista de ${tyName(itemTy)}.`, `extend() needs a list of ${tyName(itemTy)}.`);
          return stmtOnly(post(`${L}_extend(${recv.c}, ${this.useAs(r, recv.ty, e.args[0] as Expr)})`, "none"));
        }
        case "insert": {
          this.nargs(e, name, 2, 2, ".insert(posição, valor)");
          const i = want(0, "int", "um número inteiro");
          return stmtOnly(post(`${L}_insert(${recv.c}, ${i.c}, ${want(1, itemTy, tyName(itemTy)).c})`, "none"));
        }
        case "pop": {
          this.nargs(e, name, 0, 1, ".pop() ou .pop(posição)");
          const i = e.args[0] ? want(0, "int", "um número inteiro").c : "-1";
          return post(`${L}_pop(${recv.c}, ${i}, __LINE__)`, itemTy, el === "int");
        }
        case "remove":
          this.nargs(e, name, 1, 1, ".remove(valor)");
          return stmtOnly(post(`${L}_remove(${recv.c}, ${want(0, itemTy, tyName(itemTy)).c}, __LINE__)`, "none"));
        case "index":
          this.nargs(e, name, 1, 1, ".index(valor)");
          return post(`${L}_index(${recv.c}, ${want(0, itemTy, tyName(itemTy)).c}, __LINE__)`, "int", true);
        case "count":
          this.nargs(e, name, 1, 1, ".count(valor)");
          return post(`${L}_count(${recv.c}, ${want(0, itemTy, tyName(itemTy)).c})`, "int", true);
        case "sort": {
          if (e.args.length) this.fail(e, ".sort() só aceita key= e reverse=.", ".sort() only accepts key= and reverse=.");
          const o = this.sortOpts(e, sc, "sort", recv);
          if (o.key) return stmtOnly(post(`${L}_sort_key_${o.key.el}(${recv.c}, ${o.key.c}, ${o.rev})`, "none"));
          return stmtOnly(post(`${L}_sort(${recv.c}, ${o.rev})`, "none"));
        }
        case "reverse":
        case "clear":
          this.nargs(e, name, 0, 0, `.${name}()`);
          return stmtOnly(post(`${L}_${name}(${recv.c})`, "none"));
        case "copy":
          this.nargs(e, name, 0, 0, ".copy()");
          return post(`${L}_copy(${recv.c})`, recv.ty as Ty);
        default:
          return this.fail(fn, `A lista não tem o método .${name}() neste modo. Disponíveis: append, extend, insert, pop, remove, index, count, sort, reverse, clear, copy.`, `Lists have no method .${name}() in this mode. Available: append, extend, insert, pop, remove, index, count, sort, reverse, clear, copy.`);
      }
    }
    return this.fail(fn, `${tyName(recv.ty)} não tem métodos neste modo.`, `${tyName(recv.ty)} has no methods in this mode.`);
  }

  /* ----- print ----- */

  private printCall(e: Expr & { t: "call" }, sc: Scope): R | null {
    let sep: R = { c: '" "', ty: "str", p: P.atom, lit: { k: "str", v: " " } };
    let end: R = { c: '"\\n"', ty: "str", p: P.atom, lit: { k: "str", v: "\n" } };
    for (const k of e.kw) {
      if (k.name !== "sep" && k.name !== "end") this.fail(k.v, `print() não aceita "${k.name}" neste modo (só sep e end).`, `print() does not accept "${k.name}" in this mode (only sep and end).`);
      const r = this.cx(k.v, sc);
      if (r.ty !== "str") this.fail(k.v, `${k.name} precisa ser um texto.`, `${k.name} must be a string.`);
      if (k.name === "sep") sep = r;
      else end = r;
    }
    type Item = { lit: string } | { f: string; arg: string } | { stmt: string };
    const items: Item[] = [];
    const lit = (r: R): Item => (r.lit && r.lit.k === "str" ? { lit: r.lit.v } : { f: "%s", arg: r.c });
    e.args.forEach((a, i) => {
      if (i > 0) items.push(lit(sep));
      const r = this.cx(a, sc);
      if (r.ty === undefined) {
        if (!this.emitMode) throw UNKNOWN;
        this.unknown(a);
      }
      if (r.ty === "none") this.fail(a, "Isto não tem valor para mostrar.", "This has no value to show.");
      if (r.lit?.k === "str") items.push({ lit: r.lit.v });
      else if (r.lit?.k === "int") items.push({ lit: r.lit.v });
      else if (r.lit?.k === "bool") items.push({ lit: r.lit.v ? "True" : "False" });
      else if (r.ty === "str") items.push({ f: "%s", arg: r.c });
      else if (r.ty === "int") items.push({ f: "%lld", arg: r.ll ? r.c : `(long long)${wrap(r, P.un)}` });
      else if (r.ty === "bool") items.push({ f: "%s", arg: `${wrap(r, P.lor + 1)} ? "True" : "False"` });
      else if (r.ty === "float") items.push({ f: "%s", arg: `bt_repr_d(${r.c})` });
      else if (r.ty === "obj:?") items.push({ lit: "None" });
      else if (isObj(r.ty)) items.push({ f: "%s", arg: `${objName(r.ty as Ty)}_str_of(${r.c})` });
      else if (isTup(r.ty)) items.push({ stmt: `${ctype(r.ty as Ty)}_put(${r.c});` });
      else if (isDict(r.ty) && r.ty !== "dict:?") items.push({ stmt: `${mapC(r.ty as Ty)}_put(${r.c});` });
      else if (isSet(r.ty)) this.fail(a, "A ordem dos itens de um conjunto não é definida (nem no Python). Imprima sorted(conjunto).", "The order of a set's items is not defined (not even in Python). Print sorted(set).");
      else {
        const el = elemOf(r.ty);
        if (!el) this.fail(a, "Não sei o tipo dos elementos desta lista.", "I do not know the element type of this list.");
        items.push({ stmt: `list_${el}_put(${r.c});` });
      }
    });
    items.push(lit(end));
    // junta tudo em printf; as listas quebram a sequência
    let fmt = "";
    const args: string[] = [];
    const flush = (): void => {
      if (fmt === "" && args.length === 0) return;
      this.emit(`printf(${cstr(fmt)}${args.length ? ", " + args.join(", ") : ""});`);
      fmt = "";
      args.length = 0;
    };
    for (const it of items) {
      if ("lit" in it) fmt += it.lit.replace(/%/g, "%%");
      else if ("f" in it) {
        fmt += it.f;
        args.push(it.arg);
      } else {
        flush();
        this.emit(it.stmt);
      }
    }
    flush();
    return null;
  }
}

/* ───────────── utilidades de linhas ───────────── */

function firstLine(stmts: Stmt[]): number | null {
  return stmts[0]?.line ?? null;
}
function lastLine(stmts: Stmt[]): number | null {
  const s = stmts[stmts.length - 1];
  if (!s) return null;
  if (s.t === "if") return lastLine(s.orelse) ?? lastLine(s.body) ?? s.line;
  if (s.t === "while" || s.t === "for") return lastLine(s.body) ?? s.line;
  return s.line;
}

/* ───────────── API ───────────── */

export interface TranslateOptions {
  lang?: Lang;
}

export function translatePy(src: string, opts: TranslateOptions = {}): PyResult {
  const lang = opts.lang ?? "pt";
  try {
    const prog = parseProgram(src);
    return new Translator(prog, lang, src).run();
  } catch (e) {
    if (e instanceof PyError) {
      return { ok: false, errors: [{ line: e.pos.line, col: e.pos.col, message: e.msg[lang] + (e.hint ? ` ${e.hint[lang]}` : ""), severity: "error" }], warnings: [], lines: [] };
    }
    if (e === UNKNOWN) {
      return { ok: false, errors: [{ line: 1, col: 1, message: lang === "pt" ? "Não consegui descobrir os tipos deste programa." : "I could not work out the types of this program.", severity: "error" }], warnings: [], lines: [] };
    }
    throw e;
  }
}

const lineDirective = (n: number, file: string): string => `#line ${n} "${file.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

/** O C com a biblioteca e `#line` para o seu .py: é o que o GCC compila (e o GDB depura). */
export function cForBuild(res: PyResult, file: string, opts: { declsOnly?: boolean } = {}): string {
  const base = file.replace(/^.*[\\/]/, "");
  const out: string[] = [];
  if (opts.declsOnly) out.push("#define BT_DECLS_ONLY");
  out.push(`#define BT_FILE ${cstr(base)}`);
  out.push(lineDirective(1, "buture_py.h"));
  out.push(RUNTIME.replace(/\n$/, ""));
  if (res.prelude?.length) {
    out.push(lineDirective(1, "buture_py.h"), ...res.prelude);
  }
  let expect = -1;
  for (const l of res.lines) {
    const py = l.py ?? 1;
    if (py !== expect) out.push(lineDirective(py, file));
    out.push(l.text);
    expect = py + 1;
  }
  return out.join("\n") + "\n";
}

/** O mesmo C só com declarações da biblioteca: a visão de assembly não mostra o miolo dela. */
export const PY_ASM_TAG = "<python>";
export function cForAsmView(res: PyResult): string {
  return cForBuild(res, PY_ASM_TAG, { declsOnly: true });
}

/** Junta `}` com o `else` seguinte (estilo K&R) para ler melhor. */
function tidy(lines: PyLine[]): PyLine[] {
  const out: PyLine[] = [];
  for (const l of lines) {
    const prev = out[out.length - 1];
    if (prev && /^\s*\}$/.test(prev.text) && /^\s*else\b/.test(l.text) && prev.text.search(/\S/) === l.text.search(/\S/)) {
      out[out.length - 1] = { py: l.py, text: `${prev.text} ${l.text.trim()}` };
    } else out.push(l);
  }
  return out;
}

/** C pronto para ler e compilar em outro lugar: biblioteca no começo e o seu código, sem `#line`. */
export function cStandalone(res: PyResult, pySource: string): string {
  const pyLines = pySource.split("\n");
  const out: string[] = [RUNTIME.replace(/\n$/, ""), ...(res.prelude ?? []), "", "/* ===== o seu programa, traduzido ===== */", ""];
  let lastPy: number | null = null;
  for (const l of tidy(res.lines)) {
    const structural = /^\s*(\}|else\b)/.test(l.text);
    if (!structural && l.py != null && l.py !== lastPy) {
      const src = (pyLines[l.py - 1] ?? "").trim();
      if (src) out.push(`${" ".repeat(l.text.search(/\S|$/))}/* ${src.replace(/\*\//g, "* /")} */`);
      lastPy = l.py;
    }
    out.push(l.text);
  }
  return out.join("\n") + "\n";
}

export interface PyBlock {
  /** linha do Python (null para o cabeçalho e as declarações) */
  py: number | null;
  lines: string[];
}

/** O C gerado agrupado pela linha de Python de onde saiu (para o painel "C gerado"). */
export function cBlocks(res: PyResult): PyBlock[] {
  const blocks: PyBlock[] = [{ py: null, lines: ['#include "buture_py.h"  /* a biblioteca de apoio (listas, textos, erros) */'] }];
  for (const l of tidy(res.lines)) {
    const last = blocks[blocks.length - 1] as PyBlock;
    const isClose = l.text.trim() === "}";
    if (isClose || l.py === last.py || (l.py == null && last.py == null)) last.lines.push(l.text);
    else blocks.push({ py: l.py, lines: [l.text] });
  }
  return blocks;
}


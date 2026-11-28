import type { Lang } from "@/lib/i18n";
import type { Diagnostic } from "./diagnostics";

export interface Friendly {
  title: string;
  tip?: string;
}

type Text = { pt: string; en: string };
const T = (pt: string, en: string): Text => ({ pt, en });

interface Rule {
  re: RegExp;
  build: (m: RegExpExecArray, d: Diagnostic) => { title: Text; tip?: Text };
}

const HEADERS: Record<string, string> = {
  printf: "stdio.h", scanf: "stdio.h", puts: "stdio.h", putchar: "stdio.h", getchar: "stdio.h",
  fgets: "stdio.h", fopen: "stdio.h", fclose: "stdio.h", fprintf: "stdio.h", sprintf: "stdio.h",
  snprintf: "stdio.h", fscanf: "stdio.h", perror: "stdio.h", fputs: "stdio.h",
  malloc: "stdlib.h", calloc: "stdlib.h", realloc: "stdlib.h", free: "stdlib.h", exit: "stdlib.h",
  rand: "stdlib.h", srand: "stdlib.h", atoi: "stdlib.h", atof: "stdlib.h", abs: "stdlib.h",
  qsort: "stdlib.h", system: "stdlib.h",
  strlen: "string.h", strcpy: "string.h", strncpy: "string.h", strcmp: "string.h", strncmp: "string.h",
  strcat: "string.h", memcpy: "string.h", memset: "string.h", strchr: "string.h", strstr: "string.h",
  sqrt: "math.h", pow: "math.h", sin: "math.h", cos: "math.h", tan: "math.h", floor: "math.h",
  ceil: "math.h", fabs: "math.h", log: "math.h", exp: "math.h", round: "math.h",
  time: "time.h", clock: "time.h",
  isalpha: "ctype.h", isdigit: "ctype.h", isalnum: "ctype.h", isspace: "ctype.h", toupper: "ctype.h",
  tolower: "ctype.h", isupper: "ctype.h", islower: "ctype.h",
  sleep: "unistd.h",
};

const TYPE_HEADERS: Record<string, string> = {
  size_t: "stddef.h", bool: "stdbool.h", true: "stdbool.h", false: "stdbool.h",
  uint8_t: "stdint.h", uint16_t: "stdint.h", uint32_t: "stdint.h", uint64_t: "stdint.h",
  int8_t: "stdint.h", int16_t: "stdint.h", int32_t: "stdint.h", int64_t: "stdint.h",
  FILE: "stdio.h",
};

const q = (s: string | undefined): string => `\`${s ?? ""}\``;

const RULES: Rule[] = [
  {
    re: /^expected ';' before '?(.+?)'?( token)?$/,
    build: (m, d) => ({
      title: T(`Faltou um ${q(";")} no fim da linha ${d.line}.`, `Missing ${q(";")} at the end of line ${d.line}.`),
      tip: T(
        `Todo comando em C termina com ${q(";")}. Confira o fim da linha ${d.line} (antes de ${q(m[1])}).`,
        `Every C statement ends with ${q(";")}. Check the end of line ${d.line} (before ${q(m[1])}).`,
      ),
    }),
  },
  {
    re: /^implicit declaration of function '(\w+)'/,
    build: (m) => {
      const h = HEADERS[m[1] ?? ""];
      return h
        ? {
            title: T(`A função ${q(m[1])} não é conhecida.`, `Function ${q(m[1])} is unknown.`),
            tip: T(`Adicione ${q(`#include <${h}>`)} no topo do arquivo.`, `Add ${q(`#include <${h}>`)} at the top of the file.`),
          }
        : {
            title: T(`A função ${q(m[1])} não foi declarada.`, `Function ${q(m[1])} was not declared.`),
            tip: T(
              `Declare ou defina ${q(m[1])} antes de usá-la, ou confira se escreveu o nome certo.`,
              `Declare or define ${q(m[1])} before using it, or check the spelling.`,
            ),
          };
    },
  },
  {
    re: /^incompatible implicit declaration of built-in function '(\w+)'/,
    build: (m) => {
      const h = HEADERS[m[1] ?? ""];
      return {
        title: T(`Faltou o include de ${q(m[1])}.`, `Missing include for ${q(m[1])}.`),
        tip: h ? T(`Adicione ${q(`#include <${h}>`)}.`, `Add ${q(`#include <${h}>`)}.`) : undefined,
      };
    },
  },
  {
    re: /^'(\w+)' undeclared \(first use in this function\)/,
    build: (m) => ({
      title: T(`A variável ${q(m[1])} não existe aqui.`, `Variable ${q(m[1])} does not exist here.`),
      tip: T(
        `Declare antes de usar (ex: ${q(`int ${m[1]};`)}) ou confira se escreveu o nome igualzinho (C diferencia maiúsculas e minúsculas).`,
        `Declare it first (e.g. ${q(`int ${m[1]};`)}) or check the spelling (C is case-sensitive).`,
      ),
    }),
  },
  {
    re: /^unknown type name '(\w+)'/,
    build: (m) => {
      const h = TYPE_HEADERS[m[1] ?? ""];
      return {
        title: T(`O tipo ${q(m[1])} não é conhecido.`, `Type ${q(m[1])} is unknown.`),
        tip: h
          ? T(`Adicione ${q(`#include <${h}>`)} no topo.`, `Add ${q(`#include <${h}>`)} at the top.`)
          : T("Confira o nome do tipo ou defina-o com struct/typedef.", "Check the type name or define it with struct/typedef."),
      };
    },
  },
  {
    re: /^format '(%[\w.*-]+)' expects argument of type '([^']+\*)', but argument (\d+) has type '([^'*]+)'/,
    build: () => ({
      title: T(`Faltou o ${q("&")} no scanf.`, `Missing ${q("&")} in scanf.`),
      tip: T(
        `O scanf precisa do endereço da variável: use ${q("&variavel")} (exceto para textos em vetor de char).`,
        `scanf needs the variable's address: use ${q("&variable")} (except for char arrays).`,
      ),
    }),
  },
  {
    re: /^format '(%[\w.*-]+)' expects argument of type '([^']+)', but argument (\d+) has type '([^']+)'/,
    build: (m) => ({
      title: T(
        `O formato ${q(m[1])} não combina com o valor (que é ${q(m[4])}).`,
        `Format ${q(m[1])} does not match the value (which is ${q(m[4])}).`,
      ),
      tip: T(
        `Use ${q("%d")} para int, ${q("%f")} para float/double (no scanf, ${q("%lf")} para double), ${q("%c")} para char e ${q("%s")} para texto.`,
        `Use ${q("%d")} for int, ${q("%f")} for float/double (in scanf, ${q("%lf")} for double), ${q("%c")} for char and ${q("%s")} for text.`,
      ),
    }),
  },
  {
    re: /^format '(%[\w.*-]+)' expects a matching '([^']+)' argument/,
    build: (m) => ({
      title: T(`Faltou um valor para o ${q(m[1])}.`, `Missing a value for ${q(m[1])}.`),
      tip: T(
        "Cada % no texto precisa de um valor correspondente depois da vírgula.",
        "Each % in the text needs a matching value after the comma.",
      ),
    }),
  },
  {
    re: /^too many arguments for format/,
    build: () => ({
      title: T("Você passou valores a mais para o printf.", "You passed extra values to printf."),
      tip: T("Confira se há um % para cada valor.", "Check there is one % for each value."),
    }),
  },
  {
    re: /^control reaches end of non-void function/,
    build: () => ({
      title: T("A função precisa devolver um valor.", "The function must return a value."),
      tip: T(`Adicione um ${q("return valor;")} no final.`, `Add a ${q("return value;")} at the end.`),
    }),
  },
  {
    re: /^unused variable '(\w+)'/,
    build: (m) => ({
      title: T(`A variável ${q(m[1])} foi criada mas nunca usada.`, `Variable ${q(m[1])} is created but never used.`),
      tip: T("Use-a ou apague a linha. Não é um erro.", "Use it or delete the line. It is not an error."),
    }),
  },
  {
    re: /^variable '(\w+)' set but not used/,
    build: (m) => ({
      title: T(`Você guarda algo em ${q(m[1])} mas nunca lê.`, `You store a value in ${q(m[1])} but never read it.`),
      tip: T("Use o valor (ex: imprimir) ou apague a variável.", "Use the value (e.g. print it) or delete the variable."),
    }),
  },
  {
    re: /^unused parameter '(\w+)'/,
    build: (m) => ({
      title: T(`O parâmetro ${q(m[1])} não é usado.`, `Parameter ${q(m[1])} is not used.`),
    }),
  },
  {
    re: /^'(\w+)' is used uninitialized|^'(\w+)' may be used uninitialized/,
    build: (m) => ({
      title: T(`${q(m[1] ?? m[2])} é lida antes de receber um valor.`, `${q(m[1] ?? m[2])} is read before getting a value.`),
      tip: T(`Inicialize: ${q(`${m[1] ?? m[2]} = 0;`)}`, `Initialize it: ${q(`${m[1] ?? m[2]} = 0;`)}`),
    }),
  },
  {
    re: /^suggest parentheses around assignment used as truth value/,
    build: () => ({
      title: T(`Você usou ${q("=")} (atribuição) dentro de um if/while.`, `You used ${q("=")} (assignment) inside an if/while.`),
      tip: T(`Para comparar, use ${q("==")}.`, `To compare, use ${q("==")}.`),
    }),
  },
  {
    re: /^comparison of integer expressions of different signedness/,
    build: () => ({
      title: T("Você está comparando número com sinal e sem sinal.", "You are comparing a signed and an unsigned number."),
      tip: T(
        `Pode dar resultado estranho com negativos. Use o mesmo tipo nos dois lados.`,
        `It can misbehave with negatives. Use the same type on both sides.`,
      ),
    }),
  },
  {
    re: /^missing terminating " character|^missing terminating ' character/,
    build: () => ({
      title: T("Faltou fechar as aspas.", "Closing quote is missing."),
      tip: T(`Todo texto ${q('"assim"')} precisa de aspas no começo e no fim.`, `Every text ${q('"like this"')} needs quotes at the start and end.`),
    }),
  },
  {
    re: /^expected declaration or statement at end of input|^expected '\}' at end of input/,
    build: () => ({
      title: T(`Falta fechar uma chave ${q("}")}.`, `A closing brace ${q("}")} is missing.`),
      tip: T(
        `Cada ${q("{")} precisa de um ${q("}")}. Confira os blocos de if, for, while e funções.`,
        `Each ${q("{")} needs a ${q("}")}. Check your if, for, while blocks and functions.`,
      ),
    }),
  },
  {
    re: /^expected '\)' before (.+)/,
    build: () => ({
      title: T(`Falta fechar um parêntese ${q(")")}.`, `A closing parenthesis ${q(")")} is missing.`),
      tip: T(`Cada ${q("(")} precisa de um ${q(")")}.`, `Each ${q("(")} needs a ${q(")")}.`),
    }),
  },
  {
    re: /^expected expression before (.+)/,
    build: (m) => ({
      title: T(`Faltou algo antes de ${q(m[1]?.replace(/'/g, ""))}.`, `Something is missing before ${q(m[1]?.replace(/'/g, ""))}.`),
      tip: T(
        "Um valor ou conta está faltando. Em geral é consequência de um erro anterior: corrija o primeiro erro da lista.",
        "A value or expression is missing. Usually a consequence of an earlier error: fix the first error in the list.",
      ),
    }),
  },
  {
    re: /^stray '\\(\d+)' in program/,
    build: () => ({
      title: T("Há um caractere estranho no código.", "There is a stray character in the code."),
      tip: T(
        `Provavelmente aspas curvas ${q("“ ”")} ou acentos copiados de um documento. Use aspas retas ${q('"')}.`,
        `Probably curly quotes ${q("“ ”")} pasted from a document. Use straight quotes ${q('"')}.`,
      ),
    }),
  },
  {
    re: /^too few arguments to function '(\w+)'; expected (\d+), have (\d+)/,
    build: (m) => ({
      title: T(`${q(m[1] + "()")} precisa de ${m[2]} valor(es), mas recebeu ${m[3]}.`, `${q(m[1] + "()")} needs ${m[2]} argument(s) but got ${m[3]}.`),
    }),
  },
  {
    re: /^too many arguments to function '(\w+)'; expected (\d+), have (\d+)/,
    build: (m) => ({
      title: T(`${q(m[1] + "()")} aceita só ${m[2]} valor(es), mas recebeu ${m[3]}.`, `${q(m[1] + "()")} takes only ${m[2]} argument(s) but got ${m[3]}.`),
    }),
  },
  {
    re: /^conflicting types for '(\w+)'/,
    build: (m) => ({
      title: T(`${q(m[1])} foi declarada com tipos diferentes.`, `${q(m[1])} was declared with different types.`),
      tip: T("A declaração e a definição precisam ter o mesmo retorno e parâmetros.", "The declaration and definition must have the same return and parameter types."),
    }),
  },
  {
    re: /^assignment to expression with array type/,
    build: () => ({
      title: T(`Não dá para copiar texto para um vetor com ${q("=")}.`, `You cannot copy text into an array with ${q("=")}.`),
      tip: T(`Use ${q('strcpy(destino, "texto");')} (de <string.h>) ou inicialize na declaração.`, `Use ${q('strcpy(dest, "text");')} (from <string.h>) or initialize at declaration.`),
    }),
  },
  {
    re: /^'struct (\w+)' has no member named '(\w+)'/,
    build: (m) => ({
      title: T(`A struct ${q(m[1])} não tem o campo ${q(m[2])}.`, `struct ${q(m[1])} has no field ${q(m[2])}.`),
      tip: T("Confira o nome do campo na definição da struct.", "Check the field name in the struct definition."),
    }),
  },
  {
    re: /^request for member '(\w+)' in something not a structure or union/,
    build: (m) => ({
      title: T(`Você usou ${q("." + m[1])} em algo que não é struct.`, `You used ${q("." + m[1])} on something that is not a struct.`),
      tip: T(`Se for ponteiro, use ${q("->")} em vez de ${q(".")}.`, `If it is a pointer, use ${q("->")} instead of ${q(".")}.`),
    }),
  },
  {
    re: /^'return' with a value, in function returning void/,
    build: () => ({
      title: T(`Função ${q("void")} não pode devolver valor.`, `A ${q("void")} function cannot return a value.`),
      tip: T(`Troque ${q("void")} pelo tipo do valor ou tire o valor do return.`, `Change ${q("void")} to the value's type or remove the value from return.`),
    }),
  },
  {
    re: /^'return' with no value, in function returning non-void/,
    build: () => ({
      title: T("Esta função precisa devolver um valor.", "This function must return a value."),
      tip: T(`Escreva ${q("return valor;")}.`, `Write ${q("return value;")}.`),
    }),
  },
  {
    re: /^initialization of '([^']+)' from '(int|[^']+)' makes pointer from integer without a cast/,
    build: () => ({
      title: T("Você colocou um número onde era esperado um ponteiro.", "You put a number where a pointer was expected."),
      tip: T(`Use ${q("&variavel")} para pegar o endereço, ou ${q("NULL")}.`, `Use ${q("&variable")} to take an address, or ${q("NULL")}.`),
    }),
  },
  {
    re: /makes integer from pointer without a cast/,
    build: () => ({
      title: T("Você colocou um ponteiro onde era esperado um número.", "You put a pointer where a number was expected."),
      tip: T(`Para ler o valor apontado, use ${q("*ponteiro")}.`, `To read the pointed value, use ${q("*pointer")}.`),
    }),
  },
  {
    re: /incompatible pointer type/,
    build: () => ({
      title: T("Os tipos dos ponteiros não combinam.", "The pointer types do not match."),
      tip: T("Confira se o tipo do ponteiro é o mesmo do dado que ele aponta.", "Check the pointer type matches the data it points to."),
    }),
  },
  {
    re: /^([\w./-]+): No such file or directory/,
    build: (m) => ({
      title: T(`O arquivo ${q(m[1])} não foi encontrado.`, `File ${q(m[1])} was not found.`),
      tip: T(
        `Para bibliotecas padrão use ${q("#include <nome.h>")}. Para seus arquivos, coloque-os na mesma pasta e use ${q('#include "nome.h"')}.`,
        `For standard libraries use ${q("#include <name.h>")}. For your own files, put them in the same folder and use ${q('#include "name.h"')}.`,
      ),
    }),
  },
  {
    re: /^redefinition of '(\w+)'/,
    build: (m) => ({
      title: T(`${q(m[1])} já foi declarada neste lugar.`, `${q(m[1])} was already declared here.`),
      tip: T("Use outro nome ou apague a declaração repetida.", "Use another name or remove the duplicate declaration."),
    }),
  },
  {
    re: /^return type of 'main' is not 'int'/,
    build: () => ({
      title: T(`${q("main")} deve devolver ${q("int")}.`, `${q("main")} must return ${q("int")}.`),
      tip: T(`Escreva ${q("int main(void)")} e termine com ${q("return 0;")}.`, `Write ${q("int main(void)")} and end with ${q("return 0;")}.`),
    }),
  },
  {
    re: /^statement with no effect/,
    build: () => ({
      title: T("Este comando não faz nada.", "This statement does nothing."),
      tip: T(`Talvez você quis atribuir (${q("=")}) em vez de comparar (${q("==")}).`, `Maybe you meant to assign (${q("=")}) instead of compare (${q("==")}).`),
    }),
  },
  {
    re: /^lvalue required as left operand of assignment/,
    build: () => ({
      title: T(`O lado esquerdo do ${q("=")} precisa ser uma variável.`, `The left side of ${q("=")} must be a variable.`),
      tip: T(`O valor guardado vai à esquerda: ${q("x = 5;")}, nunca ${q("5 = x;")}.`, `The stored value goes on the right: ${q("x = 5;")}, never ${q("5 = x;")}.`),
    }),
  },
  {
    re: /^invalid operands to binary (\S+)/,
    build: (m) => ({
      title: T(`Não dá para usar ${q(m[1])} com esses tipos.`, `You cannot use ${q(m[1])} with these types.`),
      tip: T("Contas só funcionam com números. Para textos use funções como strcmp/strcat.", "Math only works with numbers. For text use functions like strcmp/strcat."),
    }),
  },
  {
    re: /^undefined reference to ['`]main'/,
    build: () => ({
      title: T(`Não existe a função ${q("main")}.`, `There is no ${q("main")} function.`),
      tip: T(`Todo programa começa em ${q("int main(void) { ... }")}.`, `Every program starts at ${q("int main(void) { ... }")}.`),
    }),
  },
  {
    re: /^undefined reference to ['`](\w+)'/,
    build: (m) => ({
      title: T(`A função ${q(m[1])} foi declarada mas não implementada.`, `Function ${q(m[1])} is declared but not implemented.`),
      tip: T(
        `Escreva o corpo de ${q(m[1])} ou, se estiver em outro arquivo .c, inclua-o no projeto. Para math.h, o botão já liga a libm.`,
        `Write the body of ${q(m[1])} or, if it lives in another .c file, add it to the project.`,
      ),
    }),
  },
  {
    re: /^multiple definition of '(\w+)'/,
    build: (m) => ({
      title: T(`${q(m[1])} está definida em mais de um arquivo.`, `${q(m[1])} is defined in more than one file.`),
      tip: T("Coloque só a declaração no .h e a definição em um único .c.", "Put only the declaration in the .h and the definition in a single .c."),
    }),
  },
];

export function explain(d: Diagnostic, lang: Lang): Friendly | undefined {
  for (const rule of RULES) {
    const m = rule.re.exec(d.message);
    if (m) {
      const r = rule.build(m, d);
      return { title: r.title[lang], tip: r.tip?.[lang] };
    }
  }
  return undefined;
}

// Ajuda rápida: a documentação do que está sob o cursor (inspetor à direita).
import { instrOf, regInfo, regRole } from "@/asm/isa";
import { DIRECTIVES, RUNTIME_API } from "@/asm/runtime";
import type { Lang } from "./i18n";
import type { CodeMode } from "./modes";

export interface QuickHelp {
  title: string;
  /** assinatura ou exemplo, em fonte mono */
  sig?: string;
  text: string;
  extra?: { k: string; v: string }[];
}

interface CFn {
  sig: string;
  header: string;
  pt: string;
  en: string;
}

const CF = (sig: string, header: string, pt: string, en: string): CFn => ({ sig, header, pt, en });

/** Funções da biblioteca padrão que o iniciante mais usa. */
export const C_DOCS: Record<string, CFn> = {
  printf: CF("int printf(const char *formato, ...)", "stdio.h", "Escreve na tela. %d inteiro, %f decimal, %c caractere, %s texto, %ld long.", "Prints to the screen. %d int, %f float, %c char, %s string, %ld long."),
  scanf: CF("int scanf(const char *formato, ...)", "stdio.h", "Lê do teclado. Passe o endereço da variável com & (menos em textos).", "Reads from the keyboard. Pass the variable's address with & (except for strings)."),
  puts: CF("int puts(const char *texto)", "stdio.h", "Escreve o texto e pula uma linha.", "Prints the text and a newline."),
  putchar: CF("int putchar(int c)", "stdio.h", "Escreve um caractere.", "Prints one character."),
  getchar: CF("int getchar(void)", "stdio.h", "Lê um caractere. Devolve EOF (−1) no fim da entrada.", "Reads one character. Returns EOF (−1) at end of input."),
  fgets: CF("char *fgets(char *buf, int n, FILE *f)", "stdio.h", "Lê uma linha (com o \\n) de um arquivo ou do teclado (stdin), sem passar de n−1 caracteres.", "Reads a line (with the \\n) from a file or the keyboard (stdin), at most n−1 characters."),
  fopen: CF("FILE *fopen(const char *nome, const char *modo)", "stdio.h", "Abre um arquivo. Modos: \"r\" ler, \"w\" escrever, \"a\" acrescentar. Devolve NULL se falhar.", "Opens a file. Modes: \"r\" read, \"w\" write, \"a\" append. Returns NULL on failure."),
  fclose: CF("int fclose(FILE *f)", "stdio.h", "Fecha um arquivo aberto com fopen.", "Closes a file opened with fopen."),
  fprintf: CF("int fprintf(FILE *f, const char *formato, ...)", "stdio.h", "Como printf, mas escreve em um arquivo.", "Like printf, but writes to a file."),
  fscanf: CF("int fscanf(FILE *f, const char *formato, ...)", "stdio.h", "Como scanf, mas lê de um arquivo.", "Like scanf, but reads from a file."),
  malloc: CF("void *malloc(size_t bytes)", "stdlib.h", "Reserva memória na heap. Devolve NULL se faltar. Libere com free.", "Allocates heap memory. Returns NULL if out. Release with free."),
  calloc: CF("void *calloc(size_t n, size_t tamanho)", "stdlib.h", "Reserva n elementos e zera tudo.", "Allocates n elements and zeroes them."),
  realloc: CF("void *realloc(void *p, size_t bytes)", "stdlib.h", "Muda o tamanho de um bloco reservado.", "Resizes an allocated block."),
  free: CF("void free(void *p)", "stdlib.h", "Libera um bloco reservado. Liberar duas vezes é um erro.", "Frees an allocated block. Freeing twice is a bug."),
  exit: CF("void exit(int codigo)", "stdlib.h", "Termina o programa na hora com o código dado.", "Ends the program immediately with the given code."),
  rand: CF("int rand(void)", "stdlib.h", "Número pseudoaleatório. Use srand(time(NULL)) uma vez para variar.", "Pseudo-random number. Call srand(time(NULL)) once to vary it."),
  srand: CF("void srand(unsigned semente)", "stdlib.h", "Define a semente de rand.", "Sets rand's seed."),
  abs: CF("int abs(int x)", "stdlib.h", "Valor absoluto de um inteiro.", "Absolute value of an integer."),
  atoi: CF("int atoi(const char *texto)", "stdlib.h", "Converte texto em inteiro.", "Converts text to an integer."),
  qsort: CF("void qsort(void *v, size_t n, size_t tam, int (*cmp)(const void *, const void *))", "stdlib.h", "Ordena um vetor com a função de comparação dada.", "Sorts an array with the given comparison function."),
  strlen: CF("size_t strlen(const char *s)", "string.h", "Tamanho do texto, sem contar o \\0 final.", "Length of the string, not counting the final \\0."),
  strcpy: CF("char *strcpy(char *dest, const char *orig)", "string.h", "Copia um texto. O destino precisa ter espaço.", "Copies a string. The destination must have room."),
  strcmp: CF("int strcmp(const char *a, const char *b)", "string.h", "Compara dois textos: 0 se iguais, negativo se a vem antes, positivo se depois.", "Compares two strings: 0 if equal, negative if a comes first, positive if after."),
  strcat: CF("char *strcat(char *dest, const char *orig)", "string.h", "Acrescenta um texto ao fim de outro.", "Appends a string to the end of another."),
  memcpy: CF("void *memcpy(void *dest, const void *orig, size_t n)", "string.h", "Copia n bytes.", "Copies n bytes."),
  memset: CF("void *memset(void *p, int valor, size_t n)", "string.h", "Preenche n bytes com um valor.", "Fills n bytes with a value."),
  sqrt: CF("double sqrt(double x)", "math.h", "Raiz quadrada.", "Square root."),
  pow: CF("double pow(double base, double exp)", "math.h", "Potência: base elevada ao expoente.", "Power: base raised to the exponent."),
  sin: CF("double sin(double x)", "math.h", "Seno (em radianos).", "Sine (radians)."),
  cos: CF("double cos(double x)", "math.h", "Cosseno (em radianos).", "Cosine (radians)."),
  floor: CF("double floor(double x)", "math.h", "Arredonda para baixo.", "Rounds down."),
  ceil: CF("double ceil(double x)", "math.h", "Arredonda para cima.", "Rounds up."),
  fabs: CF("double fabs(double x)", "math.h", "Valor absoluto de um double.", "Absolute value of a double."),
  toupper: CF("int toupper(int c)", "ctype.h", "Converte uma letra para maiúscula.", "Converts a letter to uppercase."),
  tolower: CF("int tolower(int c)", "ctype.h", "Converte uma letra para minúscula.", "Converts a letter to lowercase."),
  isdigit: CF("int isdigit(int c)", "ctype.h", "Verdadeiro se for um dígito de 0 a 9.", "True if it is a digit 0-9."),
  isalpha: CF("int isalpha(int c)", "ctype.h", "Verdadeiro se for uma letra.", "True if it is a letter."),
  time: CF("time_t time(time_t *t)", "time.h", "Segundos desde 1970. time(NULL) é o jeito comum de usar.", "Seconds since 1970. time(NULL) is the usual way."),
  clock: CF("clock_t clock(void)", "time.h", "Tempo de processador usado; divida por CLOCKS_PER_SEC para ter segundos.", "Processor time used; divide by CLOCKS_PER_SEC for seconds."),
};

export function quickHelp(word: string, mode: CodeMode, lang: Lang): QuickHelp | null {
  const pt = lang === "pt";
  const w = word.toLowerCase();
  if (!w || mode === "circ" || mode === "sql") return null;
  if (mode === "asm") {
    const ins = instrOf(w);
    if (ins) return { title: ins.op, sig: ins.syntax, text: pt ? ins.pt : ins.en, extra: [{ k: "Flags", v: ins.flags }] };
    const reg = regInfo(w);
    if (reg) {
      const role = regRole(reg.family, lang);
      return {
        title: w,
        sig: reg.parts.join(" ⊃ "),
        text: role ?? (pt ? "Registrador." : "Register."),
        extra: [{ k: pt ? "Tamanho" : "Size", v: `${reg.bits} bits` }],
      };
    }
    const rt = RUNTIME_API.find((f) => f.name === w);
    if (rt) return { title: rt.name, sig: rt.use, text: pt ? rt.pt : rt.en, extra: [{ k: pt ? "Origem" : "From", v: pt ? "Biblioteca Buture" : "Buture library" }] };
    const dir = DIRECTIVES.find((d) => d.name === w);
    if (dir) return { title: dir.name, text: pt ? dir.pt : dir.en };
    return null;
  }
  const f = C_DOCS[word];
  if (f) return { title: word, sig: f.sig, text: pt ? f.pt : f.en, extra: [{ k: pt ? "Cabeçalho" : "Header", v: `#include <${f.header}>` }] };
  return null;
}

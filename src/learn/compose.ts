import type { Program } from "./types";

/** Cabeçalho que conta malloc/free para acusar vazamentos. Fica invisível para o aluno. */
export const LEAK_PREFIX = `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define BM_MAX 8192
#define BM_UNUSED __attribute__((unused))
static void *bm_ptrs[BM_MAX];
static int bm_n = 0;
static int bm_bad = 0;
static BM_UNUSED void *bm_add(void *p) { if (p && bm_n < BM_MAX) bm_ptrs[bm_n++] = p; return p; }
static BM_UNUSED void *bm_malloc(size_t n) { return bm_add(malloc(n)); }
static BM_UNUSED void *bm_calloc(size_t a, size_t b) { return bm_add(calloc(a, b)); }
static BM_UNUSED void *bm_realloc(void *p, size_t n) {
    if (!p) return bm_add(realloc(p, n));
    for (int i = 0; i < bm_n; i++) if (bm_ptrs[i] == p) { void *q = realloc(p, n); if (q) bm_ptrs[i] = q; return q; }
    bm_bad++;
    return NULL;
}
static BM_UNUSED void bm_free(void *p) {
    if (!p) return;
    for (int i = 0; i < bm_n; i++) if (bm_ptrs[i] == p) { bm_ptrs[i] = bm_ptrs[--bm_n]; free(p); return; }
    bm_bad++;
}
static BM_UNUSED void bm_report(void) {
    if (bm_n > 0) printf("VAZAMENTO: %d bloco(s) sem free\\n", bm_n);
    if (bm_bad > 0) printf("ERRO: free de ponteiro inválido ou repetido\\n");
}
#define malloc bm_malloc
#define calloc bm_calloc
#define realloc bm_realloc
#define free bm_free
`;

/** Lê stdin para `entrada.txt`, chama o programa do aluno e mostra `saida.txt` (se existir). */
export const FILE_HARNESS = `#undef main
int main(void) {
    FILE *f = fopen("entrada.txt", "w");
    int c;
    while ((c = getchar()) != EOF) fputc(c, f);
    fclose(f);
    remove("saida.txt");
    int r = user_main();
    fflush(stdout);
    f = fopen("saida.txt", "r");
    if (f) {
        while ((c = fgetc(f)) != EOF) putchar(c);
        fclose(f);
    }
    @REPORT@
    return r;
}
`;

export const WRAP_HARNESS = `#undef main
int main(void) {
    int r = user_main();
    fflush(stdout);
    @REPORT@
    return r;
}
`;

/** Precisa compor o código do aluno com um harness antes de compilar? */
export const needsCompose = (p: Program): boolean => !!(p.harness || p.wrapMain || p.leaks);

/** Monta o fonte a compilar. Os números de linha do aluno são preservados com `#line`. */
export function compose(p: Program, user: string): string {
  const report = p.leaks ? "bm_report();" : "";
  let harness = p.harness ?? (p.wrapMain ? WRAP_HARNESS : "int main(void) { @REPORT@ return 0; }\n");
  harness = harness.replace(/@REPORT@/g, report);
  let out = "";
  if (p.leaks) out += LEAK_PREFIX;
  if (p.wrapMain) out += "#define main user_main\n";
  out += "#line 1\n" + user + "\n";
  out += `#line 1 "harness"\n#pragma GCC diagnostic ignored "-Wunused-function"\n#pragma GCC diagnostic ignored "-Wunused-variable"\n#pragma GCC diagnostic ignored "-Wunused-parameter"\n` + harness;
  return out;
}

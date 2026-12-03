/* buture_py.h: biblioteca de apoio do modo Python do ButureBlocks.
 *
 * O tradutor transforma o seu Python em C e usa estas funções para o que o C
 * não tem pronto: listas que crescem, textos que se juntam, divisão "de
 * Python", mensagens de erro como as do Python. Nada aqui é mágica: é C comum.
 *
 * Regra de ouro dos erros: se algo der errado (índice fora da lista, divisão
 * por zero...) o programa mostra a linha do SEU .py, como o Python faz.
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>
#include <stdarg.h>
#include <limits.h>
#include <math.h>
#include <ctype.h>
#include <errno.h>
#include <time.h>

#ifndef BT_FILE
#define BT_FILE "main.py"
#endif

/* Nos modos "só declarações" (visão de assembly) as funções são apenas anunciadas. */
#ifdef BT_DECLS_ONLY
#define BT_FN extern
#else
#define BT_FN static
#endif

/* Posição "não informada" numa fatia: xs[:3] (começo), xs[2:] (fim). */
#define BT_NONE LLONG_MIN

/* ---------- erros ---------- */

BT_FN void bt_fail(const char *kind, const char *msg, int line) __attribute__((noreturn));
BT_FN void bt_unpack_check(long long got, long long want, int line);

/* ---------- objetos (classes) ---------- */

BT_FN void *bt_new(size_t n);
BT_FN void *bt_nn(void *p, const char *attr, int line);
BT_FN const char *bt_default_repr(const char *cls, const void *p);
BT_FN unsigned long long bt_hash_ptr(const void *p);
/* conferência de None antes de usar um campo ou método: obj.campo, obj.metodo() */
#define BT_AT(T, p, attr, line) ((T *)bt_nn((p), (attr), (line)))

/* ---------- números ---------- */

BT_FN long long bt_add(long long a, long long b, int line);
BT_FN long long bt_sub(long long a, long long b, int line);
BT_FN long long bt_mul(long long a, long long b, int line);
BT_FN long long bt_shl(long long a, long long b, int line);
BT_FN long long bt_idiv(long long a, long long b, int line);
BT_FN long long bt_imod(long long a, long long b, int line);
BT_FN double bt_fdiv(double a, double b, int line);
BT_FN double bt_fmod(double a, double b, int line);
BT_FN double bt_div(double a, double b, int line);
BT_FN long long bt_ipow(long long a, long long b, int line);
BT_FN long long bt_round(double x);
BT_FN double bt_round_n(double x, long long n);
BT_FN long long bt_min_ll(long long a, long long b);
BT_FN long long bt_max_ll(long long a, long long b);
BT_FN double bt_min_d(double a, double b);
BT_FN double bt_max_d(double a, double b);
BT_FN long long bt_gcd(long long a, long long b);

/* ---------- textos (UTF-8: um "caractere" pode ter vários bytes) ---------- */

BT_FN long long bt_len_s(const char *s);
BT_FN const char *bt_cat(const char *a, const char *b);
BT_FN const char *bt_repeat(const char *s, long long n);
BT_FN bool bt_eq(const char *a, const char *b);
BT_FN int bt_cmp(const char *a, const char *b);
BT_FN bool bt_contains(const char *s, const char *sub);
BT_FN const char *bt_str_at(const char *s, long long i, int line);
BT_FN const char *bt_slice_s(const char *s, long long lo, long long hi, long long step);
BT_FN const char *bt_dup(const char *s, size_t n);
BT_FN size_t bt_clen(const char *p);
BT_FN const char *bt_upper(const char *s);
BT_FN const char *bt_lower(const char *s);
BT_FN const char *bt_capitalize(const char *s);
BT_FN const char *bt_strip(const char *s);
BT_FN const char *bt_lstrip(const char *s);
BT_FN const char *bt_rstrip(const char *s);
BT_FN const char *bt_replace(const char *s, const char *from, const char *to);
BT_FN bool bt_startswith(const char *s, const char *p);
BT_FN bool bt_endswith(const char *s, const char *p);
BT_FN long long bt_find(const char *s, const char *sub);
BT_FN long long bt_count(const char *s, const char *sub);
BT_FN bool bt_isdigit(const char *s);
BT_FN bool bt_isalpha(const char *s);
BT_FN bool bt_isalnum(const char *s);
BT_FN bool bt_isspace(const char *s);
BT_FN const char *bt_chr(long long n, int line);
BT_FN long long bt_ord(const char *s, int line);

/* ---------- conversões e entrada ---------- */

BT_FN const char *bt_str_ll(long long x);
BT_FN const char *bt_str_d(double x);
BT_FN const char *bt_str_b(bool x);
BT_FN const char *bt_repr_s(const char *s);
BT_FN const char *bt_repr_d(double x);
BT_FN long long bt_to_int(const char *s, int line);
BT_FN double bt_to_float(const char *s, int line);
BT_FN const char *bt_input(const char *prompt, int line);
BT_FN const char *bt_join_n(int n, ...);
BT_FN const char *bt_fmt_ll(long long x, const char *spec);
BT_FN const char *bt_fmt_d(double x, const char *spec);
BT_FN const char *bt_fmt_s(const char *s, const char *spec);

/* ---------- sorteio ---------- */

BT_FN void bt_seed(void);
BT_FN void bt_seed_n(long long n);
BT_FN unsigned long long bt_randbelow(unsigned long long n);
BT_FN long long bt_randrange(long long start, long long stop, long long step, int line);
BT_FN long long bt_randint(long long a, long long b, int line);
BT_FN long long bt_choice_index(long long n, int line);
BT_FN double bt_random(void);
BT_FN double bt_gauss(double mu, double sigma);
BT_FN double bt_uniform(double a, double b);

/* ---------- listas ----------
 * Uma lista é um bloco que cresce: v (os elementos), n (quantos há) e cap
 * (quantos cabem). Como no Python, passar a lista para uma função não a copia.
 */
#define BT_LIST_DECL(N, T)                                                       \
    typedef struct list_##N {                                                    \
        T *v;                                                                    \
        long long n, cap;                                                        \
    } list_##N;                                                                  \
    BT_FN list_##N *list_##N##_new(void);                                        \
    BT_FN list_##N *list_##N##_from(long long n, const T *items);                \
    BT_FN void list_##N##_append(list_##N *l, T x);                              \
    BT_FN T list_##N##_get(list_##N *l, long long i, int line);                  \
    BT_FN void list_##N##_set(list_##N *l, long long i, T x, int line);          \
    BT_FN T list_##N##_pop(list_##N *l, long long i, int line);                  \
    BT_FN void list_##N##_insert(list_##N *l, long long i, T x);                 \
    BT_FN void list_##N##_remove(list_##N *l, T x, int line);                    \
    BT_FN long long list_##N##_index(list_##N *l, T x, int line);                \
    BT_FN long long list_##N##_count(list_##N *l, T x);                          \
    BT_FN bool list_##N##_contains(list_##N *l, T x);                            \
    BT_FN void list_##N##_sort(list_##N *l, bool reverse);                       \
    BT_FN list_##N *list_##N##_sorted(list_##N *l, bool reverse);                \
    BT_FN void list_##N##_reverse(list_##N *l);                                  \
    BT_FN void list_##N##_clear(list_##N *l);                                    \
    BT_FN list_##N *list_##N##_copy(list_##N *l);                                \
    BT_FN void list_##N##_extend(list_##N *l, list_##N *other);                  \
    BT_FN list_##N *list_##N##_cat(list_##N *a, list_##N *b);                    \
    BT_FN list_##N *list_##N##_repeat(list_##N *l, long long k);                 \
    BT_FN list_##N *list_##N##_slice(list_##N *l, long long lo, long long hi, long long step); \
    BT_FN bool list_##N##_eq(list_##N *a, list_##N *b);                          \
    BT_FN T list_##N##_min(list_##N *l, int line);                               \
    BT_FN T list_##N##_max(list_##N *l, int line);                               \
    BT_FN void list_##N##_put(list_##N *l);                                      \
    BT_FN void list_##N##_shuffle(list_##N *l);                                  \
    BT_FN void list_##N##_heappush(list_##N *l, T x);                            \
    BT_FN T list_##N##_heappop(list_##N *l, int line);                           \
    BT_FN void list_##N##_heapify(list_##N *l);

BT_LIST_DECL(int, long long)
BT_LIST_DECL(float, double)
BT_LIST_DECL(bool, bool)
BT_LIST_DECL(str, const char *)

/* listas de listas (matrizes, grades, grafos): li = list[list[int]], lf = list[list[float]]… */
typedef list_int *bt_row_li;
typedef list_float *bt_row_lf;
typedef list_bool *bt_row_lb;
typedef list_str *bt_row_ls;
BT_FN bool list_int_lt(list_int *a, list_int *b);
BT_FN bool list_float_lt(list_float *a, list_float *b);
BT_FN bool list_bool_lt(list_bool *a, list_bool *b);
BT_FN bool list_str_lt(list_str *a, list_str *b);
BT_LIST_DECL(li, bt_row_li)
BT_LIST_DECL(lf, bt_row_lf)
BT_LIST_DECL(lb, bt_row_lb)
BT_LIST_DECL(ls, bt_row_ls)
BT_FN long long bt_len_li(list_int *l);
BT_FN long long bt_len_lf(list_float *l);
BT_FN long long bt_len_lb(list_bool *l);
BT_FN long long bt_len_ls(list_str *l);
BT_FN long long bt_sum_li(list_int *l);
BT_FN double bt_sum_lf(list_float *l);
BT_FN long long bt_min_li(list_int *l);
BT_FN long long bt_max_li(list_int *l);
BT_FN double bt_min_lf(list_float *l);
BT_FN double bt_max_lf(list_float *l);

/* any/all e map: listas inteiras de uma vez */
#define BT_ANYALL_DECL(N) \
    BT_FN bool list_##N##_any(list_##N *l); \
    BT_FN bool list_##N##_all(list_##N *l);
BT_ANYALL_DECL(int)
BT_ANYALL_DECL(float)
BT_ANYALL_DECL(bool)
BT_ANYALL_DECL(str)
BT_FN list_int *bt_map_int_s(list_str *l, int line);
BT_FN list_float *bt_map_float_s(list_str *l, int line);
BT_FN list_float *bt_map_float_i(list_int *l);
BT_FN list_int *bt_map_int_f(list_float *l);
BT_FN list_str *bt_map_str_i(list_int *l);
BT_FN list_str *bt_map_str_f(list_float *l);
BT_FN list_int *bt_map_int_b(list_bool *l);

/* ordenar e achar o maior/menor por uma chave (key=): X é o tipo dos elementos, Y o da chave */
#define BT_XLIST_DECL(X, XT, Y, YT) \
    BT_FN list_##Y *list_##X##_map_##Y(list_##X *l, YT (*f)(XT)); \
    BT_FN list_##X *list_##X##_sorted_key_##Y(list_##X *l, list_##Y *keys, bool reverse); \
    BT_FN void list_##X##_sort_key_##Y(list_##X *l, list_##Y *keys, bool reverse); \
    BT_FN XT list_##X##_best_##Y(list_##X *l, list_##Y *keys, bool want_max, int line);
/* (escrito por extenso: "bool" é um macro e se expandiria antes de ser colado) */
BT_XLIST_DECL(int, long long, int, long long)
BT_XLIST_DECL(int, long long, float, double)
BT_XLIST_DECL(int, long long, bool, bool)
BT_XLIST_DECL(int, long long, str, const char *)
BT_XLIST_DECL(float, double, int, long long)
BT_XLIST_DECL(float, double, float, double)
BT_XLIST_DECL(float, double, bool, bool)
BT_XLIST_DECL(float, double, str, const char *)
BT_XLIST_DECL(bool, bool, int, long long)
BT_XLIST_DECL(bool, bool, float, double)
BT_XLIST_DECL(bool, bool, bool, bool)
BT_XLIST_DECL(bool, bool, str, const char *)
BT_XLIST_DECL(str, const char *, int, long long)
BT_XLIST_DECL(str, const char *, float, double)
BT_XLIST_DECL(str, const char *, bool, bool)
BT_XLIST_DECL(str, const char *, str, const char *)
BT_XLIST_DECL(li, bt_row_li, int, long long)
BT_XLIST_DECL(li, bt_row_li, float, double)
BT_XLIST_DECL(li, bt_row_li, bool, bool)
BT_XLIST_DECL(li, bt_row_li, str, const char *)
BT_XLIST_DECL(lf, bt_row_lf, int, long long)
BT_XLIST_DECL(lf, bt_row_lf, float, double)
BT_XLIST_DECL(lf, bt_row_lf, bool, bool)
BT_XLIST_DECL(lf, bt_row_lf, str, const char *)
BT_XLIST_DECL(lb, bt_row_lb, int, long long)
BT_XLIST_DECL(lb, bt_row_lb, float, double)
BT_XLIST_DECL(lb, bt_row_lb, bool, bool)
BT_XLIST_DECL(lb, bt_row_lb, str, const char *)
BT_XLIST_DECL(ls, bt_row_ls, int, long long)
BT_XLIST_DECL(ls, bt_row_ls, float, double)
BT_XLIST_DECL(ls, bt_row_ls, bool, bool)
BT_XLIST_DECL(ls, bt_row_ls, str, const char *)


/* ---------- dicionários e conjuntos ----------
 * Uma tabela de espalhamento que lembra a ordem em que as chaves entraram (como o dict do Python).
 * Os tipos concretos (dict_str_int…) são escritos pelo tradutor, só para as combinações que o programa usa.
 * Um conjunto é um dicionário cujo valor é sempre "verdadeiro". */
#define BT_DICT_DECL(N, K, V, LK, LV)                                                \
    typedef struct dict_##N {                                                        \
        K *ks;                                                                       \
        V *vs;                                                                       \
        unsigned char *dead;                                                         \
        long long *idx;                                                              \
        long long n, live, cap, icap;                                                \
    } dict_##N;                                                                      \
    BT_FN dict_##N *dict_##N##_new(void);                                            \
    BT_FN dict_##N *dict_##N##_from(long long n, const K *ks, const V *vs);          \
    BT_FN dict_##N *dict_##N##_fromkeys(list_##LK *l, V v);                          \
    BT_FN bool dict_##N##_has(dict_##N *d, K k);                                     \
    BT_FN V dict_##N##_get(dict_##N *d, K k, int line);                              \
    BT_FN V dict_##N##_get_or(dict_##N *d, K k, V def);                              \
    BT_FN void dict_##N##_set(dict_##N *d, K k, V v);                                \
    BT_FN V dict_##N##_setdefault(dict_##N *d, K k, V def);                          \
    BT_FN V dict_##N##_pop(dict_##N *d, K k, int line);                              \
    BT_FN V dict_##N##_pop_or(dict_##N *d, K k, V def);                              \
    BT_FN void dict_##N##_del(dict_##N *d, K k, int line);                           \
    BT_FN void dict_##N##_discard(dict_##N *d, K k);                                 \
    BT_FN void dict_##N##_clear(dict_##N *d);                                        \
    BT_FN dict_##N *dict_##N##_copy(dict_##N *d);                                    \
    BT_FN void dict_##N##_update(dict_##N *d, dict_##N *o);                          \
    BT_FN list_##LK *dict_##N##_keys(dict_##N *d);                                   \
    BT_FN list_##LV *dict_##N##_values(dict_##N *d);                                 \
    BT_FN list_##LV *dict_##N##_getlist(dict_##N *d, list_##LK *ks, int line);       \
    BT_FN bool dict_##N##_eq(dict_##N *a, dict_##N *b);                              \
    BT_FN dict_##N *dict_##N##_union(dict_##N *a, dict_##N *b);                      \
    BT_FN dict_##N *dict_##N##_inter(dict_##N *a, dict_##N *b);                      \
    BT_FN dict_##N *dict_##N##_diff(dict_##N *a, dict_##N *b);                       \
    BT_FN dict_##N *dict_##N##_symdiff(dict_##N *a, dict_##N *b);                    \
    BT_FN bool dict_##N##_subset(dict_##N *a, dict_##N *b);                          \
    BT_FN void dict_##N##_put(dict_##N *d);

BT_FN list_int *list_int_range(long long a, long long b, long long step);
BT_FN long long list_int_sum(list_int *l, int line);
BT_FN double list_float_sum(list_float *l);
BT_FN list_str *bt_split(const char *s, const char *sep);
BT_FN list_str *bt_chars(const char *s);
BT_FN const char *bt_join(const char *sep, list_str *l);
BT_FN void bt_put_repr_s(const char *s);

#ifndef BT_DECLS_ONLY

/* ================= implementação ================= */

BT_FN void bt_fail(const char *kind, const char *msg, int line) {
    fflush(stdout);
    fprintf(stderr, "Traceback (most recent call last):\n  File \"%s\", line %d\n%s: %s\n", BT_FILE, line, kind, msg);
    exit(1);
}

BT_FN void *bt_new(size_t n) {
    void *p = calloc(1, n);
    if (p == NULL) bt_fail("MemoryError", "out of memory", 0);
    return p;
}

BT_FN void *bt_nn(void *p, const char *attr, int line) {
    if (p == NULL) {
        char msg[160];
        snprintf(msg, sizeof msg, "'NoneType' object has no attribute '%s'", attr);
        bt_fail("AttributeError", msg, line);
    }
    return p;
}

BT_FN unsigned long long bt_hash_ptr(const void *p) { return (unsigned long long)(size_t)p >> 4; }

BT_FN const char *bt_default_repr(const char *cls, const void *p) {
    char b[160];
    snprintf(b, sizeof b, "<__main__.%s object at %p>", cls, p);
    return bt_dup(b, strlen(b));
}

BT_FN void bt_unpack_check(long long got, long long want, int line) {
    char msg[96];
    if (got < want) {
        snprintf(msg, sizeof msg, "not enough values to unpack (expected %lld, got %lld)", want, got);
        bt_fail("ValueError", msg, line);
    }
    if (got > want) {
        snprintf(msg, sizeof msg, "too many values to unpack (expected %lld, got %lld)", want, got);
        bt_fail("ValueError", msg, line);
    }
}

/* ---------- números ---------- */

/* O int do Python não tem limite; aqui ele tem 64 bits. Passar disso é um erro claro, nunca um resultado errado. */
static void bt_overflow(int line) {
    bt_fail("OverflowError", "integer does not fit in 64 bits (this mode uses 64-bit integers)", line);
}

BT_FN long long bt_add(long long a, long long b, int line) {
    long long r;
    if (__builtin_add_overflow(a, b, &r)) bt_overflow(line);
    return r;
}

BT_FN long long bt_sub(long long a, long long b, int line) {
    long long r;
    if (__builtin_sub_overflow(a, b, &r)) bt_overflow(line);
    return r;
}

BT_FN long long bt_mul(long long a, long long b, int line) {
    long long r;
    if (__builtin_mul_overflow(a, b, &r)) bt_overflow(line);
    return r;
}

BT_FN long long bt_shl(long long a, long long b, int line) {
    if (b < 0) bt_fail("ValueError", "negative shift count", line);
    if (a == 0) return 0;
    if (b >= 63) bt_overflow(line);
    long long r = a << b;
    if ((r >> b) != a) bt_overflow(line);
    return r;
}

BT_FN long long bt_idiv(long long a, long long b, int line) {
    if (b == 0) bt_fail("ZeroDivisionError", "division by zero", line);
    long long q = a / b;
    if ((a % b != 0) && ((a < 0) != (b < 0))) q--; /* Python arredonda para baixo */
    return q;
}

BT_FN long long bt_imod(long long a, long long b, int line) {
    if (b == 0) bt_fail("ZeroDivisionError", "division by zero", line);
    long long r = a % b;
    if (r != 0 && ((r < 0) != (b < 0))) r += b; /* o resto tem o sinal de b */
    return r;
}

BT_FN double bt_fdiv(double a, double b, int line) {
    if (b == 0) bt_fail("ZeroDivisionError", "division by zero", line);
    return floor(a / b);
}

BT_FN double bt_fmod(double a, double b, int line) {
    if (b == 0) bt_fail("ZeroDivisionError", "division by zero", line);
    double r = fmod(a, b);
    if (r != 0 && ((r < 0) != (b < 0))) r += b;
    return r;
}

BT_FN double bt_div(double a, double b, int line) {
    if (b == 0) bt_fail("ZeroDivisionError", "division by zero", line);
    return a / b;
}

BT_FN long long bt_ipow(long long a, long long b, int line) {
    if (b < 0) bt_fail("ValueError", "negative exponent with int base is not supported here (use a float)", line);
    long long r = 1;
    while (b > 0) {
        if (b & 1) r = bt_mul(r, a, line);
        b >>= 1;
        if (b > 0) a = bt_mul(a, a, line);
    }
    return r;
}

BT_FN long long bt_round(double x) { return (long long)rint(x); } /* meio para o par, como o Python */
BT_FN double bt_round_n(double x, long long n) {
    double m = pow(10.0, (double)n);
    return rint(x * m) / m;
}
BT_FN long long bt_min_ll(long long a, long long b) { return b < a ? b : a; }
BT_FN long long bt_max_ll(long long a, long long b) { return b > a ? b : a; }
BT_FN double bt_min_d(double a, double b) { return b < a ? b : a; }
BT_FN double bt_max_d(double a, double b) { return b > a ? b : a; }
BT_FN long long bt_gcd(long long a, long long b) {
    if (a < 0) a = -a;
    if (b < 0) b = -b;
    while (b) {
        long long t = a % b;
        a = b;
        b = t;
    }
    return a;
}

/* ---------- textos ---------- */

BT_FN const char *bt_dup(const char *s, size_t n) {
    char *r = (char *)malloc(n + 1);
    memcpy(r, s, n);
    r[n] = '\0';
    return r;
}

/* quantos bytes tem o caractere que começa em p */
BT_FN size_t bt_clen(const char *p) {
    size_t n = 1;
    while (((unsigned char)p[n] & 0xC0) == 0x80) n++;
    return n;
}

BT_FN long long bt_len_s(const char *s) {
    long long n = 0;
    for (; *s; s++)
        if (((unsigned char)*s & 0xC0) != 0x80) n++;
    return n;
}

/* ponteiro para o i-ésimo caractere (0 <= i <= tamanho) */
static const char *bt_u8_off(const char *s, long long i) {
    while (i > 0 && *s) {
        s += bt_clen(s);
        i--;
    }
    return s;
}

BT_FN const char *bt_cat(const char *a, const char *b) {
    size_t la = strlen(a), lb = strlen(b);
    char *r = (char *)malloc(la + lb + 1);
    memcpy(r, a, la);
    memcpy(r + la, b, lb + 1);
    return r;
}

BT_FN const char *bt_repeat(const char *s, long long n) {
    if (n < 0) n = 0;
    size_t l = strlen(s);
    char *r = (char *)malloc(l * (size_t)n + 1);
    for (long long i = 0; i < n; i++) memcpy(r + (size_t)i * l, s, l);
    r[l * (size_t)n] = '\0';
    return r;
}

BT_FN bool bt_eq(const char *a, const char *b) { return strcmp(a, b) == 0; }
BT_FN int bt_cmp(const char *a, const char *b) { return strcmp(a, b); }
BT_FN bool bt_contains(const char *s, const char *sub) { return strstr(s, sub) != NULL; }

BT_FN const char *bt_str_at(const char *s, long long i, int line) {
    long long len = bt_len_s(s);
    if (i < 0) i += len;
    if (i < 0 || i >= len) bt_fail("IndexError", "string index out of range", line);
    const char *p = bt_u8_off(s, i);
    return bt_dup(p, bt_clen(p));
}

/* ajusta uma fatia [lo:hi:step] ao tamanho len e devolve quantos itens ela tem */
static long long bt_slice_len(long long len, long long *lo, long long *hi, long long step) {
    if (*lo == BT_NONE) *lo = step < 0 ? len - 1 : 0;
    else if (*lo < 0) {
        *lo += len;
        if (*lo < 0) *lo = step < 0 ? -1 : 0;
    } else if (*lo >= len) *lo = step < 0 ? len - 1 : len;
    if (*hi == BT_NONE) *hi = step < 0 ? -1 : len;
    else if (*hi < 0) {
        *hi += len;
        if (*hi < 0) *hi = step < 0 ? -1 : 0;
    } else if (*hi >= len) *hi = step < 0 ? len - 1 : len;
    if (step < 0) {
        if (*hi < *lo) return (*lo - *hi - 1) / (-step) + 1;
    } else if (*lo < *hi) return (*hi - *lo - 1) / step + 1;
    return 0;
}

BT_FN const char *bt_slice_s(const char *s, long long lo, long long hi, long long step) {
    long long len = bt_len_s(s), n = bt_slice_len(len, &lo, &hi, step);
    const char **off = (const char **)malloc(sizeof(char *) * (size_t)(len + 1));
    const char *p = s;
    for (long long i = 0; i < len; i++) {
        off[i] = p;
        p += bt_clen(p);
    }
    off[len] = p;
    size_t total = 0;
    for (long long k = 0; k < n; k++) {
        long long i = lo + k * step;
        total += (size_t)(off[i + 1] - off[i]);
    }
    char *r = (char *)malloc(total + 1), *w = r;
    for (long long k = 0; k < n; k++) {
        long long i = lo + k * step;
        size_t cl = (size_t)(off[i + 1] - off[i]);
        memcpy(w, off[i], cl);
        w += cl;
    }
    *w = '\0';
    free(off);
    return r;
}

/* maiúsculas e minúsculas, inclusive letras acentuadas, gregas e cirílicas */
static unsigned bt_decode(const unsigned char *p, size_t *len) {
    if (p[0] < 0x80) {
        *len = 1;
        return p[0];
    }
    if (p[0] < 0xE0 && p[1]) {
        *len = 2;
        return ((unsigned)(p[0] & 0x1F) << 6) | (p[1] & 0x3F);
    }
    if (p[0] < 0xF0 && p[1] && p[2]) {
        *len = 3;
        return ((unsigned)(p[0] & 0x0F) << 12) | ((unsigned)(p[1] & 0x3F) << 6) | (p[2] & 0x3F);
    }
    *len = 1;
    return p[0];
}

static unsigned bt_map_case(unsigned c, int up) {
    if (c < 0x80) return (unsigned)(up ? toupper((int)c) : tolower((int)c));
    if (up) {
        if ((c >= 0xE0 && c <= 0xFE && c != 0xF7) || (c >= 0x3B1 && c <= 0x3C9 && c != 0x3C2) || (c >= 0x430 && c <= 0x44F)) return c - 32;
        if (c >= 0x450 && c <= 0x45F) return c - 80;
        if (c >= 0x100 && c <= 0x17F && (c & 1) && c != 0x131 && c != 0x138 && c != 0x149 && !(c >= 0x139 && c <= 0x148) && c != 0x17F) return c - 1;
        if (c == 0xFF) return 0x178;
    } else {
        if ((c >= 0xC0 && c <= 0xDE && c != 0xD7) || (c >= 0x391 && c <= 0x3A9) || (c >= 0x410 && c <= 0x42F)) return c + 32;
        if (c >= 0x400 && c <= 0x40F) return c + 80;
        if (c >= 0x100 && c <= 0x17F && !(c & 1) && c != 0x130 && c != 0x138 && !(c >= 0x139 && c <= 0x148)) return c + 1;
    }
    return c;
}

static const char *bt_case(const char *s, int up) {
    size_t n = strlen(s);
    char *r = (char *)malloc(n * 2 + 1), *w = r;
    const unsigned char *p = (const unsigned char *)s;
    while (*p) {
        size_t l;
        unsigned c = bt_map_case(bt_decode(p, &l), up);
        if (c < 0x80) *w++ = (char)c;
        else if (c < 0x800) {
            *w++ = (char)(0xC0 | (c >> 6));
            *w++ = (char)(0x80 | (c & 0x3F));
        } else {
            *w++ = (char)(0xE0 | (c >> 12));
            *w++ = (char)(0x80 | ((c >> 6) & 0x3F));
            *w++ = (char)(0x80 | (c & 0x3F));
        }
        p += l;
    }
    *w = '\0';
    return r;
}

BT_FN const char *bt_upper(const char *s) { return bt_case(s, 1); }
BT_FN const char *bt_lower(const char *s) { return bt_case(s, 0); }

BT_FN const char *bt_capitalize(const char *s) {
    if (!*s) return s;
    size_t l = bt_clen(s);
    return bt_cat(bt_upper(bt_dup(s, l)), bt_lower(s + l));
}

BT_FN const char *bt_lstrip(const char *s) {
    while (*s && isspace((unsigned char)*s)) s++;
    return bt_dup(s, strlen(s));
}
BT_FN const char *bt_rstrip(const char *s) {
    size_t n = strlen(s);
    while (n > 0 && isspace((unsigned char)s[n - 1])) n--;
    return bt_dup(s, n);
}
BT_FN const char *bt_strip(const char *s) {
    while (*s && isspace((unsigned char)*s)) s++;
    size_t n = strlen(s);
    while (n > 0 && isspace((unsigned char)s[n - 1])) n--;
    return bt_dup(s, n);
}

BT_FN const char *bt_replace(const char *s, const char *from, const char *to) {
    size_t lf = strlen(from), lt = strlen(to), ls = strlen(s);
    if (lf == 0) return bt_dup(s, ls);
    size_t cnt = 0;
    for (const char *p = s; (p = strstr(p, from)) != NULL; p += lf) cnt++;
    char *r = (char *)malloc(ls + cnt * (lt > lf ? lt - lf : 0) + 1), *w = r;
    const char *p = s, *q;
    while ((q = strstr(p, from)) != NULL) {
        memcpy(w, p, (size_t)(q - p));
        w += q - p;
        memcpy(w, to, lt);
        w += lt;
        p = q + lf;
    }
    strcpy(w, p);
    return r;
}

BT_FN bool bt_startswith(const char *s, const char *p) { return strncmp(s, p, strlen(p)) == 0; }
BT_FN bool bt_endswith(const char *s, const char *p) {
    size_t ls = strlen(s), lp = strlen(p);
    return lp <= ls && strcmp(s + ls - lp, p) == 0;
}

BT_FN long long bt_find(const char *s, const char *sub) {
    const char *q = strstr(s, sub);
    if (!q) return -1;
    long long n = 0;
    for (const char *p = s; p < q; p++)
        if (((unsigned char)*p & 0xC0) != 0x80) n++;
    return n;
}

BT_FN long long bt_count(const char *s, const char *sub) {
    size_t l = strlen(sub);
    if (l == 0) return bt_len_s(s) + 1;
    long long n = 0;
    for (const char *p = s; (p = strstr(p, sub)) != NULL; p += l) n++;
    return n;
}

BT_FN bool bt_isdigit(const char *s) {
    if (!*s) return false;
    for (; *s; s++)
        if (!isdigit((unsigned char)*s)) return false;
    return true;
}
BT_FN bool bt_isalpha(const char *s) {
    if (!*s) return false;
    for (; *s; s++)
        if (!isalpha((unsigned char)*s) && !((unsigned char)*s & 0x80)) return false;
    return true;
}
BT_FN bool bt_isalnum(const char *s) {
    if (!*s) return false;
    for (; *s; s++)
        if (!isalnum((unsigned char)*s) && !((unsigned char)*s & 0x80)) return false;
    return true;
}
BT_FN bool bt_isspace(const char *s) {
    if (!*s) return false;
    for (; *s; s++)
        if (!isspace((unsigned char)*s)) return false;
    return true;
}

BT_FN const char *bt_chr(long long n, int line) {
    char b[5];
    if (n < 0 || n > 0x10FFFF) bt_fail("ValueError", "chr() arg not in range(0x110000)", line);
    if (n < 0x80) {
        b[0] = (char)n;
        return bt_dup(b, 1);
    }
    if (n < 0x800) {
        b[0] = (char)(0xC0 | (n >> 6));
        b[1] = (char)(0x80 | (n & 0x3F));
        return bt_dup(b, 2);
    }
    if (n < 0x10000) {
        b[0] = (char)(0xE0 | (n >> 12));
        b[1] = (char)(0x80 | ((n >> 6) & 0x3F));
        b[2] = (char)(0x80 | (n & 0x3F));
        return bt_dup(b, 3);
    }
    b[0] = (char)(0xF0 | (n >> 18));
    b[1] = (char)(0x80 | ((n >> 12) & 0x3F));
    b[2] = (char)(0x80 | ((n >> 6) & 0x3F));
    b[3] = (char)(0x80 | (n & 0x3F));
    return bt_dup(b, 4);
}

BT_FN long long bt_ord(const char *s, int line) {
    const unsigned char *p = (const unsigned char *)s;
    if (bt_len_s(s) != 1) bt_fail("TypeError", "ord() expected a character", line);
    if (p[0] < 0x80) return p[0];
    if (p[0] < 0xE0) return ((p[0] & 0x1F) << 6) | (p[1] & 0x3F);
    if (p[0] < 0xF0) return ((p[0] & 0x0F) << 12) | ((p[1] & 0x3F) << 6) | (p[2] & 0x3F);
    return ((long long)(p[0] & 0x07) << 18) | ((p[1] & 0x3F) << 12) | ((p[2] & 0x3F) << 6) | (p[3] & 0x3F);
}

/* ---------- conversões ---------- */

BT_FN const char *bt_str_ll(long long x) {
    char b[32];
    snprintf(b, sizeof b, "%lld", x);
    return bt_dup(b, strlen(b));
}

BT_FN const char *bt_str_b(bool x) { return x ? "True" : "False"; }

/* o menor texto que volta ao mesmo número (como o repr do Python): 0.1, 3.14, 1e+16 */
static void bt_fmt_float(double x, char *out) {
    if (isnan(x)) {
        strcpy(out, "nan");
        return;
    }
    if (isinf(x)) {
        strcpy(out, x < 0 ? "-inf" : "inf");
        return;
    }
    if (x == 0) {
        strcpy(out, signbit(x) ? "-0.0" : "0.0");
        return;
    }
    char buf[48], digits[32];
    int p, nd = 0, neg = 0, i;
    for (p = 0; p < 17; p++) {
        snprintf(buf, sizeof buf, "%.*e", p, x);
        if (strtod(buf, NULL) == x) break;
    }
    const char *q = buf;
    if (*q == '-') {
        neg = 1;
        q++;
    }
    for (; *q && *q != 'e'; q++)
        if (*q != '.') digits[nd++] = *q;
    int e = atoi(q + 1);
    while (nd > 1 && digits[nd - 1] == '0') nd--;
    char *o = out;
    if (neg) *o++ = '-';
    if (e < -4 || e >= 16) {
        *o++ = digits[0];
        if (nd > 1) {
            *o++ = '.';
            memcpy(o, digits + 1, (size_t)nd - 1);
            o += nd - 1;
        }
        o += sprintf(o, "e%c%02d", e < 0 ? '-' : '+', e < 0 ? -e : e);
    } else if (e >= 0) {
        for (i = 0; i <= e; i++) *o++ = i < nd ? digits[i] : '0';
        *o++ = '.';
        if (nd > e + 1) {
            memcpy(o, digits + e + 1, (size_t)(nd - e - 1));
            o += nd - e - 1;
        } else *o++ = '0';
    } else {
        *o++ = '0';
        *o++ = '.';
        for (i = 0; i < -e - 1; i++) *o++ = '0';
        memcpy(o, digits, (size_t)nd);
        o += nd;
    }
    *o = '\0';
}

BT_FN const char *bt_str_d(double x) {
    char b[64];
    bt_fmt_float(x, b);
    return bt_dup(b, strlen(b));
}

/* para usar dentro de um printf: guarda o texto em um de 8 buffers que se revezam */
BT_FN const char *bt_repr_d(double x) {
    static char ring[8][64];
    static int k = 0;
    char *b = ring[k++ & 7];
    bt_fmt_float(x, b);
    return b;
}

BT_FN const char *bt_repr_s(const char *s) {
    char q = '\'';
    if (strchr(s, '\'') && !strchr(s, '"')) q = '"';
    size_t n = strlen(s);
    char *r = (char *)malloc(n * 2 + 3), *w = r;
    *w++ = q;
    for (; *s; s++) {
        if (*s == q || *s == '\\') {
            *w++ = '\\';
            *w++ = *s;
        } else if (*s == '\n') {
            *w++ = '\\';
            *w++ = 'n';
        } else if (*s == '\t') {
            *w++ = '\\';
            *w++ = 't';
        } else if (*s == '\r') {
            *w++ = '\\';
            *w++ = 'r';
        } else *w++ = *s;
    }
    *w++ = q;
    *w = '\0';
    return r;
}

BT_FN void bt_put_repr_s(const char *s) { fputs(bt_repr_s(s), stdout); }

BT_FN long long bt_to_int(const char *s, int line) {
    const char *p = s;
    while (isspace((unsigned char)*p)) p++;
    char *end;
    errno = 0;
    long long v = strtoll(p, &end, 10);
    const char *e = end;
    while (isspace((unsigned char)*e)) e++;
    if (end == p || *e != '\0' || errno == ERANGE) {
        char m[256];
        snprintf(m, sizeof m, "invalid literal for int() with base 10: %s", bt_repr_s(s));
        bt_fail("ValueError", m, line);
    }
    return v;
}

BT_FN double bt_to_float(const char *s, int line) {
    const char *p = s;
    while (isspace((unsigned char)*p)) p++;
    char *end;
    double v = strtod(p, &end);
    const char *e = end;
    while (isspace((unsigned char)*e)) e++;
    if (end == p || *e != '\0') {
        char m[256];
        snprintf(m, sizeof m, "could not convert string to float: %s", bt_repr_s(s));
        bt_fail("ValueError", m, line);
    }
    return v;
}

BT_FN const char *bt_input(const char *prompt, int line) {
    if (prompt) fputs(prompt, stdout);
    fflush(stdout);
    size_t cap = 64, n = 0;
    char *b = (char *)malloc(cap);
    int c;
    while ((c = getchar()) != EOF && c != '\n') {
        if (n + 1 >= cap) b = (char *)realloc(b, cap *= 2);
        b[n++] = (char)c;
    }
    if (c == EOF && n == 0) bt_fail("EOFError", "EOF when reading a line", line);
    if (n > 0 && b[n - 1] == '\r') n--;
    b[n] = '\0';
    return b;
}

/* junta n textos (usada nas f-strings) */
BT_FN const char *bt_join_n(int n, ...) {
    va_list ap;
    size_t total = 0;
    va_start(ap, n);
    for (int i = 0; i < n; i++) total += strlen(va_arg(ap, const char *));
    va_end(ap);
    char *r = (char *)malloc(total + 1), *w = r;
    va_start(ap, n);
    for (int i = 0; i < n; i++) {
        const char *s = va_arg(ap, const char *);
        size_t l = strlen(s);
        memcpy(w, s, l);
        w += l;
    }
    va_end(ap);
    *w = '\0';
    return r;
}

/* ---------- formatação das f-strings: {x:>8.2f} ---------- */

typedef struct {
    char fill, align, sign, type;
    int zero, comma, width, prec;
} bt_spec;

static bt_spec bt_parse_spec(const char *s) {
    bt_spec p = {' ', 0, 0, 0, 0, 0, 0, -1};
    if (s[0] && (s[1] == '<' || s[1] == '>' || s[1] == '^' || s[1] == '=')) {
        p.fill = s[0];
        p.align = s[1];
        s += 2;
    } else if (*s == '<' || *s == '>' || *s == '^' || *s == '=') p.align = *s++;
    if (*s == '+' || *s == '-' || *s == ' ') p.sign = *s++;
    if (*s == '0') {
        p.zero = 1;
        s++;
    }
    while (isdigit((unsigned char)*s)) p.width = p.width * 10 + (*s++ - '0');
    if (*s == ',') {
        p.comma = 1;
        s++;
    }
    if (*s == '.') {
        s++;
        p.prec = 0;
        while (isdigit((unsigned char)*s)) p.prec = p.prec * 10 + (*s++ - '0');
    }
    if (*s) p.type = *s;
    return p;
}

/* 1234567 -> 1,234,567 (só na parte inteira) */
static const char *bt_commas(const char *num) {
    const char *dot = num;
    while (isdigit((unsigned char)*dot) || *dot == '-' || *dot == '+') dot++;
    size_t ni = (size_t)(dot - num), nd = (size_t)(ni - (*num == '-' || *num == '+' ? 1 : 0));
    char *r = (char *)malloc(strlen(num) + nd / 3 + 2), *w = r;
    size_t i = 0;
    if (*num == '-' || *num == '+') *w++ = num[i++];
    size_t left = nd;
    for (; i < ni; i++, left--) {
        *w++ = num[i];
        if (left > 1 && (left - 1) % 3 == 0) *w++ = ',';
    }
    strcpy(w, dot);
    return r;
}

static const char *bt_pad(const char *body, bt_spec p, bool numeric) {
    long long len = bt_len_s(body);
    if (p.width <= len) return body;
    size_t pad = (size_t)(p.width - len), bl = strlen(body);
    char fill = p.fill;
    char align = p.align ? p.align : (numeric ? '>' : '<');
    if (p.zero && !p.align && numeric) {
        fill = '0';
        align = '=';
    }
    char *r = (char *)malloc(bl + pad + 1), *w = r;
    size_t left = align == '>' ? pad : align == '^' ? pad / 2 : 0;
    if (align == '=') {
        size_t sg = (*body == '-' || *body == '+' || *body == ' ') ? 1 : 0;
        memcpy(w, body, sg);
        w += sg;
        memset(w, fill, pad);
        w += pad;
        memcpy(w, body + sg, bl - sg);
        w += bl - sg;
    } else {
        memset(w, fill, left);
        w += left;
        memcpy(w, body, bl);
        w += bl;
        memset(w, fill, pad - left);
        w += pad - left;
    }
    *w = '\0';
    return r;
}

BT_FN const char *bt_fmt_d(double x, const char *spec) {
    bt_spec p = bt_parse_spec(spec);
    char buf[512];
    char t = p.type;
    if (t == '%') {
        snprintf(buf, sizeof buf, "%.*f%%", p.prec < 0 ? 6 : p.prec, x * 100.0);
    } else if (t == 'f' || t == 'F') {
        snprintf(buf, sizeof buf, "%.*f", p.prec < 0 ? 6 : p.prec, x);
    } else if (t == 'e' || t == 'E') {
        snprintf(buf, sizeof buf, t == 'e' ? "%.*e" : "%.*E", p.prec < 0 ? 6 : p.prec, x);
    } else if (t == 'g' || t == 'G') {
        snprintf(buf, sizeof buf, t == 'g' ? "%.*g" : "%.*G", p.prec < 0 ? 6 : (p.prec == 0 ? 1 : p.prec), x);
    } else if (p.prec >= 0) {
        snprintf(buf, sizeof buf, "%.*g", p.prec == 0 ? 1 : p.prec, x);
    } else bt_fmt_float(x, buf);
    const char *body = bt_dup(buf, strlen(buf));
    if (p.sign == '+' && x >= 0) body = bt_cat("+", body);
    else if (p.sign == ' ' && x >= 0) body = bt_cat(" ", body);
    if (p.comma) body = bt_commas(body);
    return bt_pad(body, p, true);
}

BT_FN const char *bt_fmt_ll(long long x, const char *spec) {
    bt_spec p = bt_parse_spec(spec);
    if (p.type == 'f' || p.type == 'F' || p.type == 'e' || p.type == 'E' || p.type == 'g' || p.type == 'G' || p.type == '%')
        return bt_fmt_d((double)x, spec);
    char buf[80];
    if (p.type == 'x') snprintf(buf, sizeof buf, "%llx", (unsigned long long)x);
    else if (p.type == 'X') snprintf(buf, sizeof buf, "%llX", (unsigned long long)x);
    else if (p.type == 'o') snprintf(buf, sizeof buf, "%llo", (unsigned long long)x);
    else if (p.type == 'b') {
        unsigned long long u = (unsigned long long)x;
        int n = 0;
        char tmp[70];
        if (u == 0) tmp[n++] = '0';
        while (u) {
            tmp[n++] = (char)('0' + (u & 1));
            u >>= 1;
        }
        for (int i = 0; i < n; i++) buf[i] = tmp[n - 1 - i];
        buf[n] = '\0';
    } else if (p.type == 'c') {
        return bt_pad(bt_chr(x, 0), p, false);
    } else snprintf(buf, sizeof buf, "%lld", x);
    const char *body = bt_dup(buf, strlen(buf));
    if (p.sign == '+' && x >= 0) body = bt_cat("+", body);
    else if (p.sign == ' ' && x >= 0) body = bt_cat(" ", body);
    if (p.comma) body = bt_commas(body);
    return bt_pad(body, p, true);
}

BT_FN const char *bt_fmt_s(const char *s, const char *spec) {
    bt_spec p = bt_parse_spec(spec);
    if (p.prec >= 0 && bt_len_s(s) > p.prec) s = bt_slice_s(s, 0, p.prec, 1);
    return bt_pad(s, p, false);
}

/* ---------- sorteio ---------- */

/* Mersenne Twister (MT19937), igual ao do CPython: com a mesma semente, os mesmos números. */
static unsigned int bt_mt[624];
static int bt_mti = 625;
static int bt_have_gauss = 0;
static double bt_gauss_next = 0.0;

static void bt_mt_init(unsigned int s) {
    bt_mt[0] = s;
    for (bt_mti = 1; bt_mti < 624; bt_mti++) bt_mt[bt_mti] = 1812433253U * (bt_mt[bt_mti - 1] ^ (bt_mt[bt_mti - 1] >> 30)) + (unsigned int)bt_mti;
}

static void bt_mt_init_by_array(const unsigned int *key, int len) {
    bt_mt_init(19650218U);
    int i = 1, j = 0;
    for (int k = 624 > len ? 624 : len; k; k--) {
        bt_mt[i] = (bt_mt[i] ^ ((bt_mt[i - 1] ^ (bt_mt[i - 1] >> 30)) * 1664525U)) + key[j] + (unsigned int)j;
        i++;
        j++;
        if (i >= 624) {
            bt_mt[0] = bt_mt[623];
            i = 1;
        }
        if (j >= len) j = 0;
    }
    for (int k = 623; k; k--) {
        bt_mt[i] = (bt_mt[i] ^ ((bt_mt[i - 1] ^ (bt_mt[i - 1] >> 30)) * 1566083941U)) - (unsigned int)i;
        i++;
        if (i >= 624) {
            bt_mt[0] = bt_mt[623];
            i = 1;
        }
    }
    bt_mt[0] = 0x80000000U;
}

static unsigned int bt_mt_next(void) {
    if (bt_mti >= 624) {
        if (bt_mti == 625) bt_mt_init(5489U);
        int kk;
        unsigned int y;
        for (kk = 0; kk < 624 - 397; kk++) {
            y = (bt_mt[kk] & 0x80000000U) | (bt_mt[kk + 1] & 0x7fffffffU);
            bt_mt[kk] = bt_mt[kk + 397] ^ (y >> 1) ^ ((y & 1U) ? 0x9908b0dfU : 0U);
        }
        for (; kk < 623; kk++) {
            y = (bt_mt[kk] & 0x80000000U) | (bt_mt[kk + 1] & 0x7fffffffU);
            bt_mt[kk] = bt_mt[kk + (397 - 624)] ^ (y >> 1) ^ ((y & 1U) ? 0x9908b0dfU : 0U);
        }
        y = (bt_mt[623] & 0x80000000U) | (bt_mt[0] & 0x7fffffffU);
        bt_mt[623] = bt_mt[396] ^ (y >> 1) ^ ((y & 1U) ? 0x9908b0dfU : 0U);
        bt_mti = 0;
    }
    unsigned int y = bt_mt[bt_mti++];
    y ^= y >> 11;
    y ^= (y << 7) & 0x9d2c5680U;
    y ^= (y << 15) & 0xefc60000U;
    y ^= y >> 18;
    return y;
}

/* random.seed(n): a semente vira palavras de 32 bits (do módulo de n), como no CPython */
BT_FN void bt_seed_n(long long n) {
    unsigned long long m = n < 0 ? (unsigned long long)(-(n + 1)) + 1ULL : (unsigned long long)n;
    unsigned int key[2] = {(unsigned int)(m & 0xffffffffULL), (unsigned int)(m >> 32)};
    bt_mt_init_by_array(key, key[1] ? 2 : 1);
    bt_have_gauss = 0;
}

BT_FN void bt_seed(void) {
    bt_seed_n((long long)time(NULL) * 1000003LL + (long long)clock());
}

static unsigned long long bt_getrandbits(int k) {
    if (k <= 0) return 0;
    if (k <= 32) return (unsigned long long)(bt_mt_next() >> (32 - k));
    unsigned long long lo = bt_mt_next();
    unsigned long long hi = bt_mt_next() >> (64 - k);
    return lo | (hi << 32);
}

BT_FN unsigned long long bt_randbelow(unsigned long long n) {
    if (n == 0) return 0;
    int k = 0;
    for (unsigned long long t = n; t; t >>= 1) k++;
    unsigned long long r = bt_getrandbits(k);
    while (r >= n) r = bt_getrandbits(k);
    return r;
}

BT_FN long long bt_randrange(long long start, long long stop, long long step, int line) {
    if (step == 1) {
        if (stop <= start) {
            char msg[96];
            snprintf(msg, sizeof msg, "empty range in randrange(%lld, %lld)", start, stop);
            bt_fail("ValueError", msg, line);
        }
        return start + (long long)bt_randbelow((unsigned long long)(stop - start));
    }
    long long width = stop - start;
    long long n = step > 0 ? (width + step - 1) / step : (width + step + 1) / step;
    if (n <= 0) bt_fail("ValueError", "empty range in randrange()", line);
    return start + step * (long long)bt_randbelow((unsigned long long)n);
}

BT_FN long long bt_randint(long long a, long long b, int line) { return bt_randrange(a, b + 1, 1, line); }

BT_FN long long bt_choice_index(long long n, int line) {
    if (n <= 0) bt_fail("IndexError", "Cannot choose from an empty sequence", line);
    return (long long)bt_randbelow((unsigned long long)n);
}

BT_FN double bt_random(void) {
    unsigned int a = bt_mt_next() >> 5, b = bt_mt_next() >> 6;
    return (a * 67108864.0 + b) * (1.0 / 9007199254740992.0);
}

BT_FN double bt_uniform(double a, double b) { return a + (b - a) * bt_random(); }

BT_FN double bt_gauss(double mu, double sigma) {
    double z;
    if (bt_have_gauss) {
        z = bt_gauss_next;
        bt_have_gauss = 0;
    } else {
        double x2pi = bt_random() * 6.283185307179586;
        double g2rad = sqrt(-2.0 * log(1.0 - bt_random()));
        z = cos(x2pi) * g2rad;
        bt_gauss_next = sin(x2pi) * g2rad;
        bt_have_gauss = 1;
    }
    return mu + z * sigma;
}

/* ---------- listas ---------- */

#define BT_LIST_IMPL(N, T, LT, EQ, PUT, VAL)                                                       \
    BT_FN list_##N *list_##N##_new(void) {                                                         \
        list_##N *l = (list_##N *)malloc(sizeof *l);                                               \
        l->v = NULL;                                                                               \
        l->n = l->cap = 0;                                                                         \
        return l;                                                                                  \
    }                                                                                              \
    static void list_##N##_grow(list_##N *l, long long need) {                                     \
        if (need <= l->cap) return;                                                                \
        long long c = l->cap ? l->cap : 4;                                                         \
        while (c < need) c *= 2;                                                                   \
        l->v = (T *)realloc(l->v, sizeof(T) * (size_t)c);                                          \
        l->cap = c;                                                                                \
    }                                                                                              \
    BT_FN list_##N *list_##N##_from(long long n, const T *items) {                                 \
        list_##N *l = list_##N##_new();                                                            \
        list_##N##_grow(l, n);                                                                     \
        for (long long i = 0; i < n; i++) l->v[i] = items[i];                                      \
        l->n = n;                                                                                  \
        return l;                                                                                  \
    }                                                                                              \
    BT_FN void list_##N##_append(list_##N *l, T x) {                                               \
        list_##N##_grow(l, l->n + 1);                                                              \
        l->v[l->n++] = x;                                                                          \
    }                                                                                              \
    BT_FN T list_##N##_get(list_##N *l, long long i, int line) {                                   \
        if (i < 0) i += l->n;                                                                      \
        if (i < 0 || i >= l->n) bt_fail("IndexError", "list index out of range", line);            \
        return l->v[i];                                                                            \
    }                                                                                              \
    BT_FN void list_##N##_set(list_##N *l, long long i, T x, int line) {                           \
        if (i < 0) i += l->n;                                                                      \
        if (i < 0 || i >= l->n) bt_fail("IndexError", "list assignment index out of range", line); \
        l->v[i] = x;                                                                               \
    }                                                                                              \
    BT_FN T list_##N##_pop(list_##N *l, long long i, int line) {                                   \
        if (l->n == 0) bt_fail("IndexError", "pop from empty list", line);                         \
        if (i < 0) i += l->n;                                                                      \
        if (i < 0 || i >= l->n) bt_fail("IndexError", "pop index out of range", line);             \
        T x = l->v[i];                                                                             \
        for (long long k = i; k + 1 < l->n; k++) l->v[k] = l->v[k + 1];                            \
        l->n--;                                                                                    \
        return x;                                                                                  \
    }                                                                                              \
    BT_FN void list_##N##_insert(list_##N *l, long long i, T x) {                                  \
        if (i < 0) i += l->n;                                                                      \
        if (i < 0) i = 0;                                                                          \
        if (i > l->n) i = l->n;                                                                    \
        list_##N##_grow(l, l->n + 1);                                                              \
        for (long long k = l->n; k > i; k--) l->v[k] = l->v[k - 1];                                \
        l->v[i] = x;                                                                               \
        l->n++;                                                                                    \
    }                                                                                              \
    BT_FN long long list_##N##_index(list_##N *l, T x, int line) {                                 \
        for (long long i = 0; i < l->n; i++)                                                       \
            if (EQ(l->v[i], x)) return i;                                                          \
        bt_fail("ValueError", "value is not in list", line);                                       \
    }                                                                                              \
    BT_FN void list_##N##_remove(list_##N *l, T x, int line) {                                     \
        long long i;                                                                               \
        for (i = 0; i < l->n; i++)                                                                 \
            if (EQ(l->v[i], x)) break;                                                             \
        if (i == l->n) bt_fail("ValueError", "list.remove(x): x not in list", line);               \
        for (; i + 1 < l->n; i++) l->v[i] = l->v[i + 1];                                           \
        l->n--;                                                                                    \
    }                                                                                              \
    BT_FN long long list_##N##_count(list_##N *l, T x) {                                           \
        long long c = 0;                                                                           \
        for (long long i = 0; i < l->n; i++)                                                       \
            if (EQ(l->v[i], x)) c++;                                                               \
        return c;                                                                                  \
    }                                                                                              \
    BT_FN bool list_##N##_contains(list_##N *l, T x) {                                             \
        for (long long i = 0; i < l->n; i++)                                                       \
            if (EQ(l->v[i], x)) return true;                                                       \
        return false;                                                                              \
    }                                                                                              \
    static int list_##N##_cmp(const void *pa, const void *pb) {                                    \
        T a = *(const T *)pa;                                                                      \
        T b = *(const T *)pb;                                                                      \
        return LT(a, b) ? -1 : (LT(b, a) ? 1 : 0);                                                 \
    }                                                                                              \
    static int list_##N##_cmp_rev(const void *pa, const void *pb) { return list_##N##_cmp(pb, pa); } \
    BT_FN void list_##N##_sort(list_##N *l, bool reverse) {                                        \
        if (l->n > 1) qsort(l->v, (size_t)l->n, sizeof(T), reverse ? list_##N##_cmp_rev : list_##N##_cmp); \
    }                                                                                              \
    BT_FN list_##N *list_##N##_copy(list_##N *l) { return list_##N##_from(l->n, l->v); }           \
    BT_FN list_##N *list_##N##_sorted(list_##N *l, bool reverse) {                                 \
        list_##N *r = list_##N##_copy(l);                                                          \
        list_##N##_sort(r, reverse);                                                               \
        return r;                                                                                  \
    }                                                                                              \
    BT_FN void list_##N##_reverse(list_##N *l) {                                                   \
        for (long long i = 0, j = l->n - 1; i < j; i++, j--) {                                     \
            T t = l->v[i];                                                                         \
            l->v[i] = l->v[j];                                                                     \
            l->v[j] = t;                                                                           \
        }                                                                                          \
    }                                                                                              \
    BT_FN void list_##N##_clear(list_##N *l) { l->n = 0; }                                         \
    BT_FN void list_##N##_extend(list_##N *l, list_##N *o) {                                       \
        long long n = o->n;                                                                        \
        list_##N##_grow(l, l->n + n);                                                              \
        for (long long i = 0; i < n; i++) l->v[l->n + i] = o->v[i];                                \
        l->n += n;                                                                                 \
    }                                                                                              \
    BT_FN list_##N *list_##N##_cat(list_##N *a, list_##N *b) {                                     \
        list_##N *r = list_##N##_copy(a);                                                          \
        list_##N##_extend(r, b);                                                                   \
        return r;                                                                                  \
    }                                                                                              \
    BT_FN list_##N *list_##N##_repeat(list_##N *l, long long k) {                                  \
        list_##N *r = list_##N##_new();                                                            \
        for (long long j = 0; j < k; j++) list_##N##_extend(r, l);                                 \
        return r;                                                                                  \
    }                                                                                              \
    BT_FN list_##N *list_##N##_slice(list_##N *l, long long lo, long long hi, long long step) {    \
        long long n = bt_slice_len(l->n, &lo, &hi, step);                                          \
        list_##N *r = list_##N##_new();                                                            \
        list_##N##_grow(r, n);                                                                     \
        for (long long k = 0; k < n; k++) r->v[k] = l->v[lo + k * step];                           \
        r->n = n;                                                                                  \
        return r;                                                                                  \
    }                                                                                              \
    BT_FN bool list_##N##_eq(list_##N *a, list_##N *b) {                                           \
        if (a->n != b->n) return false;                                                            \
        for (long long i = 0; i < a->n; i++)                                                       \
            if (!EQ(a->v[i], b->v[i])) return false;                                               \
        return true;                                                                               \
    }                                                                                              \
    BT_FN T list_##N##_min(list_##N *l, int line) {                                                \
        if (l->n == 0) bt_fail("ValueError", "min() iterable argument is empty", line);            \
        T m = l->v[0];                                                                             \
        for (long long i = 1; i < l->n; i++)                                                       \
            if (LT(l->v[i], m)) m = l->v[i];                                                       \
        return m;                                                                                  \
    }                                                                                              \
    BT_FN T list_##N##_max(list_##N *l, int line) {                                                \
        if (l->n == 0) bt_fail("ValueError", "max() iterable argument is empty", line);            \
        T m = l->v[0];                                                                             \
        for (long long i = 1; i < l->n; i++)                                                       \
            if (LT(m, l->v[i])) m = l->v[i];                                                       \
        return m;                                                                                  \
    }                                                                                              \
    BT_FN void list_##N##_put(list_##N *l) {                                                       \
        fputs("[", stdout);                                                                        \
        for (long long i = 0; i < l->n; i++) {                                                     \
            if (i) fputs(", ", stdout);                                                            \
            PUT(l->v[i]);                                                                          \
        }                                                                                          \
        fputs("]", stdout);                                                                        \
    }                                                                                              \
    BT_FN void list_##N##_shuffle(list_##N *l) {                                                   \
        for (long long i = l->n - 1; i >= 1; i--) {                                                \
            long long j = (long long)bt_randbelow((unsigned long long)(i + 1));                    \
            T t = l->v[i];                                                                         \
            l->v[i] = l->v[j];                                                                     \
            l->v[j] = t;                                                                           \
        }                                                                                          \
    }                                                                                              \
    /* a fila de prioridade do heapq: mesmo algoritmo do CPython (a lista guarda o menor na posição 0) */ \
    static void list_##N##_siftdown(list_##N *l, long long start, long long pos) {                 \
        T item = l->v[pos];                                                                        \
        while (pos > start) {                                                                      \
            long long parent = (pos - 1) >> 1;                                                     \
            if (LT(item, l->v[parent])) {                                                          \
                l->v[pos] = l->v[parent];                                                          \
                pos = parent;                                                                      \
                continue;                                                                          \
            }                                                                                      \
            break;                                                                                 \
        }                                                                                          \
        l->v[pos] = item;                                                                          \
    }                                                                                              \
    static void list_##N##_siftup(list_##N *l, long long pos) {                                    \
        long long end = l->n, start = pos;                                                         \
        T item = l->v[pos];                                                                        \
        long long child = 2 * pos + 1;                                                             \
        while (child < end) {                                                                      \
            long long right = child + 1;                                                           \
            if (right < end && !LT(l->v[child], l->v[right])) child = right;                       \
            l->v[pos] = l->v[child];                                                               \
            pos = child;                                                                           \
            child = 2 * pos + 1;                                                                   \
        }                                                                                          \
        l->v[pos] = item;                                                                          \
        list_##N##_siftdown(l, start, pos);                                                        \
    }                                                                                              \
    BT_FN void list_##N##_heappush(list_##N *l, T x) {                                             \
        list_##N##_append(l, x);                                                                   \
        list_##N##_siftdown(l, 0, l->n - 1);                                                       \
    }                                                                                              \
    BT_FN T list_##N##_heappop(list_##N *l, int line) {                                            \
        if (l->n == 0) bt_fail("IndexError", "index out of range", line);                          \
        T last = l->v[--l->n];                                                                     \
        if (l->n > 0) {                                                                            \
            T top = l->v[0];                                                                       \
            l->v[0] = last;                                                                        \
            list_##N##_siftup(l, 0);                                                               \
            return top;                                                                            \
        }                                                                                          \
        return last;                                                                               \
    }                                                                                              \
    BT_FN void list_##N##_heapify(list_##N *l) {                                                   \
        for (long long i = l->n / 2 - 1; i >= 0; i--) list_##N##_siftup(l, i);                     \
    }

#define BT_LT_NUM(a, b) ((a) < (b))
#define BT_EQ_NUM(a, b) ((a) == (b))
#define BT_LT_STR(a, b) (strcmp((a), (b)) < 0)
#define BT_EQ_STR(a, b) (strcmp((a), (b)) == 0)
#define BT_PUT_LL(x) printf("%lld", (long long)(x))
#define BT_PUT_D(x) fputs(bt_repr_d(x), stdout)
#define BT_PUT_B(x) fputs((x) ? "True" : "False", stdout)
#define BT_PUT_S(x) bt_put_repr_s(x)

BT_LIST_IMPL(int, long long, BT_LT_NUM, BT_EQ_NUM, BT_PUT_LL, 0)
BT_LIST_IMPL(float, double, BT_LT_NUM, BT_EQ_NUM, BT_PUT_D, 0)
BT_LIST_IMPL(bool, bool, BT_LT_NUM, BT_EQ_NUM, BT_PUT_B, 0)
BT_LIST_IMPL(str, const char *, BT_LT_STR, BT_EQ_STR, BT_PUT_S, 0)

/* comparação de listas como no Python: elemento a elemento, e a menor vem primeiro se for prefixo */
#define BT_LISTLT_IMPL(N, LT, EQ) \
    BT_FN bool list_##N##_lt(list_##N *a, list_##N *b) { \
        long long m = a->n < b->n ? a->n : b->n; \
        for (long long i = 0; i < m; i++) { \
            if (EQ(a->v[i], b->v[i])) continue; \
            return LT(a->v[i], b->v[i]); \
        } \
        return a->n < b->n; \
    }
BT_LISTLT_IMPL(int, BT_LT_NUM, BT_EQ_NUM)
BT_LISTLT_IMPL(float, BT_LT_NUM, BT_EQ_NUM)
BT_LISTLT_IMPL(bool, BT_LT_NUM, BT_EQ_NUM)
BT_LISTLT_IMPL(str, BT_LT_STR, BT_EQ_STR)
#define BT_LT_LI(a, b) list_int_lt((a), (b))
#define BT_EQ_LI(a, b) list_int_eq((a), (b))
#define BT_PUT_LI(x) list_int_put(x)
#define BT_LT_LF(a, b) list_float_lt((a), (b))
#define BT_EQ_LF(a, b) list_float_eq((a), (b))
#define BT_PUT_LF(x) list_float_put(x)
#define BT_LT_LB(a, b) list_bool_lt((a), (b))
#define BT_EQ_LB(a, b) list_bool_eq((a), (b))
#define BT_PUT_LB(x) list_bool_put(x)
#define BT_LT_LS(a, b) list_str_lt((a), (b))
#define BT_EQ_LS(a, b) list_str_eq((a), (b))
#define BT_PUT_LS(x) list_str_put(x)
BT_LIST_IMPL(li, bt_row_li, BT_LT_LI, BT_EQ_LI, BT_PUT_LI, 0)
BT_LIST_IMPL(lf, bt_row_lf, BT_LT_LF, BT_EQ_LF, BT_PUT_LF, 0)
BT_LIST_IMPL(lb, bt_row_lb, BT_LT_LB, BT_EQ_LB, BT_PUT_LB, 0)
BT_LIST_IMPL(ls, bt_row_ls, BT_LT_LS, BT_EQ_LS, BT_PUT_LS, 0)
BT_FN long long bt_len_li(list_int *l) { return l->n; }
BT_FN long long bt_len_lf(list_float *l) { return l->n; }
BT_FN long long bt_len_lb(list_bool *l) { return l->n; }
BT_FN long long bt_len_ls(list_str *l) { return l->n; }
BT_FN long long bt_sum_li(list_int *l) { return list_int_sum(l, 0); }
BT_FN double bt_sum_lf(list_float *l) { return list_float_sum(l); }
BT_FN long long bt_min_li(list_int *l) { return list_int_min(l, 0); }
BT_FN long long bt_max_li(list_int *l) { return list_int_max(l, 0); }
BT_FN double bt_min_lf(list_float *l) { return list_float_min(l, 0); }
BT_FN double bt_max_lf(list_float *l) { return list_float_max(l, 0); }

#define BT_ANYALL_IMPL(N, TRUTH) \
    BT_FN bool list_##N##_any(list_##N *l) { \
        for (long long i = 0; i < l->n; i++) \
            if (TRUTH(l->v[i])) return true; \
        return false; \
    } \
    BT_FN bool list_##N##_all(list_##N *l) { \
        for (long long i = 0; i < l->n; i++) \
            if (!TRUTH(l->v[i])) return false; \
        return true; \
    }
#define BT_TRUTH_NUM(x) ((x) != 0)
#define BT_TRUTH_STR(x) ((x)[0] != '\0')
BT_ANYALL_IMPL(int, BT_TRUTH_NUM)
BT_ANYALL_IMPL(float, BT_TRUTH_NUM)
BT_ANYALL_IMPL(bool, BT_TRUTH_NUM)
BT_ANYALL_IMPL(str, BT_TRUTH_STR)

BT_FN list_int *bt_map_int_s(list_str *l, int line) {
    list_int *r = list_int_new();
    for (long long i = 0; i < l->n; i++) list_int_append(r, bt_to_int(l->v[i], line));
    return r;
}
BT_FN list_float *bt_map_float_s(list_str *l, int line) {
    list_float *r = list_float_new();
    for (long long i = 0; i < l->n; i++) list_float_append(r, bt_to_float(l->v[i], line));
    return r;
}
BT_FN list_float *bt_map_float_i(list_int *l) {
    list_float *r = list_float_new();
    for (long long i = 0; i < l->n; i++) list_float_append(r, (double)l->v[i]);
    return r;
}
BT_FN list_int *bt_map_int_f(list_float *l) {
    list_int *r = list_int_new();
    for (long long i = 0; i < l->n; i++) list_int_append(r, (long long)l->v[i]);
    return r;
}
BT_FN list_str *bt_map_str_i(list_int *l) {
    list_str *r = list_str_new();
    for (long long i = 0; i < l->n; i++) list_str_append(r, bt_str_ll(l->v[i]));
    return r;
}
BT_FN list_str *bt_map_str_f(list_float *l) {
    list_str *r = list_str_new();
    for (long long i = 0; i < l->n; i++) list_str_append(r, bt_str_d(l->v[i]));
    return r;
}
BT_FN list_int *bt_map_int_b(list_bool *l) {
    list_int *r = list_int_new();
    for (long long i = 0; i < l->n; i++) list_int_append(r, l->v[i] ? 1 : 0);
    return r;
}


/* ---------- dicionários e conjuntos: implementação ---------- */

static unsigned long long bt_hash_u(unsigned long long x) {
    x ^= x >> 33;
    x *= 0xff51afd7ed558ccdULL;
    x ^= x >> 33;
    x *= 0xc4ceb9fe1a85ec53ULL;
    x ^= x >> 33;
    return x;
}
static unsigned long long bt_hash_s(const char *s) {
    unsigned long long h = 1469598103934665603ULL;
    for (; *s; s++) h = (h ^ (unsigned char)*s) * 1099511628211ULL;
    return bt_hash_u(h);
}
static unsigned long long bt_hash_dbl(double d) {
    if (d == 0) d = 0;
    unsigned long long bits;
    memcpy(&bits, &d, sizeof bits);
    return bt_hash_u(bits);
}
#define BT_HASH_NUM(x) bt_hash_u((unsigned long long)(x))
#define BT_HASH_D(x) bt_hash_dbl(x)
#define BT_HASH_STR(x) bt_hash_s(x)
#define BT_REPR_B(x) ((x) ? "True" : "False")

#define BT_DICT_IMPL(N, K, V, LK, LV, HASH, EQ, KREPR, PUTK, PUTV, VEQ)                                \
    BT_FN dict_##N *dict_##N##_new(void) {                                                             \
        dict_##N *d = (dict_##N *)calloc(1, sizeof *d);                                                \
        return d;                                                                                      \
    }                                                                                                  \
    static long long dict_##N##_find(dict_##N *d, K k) {                                               \
        if (!d->icap) return -1;                                                                       \
        long long mask = d->icap - 1;                                                                  \
        long long i = (long long)(HASH(k) & (unsigned long long)mask);                                 \
        for (;;) {                                                                                     \
            long long e = d->idx[i];                                                                   \
            if (e == -1) return -1;                                                                    \
            if (!d->dead[e] && EQ(d->ks[e], k)) return e;                                              \
            i = (i + 1) & mask;                                                                        \
        }                                                                                              \
    }                                                                                                  \
    static void dict_##N##_rebuild(dict_##N *d, long long cap) {                                       \
        K *ks = (K *)malloc(sizeof(K) * (size_t)cap);                                                  \
        V *vs = (V *)malloc(sizeof(V) * (size_t)cap);                                                  \
        unsigned char *dead = (unsigned char *)calloc((size_t)cap, 1);                                 \
        long long icap = 8;                                                                            \
        while (icap < cap * 2) icap *= 2;                                                              \
        long long *idx = (long long *)malloc(sizeof(long long) * (size_t)icap);                        \
        for (long long i = 0; i < icap; i++) idx[i] = -1;                                              \
        long long m = 0;                                                                               \
        for (long long e = 0; e < d->n; e++) {                                                         \
            if (d->dead[e]) continue;                                                                  \
            ks[m] = d->ks[e];                                                                          \
            vs[m] = d->vs[e];                                                                          \
            long long i = (long long)(HASH(ks[m]) & (unsigned long long)(icap - 1));                   \
            while (idx[i] != -1) i = (i + 1) & (icap - 1);                                             \
            idx[i] = m++;                                                                              \
        }                                                                                              \
        free(d->ks);                                                                                   \
        free(d->vs);                                                                                   \
        free(d->dead);                                                                                 \
        free(d->idx);                                                                                  \
        d->ks = ks;                                                                                    \
        d->vs = vs;                                                                                    \
        d->dead = dead;                                                                                \
        d->idx = idx;                                                                                  \
        d->n = d->live = m;                                                                            \
        d->cap = cap;                                                                                  \
        d->icap = icap;                                                                                \
    }                                                                                                  \
    BT_FN void dict_##N##_set(dict_##N *d, K k, V v) {                                                 \
        long long e = dict_##N##_find(d, k);                                                           \
        if (e >= 0) {                                                                                  \
            d->vs[e] = v;                                                                              \
            return;                                                                                    \
        }                                                                                              \
        if (d->n == d->cap) dict_##N##_rebuild(d, d->live * 2 > d->cap ? (d->cap ? d->cap * 2 : 4) : (d->cap ? d->cap : 4)); \
        d->ks[d->n] = k;                                                                               \
        d->vs[d->n] = v;                                                                               \
        d->dead[d->n] = 0;                                                                             \
        long long i = (long long)(HASH(k) & (unsigned long long)(d->icap - 1));                        \
        while (d->idx[i] != -1) i = (i + 1) & (d->icap - 1);                                           \
        d->idx[i] = d->n++;                                                                            \
        d->live++;                                                                                     \
    }                                                                                                  \
    BT_FN dict_##N *dict_##N##_from(long long n, const K *ks, const V *vs) {                           \
        dict_##N *d = dict_##N##_new();                                                                \
        for (long long i = 0; i < n; i++) dict_##N##_set(d, ks[i], vs[i]);                             \
        return d;                                                                                      \
    }                                                                                                  \
    BT_FN dict_##N *dict_##N##_fromkeys(list_##LK *l, V v) {                                           \
        dict_##N *d = dict_##N##_new();                                                                \
        for (long long i = 0; i < l->n; i++) dict_##N##_set(d, l->v[i], v);                            \
        return d;                                                                                      \
    }                                                                                                  \
    BT_FN bool dict_##N##_has(dict_##N *d, K k) { return dict_##N##_find(d, k) >= 0; }                 \
    BT_FN V dict_##N##_get(dict_##N *d, K k, int line) {                                               \
        long long e = dict_##N##_find(d, k);                                                           \
        if (e < 0) bt_fail("KeyError", KREPR(k), line);                                                \
        return d->vs[e];                                                                               \
    }                                                                                                  \
    BT_FN V dict_##N##_get_or(dict_##N *d, K k, V def) {                                               \
        long long e = dict_##N##_find(d, k);                                                           \
        return e < 0 ? def : d->vs[e];                                                                 \
    }                                                                                                  \
    BT_FN V dict_##N##_setdefault(dict_##N *d, K k, V def) {                                           \
        long long e = dict_##N##_find(d, k);                                                           \
        if (e >= 0) return d->vs[e];                                                                   \
        dict_##N##_set(d, k, def);                                                                     \
        return def;                                                                                    \
    }                                                                                                  \
    BT_FN V dict_##N##_pop(dict_##N *d, K k, int line) {                                               \
        long long e = dict_##N##_find(d, k);                                                           \
        if (e < 0) bt_fail("KeyError", KREPR(k), line);                                                \
        d->dead[e] = 1;                                                                                \
        d->live--;                                                                                     \
        return d->vs[e];                                                                               \
    }                                                                                                  \
    BT_FN V dict_##N##_pop_or(dict_##N *d, K k, V def) {                                               \
        long long e = dict_##N##_find(d, k);                                                           \
        if (e < 0) return def;                                                                         \
        d->dead[e] = 1;                                                                                \
        d->live--;                                                                                     \
        return d->vs[e];                                                                               \
    }                                                                                                  \
    BT_FN void dict_##N##_del(dict_##N *d, K k, int line) { (void)dict_##N##_pop(d, k, line); }        \
    BT_FN void dict_##N##_discard(dict_##N *d, K k) {                                                  \
        long long e = dict_##N##_find(d, k);                                                           \
        if (e >= 0) {                                                                                  \
            d->dead[e] = 1;                                                                            \
            d->live--;                                                                                 \
        }                                                                                              \
    }                                                                                                  \
    BT_FN void dict_##N##_clear(dict_##N *d) {                                                         \
        free(d->ks);                                                                                   \
        free(d->vs);                                                                                   \
        free(d->dead);                                                                                 \
        free(d->idx);                                                                                  \
        memset(d, 0, sizeof *d);                                                                       \
    }                                                                                                  \
    BT_FN void dict_##N##_update(dict_##N *d, dict_##N *o) {                                           \
        for (long long e = 0; e < o->n; e++)                                                           \
            if (!o->dead[e]) dict_##N##_set(d, o->ks[e], o->vs[e]);                                    \
    }                                                                                                  \
    BT_FN dict_##N *dict_##N##_copy(dict_##N *d) {                                                     \
        dict_##N *r = dict_##N##_new();                                                                \
        dict_##N##_update(r, d);                                                                       \
        return r;                                                                                      \
    }                                                                                                  \
    BT_FN list_##LK *dict_##N##_keys(dict_##N *d) {                                                    \
        list_##LK *r = list_##LK##_new();                                                              \
        for (long long e = 0; e < d->n; e++)                                                           \
            if (!d->dead[e]) list_##LK##_append(r, d->ks[e]);                                          \
        return r;                                                                                      \
    }                                                                                                  \
    BT_FN list_##LV *dict_##N##_values(dict_##N *d) {                                                  \
        list_##LV *r = list_##LV##_new();                                                              \
        for (long long e = 0; e < d->n; e++)                                                           \
            if (!d->dead[e]) list_##LV##_append(r, d->vs[e]);                                          \
        return r;                                                                                      \
    }                                                                                                  \
    BT_FN list_##LV *dict_##N##_getlist(dict_##N *d, list_##LK *ks, int line) {                        \
        list_##LV *r = list_##LV##_new();                                                              \
        for (long long i = 0; i < ks->n; i++) list_##LV##_append(r, dict_##N##_get(d, ks->v[i], line)); \
        return r;                                                                                      \
    }                                                                                                  \
    BT_FN bool dict_##N##_eq(dict_##N *a, dict_##N *b) {                                               \
        if (a->live != b->live) return false;                                                          \
        for (long long e = 0; e < a->n; e++) {                                                         \
            if (a->dead[e]) continue;                                                                  \
            long long f = dict_##N##_find(b, a->ks[e]);                                                \
            if (f < 0 || !VEQ(a->vs[e], b->vs[f])) return false;                                       \
        }                                                                                              \
        return true;                                                                                   \
    }                                                                                                  \
    BT_FN dict_##N *dict_##N##_union(dict_##N *a, dict_##N *b) {                                       \
        dict_##N *r = dict_##N##_copy(a);                                                              \
        dict_##N##_update(r, b);                                                                       \
        return r;                                                                                      \
    }                                                                                                  \
    BT_FN dict_##N *dict_##N##_inter(dict_##N *a, dict_##N *b) {                                       \
        dict_##N *r = dict_##N##_new();                                                                \
        for (long long e = 0; e < a->n; e++)                                                           \
            if (!a->dead[e] && dict_##N##_has(b, a->ks[e])) dict_##N##_set(r, a->ks[e], a->vs[e]);     \
        return r;                                                                                      \
    }                                                                                                  \
    BT_FN dict_##N *dict_##N##_diff(dict_##N *a, dict_##N *b) {                                        \
        dict_##N *r = dict_##N##_new();                                                                \
        for (long long e = 0; e < a->n; e++)                                                           \
            if (!a->dead[e] && !dict_##N##_has(b, a->ks[e])) dict_##N##_set(r, a->ks[e], a->vs[e]);    \
        return r;                                                                                      \
    }                                                                                                  \
    BT_FN dict_##N *dict_##N##_symdiff(dict_##N *a, dict_##N *b) {                                     \
        dict_##N *r = dict_##N##_diff(a, b);                                                           \
        dict_##N##_update(r, dict_##N##_diff(b, a));                                                   \
        return r;                                                                                      \
    }                                                                                                  \
    BT_FN bool dict_##N##_subset(dict_##N *a, dict_##N *b) {                                           \
        for (long long e = 0; e < a->n; e++)                                                           \
            if (!a->dead[e] && !dict_##N##_has(b, a->ks[e])) return false;                             \
        return true;                                                                                   \
    }                                                                                                  \
    BT_FN void dict_##N##_put(dict_##N *d) {                                                           \
        fputs("{", stdout);                                                                            \
        int first = 1;                                                                                 \
        for (long long e = 0; e < d->n; e++) {                                                         \
            if (d->dead[e]) continue;                                                                  \
            if (!first) fputs(", ", stdout);                                                           \
            first = 0;                                                                                 \
            PUTK(d->ks[e]);                                                                            \
            fputs(": ", stdout);                                                                       \
            PUTV(d->vs[e]);                                                                            \
        }                                                                                              \
        fputs("}", stdout);                                                                            \
    }

/* ordenação estável por chave (como o sorted(..., key=...) do Python): ordena os índices por merge sort */
#define BT_XLIST_IMPL(X, XT, Y, YT, LT) \
    BT_FN list_##Y *list_##X##_map_##Y(list_##X *l, YT (*f)(XT)) { \
        list_##Y *r = list_##Y##_new(); \
        for (long long i = 0; i < l->n; i++) list_##Y##_append(r, f(l->v[i])); \
        return r; \
    } \
    static void bt_ms_##X##_##Y(long long *a, long long *tmp, long long lo, long long hi, const YT *k, bool rev) { \
        if (hi - lo < 2) return; \
        long long mid = (lo + hi) / 2, i = lo, j = mid, t = lo; \
        bt_ms_##X##_##Y(a, tmp, lo, mid, k, rev); \
        bt_ms_##X##_##Y(a, tmp, mid, hi, k, rev); \
        while (i < mid && j < hi) { \
            bool right = rev ? LT(k[a[i]], k[a[j]]) : LT(k[a[j]], k[a[i]]); \
            tmp[t++] = right ? a[j++] : a[i++]; \
        } \
        while (i < mid) tmp[t++] = a[i++]; \
        while (j < hi) tmp[t++] = a[j++]; \
        for (t = lo; t < hi; t++) a[t] = tmp[t]; \
    } \
    BT_FN list_##X *list_##X##_sorted_key_##Y(list_##X *l, list_##Y *keys, bool reverse) { \
        long long n = l->n; \
        long long *a = (long long *)malloc(sizeof(long long) * (size_t)(n ? n : 1)); \
        long long *tmp = (long long *)malloc(sizeof(long long) * (size_t)(n ? n : 1)); \
        for (long long i = 0; i < n; i++) a[i] = i; \
        bt_ms_##X##_##Y(a, tmp, 0, n, keys->v, reverse); \
        list_##X *r = list_##X##_new(); \
        for (long long i = 0; i < n; i++) list_##X##_append(r, l->v[a[i]]); \
        free(a); \
        free(tmp); \
        return r; \
    } \
    BT_FN void list_##X##_sort_key_##Y(list_##X *l, list_##Y *keys, bool reverse) { \
        list_##X *s = list_##X##_sorted_key_##Y(l, keys, reverse); \
        for (long long i = 0; i < l->n; i++) l->v[i] = s->v[i]; \
        free(s->v); \
        free(s); \
    } \
    BT_FN XT list_##X##_best_##Y(list_##X *l, list_##Y *keys, bool want_max, int line) { \
        if (l->n == 0) bt_fail("ValueError", want_max ? "max() arg is an empty sequence" : "min() arg is an empty sequence", line); \
        long long b = 0; \
        for (long long i = 1; i < l->n; i++) { \
            if (want_max ? LT(keys->v[b], keys->v[i]) : LT(keys->v[i], keys->v[b])) b = i; \
        } \
        return l->v[b]; \
    }
BT_XLIST_IMPL(int, long long, int, long long, BT_LT_NUM)
BT_XLIST_IMPL(int, long long, float, double, BT_LT_NUM)
BT_XLIST_IMPL(int, long long, bool, bool, BT_LT_NUM)
BT_XLIST_IMPL(int, long long, str, const char *, BT_LT_STR)
BT_XLIST_IMPL(float, double, int, long long, BT_LT_NUM)
BT_XLIST_IMPL(float, double, float, double, BT_LT_NUM)
BT_XLIST_IMPL(float, double, bool, bool, BT_LT_NUM)
BT_XLIST_IMPL(float, double, str, const char *, BT_LT_STR)
BT_XLIST_IMPL(bool, bool, int, long long, BT_LT_NUM)
BT_XLIST_IMPL(bool, bool, float, double, BT_LT_NUM)
BT_XLIST_IMPL(bool, bool, bool, bool, BT_LT_NUM)
BT_XLIST_IMPL(bool, bool, str, const char *, BT_LT_STR)
BT_XLIST_IMPL(str, const char *, int, long long, BT_LT_NUM)
BT_XLIST_IMPL(str, const char *, float, double, BT_LT_NUM)
BT_XLIST_IMPL(str, const char *, bool, bool, BT_LT_NUM)
BT_XLIST_IMPL(str, const char *, str, const char *, BT_LT_STR)
BT_XLIST_IMPL(li, bt_row_li, int, long long, BT_LT_NUM)
BT_XLIST_IMPL(li, bt_row_li, float, double, BT_LT_NUM)
BT_XLIST_IMPL(li, bt_row_li, bool, bool, BT_LT_NUM)
BT_XLIST_IMPL(li, bt_row_li, str, const char *, BT_LT_STR)
BT_XLIST_IMPL(lf, bt_row_lf, int, long long, BT_LT_NUM)
BT_XLIST_IMPL(lf, bt_row_lf, float, double, BT_LT_NUM)
BT_XLIST_IMPL(lf, bt_row_lf, bool, bool, BT_LT_NUM)
BT_XLIST_IMPL(lf, bt_row_lf, str, const char *, BT_LT_STR)
BT_XLIST_IMPL(lb, bt_row_lb, int, long long, BT_LT_NUM)
BT_XLIST_IMPL(lb, bt_row_lb, float, double, BT_LT_NUM)
BT_XLIST_IMPL(lb, bt_row_lb, bool, bool, BT_LT_NUM)
BT_XLIST_IMPL(lb, bt_row_lb, str, const char *, BT_LT_STR)
BT_XLIST_IMPL(ls, bt_row_ls, int, long long, BT_LT_NUM)
BT_XLIST_IMPL(ls, bt_row_ls, float, double, BT_LT_NUM)
BT_XLIST_IMPL(ls, bt_row_ls, bool, bool, BT_LT_NUM)
BT_XLIST_IMPL(ls, bt_row_ls, str, const char *, BT_LT_STR)

/* list(range(a, b, step)) */
BT_FN list_int *list_int_range(long long a, long long b, long long step) {
    list_int *l = list_int_new();
    if (step > 0) {
        for (long long i = a; i < b; i += step) list_int_append(l, i);
    } else if (step < 0) {
        for (long long i = a; i > b; i += step) list_int_append(l, i);
    }
    return l;
}

BT_FN long long list_int_sum(list_int *l, int line) {
    long long s = 0;
    for (long long i = 0; i < l->n; i++) s = bt_add(s, l->v[i], line);
    return s;
}

BT_FN double list_float_sum(list_float *l) {
    double s = 0;
    for (long long i = 0; i < l->n; i++) s += l->v[i];
    return s;
}

BT_FN list_str *bt_chars(const char *s) {
    list_str *r = list_str_new();
    for (const char *p = s; *p; p += bt_clen(p)) list_str_append(r, bt_dup(p, bt_clen(p)));
    return r;
}

BT_FN list_str *bt_split(const char *s, const char *sep) {
    list_str *r = list_str_new();
    if (sep == NULL) { /* separa por espaços e ignora os vazios */
        const char *p = s;
        while (*p) {
            while (*p && isspace((unsigned char)*p)) p++;
            if (!*p) break;
            const char *q = p;
            while (*q && !isspace((unsigned char)*q)) q++;
            list_str_append(r, bt_dup(p, (size_t)(q - p)));
            p = q;
        }
        return r;
    }
    size_t ls = strlen(sep);
    if (ls == 0) bt_fail("ValueError", "empty separator", 0);
    const char *p = s, *q;
    while ((q = strstr(p, sep)) != NULL) {
        list_str_append(r, bt_dup(p, (size_t)(q - p)));
        p = q + ls;
    }
    list_str_append(r, bt_dup(p, strlen(p)));
    return r;
}

BT_FN const char *bt_join(const char *sep, list_str *l) {
    size_t ls = strlen(sep), total = 0;
    for (long long i = 0; i < l->n; i++) total += strlen(l->v[i]) + (i ? ls : 0);
    char *r = (char *)malloc(total + 1), *w = r;
    for (long long i = 0; i < l->n; i++) {
        if (i) {
            memcpy(w, sep, ls);
            w += ls;
        }
        size_t k = strlen(l->v[i]);
        memcpy(w, l->v[i], k);
        w += k;
    }
    *w = '\0';
    return r;
}

#endif /* BT_DECLS_ONLY */

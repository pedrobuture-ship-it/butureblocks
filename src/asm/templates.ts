import type { Lang } from "@/lib/i18n";

export interface AsmTemplate {
  id: string;
  name: { pt: string; en: string };
  code: (lang: Lang) => string;
}

const L = (lang: Lang) => (pt: string, en: string) => (lang === "pt" ? pt : en);

export const ASM_TEMPLATES: AsmTemplate[] = [
  {
    id: "hello",
    name: { pt: "Olá, mundo", en: "Hello, world" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("Seu primeiro programa em assembly x86-64.", "Your first x86-64 assembly program.")}
# ${l("Comentários começam com #. Aperte F9 para executar.", "Comments start with #. Press F9 to run.")}
    .globl main
    .data
msg:    .asciz "${l("Olá, mundo!", "Hello, world!")}\\n"

    .text
main:
    lea rdi, [rip + msg]      # ${l("rdi = endereço do texto", "rdi = address of the text")}
    call print_str            # ${l("biblioteca Buture", "Buture library")}
    xor eax, eax              # ${l("retorna 0", "returns 0")}
    ret
`;
    },
  },
  {
    id: "soma",
    name: { pt: "Ler e somar", en: "Read and add" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("Lê dois números e mostra a soma.", "Reads two numbers and prints the sum.")}
    .globl main
    .data
p1:     .asciz "${l("Primeiro número: ", "First number: ")}"
p2:     .asciz "${l("Segundo número: ", "Second number: ")}"
res:    .asciz "${l("Soma: ", "Sum: ")}"

    .text
main:
    lea rdi, [rip + p1]
    call print_str
    call read_int             # ${l("o número lido volta em rax", "the number read comes back in rax")}
    mov rbx, rax              # ${l("guarda em rbx", "keep it in rbx")}

    lea rdi, [rip + p2]
    call print_str
    call read_int
    add rbx, rax              # rbx = rbx + rax

    lea rdi, [rip + res]
    call print_str
    mov rdi, rbx
    call print_int
    call print_nl
    xor eax, eax
    ret
`;
    },
  },
  {
    id: "ifelse",
    name: { pt: "Se / senão (cmp e salto)", en: "If / else (cmp and jump)" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("Diz se um número é negativo, zero ou positivo.", "Says whether a number is negative, zero or positive.")}
    .globl main
    .data
neg:    .asciz "${l("negativo", "negative")}\\n"
zer:    .asciz "${l("zero", "zero")}\\n"
pos:    .asciz "${l("positivo", "positive")}\\n"

    .text
main:
    call read_int
    cmp rax, 0                # ${l("compara rax com 0 (só muda as flags)", "compares rax with 0 (only flags change)")}
    jl .negativo              # ${l("pula se menor", "jumps if less")}
    je .zero                  # ${l("pula se igual", "jumps if equal")}
    lea rdi, [rip + pos]
    jmp .fim
.negativo:
    lea rdi, [rip + neg]
    jmp .fim
.zero:
    lea rdi, [rip + zer]
.fim:
    call print_str
    xor eax, eax
    ret
`;
    },
  },
  {
    id: "laco",
    name: { pt: "Laço com contador", en: "Loop with a counter" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("Conta de 1 até 10 (como um for).", "Counts from 1 to 10 (like a for).")}
    .globl main
    .text
main:
    mov rbx, 1                # ${l("i = 1", "i = 1")}
.laco:
    cmp rbx, 10
    jg .fim                   # ${l("se i > 10, sai", "if i > 10, exit")}
    mov rdi, rbx
    call print_int
    mov rdi, ' '
    call print_char
    inc rbx                   # i++
    jmp .laco
.fim:
    call print_nl
    xor eax, eax
    ret
`;
    },
  },
  {
    id: "vetor",
    name: { pt: "Vetor e soma", en: "Array and sum" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("Soma os elementos de um vetor de 64 bits.", "Sums the elements of an array of 64-bit numbers.")}
    .globl main
    .data
vetor:  .quad 4, 8, 15, 16, 23, 42
    .equ N, 6

    .text
main:
    lea rsi, [rip + vetor]    # ${l("rsi = endereço do vetor", "rsi = address of the array")}
    xor rax, rax              # ${l("soma = 0", "sum = 0")}
    xor rcx, rcx              # i = 0
.laco:
    cmp rcx, N
    jge .fim
    add rax, [rsi + rcx*8]    # ${l("soma += vetor[i]", "sum += array[i]")}
    inc rcx
    jmp .laco
.fim:
    mov rdi, rax
    call print_int
    call print_nl
    xor eax, eax
    ret
`;
    },
  },
  {
    id: "funcao",
    name: { pt: "Função com call e ret", en: "Function with call and ret" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("Uma função que calcula o quadrado: argumento em rdi, resultado em rax.", "A function that computes the square: argument in rdi, result in rax.")}
    .globl main
    .text
quadrado:
    mov rax, rdi
    imul rax, rdi             # rax = rdi * rdi
    ret

main:
    mov rdi, 12
    call quadrado
    mov rdi, rax
    call print_int
    call print_nl
    xor eax, eax
    ret
`;
    },
  },
  {
    id: "recursao",
    name: { pt: "Recursão: fatorial", en: "Recursion: factorial" },
    code: (lang) => {
      const l = L(lang);
      return `# ${l("fatorial(n) com recursão. Use o depurador (F5) para ver a pilha crescer.", "factorial(n) with recursion. Use the debugger (F5) to watch the stack grow.")}
    .globl main
    .text
fatorial:
    cmp rdi, 1
    jg .recursivo
    mov rax, 1                # ${l("caso base", "base case")}
    ret
.recursivo:
    push rdi                  # ${l("guarda n na pilha", "save n on the stack")}
    dec rdi
    call fatorial             # rax = fatorial(n-1)
    pop rdi                   # ${l("recupera n", "restore n")}
    imul rax, rdi             # rax = n * fatorial(n-1)
    ret

main:
    mov rdi, 5
    call fatorial
    mov rdi, rax
    call print_int
    call print_nl
    xor eax, eax
    ret
`;
    },
  },
];

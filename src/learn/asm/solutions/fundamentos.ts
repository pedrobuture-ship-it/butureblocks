const M = (body: string, data = ""): string => `    .globl main\n${data ? `    .data\n${data}\n` : ""}    .text\nmain:\n${body}\n    xor eax, eax\n    ret\n`;
const PI = "    mov rdi, rax\n    call print_int\n    call print_nl";

export const SOL: Record<string, string> = {
  "s1-p-ola": M("    lea rdi, [rip + msg]\n    call print_str", 'msg:    .asciz "Ola, Assembly!\\n"'),
  "s1-p-eco": M(`    call read_int\n${PI}`),
  "s1-p-soma": M(`    call read_int\n    mov rbx, rax\n    call read_int\n    add rax, rbx\n${PI}`),
  "s1-p-troca": M("    call read_int\n    mov rbx, rax\n    call read_int\n    mov rdi, rax\n    call print_int\n    mov rdi, ' '\n    call print_char\n    mov rdi, rbx\n    call print_int\n    call print_nl"),
  "s1-p-dobro-triplo": M("    call read_int\n    mov rbx, rax\n    lea rdi, [rbx + rbx]\n    call print_int\n    call print_nl\n    lea rdi, [rbx + rbx*2]\n    call print_int\n    call print_nl"),
  "s1-p-divmod": M("    call read_int\n    mov rbx, rax\n    call read_int\n    mov rcx, rax\n    mov rax, rbx\n    cqo\n    idiv rcx\n    mov rdi, rax\n    call print_int\n    call print_nl\n    mov rdi, rdx\n    call print_int\n    call print_nl"),
  "s1-p-media3": M(`    call read_int\n    mov rbx, rax\n    call read_int\n    add rbx, rax\n    call read_int\n    add rax, rbx\n    mov rcx, 3\n    cqo\n    idiv rcx\n${PI}`),
  "s1-p-celsius": M(`    call read_int\n    imul rax, 9\n    mov rcx, 5\n    cqo\n    idiv rcx\n    add rax, 32\n${PI}`),
  "s1-p-bonus": M(`    call read_int\n    add rax, [rip + bonus]\n${PI}`, "bonus:  .quad 100"),
  "s1-p-par-impar": M(`    call read_int\n    and rax, 1\n${PI}`),
  "s1-p-potencia2": M(`    call read_int\n    mov rcx, rax\n    mov rax, 1\n    shl rax, cl\n${PI}`),
  "s1-p-byte-baixo": M(`    call read_int\n    and rax, 0xff\n${PI}`),
  "s1-p-bit-k": M(`    call read_int\n    mov rbx, rax\n    call read_int\n    mov rcx, rax\n    shr rbx, cl\n    and rbx, 1\n    mov rax, rbx\n${PI}`),
  "s1-p-ascii": M(`    call read_char\n${PI}`),
  "s1-p-maiuscula": M("    call read_char\n    cmp rax, 'a'\n    jb .fim\n    cmp rax, 'z'\n    ja .fim\n    sub rax, 32\n.fim:\n    mov rdi, rax\n    call print_char\n    call print_nl"),
};

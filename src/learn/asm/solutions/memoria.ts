const M = (body: string, section = ""): string => `    .globl main\n${section ? `${section}\n` : ""}    .text\nmain:\n${body}\n    xor eax, eax\n    ret\n`;
const BSS = (decl: string) => `    .bss\n${decl}`;
const VET = BSS("vet:    .zero 800");
const PI = "    mov rdi, rax\n    call print_int\n    call print_nl";
const F = (name: string, body: string): string => `    .text\n${name}:\n${body}\n`;

/** Lê n e depois n números em vet (rsi = vet, r12 = n). */
const LER = `    call read_int
    mov r12, rax
    lea rsi, [rip + vet]
    xor ecx, ecx
.ler:
    cmp rcx, r12
    jge .lido
    call read_int
    mov [rsi + rcx*8], rax
    inc rcx
    jmp .ler
.lido:`;

/** Lê uma linha em buf (rsi = buf) deixando o tamanho em rcx. */
const LINHA = `    lea rsi, [rip + buf]
    xor ecx, ecx
.ler:
    call read_char
    cmp rax, 10
    je .lido
    cmp rax, -1
    je .lido
    mov [rsi + rcx], al
    inc rcx
    jmp .ler
.lido:`;

export const SOL: Record<string, string> = {
  "s3-p-soma-vetor": M(`${LER}\n    xor eax, eax\n    xor ecx, ecx\n.soma:\n    cmp rcx, r12\n    jge .fim\n    add rax, [rsi + rcx*8]\n    inc rcx\n    jmp .soma\n.fim:\n${PI}`, VET),
  "s3-p-maior-vetor": M(`${LER}\n    mov rax, [rsi]\n    mov rcx, 1\n.m:\n    cmp rcx, r12\n    jge .fim\n    mov rdx, [rsi + rcx*8]\n    cmp rdx, rax\n    cmovg rax, rdx\n    inc rcx\n    jmp .m\n.fim:\n${PI}`, VET),
  "s3-p-inverter-vetor": M(`${LER}\n    mov rcx, r12\n.p:\n    test rcx, rcx\n    jz .fim\n    dec rcx\n    mov rdi, [rsi + rcx*8]\n    call print_int\n    call print_nl\n    jmp .p\n.fim:`, VET),
  "s3-p-busca": M(`${LER}\n    call read_int\n    xor ecx, ecx\n.b:\n    cmp rcx, r12\n    jge .nao\n    cmp [rsi + rcx*8], rax\n    je .achou\n    inc rcx\n    jmp .b\n.nao:\n    mov rcx, -1\n.achou:\n    mov rdi, rcx\n    call print_int\n    call print_nl`, VET),
  "s3-p-contar": M(`${LER}\n    call read_int\n    xor ebx, ebx\n    xor ecx, ecx\n.b:\n    cmp rcx, r12\n    jge .fim\n    cmp [rsi + rcx*8], rax\n    jne .n\n    inc rbx\n.n:\n    inc rcx\n    jmp .b\n.fim:\n    mov rax, rbx\n${PI}`, VET),
  "s3-p-prefixo": M(`${LER}\n    xor ebx, ebx\n    xor ecx, ecx\n.p:\n    cmp rcx, r12\n    jge .fim\n    add rbx, [rsi + rcx*8]\n    mov rdi, rbx\n    call print_int\n    call print_nl\n    inc rcx\n    jmp .p\n.fim:`, VET),
  "s3-p-ordenar": M(
    `${LER}
    xor r8d, r8d
.i:
    mov rax, r12
    dec rax
    cmp r8, rax
    jge .imprime
    xor ecx, ecx
.j:
    mov rax, r12
    dec rax
    sub rax, r8
    cmp rcx, rax
    jge .proxi
    mov rax, [rsi + rcx*8]
    mov rdx, [rsi + rcx*8 + 8]
    cmp rax, rdx
    jle .nsw
    mov [rsi + rcx*8], rdx
    mov [rsi + rcx*8 + 8], rax
.nsw:
    inc rcx
    jmp .j
.proxi:
    inc r8
    jmp .i
.imprime:
    xor ecx, ecx
.p:
    cmp rcx, r12
    jge .fim
    mov rdi, [rsi + rcx*8]
    call print_int
    call print_nl
    inc rcx
    jmp .p
.fim:`,
    VET,
  ),
  "s3-p-comprimento": M("    xor ebx, ebx\n.l:\n    call read_char\n    cmp rax, 10\n    je .fim\n    cmp rax, -1\n    je .fim\n    inc rbx\n    jmp .l\n.fim:\n    mov rax, rbx\n" + PI),
  "s3-p-vogais": M("    xor ebx, ebx\n.l:\n    call read_char\n    cmp rax, 10\n    je .fim\n    cmp rax, -1\n    je .fim\n    cmp rax, 'a'\n    je .v\n    cmp rax, 'e'\n    je .v\n    cmp rax, 'i'\n    je .v\n    cmp rax, 'o'\n    je .v\n    cmp rax, 'u'\n    jne .l\n.v:\n    inc rbx\n    jmp .l\n.fim:\n    mov rax, rbx\n" + PI),
  "s3-p-palavras": M("    xor ebx, ebx\n    mov r8d, 1\n.l:\n    call read_char\n    cmp rax, 10\n    je .fim\n    cmp rax, -1\n    je .fim\n    cmp rax, 32\n    je .esp\n    test r8d, r8d\n    jz .l\n    inc rbx\n    xor r8d, r8d\n    jmp .l\n.esp:\n    mov r8d, 1\n    jmp .l\n.fim:\n    mov rax, rbx\n" + PI),
  "s3-p-palindromo": M(`${LINHA}\n    mov r12, rcx\n    xor ecx, ecx\n.c:\n    mov rax, r12\n    dec rax\n    sub rax, rcx\n    cmp rcx, rax\n    jge .sim\n    mov dl, [rsi + rcx]\n    cmp dl, [rsi + rax]\n    jne .nao\n    inc rcx\n    jmp .c\n.sim:\n    mov edi, 1\n    jmp .out\n.nao:\n    xor edi, edi\n.out:\n    call print_int\n    call print_nl`, BSS("buf:    .zero 256")),
  "s3-p-inverter-texto": M(`${LINHA}\n.p:\n    test rcx, rcx\n    jz .fim\n    dec rcx\n    movzx edi, byte ptr [rsi + rcx]\n    call print_char\n    jmp .p\n.fim:\n    call print_nl`, BSS("buf:    .zero 256")),
  "s3-p-pilha-inverter": M("    xor ebx, ebx\n.l:\n    call read_int\n    test rax, rax\n    jz .p\n    push rax\n    inc rbx\n    jmp .l\n.p:\n    test rbx, rbx\n    jz .fim\n    pop rdi\n    call print_int\n    call print_nl\n    dec rbx\n    jmp .p\n.fim:"),
  "s3-f-quadrado": F("quadrado", "    mov rax, rdi\n    imul rax, rdi\n    ret"),
  "s3-f-soma3": F("soma3", "    lea rax, [rdi + rsi]\n    add rax, rdx\n    ret"),
  "s3-f-maximo": F("maximo", "    mov rax, rdi\n    cmp rax, rsi\n    cmovl rax, rsi\n    ret"),
  "s3-f-absoluto": F("absoluto", "    mov rax, rdi\n    neg rax\n    cmovs rax, rdi\n    ret"),
  "s3-f-potencia": F("potencia", "    mov eax, 1\n.l:\n    test rsi, rsi\n    jz .f\n    imul rax, rdi\n    dec rsi\n    jmp .l\n.f:\n    ret"),
  "s3-f-mdc": F("mdc", "    mov rax, rdi\n    mov rcx, rsi\n.l:\n    test rcx, rcx\n    jz .f\n    cqo\n    idiv rcx\n    mov rax, rcx\n    mov rcx, rdx\n    jmp .l\n.f:\n    ret"),
  "s3-f-fatorial": F("fatorial", "    cmp rdi, 1\n    jg .rec\n    mov eax, 1\n    ret\n.rec:\n    push rdi\n    dec rdi\n    call fatorial\n    pop rdi\n    imul rax, rdi\n    ret"),
  "s3-f-fibonacci": F("fib", "    cmp rdi, 2\n    jge .rec\n    mov rax, rdi\n    ret\n.rec:\n    push rdi\n    dec rdi\n    call fib\n    pop rdi\n    push rax\n    sub rdi, 2\n    call fib\n    pop rcx\n    add rax, rcx\n    ret"),
  "s3-f-soma-vetor": F("soma_vetor", "    xor eax, eax\n    xor ecx, ecx\n.l:\n    cmp rcx, rsi\n    jge .f\n    add rax, [rdi + rcx*8]\n    inc rcx\n    jmp .l\n.f:\n    ret"),
  "s3-f-tamanho-texto": F("tamanho", "    xor eax, eax\n.l:\n    cmp byte ptr [rdi + rax], 0\n    je .f\n    inc rax\n    jmp .l\n.f:\n    ret"),
  "s3-f-preservar": F("dobro_soma", "    push rbx\n    lea rbx, [rdi + rsi]\n    lea rax, [rbx + rbx]\n    pop rbx\n    ret"),
  "s3-f-acumulador": F("soma_ate", "    push rbp\n    mov rbp, rsp\n    sub rsp, 16\n    mov qword ptr [rbp - 8], 0\n.l:\n    test rdi, rdi\n    jz .f\n    add [rbp - 8], rdi\n    dec rdi\n    jmp .l\n.f:\n    mov rax, [rbp - 8]\n    leave\n    ret"),
};

const M = (body: string, data = ""): string => `    .globl main\n${data ? `    .data\n${data}\n` : ""}    .text\nmain:\n${body}\n    xor eax, eax\n    ret\n`;
const PI = "    mov rdi, rax\n    call print_int\n    call print_nl";
const PDI = "    call print_int\n    call print_nl";

export const SOL: Record<string, string> = {
  "s2-p-sinal": M(`    call read_int\n    cmp rax, 0\n    jl .neg\n    jg .pos\n    xor edi, edi\n    jmp .out\n.neg:\n    mov rdi, -1\n    jmp .out\n.pos:\n    mov rdi, 1\n.out:\n${PDI}`),
  "s2-p-maior": M(`    call read_int\n    mov rbx, rax\n    call read_int\n    cmp rax, rbx\n    cmovl rax, rbx\n${PI}`),
  "s2-p-maior3": M(`    call read_int\n    mov rbx, rax\n    call read_int\n    cmp rax, rbx\n    cmovl rax, rbx\n    mov rbx, rax\n    call read_int\n    cmp rax, rbx\n    cmovl rax, rbx\n${PI}`),
  "s2-p-abs": M(`    call read_int\n    test rax, rax\n    jns .ok\n    neg rax\n.ok:\n${PI}`),
  "s2-p-ordena2": M(`    call read_int\n    mov rbx, rax\n    call read_int\n    cmp rbx, rax\n    jle .ok\n    xchg rbx, rax\n.ok:\n    mov rdi, rbx\n    call print_int\n    call print_nl\n${PI}`),
  "s2-p-intervalo": M(`    call read_int\n    sub rax, 10\n    xor edi, edi\n    cmp rax, 10\n    ja .fora\n    mov edi, 1\n.fora:\n${PDI}`),
  "s2-p-nota": M(`    call read_int\n    mov rdi, 'F'\n    cmp rax, 60\n    jl .p\n    mov rdi, 'D'\n    cmp rax, 70\n    jl .p\n    mov rdi, 'C'\n    cmp rax, 80\n    jl .p\n    mov rdi, 'B'\n    cmp rax, 90\n    jl .p\n    mov rdi, 'A'\n.p:\n    call print_char\n    call print_nl`),
  "s2-p-bissexto": M(`    call read_int\n    mov rbx, rax\n    mov rcx, 400\n    cqo\n    idiv rcx\n    test rdx, rdx\n    jz .sim\n    mov rax, rbx\n    mov rcx, 100\n    cqo\n    idiv rcx\n    test rdx, rdx\n    jz .nao\n    mov rax, rbx\n    mov rcx, 4\n    cqo\n    idiv rcx\n    test rdx, rdx\n    jz .sim\n.nao:\n    xor edi, edi\n    jmp .out\n.sim:\n    mov edi, 1\n.out:\n${PDI}`),
  "s2-p-contagem": M(`    call read_int\n    mov rbx, rax\n    mov rcx, 1\n.l:\n    cmp rcx, rbx\n    jg .fim\n    mov rdi, rcx\n    call print_int\n    call print_nl\n    inc rcx\n    jmp .l\n.fim:`),
  "s2-p-soma-n": M(`    call read_int\n    mov rbx, rax\n    xor eax, eax\n    mov rcx, 1\n.l:\n    cmp rcx, rbx\n    jg .fim\n    add rax, rcx\n    inc rcx\n    jmp .l\n.fim:\n${PI}`),
  "s2-p-fatorial": M(`    call read_int\n    mov rbx, rax\n    mov eax, 1\n    mov rcx, 2\n.l:\n    cmp rcx, rbx\n    jg .fim\n    imul rax, rcx\n    inc rcx\n    jmp .l\n.fim:\n${PI}`),
  "s2-p-fibonacci": M(`    call read_int\n    mov rcx, rax\n    xor ebx, ebx\n    mov edx, 1\n.l:\n    test rcx, rcx\n    jz .fim\n    lea rsi, [rbx + rdx]\n    mov rbx, rdx\n    mov rdx, rsi\n    dec rcx\n    jmp .l\n.fim:\n    mov rax, rbx\n${PI}`),
  "s2-p-potencia": M(`    call read_int\n    mov rbx, rax\n    call read_int\n    mov rcx, rax\n    mov eax, 1\n.l:\n    test rcx, rcx\n    jz .fim\n    imul rax, rbx\n    dec rcx\n    jmp .l\n.fim:\n${PI}`),
  "s2-p-soma-ate-zero": M(`    xor ebx, ebx\n.l:\n    call read_int\n    test rax, rax\n    jz .fim\n    add rbx, rax\n    jmp .l\n.fim:\n    mov rax, rbx\n${PI}`),
  "s2-p-primo": M(`    call read_int\n    mov rbx, rax\n    cmp rbx, 2\n    jl .nao\n    mov rcx, 2\n.l:\n    mov rax, rcx\n    imul rax, rcx\n    cmp rax, rbx\n    jg .sim\n    mov rax, rbx\n    cqo\n    idiv rcx\n    test rdx, rdx\n    jz .nao\n    inc rcx\n    jmp .l\n.sim:\n    mov edi, 1\n    jmp .out\n.nao:\n    xor edi, edi\n.out:\n${PDI}`),
  "s2-p-mdc": M(`    call read_int\n    mov rbx, rax\n    call read_int\n    mov rcx, rax\n.l:\n    test rcx, rcx\n    jz .fim\n    mov rax, rbx\n    cqo\n    idiv rcx\n    mov rbx, rcx\n    mov rcx, rdx\n    jmp .l\n.fim:\n    mov rax, rbx\n${PI}`),
  "s2-p-soma-digitos": M(`    call read_int\n    mov rbx, 0\n    mov rcx, 10\n.l:\n    test rax, rax\n    jz .fim\n    cqo\n    idiv rcx\n    add rbx, rdx\n    jmp .l\n.fim:\n    mov rax, rbx\n${PI}`),
  "s2-p-inverter-numero": M(`    call read_int\n    xor ebx, ebx\n    mov rcx, 10\n.l:\n    test rax, rax\n    jz .fim\n    cqo\n    idiv rcx\n    imul rbx, rcx\n    add rbx, rdx\n    jmp .l\n.fim:\n    mov rax, rbx\n${PI}`),
  "s2-p-collatz": M(`    call read_int\n    xor ebx, ebx\n.l:\n    cmp rax, 1\n    je .fim\n    test al, 1\n    jnz .impar\n    shr rax, 1\n    jmp .passo\n.impar:\n    lea rax, [rax + rax*2 + 1]\n.passo:\n    inc rbx\n    jmp .l\n.fim:\n    mov rax, rbx\n${PI}`),
  "s2-p-popcount": M(`    call read_int\n    xor ebx, ebx\n.l:\n    test rax, rax\n    jz .fim\n    mov rcx, rax\n    and ecx, 1\n    add rbx, rcx\n    shr rax, 1\n    jmp .l\n.fim:\n    mov rax, rbx\n${PI}`),
  "s2-p-triangulo": M("    call read_int\n    mov rbx, rax\n    mov r8, 1\n.linha:\n    cmp r8, rbx\n    jg .fim\n    mov rcx, r8\n.coluna:\n    mov rdi, '*'\n    call print_char\n    dec rcx\n    jnz .coluna\n    call print_nl\n    inc r8\n    jmp .linha\n.fim:"),
  "s2-p-tabuada": M("    call read_int\n    mov rbx, rax\n    mov rcx, 1\n.l:\n    cmp rcx, 10\n    jg .fim\n    mov rdi, rbx\n    imul rdi, rcx\n    call print_int\n    call print_nl\n    inc rcx\n    jmp .l\n.fim:"),
  "s2-p-dia": M(
    "    call read_int\n    cmp rax, 1\n    jl .inv\n    cmp rax, 7\n    jg .inv\n    lea rcx, [rip + tabela]\n    mov rdi, [rcx + rax*8 - 8]\n    jmp .p\n.inv:\n    lea rdi, [rip + dinv]\n.p:\n    call print_str",
    'd1: .asciz "domingo\\n"\nd2: .asciz "segunda\\n"\nd3: .asciz "terca\\n"\nd4: .asciz "quarta\\n"\nd5: .asciz "quinta\\n"\nd6: .asciz "sexta\\n"\nd7: .asciz "sabado\\n"\ndinv: .asciz "invalido\\n"\ntabela: .quad d1, d2, d3, d4, d5, d6, d7',
  ),
};

# Biblioteca Buture (Linux, System V): entrada e saída simples para o Assembly Buture.
#
#   print_int   rdi = número com sinal           print_uint  rdi = número sem sinal
#   print_hex   rdi = número (mostra 0x...)      print_char  dil = caractere
#   print_str   rdi = endereço do texto (\0)     print_nl    (nenhum argumento)
#   read_int    devolve em rax o número lido     read_char   devolve em rax o caractere
#
# Todas preservam TODOS os registradores e as flags (menos rax em read_int/read_char)
# e alinham a pilha sozinhas. Os registradores xmm podem ser alterados.
    .intel_syntax noprefix

    .section .rodata
.Lf_d:  .asciz "%lld"
.Lf_u:  .asciz "%llu"
.Lf_x:  .asciz "0x%llx"
.Lf_s:  .asciz "%s"

    .text

.macro ENTER
    pushfq
    push rbp
    mov rbp, rsp
    push rax
    push rcx
    push rdx
    push rsi
    push rdi
    push r8
    push r9
    push r10
    push r11
    and rsp, -16
.endm

.macro LEAVE
    lea rsp, [rbp - 72]
    pop r11
    pop r10
    pop r9
    pop r8
    pop rdi
    pop rsi
    pop rdx
    pop rcx
    pop rax
    pop rbp
    popfq
.endm

.macro FLUSH
    xor edi, edi
    call fflush
.endm

.macro PRINTF fmt
    mov rsi, rdi
    lea rdi, [rip + \fmt]
    xor eax, eax
    call printf
    FLUSH
.endm

    .globl print_int
print_int:
    ENTER
    PRINTF .Lf_d
    LEAVE
    ret

    .globl print_uint
print_uint:
    ENTER
    PRINTF .Lf_u
    LEAVE
    ret

    .globl print_hex
print_hex:
    ENTER
    PRINTF .Lf_x
    LEAVE
    ret

    .globl print_str
print_str:
    ENTER
    PRINTF .Lf_s
    LEAVE
    ret

    .globl print_char
print_char:
    ENTER
    movzx edi, dil
    call putchar
    FLUSH
    LEAVE
    ret

    .globl print_nl
print_nl:
    ENTER
    mov edi, 10
    call putchar
    FLUSH
    LEAVE
    ret

    .globl read_int
read_int:
    ENTER
    sub rsp, 16
    mov qword ptr [rsp], 0
    lea rdi, [rip + .Lf_d]
    mov rsi, rsp
    xor eax, eax
    call scanf
    mov rax, [rsp]
    mov [rbp - 8], rax
    LEAVE
    ret

    .globl read_char
read_char:
    ENTER
    call getchar
    movsxd rax, eax
    mov [rbp - 8], rax
    LEAVE
    ret

# O C chama `__wrap_main` no lugar do `main` do aluno (ligador: --wrap=main).
# Assim o aluno pode usar rbx, rbp e r12–r15 em `main` sem estragar o programa que o chamou.
    .globl __wrap_main
__wrap_main:
    push rbx
    push rbp
    push r12
    push r13
    push r14
    push r15
    sub rsp, 8
    call __real_main
    add rsp, 8
    pop r15
    pop r14
    pop r13
    pop r12
    pop rbp
    pop rbx
    ret

# Biblioteca Buture (Windows x64): entrada e saída simples para o Assembly Buture.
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
    xor ecx, ecx
    sub rsp, 32
    call fflush
    add rsp, 32
.endm

.macro PRINTF fmt
    mov rdx, rdi
    lea rcx, [rip + \fmt]
    sub rsp, 32
    call printf
    add rsp, 32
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
    movzx ecx, dil
    sub rsp, 32
    call putchar
    add rsp, 32
    FLUSH
    LEAVE
    ret

    .globl print_nl
print_nl:
    ENTER
    mov ecx, 10
    sub rsp, 32
    call putchar
    add rsp, 32
    FLUSH
    LEAVE
    ret

    .globl read_int
read_int:
    ENTER
    sub rsp, 48
    mov qword ptr [rsp + 32], 0
    lea rcx, [rip + .Lf_d]
    lea rdx, [rsp + 32]
    call scanf
    mov rax, [rsp + 32]
    mov [rbp - 8], rax
    LEAVE
    ret

    .globl read_char
read_char:
    ENTER
    sub rsp, 32
    call getchar
    movsxd rax, eax
    mov [rbp - 8], rax
    LEAVE
    ret

# O C chama `__wrap_main` no lugar do `main` do aluno (ligador: --wrap=main).
# Assim o aluno pode usar rbx, rbp, rsi, rdi e r12–r15 em `main` sem estragar o programa que o chamou.
    .globl __wrap_main
__wrap_main:
    push rbx
    push rbp
    push rsi
    push rdi
    push r12
    push r13
    push r14
    push r15
    sub rsp, 40
    call __real_main
    add rsp, 40
    pop r15
    pop r14
    pop r13
    pop r12
    pop rdi
    pop rsi
    pop rbp
    pop rbx
    ret

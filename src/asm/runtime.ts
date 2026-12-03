// Biblioteca Buture: rotinas de entrada e saída que funcionam igual no Linux e no Windows.
export interface RtFn {
  name: string;
  /** como chamar, em uma linha */
  use: string;
  pt: string;
  en: string;
}

export const RUNTIME_API: RtFn[] = [
  { name: "print_int", use: "mov rdi, 42\ncall print_int", pt: "Imprime o número com sinal que está em rdi.", en: "Prints the signed number in rdi." },
  { name: "print_uint", use: "mov rdi, 42\ncall print_uint", pt: "Imprime rdi como número sem sinal.", en: "Prints rdi as an unsigned number." },
  { name: "print_hex", use: "mov rdi, 255\ncall print_hex", pt: "Imprime rdi em hexadecimal (0xff).", en: "Prints rdi in hexadecimal (0xff)." },
  { name: "print_char", use: "mov rdi, 'A'\ncall print_char", pt: "Imprime o caractere cujo código está em dil.", en: "Prints the character whose code is in dil." },
  { name: "print_str", use: "lea rdi, [rip+msg]\ncall print_str", pt: "Imprime o texto (terminado em 0) cujo endereço está em rdi.", en: "Prints the zero-terminated text whose address is in rdi." },
  { name: "print_nl", use: "call print_nl", pt: "Imprime uma quebra de linha.", en: "Prints a newline." },
  { name: "read_int", use: "call read_int", pt: "Lê um número do teclado e devolve em rax.", en: "Reads a number from the keyboard and returns it in rax." },
  { name: "read_char", use: "call read_char", pt: "Lê um caractere do teclado e devolve em rax (−1 no fim da entrada).", en: "Reads a character from the keyboard and returns it in rax (−1 at end of input)." },
];

export const RUNTIME_NAMES = RUNTIME_API.map((f) => f.name);

/** Diretivas do montador que o iniciante usa. */
export const DIRECTIVES: { name: string; pt: string; en: string; snippet?: string }[] = [
  { name: ".globl", pt: "Torna um rótulo visível para o ligador (ex.: .globl main).", en: "Makes a label visible to the linker (e.g. .globl main)." },
  { name: ".text", pt: "Começa a seção de código.", en: "Starts the code section." },
  { name: ".data", pt: "Começa a seção de dados com valor inicial.", en: "Starts the initialized data section." },
  { name: ".bss", pt: "Começa a seção de dados zerados (use .zero para reservar).", en: "Starts the zero-initialized data section (use .zero to reserve)." },
  { name: ".section", pt: "Escolhe a seção (ex.: .section .rodata para constantes).", en: "Chooses the section (e.g. .section .rodata for constants)." },
  { name: ".asciz", pt: 'Guarda um texto terminado em 0: .asciz "olá".', en: 'Stores a zero-terminated text: .asciz "hi".' },
  { name: ".ascii", pt: "Guarda um texto sem o 0 final.", en: "Stores text without the final 0." },
  { name: ".byte", pt: "Guarda bytes (1 byte cada): .byte 1, 2, 3.", en: "Stores bytes (1 byte each): .byte 1, 2, 3." },
  { name: ".word", pt: "Guarda valores de 16 bits.", en: "Stores 16-bit values." },
  { name: ".long", pt: "Guarda valores de 32 bits.", en: "Stores 32-bit values." },
  { name: ".quad", pt: "Guarda valores de 64 bits: .quad 10, 20, 30.", en: "Stores 64-bit values: .quad 10, 20, 30." },
  { name: ".zero", pt: "Reserva N bytes zerados: .zero 80.", en: "Reserves N zeroed bytes: .zero 80." },
  { name: ".double", pt: "Guarda números de ponto flutuante de 64 bits: .double 0.5.", en: "Stores 64-bit floating point numbers: .double 0.5." },
  { name: ".float", pt: "Guarda números de ponto flutuante de 32 bits.", en: "Stores 32-bit floating point numbers." },
  { name: ".equ", pt: "Define uma constante: .equ TAMANHO, 10.", en: "Defines a constant: .equ SIZE, 10." },
  { name: ".align", pt: "Alinha o próximo dado em um múltiplo (ex.: .align 8).", en: "Aligns the next item to a multiple (e.g. .align 8)." },
  { name: ".intel_syntax", pt: "Não é necessário: o ButureBlocks já usa a sintaxe Intel (.intel_syntax noprefix é aceito).", en: "Not needed: ButureBlocks already uses Intel syntax (.intel_syntax noprefix is accepted)." },
];

import { choice, mod, num, order, page, prog, quiz, r } from "../h";

/* ───────── capítulo 1: o que é um sistema operacional ───────── */
export const so1 = mod("bk-so-c1", ["1. O que é um sistema operacional", "1. What an operating system is"], [
  page(
    "bk-so-1-oque",
    ["O gerente do prédio", "The building manager"],
    [
      r`
Imagine um prédio com vários moradores e uma só caixa d'água, uma só portaria e um só elevador. Se cada morador fizesse o que quisesse, a água acabaria, o elevador travaria e alguém entraria no apartamento do vizinho. Precisa de **um gerente**: quem decide a vez de cada um, protege o que é de cada um e fala com a parte "técnica" do prédio.

O **sistema operacional** (SO) é esse gerente do computador. Os "moradores" são os programas; os "recursos" são o processador, a memória, o disco e a rede. O SO faz quatro trabalhos:

- **Dividir o processador**: dezenas de programas parecem rodar ao mesmo tempo porque o SO troca de um para outro milhares de vezes por segundo.
- **Dar e proteger memória**: cada programa acha que a memória é só dele. Um programa com defeito não derruba os outros.
- **Cuidar dos arquivos**: transformar o disco, que só guarda blocos de bytes, em pastas e nomes.
- **Esconder o hardware**: você escreve ¦print("oi")¦ sem saber se a tela é de que marca, ou o disco, SSD ou HD.

## O kernel

A parte central do SO é o **kernel** ("núcleo"). Ele roda com poder total sobre a máquina. Os seus programas rodam no **espaço do usuário**, com poderes limitados: se tentarem mexer onde não devem, o kernel os interrompe (é a famosa mensagem de erro "falha de segmentação").

Tudo o que fica em volta do kernel (o terminal, o gerenciador de janelas, o navegador) é programa comum. É por isso que existem sistemas com o **mesmo kernel e "caras" diferentes**.
`,
      r`
Picture a building with many residents and just one water tank, one front desk and one elevator. If everyone did whatever they wanted, the water would run out, the elevator would jam and somebody would walk into a neighbour's flat. You need **a manager**: someone who decides each person's turn, protects what belongs to each, and talks to the "technical" side of the building.

The **operating system** (OS) is the computer's manager. The "residents" are programs; the "resources" are the processor, memory, disk and network. The OS does four jobs:

- **Share the processor**: dozens of programs seem to run at the same time because the OS switches between them thousands of times per second.
- **Hand out and protect memory**: each program believes the memory is all its own. A buggy program does not bring the others down.
- **Look after files**: turn the disk, which only stores blocks of bytes, into folders and names.
- **Hide the hardware**: you write ¦print("hi")¦ without knowing the brand of the screen, or whether the disk is an SSD or an HDD.

## The kernel

The central part of the OS is the **kernel**. It runs with total power over the machine. Your programs run in **user space**, with limited powers: if they try to touch something they should not, the kernel stops them (that is the famous "segmentation fault" error).

Everything around the kernel (the terminal, the window manager, the browser) is an ordinary program. That is why there are systems with the **same kernel and different "faces"**.
`,
    ],
    [
      ["so-so", ["Sistema operacional", "Operating system"], ["O programa que reparte processador, memória, disco e rede entre os outros programas e os protege uns dos outros.", "The program that shares the processor, memory, disk and network between other programs and protects them from each other."]],
      ["so-kernel", ["Kernel", "Kernel"], ["O núcleo do sistema operacional: roda com poder total sobre o hardware e atende os pedidos dos programas.", "The core of the operating system: it runs with full power over the hardware and serves the programs' requests."]],
      ["so-userspace", ["Espaço do usuário", "User space"], ["Onde rodam os programas comuns, com poderes limitados. Para fazer algo perigoso, eles precisam pedir ao kernel.", "Where ordinary programs run, with limited powers. To do anything dangerous they have to ask the kernel."]],
    ],
  ),
  page(
    "bk-so-1-camadas",
    ["Do print ao processador", "From print to the processor"],
    [
      r`
Quando seu programa mostra um texto, ele não escreve na tela. Ele **pede** ao kernel. Esse pedido se chama **chamada de sistema** (*system call*, ou *syscall*). Veja o caminho de um ¦print¦ em C:

| Camada | O que acontece |
|---|---|
| Seu programa | chama ¦printf("oi")¦ |
| Biblioteca C (libc) | junta o texto e chama a syscall ¦write¦ |
| Kernel | confere se o programa pode escrever ali e manda o texto ao terminal |
| Driver | o pedacinho do kernel que sabe falar com aquele hardware |
| Hardware | a tela mostra as letras |

Se você fez a trilha de Assembly, já viu isso de perto: no Linux x86-64 o número da chamada vai em ¦rax¦ (1 é ¦write¦, 60 é ¦exit¦) e a instrução ¦syscall¦ "toca a campainha" do kernel.

## Por que tanta cerimônia?

Porque a fronteira protege. Sem ela, qualquer programa poderia ler a senha que outro guardou na memória ou apagar o disco inteiro. Cada syscall é uma **porta com porteiro**: o kernel olha quem pede e decide.

Algumas syscalls que você já usa sem saber:

- ¦open¦ / ¦close¦: abrir e fechar arquivos
- ¦read¦ / ¦write¦: ler e escrever
- ¦getpid¦: "qual é o número do meu processo?"
- ¦exit¦: terminar o programa
`,
      r`
When your program shows some text, it does not write to the screen. It **asks** the kernel. That request is called a **system call** (or *syscall*). Here is the path of a ¦print¦ in C:

| Layer | What happens |
|---|---|
| Your program | calls ¦printf("hi")¦ |
| C library (libc) | puts the text together and calls the ¦write¦ syscall |
| Kernel | checks that the program may write there and sends the text to the terminal |
| Driver | the bit of the kernel that knows how to talk to that hardware |
| Hardware | the screen shows the letters |

If you did the Assembly track you have seen this up close: on Linux x86-64 the call number goes in ¦rax¦ (1 is ¦write¦, 60 is ¦exit¦) and the ¦syscall¦ instruction "rings the kernel's doorbell".

## Why so much ceremony?

Because the border protects. Without it, any program could read the password another one keeps in memory, or wipe the whole disk. Each syscall is a **door with a doorman**: the kernel looks at who is asking and decides.

Some syscalls you already use without knowing:

- ¦open¦ / ¦close¦: open and close files
- ¦read¦ / ¦write¦: read and write
- ¦getpid¦: "what is my process number?"
- ¦exit¦: end the program
`,
    ],
    [
      ["so-syscall", ["Chamada de sistema (syscall)", "System call (syscall)"], ["O pedido que um programa faz ao kernel para algo que só ele pode fazer, como abrir um arquivo ou escrever na tela.", "The request a program makes to the kernel for something only it can do, like opening a file or writing to the screen."]],
      ["so-driver", ["Driver", "Driver"], ["A parte do kernel que sabe conversar com um tipo específico de hardware (placa de vídeo, disco, teclado…).", "The part of the kernel that knows how to talk to a specific kind of hardware (graphics card, disk, keyboard…)."]],
      ["so-libc", ["Biblioteca C (libc)", "C library (libc)"], ["O conjunto de funções padrão do C (printf, malloc…) que, por baixo, chamam as syscalls.", "The standard set of C functions (printf, malloc…) that call the syscalls underneath."]],
    ],
  ),
  quiz("bk-so-1-quiz", ["Quiz: o que é um SO", "Quiz: what an OS is"], [
    choice(["Qual destas NÃO é tarefa do sistema operacional?", "Which of these is NOT a job of the operating system?"], [["Dividir o processador entre os programas", "Sharing the processor between programs"], ["Corrigir os erros de lógica do seu código", "Fixing the logic errors in your code"], ["Proteger a memória de cada programa", "Protecting each program's memory"], ["Organizar arquivos em pastas", "Organising files into folders"]], 1, ["O SO gerencia recursos; o seu código ele não corrige.", "The OS manages resources; it does not fix your code."]),
    choice(["Onde rodam os programas comuns, como o navegador?", "Where do ordinary programs, such as the browser, run?"], [["No espaço do usuário", "In user space"], ["Dentro do kernel, com poder total", "Inside the kernel, with full power"], ["Direto no hardware, sem o SO", "Directly on the hardware, without the OS"], ["Só na placa de vídeo", "Only on the graphics card"]], 0, ["Eles têm poderes limitados e pedem ao kernel o que não podem fazer.", "They have limited powers and ask the kernel for what they cannot do."]),
    choice(["No Linux x86-64, qual é o número da syscall ¦write¦?", "On x86-64 Linux, what is the number of the ¦write¦ syscall?"], ["0", "1", "60", "39"], 1, ["¦rax = 1¦ é write; ¦rax = 60¦ é exit.", "¦rax = 1¦ is write; ¦rax = 60¦ is exit."]),
    num(["Quantas camadas aparecem na tabela do caminho de um ¦printf¦ (do seu programa até o hardware)?", "How many layers appear in the table of a ¦printf¦ path (from your program to the hardware)?"], 5, ["Programa, libc, kernel, driver e hardware.", "Program, libc, kernel, driver and hardware."]),
    order(["Ponha o caminho de um ¦printf¦ na ordem, do começo ao fim:", "Put the path of a ¦printf¦ in order, start to end:"], [["Seu programa chama printf", "Your program calls printf"], ["A libc chama a syscall write", "libc calls the write syscall"], ["O kernel confere e repassa ao driver", "The kernel checks and hands it to the driver"], ["O hardware mostra o texto", "The hardware shows the text"]], ["Cada camada só fala com a vizinha.", "Each layer only talks to its neighbour."]),
  ], 24),
  prog(
    "bk-so-1-syscalls",
    ["Tabela de chamadas de sistema", "System call table"],
    36,
    [r`Um kernel de brinquedo recebe números de syscall e responde o nome. Leia ¦n¦ e depois ¦n¦ números (um por linha). Para cada um, mostre o nome da chamada no Linux x86-64: ¦0 read¦, ¦1 write¦, ¦2 open¦, ¦3 close¦, ¦39 getpid¦, ¦60 exit¦. Qualquer outro número: ¦desconhecida¦.`, r`A toy kernel receives syscall numbers and answers the name. Read ¦n¦ and then ¦n¦ numbers (one per line). For each one, print the call name on x86-64 Linux: ¦0 read¦, ¦1 write¦, ¦2 open¦, ¦3 close¦, ¦39 getpid¦, ¦60 exit¦. Any other number: ¦desconhecida¦.`],
    ["Um if/elif para cada número, ou dois vetores paralelos (números e nomes) e uma busca.", "One if/elif per number, or two parallel lists (numbers and names) and a search."],
    [r`n = int(input())
for i in range(n):
    num = int(input())
    # mostre o nome da syscall, ou "desconhecida"
    print("?")
`, r`n = int(input())
for i in range(n):
    num = int(input())
    # print the syscall name, or "desconhecida"
    print("?")
`],
    ["4\n1\n60\n39\n7\n", "3\n0\n2\n3\n", "2\n999\n1\n"],
  ),
]);

/* ───────── capítulo 2: Unix ───────── */
export const so2 = mod("bk-so-c2", ["2. Unix: tudo é arquivo", "2. Unix: everything is a file"], [
  page(
    "bk-so-2-unix",
    ["Nasce o Unix", "Unix is born"],
    [
      r`
No fim dos anos 1960, nos laboratórios Bell, dois pesquisadores, **Ken Thompson** e **Dennis Ritchie**, queriam um sistema simples para um computador pequeno. Em 1969 saiu a primeira versão do **Unix**. Pouco depois, Ritchie criou a linguagem **C** justamente para reescrever o Unix numa linguagem que não dependesse de uma máquina só. Por isso o C e o Unix são "irmãos": o mundo do C que você aprendeu veio daqui.

O Unix criou ideias que ainda usamos todo dia:

- **Tudo é arquivo.** Um documento, o teclado, a impressora, a tela e até a conversa entre dois programas são tratados como arquivos: dá para ¦open¦, ¦read¦ e ¦write¦ em todos. Aprender uma interface vale para tudo.
- **Programas pequenos que fazem uma coisa bem.** Em vez de um programa gigante, vários pequenos que se combinam.
- **Texto como linguagem comum.** Se um programa cospe texto, outro consegue ler.
- **Uma árvore só de pastas.** Tudo começa na raiz ¦/¦. Não existe "disco C:"; os discos são "pendurados" em pastas.

## Os "descendentes"

O Unix original era fechado e acabou virando uma família: o **BSD** (da Universidade de Berkeley), o **macOS**, o **Solaris**, e o **Linux**, que não tem código do Unix mas copia as ideias (por isso se diz *Unix-like*, "parecido com o Unix").
`,
      r`
In the late 1960s, at Bell Labs, two researchers, **Ken Thompson** and **Dennis Ritchie**, wanted a simple system for a small computer. In 1969 the first version of **Unix** came out. Soon after, Ritchie created the **C** language precisely to rewrite Unix in a language that did not depend on a single machine. That is why C and Unix are "siblings": the world of C you have learned came from here.

Unix created ideas we still use every day:

- **Everything is a file.** A document, the keyboard, the printer, the screen and even the conversation between two programs are treated as files: you can ¦open¦, ¦read¦ and ¦write¦ all of them. Learn one interface and it works for everything.
- **Small programs that do one thing well.** Instead of one giant program, several small ones that combine.
- **Text as a common language.** If one program spits out text, another can read it.
- **A single tree of folders.** Everything starts at the root ¦/¦. There is no "C: drive"; disks are "hung" on folders.

## The "descendants"

Original Unix was proprietary and ended up as a family: **BSD** (from the University of California, Berkeley), **macOS**, **Solaris**, and **Linux**, which has no Unix code but copies its ideas (hence *Unix-like*).
`,
    ],
    [
      ["so-unix", ["Unix", "Unix"], ["Sistema operacional criado nos laboratórios Bell em 1969. Suas ideias deram origem a quase todos os sistemas modernos, exceto o Windows.", "Operating system created at Bell Labs in 1969. Its ideas gave rise to almost every modern system except Windows."]],
      ["so-tudoarquivo", ["Tudo é arquivo", "Everything is a file"], ["A ideia do Unix de tratar dispositivos e conversas entre programas como arquivos, com as mesmas operações de ler e escrever.", "The Unix idea of treating devices and conversations between programs as files, with the same read and write operations."]],
      ["so-raiz", ["Raiz (/)", "Root (/)"], ["A pasta de onde sai toda a árvore de pastas num sistema Unix.", "The folder from which the whole tree of folders branches on a Unix system."]],
    ],
  ),
  page(
    "bk-so-2-pipes",
    ["Pipes: encaixando programas", "Pipes: snapping programs together"],
    [
      r`
No terminal, o símbolo ¦|¦ (o **pipe**, "cano") liga a saída de um programa à entrada do próximo:

¦¦¦bash
cat usuarios.txt | grep ana | wc -l
¦¦¦

Lendo da esquerda para a direita:

1. ¦cat¦ despeja o arquivo na saída;
2. ¦grep ana¦ deixa passar só as linhas que contêm "ana";
3. ¦wc -l¦ conta as linhas que sobraram.

Nenhum dos três sabe da existência dos outros. Cada um lê a **entrada padrão** (¦stdin¦) e escreve na **saída padrão** (¦stdout¦). É exatamente o ¦input()¦ e o ¦print()¦ que você usa nas trilhas!

## Por que isso é genial

Você monta ferramentas novas **sem programar**, só combinando as que já existem. Quer saber quantos erros o servidor registrou hoje? ¦grep ERRO log.txt | wc -l¦. Os programas pequenos viram peças de Lego.

Há também o **redirecionamento**: ¦>¦ manda a saída para um arquivo (¦ls > lista.txt¦) e ¦<¦ lê a entrada de um arquivo.

Nos programas das trilhas, o aplicativo roda o seu código e injeta o texto de teste na entrada padrão: é o mesmo mecanismo.
`,
      r`
In the terminal, the ¦|¦ symbol (the **pipe**) connects one program's output to the next one's input:

¦¦¦bash
cat users.txt | grep ana | wc -l
¦¦¦

Reading left to right:

1. ¦cat¦ dumps the file to the output;
2. ¦grep ana¦ lets through only the lines that contain "ana";
3. ¦wc -l¦ counts the lines that are left.

None of the three knows the others exist. Each reads the **standard input** (¦stdin¦) and writes to the **standard output** (¦stdout¦). It is exactly the ¦input()¦ and ¦print()¦ you use in the tracks!

## Why this is brilliant

You build new tools **without programming**, just combining the ones that already exist. Want to know how many errors the server logged today? ¦grep ERROR log.txt | wc -l¦. Small programs become Lego bricks.

There is also **redirection**: ¦>¦ sends the output to a file (¦ls > list.txt¦) and ¦<¦ reads the input from a file.

In the track exercises the app runs your code and feeds the test text into the standard input: it is the same mechanism.
`,
    ],
    [
      ["so-pipe", ["Pipe (|)", "Pipe (|)"], ["O símbolo que liga a saída de um programa à entrada de outro, formando uma linha de montagem.", "The symbol that connects one program's output to another one's input, forming an assembly line."]],
      ["so-stdin", ["Entrada e saída padrão", "Standard input and output"], ["Os dois canais que todo programa tem: stdin (por onde ele lê) e stdout (por onde ele escreve).", "The two channels every program has: stdin (where it reads) and stdout (where it writes)."]],
      ["so-terminal", ["Terminal", "Terminal"], ["A janela de texto onde você digita comandos para o sistema.", "The text window where you type commands to the system."]],
    ],
  ),
  quiz("bk-so-2-quiz", ["Quiz: Unix", "Quiz: Unix"], [
    choice(["Por que se diz que o C e o Unix são irmãos?", "Why are C and Unix called siblings?"], [["O C foi criado para reescrever o Unix", "C was created to rewrite Unix"], ["O Unix foi escrito em Python", "Unix was written in Python"], ["Os dois são da mesma empresa de jogos", "Both come from the same game company"], ["Não têm relação alguma", "They have no relation at all"]], 0, ["Dennis Ritchie criou o C para escrever o Unix de forma portável.", "Dennis Ritchie created C to write Unix in a portable way."]),
    choice(["O que significa \"tudo é arquivo\"?", "What does \"everything is a file\" mean?"], [["Só existem arquivos de texto", "Only text files exist"], ["Dispositivos e conversas entre programas usam as mesmas operações de ler e escrever", "Devices and conversations between programs use the same read and write operations"], ["O disco só aceita arquivos pequenos", "The disk only accepts small files"], ["Não existem pastas", "There are no folders"]], 1, ["Uma interface única simplifica tudo.", "A single interface simplifies everything."]),
    choice(["No comando ¦cat a.txt | grep ana | wc -l¦, o que o ¦wc -l¦ faz?", "In the command ¦cat a.txt | grep ana | wc -l¦, what does ¦wc -l¦ do?"], [["Conta as linhas que chegaram", "Counts the lines that arrived"], ["Apaga o arquivo", "Deletes the file"], ["Procura \"ana\"", "Searches for \"ana\""], ["Mostra o arquivo inteiro", "Shows the whole file"]], 0, ["¦wc -l¦ conta linhas; o ¦grep¦ é quem filtra.", "¦wc -l¦ counts lines; ¦grep¦ is the one that filters."]),
    choice(["Qual é a raiz da árvore de pastas num sistema Unix?", "What is the root of the folder tree on a Unix system?"], ["C:\\", "/", "~", "root.txt"], 1, ["Tudo parte de ¦/¦; os discos se penduram nas pastas.", "Everything starts at ¦/¦; disks hang off folders."]),
    choice(["Qual destes NÃO é um canal padrão de todo programa?", "Which of these is NOT a standard channel of every program?"], ["stdin", "stdout", "stdmem", "stderr"], 2, ["Os três canais são stdin, stdout e stderr (a saída de erros).", "The three channels are stdin, stdout and stderr (the error output)."]),
  ], 24),
  prog(
    "bk-so-2-grep",
    ["Mini grep -c: contando linhas", "Mini grep -c: counting lines"],
    36,
    [r`Faça o papel do ¦grep -c¦: conta quantas linhas contêm uma palavra. Leia a palavra, depois ¦n¦ e depois ¦n¦ linhas de texto. Mostre quantas linhas contêm a palavra (a busca diferencia maiúsculas de minúsculas).`, r`Play the part of ¦grep -c¦: count how many lines contain a word. Read the word, then ¦n¦ and then ¦n¦ lines of text. Print how many lines contain the word (the search is case sensitive).`],
    ["A pergunta é: palavra in linha. Some 1 a um contador quando for verdade.", "The question is: word in line. Add 1 to a counter when it is true."],
    [r`palavra = input()
n = int(input())
total = 0
for i in range(n):
    linha = input()
    # some 1 se a linha contém a palavra
print(total)
`, r`palavra = input()
n = int(input())
total = 0
for i in range(n):
    linha = input()
    # add 1 if the line contains the word
print(total)
`],
    ["ana\n4\nana foi ao mercado\nbruno ficou\nfoi com ana e luana\nANA grita\n", "erro\n3\nok\nok\nok\n", "ls\n5\nls -la\nlist\nls\ncat ls\nls ls ls\n"],
  ),
]);

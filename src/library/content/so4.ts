import { choice, mod, num, page, prog, quiz, r } from "../h";

/* ───────── capítulo 5: Windows ───────── */
export const so5 = mod("bk-so-c5", ["5. O Windows", "5. Windows, up close"], [
  page(
    "bk-so-5-windows",
    ["Do MS-DOS ao NT", "From MS-DOS to NT"],
    [
      r`
O Windows começou como uma "casquinha" gráfica em cima do **MS-DOS**, um sistema de linha de comando de 1981. O DOS era simples: um programa por vez, sem proteção entre eles. Nas primeiras versões do Windows, um programa com defeito podia derrubar o computador inteiro, e o famoso "tela azul" vem daí.

Nos anos 1990 a Microsoft criou um sistema novo por baixo, o **Windows NT** (*New Technology*), com kernel moderno: memória protegida, vários usuários, permissões. **Todo Windows de hoje (10, 11, Server) é descendente do NT**, mesmo que o nome não diga.

## O que o Windows faz de diferente do Unix

- **Drives com letras**: ¦C:\¦, ¦D:\¦ em vez de uma árvore única a partir de ¦/¦.
- **Registro** (*registry*): um banco central onde ficam configurações do sistema e dos programas. No Unix, as configurações são arquivos de texto soltos.
- **Drivers de fábrica**: quase todo hardware tem driver para Windows, o que ajudou o sistema a dominar os computadores pessoais e os jogos.
- **Interface gráfica em primeiro lugar**: no Unix, o terminal veio primeiro; no Windows, o mouse.
- **Serviços** em vez de *daemons*: os programas que rodam em segundo plano.

## Windows e programação

Muita gente acha que programar é "coisa de Linux", mas o Windows tem o **WSL** (*Windows Subsystem for Linux*): um Linux de verdade rodando dentro do Windows. O ButureBlocks para Windows traz o compilador pronto, para você nem precisar disso no começo.
`,
      r`
Windows began as a graphical "shell" on top of **MS-DOS**, a command-line system from 1981. DOS was simple: one program at a time, no protection between them. In the first versions of Windows a buggy program could take the whole computer down, and the famous "blue screen" comes from there.

In the 1990s Microsoft built a new system underneath, **Windows NT** (*New Technology*), with a modern kernel: protected memory, multiple users, permissions. **Every Windows today (10, 11, Server) descends from NT**, even if the name does not say so.

## What Windows does differently from Unix

- **Lettered drives**: ¦C:\¦, ¦D:\¦ instead of a single tree from ¦/¦.
- **Registry**: a central database for the settings of the system and of programs. On Unix, settings are loose text files.
- **Drivers out of the box**: almost all hardware has a Windows driver, which helped the system dominate personal computers and games.
- **Graphical interface first**: on Unix the terminal came first; on Windows, the mouse.
- **Services** instead of *daemons*: the programs that run in the background.

## Windows and programming

Many people think programming is "a Linux thing", but Windows has **WSL** (*Windows Subsystem for Linux*): a real Linux running inside Windows. ButureBlocks for Windows ships with the compiler ready, so you do not even need that at the start.
`,
    ],
    [
      ["so-nt", ["Windows NT", "Windows NT"], ["O kernel moderno que a Microsoft criou nos anos 1990. Todo Windows atual descende dele.", "The modern kernel Microsoft created in the 1990s. Every current Windows descends from it."]],
      ["so-registro", ["Registro do Windows", "Windows registry"], ["Banco de dados central onde o Windows guarda configurações do sistema e dos programas.", "Central database where Windows keeps system and program settings."]],
      ["so-wsl", ["WSL", "WSL"], ["Recurso que roda um Linux de verdade dentro do Windows.", "A feature that runs a real Linux inside Windows."]],
    ],
  ),
  page(
    "bk-so-5-caminhos",
    ["Barras, letras e fins de linha", "Slashes, letters and line endings"],
    [
      r`
Duas diferenças pequenas entre Windows e Unix causam bugs enormes:

## 1. Caminhos de arquivos

| | Windows | Linux / macOS |
|---|---|---|
| Separador | ¦\¦ (barra invertida) | ¦/¦ (barra) |
| Raiz | ¦C:\¦ (uma por disco) | ¦/¦ (uma só) |
| Exemplo | ¦C:\Users\ana\foto.png¦ | ¦/home/ana/foto.png¦ |
| Maiúsculas | ¦Foto.png¦ = ¦foto.png¦ | ¦Foto.png¦ ≠ ¦foto.png¦ |

Dentro de um texto de programação, a barra invertida é caractere especial (¦"\n"¦ é uma quebra de linha), então em Python e C o caminho do Windows precisa de ¦\\¦ duplicado ou ¦r"..."¦.

## 2. O fim de linha

Quando você aperta Enter, o arquivo guarda uma marca de fim de linha. Só que **cada sistema escolheu uma**:

- Unix, Linux, macOS: um caractere, ¦\n¦ (*line feed*, LF).
- Windows: dois, ¦\r\n¦ (*carriage return* + *line feed*, CRLF). É herança das máquinas de escrever e das impressoras antigas.

Se um programa espera ¦\n¦ e recebe ¦\r\n¦, sobra um ¦\r¦ invisível no fim de cada linha. O resultado: "ana" ≠ "ana\r". Foi exatamente o que aconteceu num dos testes do próprio ButureBlocks, que passava no Linux e falhava no Windows. A correção foi ignorar o ¦\r¦ ao comparar.

Dica de ouro: ao trocar de sistema, **desconfie dos caracteres invisíveis**.
`,
      r`
Two small differences between Windows and Unix cause huge bugs:

## 1. File paths

| | Windows | Linux / macOS |
|---|---|---|
| Separator | ¦\¦ (backslash) | ¦/¦ (slash) |
| Root | ¦C:\¦ (one per disk) | ¦/¦ (only one) |
| Example | ¦C:\Users\ana\photo.png¦ | ¦/home/ana/photo.png¦ |
| Upper/lower case | ¦Photo.png¦ = ¦photo.png¦ | ¦Photo.png¦ ≠ ¦photo.png¦ |

Inside a programming string, the backslash is a special character (¦"\n"¦ is a line break), so in Python and C a Windows path needs a doubled ¦\\¦ or ¦r"..."¦.

## 2. The line ending

When you press Enter the file stores an end-of-line mark. But **each system chose its own**:

- Unix, Linux, macOS: one character, ¦\n¦ (*line feed*, LF).
- Windows: two, ¦\r\n¦ (*carriage return* + *line feed*, CRLF). It is inherited from typewriters and old printers.

If a program expects ¦\n¦ and receives ¦\r\n¦, an invisible ¦\r¦ is left at the end of every line. The result: "ana" ≠ "ana\r". That is exactly what happened in one of ButureBlocks' own tests, which passed on Linux and failed on Windows. The fix was to ignore the ¦\r¦ when comparing.

Golden tip: when switching systems, **distrust invisible characters**.
`,
    ],
    [
      ["so-crlf", ["CRLF e LF", "CRLF and LF"], ["Os dois jeitos de marcar o fim de uma linha: LF (Unix) e CRLF (Windows). Misturá-los gera bugs com caracteres invisíveis.", "The two ways of marking the end of a line: LF (Unix) and CRLF (Windows). Mixing them creates bugs with invisible characters."]],
      ["so-caminho", ["Caminho (path)", "Path"], ["O endereço de um arquivo: as pastas por onde passar até ele, separadas por barra.", "A file's address: the folders to go through to reach it, separated by slashes."]],
    ],
  ),
  quiz("bk-so-5-quiz", ["Quiz: Windows", "Quiz: Windows"], [
    choice(["De qual sistema descendem todos os Windows de hoje?", "Which system do all of today's Windows descend from?"], ["MS-DOS", "Windows NT", "Unix", "Linux"], 1, ["O NT trouxe o kernel moderno, com memória protegida.", "NT brought the modern kernel with protected memory."]),
    choice(["Qual é o separador de pastas no Windows?", "What is the folder separator on Windows?"], ["/", "\\", ":", ";"], 1, ["Windows usa a barra invertida; Linux e macOS usam a barra.", "Windows uses the backslash; Linux and macOS use the slash."]),
    choice(["O que é o CRLF?", "What is CRLF?"], [["Fim de linha de dois caracteres (\\r\\n), usado no Windows", "A two-character line ending (\\r\\n), used on Windows"], ["Um formato de imagem", "An image format"], ["Um tipo de driver", "A type of driver"], ["Uma permissão de arquivo", "A file permission"]], 0, ["Unix usa só ¦\\n¦ (LF).", "Unix uses only ¦\\n¦ (LF)."]),
    choice(["Qual o risco de um programa que espera ¦\\n¦ ler um arquivo CRLF?", "What is the risk of a program that expects ¦\\n¦ reading a CRLF file?"], [["Um ¦\\r¦ invisível sobra no fim das linhas e as comparações falham", "An invisible ¦\\r¦ is left at the end of the lines and comparisons fail"], ["O disco quebra", "The disk breaks"], ["Nada acontece nunca", "Nothing ever happens"], ["O arquivo é apagado", "The file is deleted"]], 0, ["\"ana\" é diferente de \"ana\\r\".", "\"ana\" differs from \"ana\\r\"."]),
    choice(["O que é o WSL?", "What is WSL?"], [["Um Linux de verdade rodando dentro do Windows", "A real Linux running inside Windows"], ["Um antivírus", "An antivirus"], ["Um jogo", "A game"], ["Um tipo de arquivo", "A file type"]], 0, ["Windows Subsystem for Linux.", "Windows Subsystem for Linux."]),
  ], 24),
  prog(
    "bk-so-5-wsl",
    ["De caminho do Windows para o WSL", "From a Windows path to WSL"],
    36,
    [r`No WSL, o disco ¦C:¦ aparece em ¦/mnt/c¦. Leia ¦n¦ e depois ¦n¦ caminhos do Windows (ex.: ¦C:\Users\ana\foto.png¦) e mostre o caminho equivalente no WSL: a letra do disco em minúscula depois de ¦/mnt/¦, e as barras invertidas viram barras normais. Ex.: ¦/mnt/c/Users/ana/foto.png¦.`, r`On WSL the ¦C:¦ drive appears at ¦/mnt/c¦. Read ¦n¦ and then ¦n¦ Windows paths (e.g. ¦C:\Users\ana\foto.png¦) and print the equivalent WSL path: the drive letter in lowercase after ¦/mnt/¦, and the backslashes become regular slashes. E.g. ¦/mnt/c/Users/ana/foto.png¦.`],
    ["Separe a letra (primeiro caractere) do resto; no resto, troque \"\\\\\" por \"/\".", "Split the letter (first character) from the rest; in the rest, replace \"\\\\\" with \"/\"."],
    [r`n = int(input())
for i in range(n):
    caminho = input().strip()
    # monte /mnt/<letra minuscula>/<resto com barras normais>
    print(caminho)
`, r`n = int(input())
for i in range(n):
    caminho = input().strip()
    # build /mnt/<lowercase letter>/<rest with normal slashes>
    print(caminho)
`],
    ["2\nC:\\Users\\ana\\foto.png\nD:\\Jogos\\saves\\a.dat\n", "1\nE:\\x\n", "3\nC:\\\nF:\\Docs\\Trabalho\\relatorio.docx\nc:\\temp\\log.txt\n"],
  ),
]);

/* ───────── capítulo 6: processos e memória ───────── */
export const so6 = mod("bk-so-c6", ["6. Processos e memória", "6. Processes and memory"], [
  page(
    "bk-so-6-processos",
    ["Processos, threads e o escalonador", "Processes, threads and the scheduler"],
    [
      r`
Um **programa** é uma receita guardada no disco. Um **processo** é a receita **sendo cozinhada agora**: tem seu código, sua memória, seus arquivos abertos e um número de identificação (o **PID**). Você pode abrir o mesmo programa duas vezes e terá dois processos independentes.

Dentro de um processo podem existir várias **threads** ("linhas de execução"): cozinheiros diferentes trabalhando na mesma cozinha, compartilhando a memória do processo. Por isso threads são rápidas de criar, mas é fácil uma estragar o trabalho da outra.

## Um processador, muitos processos

Com 4 núcleos e 300 processos, quem manda? O **escalonador** (*scheduler*), uma parte do kernel. Ele dá a cada processo uma fatia de tempo, o **quantum** (poucos milissegundos), e depois troca. É a **troca de contexto**: guardar onde o processo estava (registradores, pilha) e carregar o próximo. Como acontece centenas de vezes por segundo, parece que tudo roda junto.

Um processo vive em estados:

| Estado | Significa |
|---|---|
| **Pronto** | quer rodar e espera a vez |
| **Rodando** | está no processador agora |
| **Bloqueado** | espera algo lento (disco, rede, teclado) |
| **Terminado** | acabou |

Um programa que fica "esperando o usuário digitar" está **bloqueado**, não gastando processador.

## Round-robin

A estratégia mais simples é o **round-robin**: uma fila circular. Cada processo roda no máximo um quantum; se não acabou, vai para o fim da fila. Justo e fácil de entender, é a base de escalonadores reais.
`,
      r`
A **program** is a recipe stored on disk. A **process** is the recipe **being cooked right now**: it has its code, its memory, its open files and an identification number (the **PID**). You can open the same program twice and you will have two independent processes.

Inside a process there can be several **threads** ("lines of execution"): different cooks working in the same kitchen, sharing the process's memory. That is why threads are quick to create, but it is easy for one to spoil another's work.

## One processor, many processes

With 4 cores and 300 processes, who decides? The **scheduler**, a part of the kernel. It gives each process a slice of time, the **quantum** (a few milliseconds), and then switches. That is the **context switch**: save where the process was (registers, stack) and load the next one. Since it happens hundreds of times per second, it looks like everything runs together.

A process lives in states:

| State | Meaning |
|---|---|
| **Ready** | wants to run and waits its turn |
| **Running** | is on the processor now |
| **Blocked** | waits for something slow (disk, network, keyboard) |
| **Terminated** | finished |

A program "waiting for the user to type" is **blocked**, not using the processor.

## Round-robin

The simplest strategy is **round-robin**: a circular queue. Each process runs at most one quantum; if it is not done, it goes to the back of the queue. Fair and easy to understand, it is the basis of real schedulers.
`,
    ],
    [
      ["so-processo", ["Processo", "Process"], ["Um programa em execução, com sua própria memória, arquivos abertos e número de identificação (PID).", "A running program, with its own memory, open files and identification number (PID)."]],
      ["so-thread", ["Thread", "Thread"], ["Uma linha de execução dentro de um processo; as threads de um processo compartilham a mesma memória.", "A line of execution inside a process; the threads of a process share the same memory."]],
      ["so-escalonador", ["Escalonador", "Scheduler"], ["A parte do kernel que decide qual processo usa o processador agora e por quanto tempo.", "The part of the kernel that decides which process uses the processor now and for how long."]],
      ["so-roundrobin", ["Round-robin", "Round-robin"], ["Estratégia de escalonamento em que cada processo roda por um quantum e volta ao fim da fila.", "A scheduling strategy where each process runs for a quantum and goes to the back of the queue."]],
    ],
  ),
  page(
    "bk-so-6-memoria",
    ["Memória virtual e paginação", "Virtual memory and paging"],
    [
      r`
Cada processo acredita ter **toda a memória só para si**, com endereços começando no zero. É uma ilusão bem montada, a **memória virtual**. O kernel (com ajuda do hardware) traduz cada endereço "de mentira" do processo para um endereço real na RAM.

Para isso a memória é cortada em **páginas** (blocos de, em geral, 4 KB). Uma tabela (a **tabela de páginas**) diz onde cada página virtual está na RAM. Vantagens:

- **Isolamento**: um processo não consegue nem enxergar a memória de outro.
- **Memória "maior que a RAM"**: páginas pouco usadas vão para o disco (o *swap*).
- **Flexibilidade**: as páginas de um processo não precisam estar juntas.

## Falta de página

Se o processo acessa uma página que não está na RAM, acontece uma **falta de página** (*page fault*): o kernel pausa o processo, busca a página no disco (lento!), põe na RAM e continua. Se a RAM está cheia, é preciso **escolher uma página para tirar**:

- **FIFO**: sai a página que chegou primeiro. Simples, mas pode tirar justo uma página muito usada.
- **LRU** (*least recently used*): sai a página que está há **mais tempo sem uso**. Costuma funcionar melhor, porque quem foi usado há pouco tende a ser usado de novo (a "localidade").

Quando o sistema vive trocando páginas para o disco, tudo fica lentíssimo: é o *thrashing*. É por isso que um computador com pouca RAM "engasga" ao abrir muitos programas.
`,
      r`
Each process believes it has **all the memory to itself**, with addresses starting at zero. It is a well-built illusion, **virtual memory**. The kernel (with the hardware's help) translates each "fake" address of the process into a real address in RAM.

To do that, memory is cut into **pages** (blocks of, usually, 4 KB). A table (the **page table**) says where each virtual page is in RAM. Advantages:

- **Isolation**: a process cannot even see another's memory.
- **Memory "bigger than RAM"**: rarely used pages go to disk (the *swap*).
- **Flexibility**: a process's pages do not need to be together.

## Page fault

If the process accesses a page that is not in RAM, a **page fault** happens: the kernel pauses the process, fetches the page from disk (slow!), puts it in RAM and goes on. If RAM is full, it must **choose a page to evict**:

- **FIFO**: the page that arrived first leaves. Simple, but it may evict a heavily used page.
- **LRU** (*least recently used*): the page that has gone **longest without use** leaves. It usually works better, because what was used recently tends to be used again ("locality").

When the system keeps swapping pages to disk everything becomes very slow: that is *thrashing*. That is why a computer with little RAM "chokes" when you open many programs.
`,
    ],
    [
      ["so-virtual", ["Memória virtual", "Virtual memory"], ["A ilusão de que cada processo tem toda a memória só para si; o kernel traduz endereços virtuais em endereços reais.", "The illusion that each process has all the memory to itself; the kernel translates virtual addresses into real addresses."]],
      ["so-pagina", ["Página", "Page"], ["Bloco fixo de memória (geralmente 4 KB) que o kernel move entre a RAM e o disco.", "A fixed block of memory (usually 4 KB) that the kernel moves between RAM and disk."]],
      ["so-pagefault", ["Falta de página", "Page fault"], ["O que acontece quando um processo acessa uma página que não está na RAM: o kernel precisa trazê-la do disco.", "What happens when a process accesses a page that is not in RAM: the kernel has to bring it from disk."]],
      ["so-lru", ["LRU", "LRU"], ["Regra que tira da memória a página que está há mais tempo sem ser usada.", "A rule that evicts the page that has gone the longest without being used."]],
      ["so-swap", ["Swap", "Swap"], ["Área do disco que serve de extensão da RAM para páginas pouco usadas.", "An area of the disk that serves as an extension of RAM for rarely used pages."]],
    ],
  ),
  quiz("bk-so-6-quiz", ["Quiz: processos e memória", "Quiz: processes and memory"], [
    choice(["Qual a diferença entre programa e processo?", "What is the difference between a program and a process?"], [["Programa é o arquivo; processo é ele em execução", "A program is the file; a process is it running"], ["São a mesma coisa", "They are the same thing"], ["Processo é o arquivo no disco", "A process is the file on disk"], ["Programa só existe na RAM", "A program only exists in RAM"]], 0, ["O mesmo programa pode ter vários processos.", "The same program can have several processes."]),
    choice(["Um programa esperando o usuário digitar está no estado…", "A program waiting for the user to type is in the state…"], ["Rodando", "Pronto", "Bloqueado", "Terminado"], 2, ["Bloqueado: não usa o processador enquanto espera.", "Blocked: it does not use the processor while it waits."]),
    choice(["O que as threads de um mesmo processo compartilham?", "What do the threads of the same process share?"], [["A memória do processo", "The process's memory"], ["Nada", "Nothing"], ["O processador inteiro", "The whole processor"], ["Só o nome", "Only the name"]], 0, ["Por isso são rápidas e arriscadas.", "That is why they are fast and risky."]),
    choice(["Em um sistema com ¦round-robin¦ e quantum 3, um processo de duração 7 precisa de quantas voltas na fila?", "On a ¦round-robin¦ system with quantum 3, a process with burst 7 needs how many turns in the queue?"], ["1", "2", "3", "7"], 2, ["3 + 3 + 1: três vezes no processador.", "3 + 3 + 1: three times on the processor."]),
    choice(["Quando acontece uma falta de página?", "When does a page fault happen?"], [["Quando a página acessada não está na RAM", "When the accessed page is not in RAM"], ["Quando o disco enche", "When the disk fills up"], ["Quando o programa termina", "When the program ends"], ["Quando a internet cai", "When the internet drops"]], 0, ["O kernel traz a página do disco.", "The kernel brings the page from disk."]),
    choice(["A regra LRU escolhe, para sair da memória, a página…", "The LRU rule chooses, to leave memory, the page…"], [["Há mais tempo sem uso", "Longest without use"], ["Que chegou primeiro", "That arrived first"], ["Maior", "That is the largest"], ["Sorteada", "Picked at random"]], 0, ["Least Recently Used: a menos usada recentemente.", "Least Recently Used."]),
  ], 24),
  prog(
    "bk-so-6-roundrobin",
    ["Escalonador round-robin", "Round-robin scheduler"],
    55,
    [r`Simule o escalonador round-robin. Leia o quantum ¦q¦, depois ¦n¦ e depois ¦n¦ linhas ¦nome duração¦ (na ordem de chegada; todos chegam no tempo 0). Cada processo roda no máximo ¦q¦ unidades por vez; se não terminou, vai para o fim da fila. Quando um processo termina, mostre ¦nome tempo¦ (o instante em que ele acabou), na ordem em que terminam.`, r`Simulate the round-robin scheduler. Read the quantum ¦q¦, then ¦n¦ and then ¦n¦ lines ¦name burst¦ (in arrival order; all arrive at time 0). Each process runs at most ¦q¦ units at a time; if it is not done it goes to the back of the queue. When a process finishes, print ¦name time¦ (the instant it finished), in the order they finish.`],
    ["Guarde os restantes numa lista e uma fila de índices. A cada passo: tire o primeiro, rode min(q, restante), avance o relógio.", "Keep the remaining times in a list and a queue of indices. At each step: take the first, run min(q, remaining), advance the clock."],
    [r`q = int(input())
n = int(input())
nomes = []
resta = []
for i in range(n):
    partes = input().split()
    nomes.append(partes[0])
    resta.append(int(partes[1]))
fila = []
for i in range(n):
    fila.append(i)
tempo = 0
# enquanto houver processos na fila: rode um quantum e recoloque no fim se não terminou
print(nomes[0], tempo)
`, r`q = int(input())
n = int(input())
nomes = []
resta = []
for i in range(n):
    partes = input().split()
    nomes.append(partes[0])
    resta.append(int(partes[1]))
fila = []
for i in range(n):
    fila.append(i)
tempo = 0
# while the queue is not empty: run one quantum and put it back at the end if not finished
print(nomes[0], tempo)
`],
    ["3\n3\nA 5\nB 3\nC 2\n", "2\n3\nx 6\ny 6\nz 1\n", "4\n1\nsolo 3\n"],
  ),
  prog(
    "bk-so-6-paginas",
    ["Faltas de página: FIFO contra LRU", "Page faults: FIFO versus LRU"],
    55,
    [r`Leia o número de molduras (espaços na RAM) ¦f¦, depois ¦n¦ e depois ¦n¦ números de página acessados (uma linha, separados por espaço). Conte as faltas de página com a política **FIFO** (sai a que entrou primeiro) e com a **LRU** (sai a menos usada recentemente). Mostre duas linhas: ¦FIFO x¦ e ¦LRU y¦.`, r`Read the number of frames (RAM slots) ¦f¦, then ¦n¦ and then ¦n¦ accessed page numbers (one line, space-separated). Count the page faults with the **FIFO** policy (the one that came in first leaves) and with **LRU** (least recently used leaves). Print two lines: ¦FIFO x¦ and ¦LRU y¦.`],
    ["Na LRU, a cada acesso (mesmo sem falta) mova a página para o fim da lista; quem está no começo é a vítima.", "In LRU, on every access (even with no fault) move the page to the end of the list; the one at the front is the victim."],
    [r`def faltas_fifo(f: int, acessos: list[int]) -> int:
    # lista com as páginas na RAM; ao faltar e estar cheia, remova a primeira
    return 0


def faltas_lru(f: int, acessos: list[int]) -> int:
    # como a FIFO, mas todo acesso move a página para o fim da lista
    return 0


f = int(input())
n = int(input())
acessos = [int(x) for x in input().split()]
print("FIFO", faltas_fifo(f, acessos))
print("LRU", faltas_lru(f, acessos))
`, r`def faltas_fifo(f: int, acessos: list[int]) -> int:
    # list with the pages in RAM; on a fault with the list full, remove the first one
    return 0


def faltas_lru(f: int, acessos: list[int]) -> int:
    # like FIFO, but every access moves the page to the end of the list
    return 0


f = int(input())
n = int(input())
acessos = [int(x) for x in input().split()]
print("FIFO", faltas_fifo(f, acessos))
print("LRU", faltas_lru(f, acessos))
`],
    ["3\n12\n1 2 3 4 1 2 5 1 2 3 4 5\n", "2\n8\n1 2 1 3 1 4 1 5\n", "3\n6\n7 7 7 7 7 7\n"],
  ),
]);

/* ───────── capítulo 7: arquivos e permissões ───────── */
export const so7 = mod("bk-so-c7", ["7. Arquivos e permissões", "7. Files and permissions"], [
  page(
    "bk-so-7-arquivos",
    ["A árvore de pastas", "The folder tree"],
    [
      r`
Para o disco, tudo é uma sequência de blocos de bytes. É o **sistema de arquivos** (*file system*) que dá nomes, pastas e donos para esses blocos. Cada sistema tem um formato: **ext4** (Linux), **NTFS** (Windows), **APFS** (macOS), **ZFS** e **btrfs**. Eles organizam os dados de formas diferentes, mas oferecem a você a mesma ideia: arquivos dentro de pastas.

Uma curiosidade importante: o **nome** não é o arquivo. Num sistema Unix cada arquivo tem um número interno, o **inode**, que guarda tamanho, dono, permissões e onde estão os blocos. A pasta é só uma lista de "nome → inode". Por isso é possível ter dois nomes (**links**) para o mesmo arquivo.

## Pastas importantes no Linux

| Pasta | Para que serve |
|---|---|
| ¦/home¦ | os arquivos de cada usuário (¦/home/ana¦) |
| ¦/etc¦ | configurações do sistema (em texto!) |
| ¦/usr¦ e ¦/bin¦ | programas e bibliotecas |
| ¦/var¦ | dados que mudam: logs, filas, bancos |
| ¦/tmp¦ | arquivos temporários |
| ¦/dev¦ | dispositivos, vistos como arquivos |
| ¦/proc¦ | o estado dos processos, também como arquivos |

Veja o "tudo é arquivo" em ação: ler ¦/proc/cpuinfo¦ mostra seu processador, e escrever em ¦/dev/null¦ joga a saída no lixo.

## Caminho absoluto e relativo

- **Absoluto**: começa na raiz, ¦/home/ana/foto.png¦.
- **Relativo**: parte de onde você está, ¦../ana/foto.png¦. O ¦.¦ é "esta pasta", o ¦..¦ é "a pasta de cima", e o ¦~¦ é a sua pasta pessoal.
`,
      r`
To the disk, everything is a sequence of blocks of bytes. The **file system** gives names, folders and owners to those blocks. Each system has its own format: **ext4** (Linux), **NTFS** (Windows), **APFS** (macOS), **ZFS** and **btrfs**. They organise data differently, but give you the same idea: files inside folders.

An important curiosity: the **name** is not the file. On Unix each file has an internal number, the **inode**, that stores size, owner, permissions and where the blocks are. A folder is just a list of "name → inode". That is why it is possible to have two names (**links**) for the same file.

## Important folders on Linux

| Folder | What it is for |
|---|---|
| ¦/home¦ | each user's files (¦/home/ana¦) |
| ¦/etc¦ | system settings (in text!) |
| ¦/usr¦ and ¦/bin¦ | programs and libraries |
| ¦/var¦ | data that changes: logs, queues, databases |
| ¦/tmp¦ | temporary files |
| ¦/dev¦ | devices, seen as files |
| ¦/proc¦ | the state of processes, also as files |

See "everything is a file" in action: reading ¦/proc/cpuinfo¦ shows your processor, and writing to ¦/dev/null¦ throws the output away.

## Absolute and relative paths

- **Absolute**: starts at the root, ¦/home/ana/photo.png¦.
- **Relative**: starts from where you are, ¦../ana/photo.png¦. The ¦.¦ is "this folder", ¦..¦ is "the folder above", and ¦~¦ is your home folder.
`,
    ],
    [
      ["so-fs", ["Sistema de arquivos", "File system"], ["A forma como o disco organiza nomes, pastas, donos e blocos. Exemplos: ext4, NTFS, APFS.", "How the disk organises names, folders, owners and blocks. Examples: ext4, NTFS, APFS."]],
      ["so-inode", ["Inode", "Inode"], ["O registro interno de um arquivo no Unix: tamanho, dono, permissões e a localização dos blocos. O nome fica na pasta.", "A file's internal record on Unix: size, owner, permissions and the location of the blocks. The name lives in the folder."]],
      ["so-abs", ["Caminho absoluto e relativo", "Absolute and relative path"], ["Absoluto começa na raiz; relativo parte da pasta onde você está.", "Absolute starts at the root; relative starts from the folder you are in."]],
    ],
  ),
  page(
    "bk-so-7-permissoes",
    ["Quem pode o quê: rwx", "Who can do what: rwx"],
    [
      r`
Num sistema com vários usuários é preciso decidir **quem pode mexer em quê**. No Unix cada arquivo tem um **dono**, um **grupo** e três permissões para três tipos de pessoas.

Os três tipos de acesso:

- **r** (*read*): ler o arquivo (ou listar a pasta)
- **w** (*write*): alterar (ou criar e apagar dentro da pasta)
- **x** (*execute*): executar como programa (ou entrar na pasta)

E os três públicos: **dono**, **grupo** e **outros**. Ao rodar ¦ls -l¦ você vê algo assim:

¦¦¦text
-rwxr-xr-x  1 ana  dev  8120 jan  3 10:12 meuprograma
¦¦¦

Os nove símbolos ¦rwxr-xr-x¦ são três blocos de três: ¦rwx¦ (o dono pode tudo), ¦r-x¦ (o grupo lê e executa) e ¦r-x¦ (os outros também). Um traço ¦-¦ é "sem essa permissão".

## O número mágico do chmod

Cada permissão vale um **bit**: r = 4, w = 2, x = 1. Some os de cada bloco e vira um dígito:

| Bloco | Conta | Dígito |
|---|---|---|
| ¦rwx¦ | 4+2+1 | **7** |
| ¦r-x¦ | 4+0+1 | **5** |
| ¦rw-¦ | 4+2+0 | **6** |
| ¦r--¦ | 4+0+0 | **4** |

Então ¦rwxr-xr-x¦ é **755**, e ¦chmod 755 meuprograma¦ aplica isso. O ¦644¦ (dono lê e escreve, os outros só leem) é o padrão dos arquivos comuns.

É a mesma ideia dos **bits e máscaras** que você viu no C: sete valores num único número.
`,
      r`
On a system with many users you have to decide **who may touch what**. On Unix every file has an **owner**, a **group** and three permissions for three kinds of people.

The three kinds of access:

- **r** (*read*): read the file (or list the folder)
- **w** (*write*): change it (or create and delete inside the folder)
- **x** (*execute*): run it as a program (or enter the folder)

And the three audiences: **owner**, **group** and **others**. Running ¦ls -l¦ you see something like this:

¦¦¦text
-rwxr-xr-x  1 ana  dev  8120 jan  3 10:12 myprogram
¦¦¦

The nine symbols ¦rwxr-xr-x¦ are three blocks of three: ¦rwx¦ (the owner can do everything), ¦r-x¦ (the group reads and executes) and ¦r-x¦ (others too). A dash ¦-¦ means "without that permission".

## The magic number of chmod

Each permission is worth a **bit**: r = 4, w = 2, x = 1. Add up each block and it becomes a digit:

| Block | Sum | Digit |
|---|---|---|
| ¦rwx¦ | 4+2+1 | **7** |
| ¦r-x¦ | 4+0+1 | **5** |
| ¦rw-¦ | 4+2+0 | **6** |
| ¦r--¦ | 4+0+0 | **4** |

So ¦rwxr-xr-x¦ is **755**, and ¦chmod 755 myprogram¦ applies it. ¦644¦ (the owner reads and writes, others only read) is the default for ordinary files.

It is the same idea as the **bits and masks** you saw in C: seven values in a single number.
`,
    ],
    [
      ["so-rwx", ["Permissões rwx", "rwx permissions"], ["Ler (r), escrever (w) e executar (x), definidos para o dono, o grupo e os outros.", "Read (r), write (w) and execute (x), set for the owner, the group and others."]],
      ["so-chmod", ["chmod", "chmod"], ["O comando que muda as permissões de um arquivo, em letras (u+x) ou em número (755).", "The command that changes a file's permissions, in letters (u+x) or in a number (755)."]],
      ["so-root", ["root (superusuário)", "root (superuser)"], ["O usuário com permissão para tudo no sistema. Usar com cuidado.", "The user with permission to do everything on the system. Use with care."]],
    ],
  ),
  quiz("bk-so-7-quiz", ["Quiz: arquivos e permissões", "Quiz: files and permissions"], [
    choice(["O que o inode guarda?", "What does the inode store?"], [["Tamanho, dono, permissões e onde estão os blocos", "Size, owner, permissions and where the blocks are"], ["O nome do arquivo", "The file's name"], ["O conteúdo do arquivo escrito em texto", "The file's content written as text"], ["A senha do usuário", "The user's password"]], 0, ["O nome fica na pasta, apontando para o inode.", "The name lives in the folder, pointing to the inode."]),
    choice(["Onde ficam, em geral, as configurações do sistema no Linux?", "Where are the system settings usually kept on Linux?"], ["/etc", "/tmp", "/dev", "/proc"], 0, ["Em arquivos de texto dentro de ¦/etc¦.", "In text files inside ¦/etc¦."]),
    choice(["O que significa ¦rw-r--r--¦?", "What does ¦rw-r--r--¦ mean?"], [["Dono lê e escreve; grupo e outros só leem", "Owner reads and writes; group and others only read"], ["Todos podem tudo", "Everyone can do everything"], ["Só o dono lê", "Only the owner reads"], ["Ninguém pode nada", "Nobody can do anything"]], 0, ["É o ¦644¦.", "It is ¦644¦."]),
    num(["Qual é o dígito do chmod para ¦rwx¦?", "What is the chmod digit for ¦rwx¦?"], 7, ["4 + 2 + 1.", "4 + 2 + 1."]),
    num(["Qual é o número do chmod para ¦rwxr-xr-x¦?", "What is the chmod number for ¦rwxr-xr-x¦?"], 755, ["7 (rwx), 5 (r-x), 5 (r-x).", "7 (rwx), 5 (r-x), 5 (r-x)."]),
  ], 24),
  prog(
    "bk-so-7-chmod",
    ["De número do chmod para rwx", "From chmod number to rwx"],
    36,
    [r`Leia ¦n¦ e depois ¦n¦ números de permissão com três dígitos (como ¦755¦ ou ¦640¦). Para cada um, mostre as nove letras do ¦ls -l¦, por exemplo ¦rwxr-xr-x¦. Cada dígito vale r=4, w=2, x=1.`, r`Read ¦n¦ and then ¦n¦ three-digit permission numbers (like ¦755¦ or ¦640¦). For each one, print the nine letters of ¦ls -l¦, for example ¦rwxr-xr-x¦. Each digit is worth r=4, w=2, x=1.`],
    ["Para cada dígito d: r se d >= 4; w se (d // 2) % 2 == 1; x se d % 2 == 1.", "For each digit d: r if d >= 4; w if (d // 2) % 2 == 1; x if d % 2 == 1."],
    [r`n = int(input())
for i in range(n):
    texto = input().strip()
    saida = ""
    for c in texto:
        d = int(c)
        # acrescente r ou -, w ou -, x ou - a saida
    print(saida)
`, r`n = int(input())
for i in range(n):
    texto = input().strip()
    saida = ""
    for c in texto:
        d = int(c)
        # append r or -, w or -, x or - to saida
    print(saida)
`],
    ["3\n755\n644\n700\n", "2\n777\n000\n", "3\n640\n111\n421\n"],
  ),
]);

/* ───────── capítulo 8: servidores ───────── */
export const so8 = mod("bk-so-c8", ["8. Servidores", "8. Servers"], [
  page(
    "bk-so-8-servidor",
    ["O que é um servidor", "What a server is"],
    [
      r`
Um **servidor** não é um tipo de máquina especial: é **um programa que espera pedidos** (e, por extensão, o computador onde ele roda). O programa que pede é o **cliente**. Quando você abre um site, seu navegador (cliente) pede a página a um servidor, que responde.

Na prática, os computadores usados como servidores costumam ficar ligados 24 horas, sem monitor, num lugar com energia e internet reforçadas (um *datacenter*), e você os controla de longe.

## Por que quase todos rodam Linux

- **Estabilidade**: servidores Linux ficam meses ligados sem precisar reiniciar.
- **Custo**: não tem licença por máquina; dá para ter mil servidores sem pagar mil licenças.
- **Controle**: tudo é configurável em arquivos de texto, e automatizável com scripts.
- **Leveza**: dá para rodar sem interface gráfica, gastando a memória só no que importa.
- **Ferramentas**: o mundo da programação para servidores nasceu em torno do Unix.

Existem servidores Windows (muito usados em empresas) e BSD (comuns em redes e armazenamento), mas a maior parte da internet, da nuvem e dos supercomputadores roda Linux.

## Como se entra num servidor: SSH

Sem tela nem teclado, você entra por **SSH** (*Secure Shell*): um terminal remoto, com tudo criptografado.

¦¦¦bash
ssh ana@servidor.exemplo.com
¦¦¦

Em vez de senha, quem trabalha a sério usa **chaves**: um par de arquivos (uma pública, que fica no servidor, e uma privada, que só você guarda). Quem tem a privada entra; ninguém consegue "adivinhar" uma chave como adivinha uma senha.

## Portas

Um servidor pode fazer várias coisas ao mesmo tempo. A **porta** (um número de 0 a 65535) diz a qual serviço o pedido se destina: ¦22¦ é o SSH, ¦80¦ é o HTTP (sites), ¦443¦ é o HTTPS (sites seguros). O IP é o "endereço do prédio" e a porta é o "número do apartamento".
`,
      r`
A **server** is not a special kind of machine: it is **a program that waits for requests** (and, by extension, the computer it runs on). The program that asks is the **client**. When you open a website, your browser (client) asks a server for the page, and it answers.

In practice, computers used as servers are usually on 24 hours a day, with no monitor, in a place with reinforced power and internet (a *datacenter*), and you control them remotely.

## Why almost all of them run Linux

- **Stability**: Linux servers stay up for months without needing a restart.
- **Cost**: no per-machine license; you can have a thousand servers without paying a thousand licenses.
- **Control**: everything is configurable in text files and can be automated with scripts.
- **Lightness**: it can run with no graphical interface, spending memory only on what matters.
- **Tools**: the world of server programming was born around Unix.

There are Windows servers (widely used in companies) and BSD ones (common in networking and storage), but most of the internet, the cloud and supercomputers run Linux.

## How you get into a server: SSH

With no screen or keyboard, you get in through **SSH** (*Secure Shell*): a remote terminal, fully encrypted.

¦¦¦bash
ssh ana@server.example.com
¦¦¦

Instead of a password, serious users rely on **keys**: a pair of files (a public one, which stays on the server, and a private one that only you keep). Whoever has the private one gets in; nobody can "guess" a key the way they guess a password.

## Ports

A server can do many things at once. The **port** (a number from 0 to 65535) says which service the request is for: ¦22¦ is SSH, ¦80¦ is HTTP (websites), ¦443¦ is HTTPS (secure websites). The IP is the "building's address" and the port is the "flat number".
`,
    ],
    [
      ["so-servidor", ["Servidor", "Server"], ["Um programa (ou o computador onde ele roda) que fica esperando pedidos de clientes e responde a eles.", "A program (or the computer it runs on) that waits for clients' requests and answers them."]],
      ["so-ssh", ["SSH", "SSH"], ["Terminal remoto criptografado, usado para controlar servidores de longe.", "An encrypted remote terminal, used to control servers from afar."]],
      ["so-porta", ["Porta", "Port"], ["Número (0 a 65535) que indica qual serviço de uma máquina deve receber o pedido: 22 SSH, 80 HTTP, 443 HTTPS.", "A number (0 to 65535) that says which service on a machine should receive the request: 22 SSH, 80 HTTP, 443 HTTPS."]],
      ["so-datacenter", ["Datacenter", "Datacenter"], ["Prédio cheio de servidores, com energia, refrigeração e internet reforçadas.", "A building full of servers, with reinforced power, cooling and internet."]],
    ],
  ),
  page(
    "bk-so-8-daemons",
    ["Daemons, systemd, logs e containers", "Daemons, systemd, logs and containers"],
    [
      r`
Um servidor tem programas que ficam rodando o tempo todo em segundo plano, sem ninguém na frente: o servidor de sites, o banco de dados, o relógio. No Unix são os **daemons** (por tradição, nomes que terminam em ¦d¦: ¦sshd¦, ¦httpd¦). No Windows, os **serviços**.

## Quem liga e vigia os daemons: o systemd

Na maioria das distros Linux quem inicia os daemons, reinicia os que caem e os liga na ordem certa é o **systemd**. Alguns comandos:

¦¦¦bash
systemctl status nginx     # está rodando?
systemctl restart nginx    # reinicia
systemctl enable nginx     # liga sozinho a cada boot
¦¦¦

## Logs: o diário do servidor

Cada daemon escreve o que faz num **log**, em geral dentro de ¦/var/log¦. É lá que você descobre por que algo falhou. Uma linha típica de servidor web:

¦¦¦text
203.0.113.7 GET /index.html 200
203.0.113.9 GET /sumiu.html 404
203.0.113.7 POST /login 500
¦¦¦

O último número é o **código de status**: 2xx deu certo, 4xx foi erro do cliente, 5xx foi erro do servidor. Com os pipes que você viu, contar erros vira uma linha: ¦grep " 500" access.log | wc -l¦.

## Containers: caixinhas isoladas

Instalar vários programas no mesmo servidor gera conflitos de versão. Um **container** é uma "caixinha" que leva o programa e tudo de que ele precisa, isolada das outras (a ideia vem das *jails* da BSD). Ele compartilha o kernel do servidor, então é muito mais leve que uma **máquina virtual**, que simula um computador inteiro. O **Docker** popularizou os containers.

## E a "nuvem"?

"Nuvem" é só **servidores de outra pessoa** que você aluga por hora, pela internet. A infraestrutura é a mesma: Linux, SSH, daemons e logs. Só que você não precisa comprar a máquina.
`,
      r`
A server has programs that stay running all the time in the background, with nobody in front: the web server, the database, the clock. On Unix they are **daemons** (by tradition, names ending in ¦d¦: ¦sshd¦, ¦httpd¦). On Windows, **services**.

## Who starts and watches daemons: systemd

On most Linux distros, the one that starts daemons, restarts those that crash and brings them up in the right order is **systemd**. A few commands:

¦¦¦bash
systemctl status nginx     # is it running?
systemctl restart nginx    # restart it
systemctl enable nginx     # start automatically at every boot
¦¦¦

## Logs: the server's diary

Every daemon writes what it does into a **log**, usually inside ¦/var/log¦. That is where you find out why something failed. A typical web server line:

¦¦¦text
203.0.113.7 GET /index.html 200
203.0.113.9 GET /gone.html 404
203.0.113.7 POST /login 500
¦¦¦

The last number is the **status code**: 2xx worked, 4xx was the client's mistake, 5xx was the server's mistake. With the pipes you saw, counting errors becomes one line: ¦grep " 500" access.log | wc -l¦.

## Containers: isolated little boxes

Installing several programs on the same server creates version conflicts. A **container** is a "little box" that carries the program and everything it needs, isolated from the others (the idea comes from BSD *jails*). It shares the server's kernel, so it is much lighter than a **virtual machine**, which simulates a whole computer. **Docker** made containers popular.

## And the "cloud"?

The "cloud" is just **someone else's servers** that you rent by the hour over the internet. The infrastructure is the same: Linux, SSH, daemons and logs. You just do not have to buy the machine.
`,
    ],
    [
      ["so-daemon", ["Daemon", "Daemon"], ["Programa que roda em segundo plano o tempo todo, sem interface, como o servidor de sites ou o banco de dados.", "A program that runs in the background all the time, with no interface, like the web server or the database."]],
      ["so-systemd", ["systemd", "systemd"], ["O gerenciador que inicia, vigia e reinicia os daemons na maioria das distribuições Linux.", "The manager that starts, watches and restarts daemons on most Linux distributions."]],
      ["so-log", ["Log", "Log"], ["O diário que um programa escreve com o que fez e com os erros que teve.", "The diary a program writes about what it did and the errors it had."]],
      ["so-container", ["Container", "Container"], ["Caixinha isolada que leva um programa e o que ele precisa, compartilhando o kernel do servidor.", "An isolated little box that carries a program and what it needs, sharing the server's kernel."]],
      ["so-vm", ["Máquina virtual", "Virtual machine"], ["Um computador inteiro simulado por software, com seu próprio sistema operacional.", "A whole computer simulated in software, with its own operating system."]],
      ["so-nuvem", ["Nuvem", "Cloud"], ["Servidores de terceiros que você aluga pela internet, por hora ou por uso.", "Third-party servers you rent over the internet, by the hour or by usage."]],
    ],
  ),
  quiz("bk-so-8-quiz", ["Quiz: servidores", "Quiz: servers"], [
    choice(["O que é, no fundo, um servidor?", "What is a server, at heart?"], [["Um programa que espera pedidos de clientes", "A program that waits for clients' requests"], ["Um computador sem processador", "A computer without a processor"], ["Um tipo de cabo", "A type of cable"], ["Um navegador mais rápido", "A faster browser"]], 0, ["O computador onde ele roda também costuma ser chamado assim.", "The computer it runs on is also usually called that."]),
    choice(["Qual protocolo você usa para controlar um servidor de longe, com segurança?", "Which protocol do you use to control a server remotely and safely?"], ["SSH", "HTTP", "FTP sem senha", "SMTP"], 0, ["Secure Shell: terminal remoto criptografado.", "Secure Shell: an encrypted remote terminal."]),
    choice(["Qual a porta padrão do HTTPS?", "What is the default HTTPS port?"], ["22", "80", "443", "3306"], 2, ["22 SSH, 80 HTTP, 443 HTTPS.", "22 SSH, 80 HTTP, 443 HTTPS."]),
    choice(["Um código de status 404 indica…", "A 404 status code indicates…"], [["Erro do cliente: o recurso não existe", "A client error: the resource does not exist"], ["Deu tudo certo", "Everything went fine"], ["Erro do servidor", "A server error"], ["Redirecionamento", "A redirect"]], 0, ["4xx é do lado do cliente; 5xx do servidor.", "4xx is on the client's side; 5xx on the server's."]),
    choice(["Qual a diferença principal entre container e máquina virtual?", "What is the main difference between a container and a virtual machine?"], [["O container compartilha o kernel e é mais leve", "The container shares the kernel and is lighter"], ["O container simula um computador inteiro", "The container simulates a whole computer"], ["A máquina virtual não tem sistema operacional", "The virtual machine has no operating system"], ["Não há diferença", "There is no difference"]], 0, ["A VM carrega um SO inteiro; o container não.", "A VM carries a whole OS; a container does not."]),
    choice(["Quem inicia e vigia os daemons na maioria das distros Linux?", "Who starts and watches daemons on most Linux distros?"], ["systemd", "gcc", "ssh", "bash"], 0, ["¦systemctl¦ é o comando dele.", "¦systemctl¦ is its command."]),
  ], 24),
  prog(
    "bk-so-8-log",
    ["Resumo de um log de servidor", "Server log summary"],
    55,
    [r`Leia ¦n¦ e depois ¦n¦ linhas de log no formato ¦MÉTODO caminho status¦ (ex.: ¦GET /index 200¦). Conte quantas respostas foram de cada classe e mostre três linhas: ¦2xx: a¦, ¦4xx: b¦ e ¦5xx: c¦. Depois, se houver pelo menos uma resposta 5xx, mostre ¦ALERTA¦; senão, ¦tudo bem¦. Códigos de outras classes (1xx, 3xx) não são contados.`, r`Read ¦n¦ and then ¦n¦ log lines in the format ¦METHOD path status¦ (e.g. ¦GET /index 200¦). Count how many responses were of each class and print three lines: ¦2xx: a¦, ¦4xx: b¦ and ¦5xx: c¦. Then, if there is at least one 5xx response, print ¦ALERTA¦; otherwise ¦tudo bem¦. Codes of other classes (1xx, 3xx) are not counted.`],
    ["O status é o terceiro pedaço da linha; a classe é status // 100.", "The status is the third piece of the line; the class is status // 100."],
    [r`n = int(input())
c2 = 0
c4 = 0
c5 = 0
for i in range(n):
    partes = input().split()
    status = int(partes[2])
    # conte na classe certa
print("2xx:", c2)
print("4xx:", c4)
print("5xx:", c5)
print("tudo bem")
`, r`n = int(input())
c2 = 0
c4 = 0
c5 = 0
for i in range(n):
    partes = input().split()
    status = int(partes[2])
    # count in the right class
print("2xx:", c2)
print("4xx:", c4)
print("5xx:", c5)
print("tudo bem")
`],
    ["5\nGET /index 200\nGET /sumiu 404\nPOST /login 500\nGET /css 304\nGET /api 201\n", "3\nGET / 200\nGET /a 200\nGET /b 204\n", "4\nGET /x 404\nGET /y 404\nPUT /z 403\nGET /w 503\n"],
  ),
]);

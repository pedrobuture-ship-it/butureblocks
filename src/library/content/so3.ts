import { choice, mod, num, page, prog, quiz, r } from "../h";

/* ───────── capítulo 3: BSD ───────── */
export const so3 = mod("bk-so-c3", ["3. BSD: o outro ramo do Unix", "3. BSD: the other branch of Unix"], [
  page(
    "bk-so-3-bsd",
    ["Berkeley e a licença que deixa tudo", "Berkeley and the license that lets you do anything"],
    [
      r`
Nos anos 1970 a Universidade da Califórnia, em **Berkeley**, recebeu o Unix e começou a melhorá-lo: acrescentou a rede (a pilha TCP/IP que a internet usou), um editor de texto famoso (¦vi¦) e muito mais. Esse conjunto de melhorias virou a **BSD** (*Berkeley Software Distribution*).

Quando a empresa dona do Unix reclamou, a BSD foi reescrita sem o código dela e liberada com uma **licença permissiva**: você pode usar, mudar e até vender, só precisa manter o aviso de quem criou. Isso é diferente da GPL (a licença do Linux), que exige que quem distribuir uma versão modificada também abra o código.

## Os filhos da BSD

| Sistema | Fama |
|---|---|
| **FreeBSD** | rápido e completo; roda servidores e consoles de videogame |
| **OpenBSD** | foco em **segurança**: o código é revisado linha a linha (e criou o SSH que todos usam) |
| **NetBSD** | "roda em qualquer coisa": de PCs a máquinas exóticas |
| **macOS e iOS** | usam partes da BSD por baixo do visual da Apple |

Uma curiosidade: quando você abre o terminal do Mac, está num sistema com sangue BSD, e os comandos se parecem com os do Linux porque os dois imitam o Unix.

## BSD é um sistema, não só um kernel

Uma diferença de cultura: no Linux, o kernel vem de um lado e o resto (ferramentas, bibliotecas) de outros. Na BSD, kernel, ferramentas básicas e documentação são **um projeto só**, desenvolvido junto. É por isso que um FreeBSD parece "mais arrumadinho".
`,
      r`
In the 1970s the University of California at **Berkeley** received Unix and began improving it: it added networking (the TCP/IP stack the internet used), a famous text editor (¦vi¦) and much more. That set of improvements became **BSD** (*Berkeley Software Distribution*).

When the company that owned Unix complained, BSD was rewritten without its code and released under a **permissive license**: you may use, change and even sell it; you only have to keep the creator's notice. This is different from the GPL (Linux's license), which requires anyone who distributes a modified version to open the code as well.

## BSD's children

| System | Known for |
|---|---|
| **FreeBSD** | fast and complete; runs servers and game consoles |
| **OpenBSD** | focus on **security**: code is reviewed line by line (and it created the SSH everybody uses) |
| **NetBSD** | "runs on anything": from PCs to exotic machines |
| **macOS and iOS** | use parts of BSD under Apple's looks |

A curiosity: when you open the terminal on a Mac you are on a system with BSD blood, and the commands look like Linux ones because both imitate Unix.

## BSD is a system, not just a kernel

A difference in culture: on Linux the kernel comes from one place and the rest (tools, libraries) from others. In BSD the kernel, the basic tools and the documentation are **one project**, developed together. That is why a FreeBSD feels "tidier".
`,
    ],
    [
      ["so-bsd", ["BSD", "BSD"], ["Família de sistemas Unix nascida em Berkeley: FreeBSD, OpenBSD e NetBSD. Kernel e ferramentas básicas são um projeto só.", "Family of Unix systems born in Berkeley: FreeBSD, OpenBSD and NetBSD. Kernel and basic tools are a single project."]],
      ["so-licenca", ["Licença permissiva", "Permissive license"], ["Licença de software que deixa usar, modificar e vender o código quase sem condições (como a da BSD e a MIT).", "A software license that lets you use, modify and sell the code with almost no conditions (like BSD's and MIT)."]],
      ["so-gpl", ["GPL", "GPL"], ["Licença que exige que versões modificadas distribuídas também tenham o código aberto. É a do kernel Linux.", "A license that requires distributed modified versions to also have open source code. It is the Linux kernel's."]],
    ],
  ),
  page(
    "bk-so-3-hoje",
    ["BSD no dia a dia", "BSD in everyday life"],
    [
      r`
Mesmo sem perceber, você usa BSD toda semana:

- O **PlayStation** roda um sistema derivado do FreeBSD.
- **Roteadores e firewalls** (como o pfSense e o OPNsense) usam FreeBSD por ser estável e seguro.
- O **macOS** tem o *Darwin*, um sistema de base com muito código BSD; o terminal do Mac vem daí.
- O **OpenSSH**, que você usa para entrar em servidores, nasceu no OpenBSD.

## Duas ideias que a BSD popularizou

- **Jails** (celas): isolar programas dentro de "caixinhas" no mesmo sistema, cada uma achando que é uma máquina inteira. É a avó dos *containers* que veremos no livro de Arquitetura.
- **ZFS**: um sistema de arquivos que confere a si mesmo para detectar dados corrompidos e tira "fotografias" instantâneas do disco.

## BSD ou Linux?

| | Linux | BSD |
|---|---|---|
| Licença | GPL | permissiva |
| Organização | kernel + muitas distros | um projeto por sistema |
| Hardware e programas | enorme variedade | menos opções, mais coerência |
| Onde mais aparece | servidores, celulares, nuvem | redes, armazenamento, consoles |

Não há "melhor". Há o que combina com o trabalho. E aprender um ajuda no outro: os comandos e a ideia são praticamente os mesmos.
`,
      r`
Without noticing, you use BSD every week:

- The **PlayStation** runs a system derived from FreeBSD.
- **Routers and firewalls** (such as pfSense and OPNsense) use FreeBSD because it is stable and secure.
- **macOS** has *Darwin*, a base system with a lot of BSD code; the Mac terminal comes from there.
- **OpenSSH**, which you use to log in to servers, was born in OpenBSD.

## Two ideas BSD popularised

- **Jails**: isolating programs inside "little boxes" on the same system, each thinking it is a whole machine. It is the grandmother of the *containers* we will see in the Architecture book.
- **ZFS**: a file system that checks itself to detect corrupted data and takes instant "photographs" of the disk.

## BSD or Linux?

| | Linux | BSD |
|---|---|---|
| License | GPL | permissive |
| Organisation | kernel + many distros | one project per system |
| Hardware and programs | huge variety | fewer options, more coherence |
| Where it shows up most | servers, phones, cloud | networking, storage, consoles |

There is no "better". There is what fits the job. And learning one helps with the other: the commands and the idea are practically the same.
`,
    ],
    [
      ["so-jail", ["Jail", "Jail"], ["Recurso da BSD que isola programas em \"caixinhas\" dentro do mesmo sistema. Inspirou os containers.", "A BSD feature that isolates programs in \"little boxes\" inside the same system. It inspired containers."]],
      ["so-zfs", ["ZFS", "ZFS"], ["Sistema de arquivos que verifica a integridade dos dados e permite fotografias instantâneas do disco.", "A file system that checks data integrity and allows instant snapshots of the disk."]],
    ],
  ),
  quiz("bk-so-3-quiz", ["Quiz: BSD", "Quiz: BSD"], [
    choice(["BSD vem de…", "BSD stands for…"], [["Berkeley Software Distribution", "Berkeley Software Distribution"], ["Basic System Disk", "Basic System Disk"], ["Binary Source Data", "Binary Source Data"], ["Big Secure Desktop", "Big Secure Desktop"]], 0, ["Foi a distribuição de melhorias do Unix feita na Universidade de Berkeley.", "It was the distribution of Unix improvements made at the University of Berkeley."]),
    choice(["Qual sistema BSD é famoso pelo foco em segurança?", "Which BSD system is famous for its focus on security?"], ["FreeBSD", "OpenBSD", "NetBSD", "macOS"], 1, ["O OpenBSD revisa o código com rigor e criou o OpenSSH.", "OpenBSD reviews its code rigorously and created OpenSSH."]),
    choice(["Qual a principal diferença entre a licença BSD e a GPL?", "What is the main difference between the BSD license and the GPL?"], [["A BSD é permissiva; a GPL exige abrir o código das versões distribuídas", "BSD is permissive; the GPL requires opening the code of distributed versions"], ["A BSD é paga", "BSD is paid"], ["A GPL proíbe o uso comercial", "The GPL forbids commercial use"], ["Não há diferença", "There is no difference"]], 0, ["Permissiva: faça quase tudo; GPL: compartilhe as modificações.", "Permissive: do almost anything; GPL: share your changes."]),
    choice(["Qual sistema que você pode ter em casa tem partes da BSD por baixo?", "Which system you may have at home has parts of BSD underneath?"], ["macOS", "Windows 3.1", "Android puro", "MS-DOS"], 0, ["O macOS usa componentes da BSD sob a interface da Apple.", "macOS uses BSD components under Apple's interface."]),
  ], 24),
]);

/* ───────── capítulo 4: Linux ───────── */
export const so4 = mod("bk-so-c4", ["4. Linux e as distribuições", "4. Linux and distributions"], [
  page(
    "bk-so-4-linux",
    ["Linus, o hobby que virou o mundo", "Linus, the hobby that took over the world"],
    [
      r`
Em 1991, um estudante finlandês chamado **Linus Torvalds** escreveu na internet: estava fazendo um sistema "só por hobby, nada grande e profissional como o GNU". Era um **kernel**, inspirado no Unix, que ele publicou com código aberto. Pessoas do mundo todo começaram a ajudar. Hoje esse kernel, o **Linux**, roda em celulares (o Android), servidores, roteadores, supercomputadores e carros.

## Linux é só o kernel

Repare: o Linux é **só o núcleo**. Para ter um sistema completo ainda faltam o terminal, os comandos (¦ls¦, ¦cp¦, ¦grep¦…), o compilador, as bibliotecas. A maior parte disso veio do projeto **GNU**, criado por Richard Stallman nos anos 1980 para ter um "Unix livre". Por isso alguns falam "GNU/Linux".

| Peça | Quem fornece |
|---|---|
| Kernel | Linux |
| Comandos básicos e o compilador GCC | projeto GNU |
| Interface gráfica | GNOME, KDE, Hyprland… |
| Navegador, editores, jogos | cada projeto do seu jeito |

## Código aberto e licença GPL

O kernel usa a **GPL**: qualquer um pode ler, estudar, modificar e redistribuir, desde que as versões modificadas continuem abertas. É o que faz milhares de empresas (rivais!) contribuírem para o mesmo kernel.
`,
      r`
In 1991, a Finnish student named **Linus Torvalds** wrote on the internet: he was making a system "just as a hobby, nothing big and professional like GNU". It was a **kernel**, inspired by Unix, which he published as open source. People from all over the world started helping. Today that kernel, **Linux**, runs on phones (Android), servers, routers, supercomputers and cars.

## Linux is only the kernel

Notice: Linux is **only the core**. For a complete system you still need the terminal, the commands (¦ls¦, ¦cp¦, ¦grep¦…), the compiler, the libraries. Most of that came from the **GNU** project, created by Richard Stallman in the 1980s to have a "free Unix". That is why some people say "GNU/Linux".

| Piece | Who provides it |
|---|---|
| Kernel | Linux |
| Basic commands and the GCC compiler | GNU project |
| Graphical interface | GNOME, KDE, Hyprland… |
| Browser, editors, games | each project in its own way |

## Open source and the GPL license

The kernel uses the **GPL**: anyone may read, study, modify and redistribute it, as long as modified versions stay open. That is what makes thousands of companies (rivals!) contribute to the same kernel.
`,
    ],
    [
      ["so-linux", ["Linux", "Linux"], ["O kernel criado por Linus Torvalds em 1991. Sozinho não é um sistema completo: precisa das ferramentas GNU e de outros programas.", "The kernel created by Linus Torvalds in 1991. Alone it is not a complete system: it needs the GNU tools and other programs."]],
      ["so-gnu", ["GNU", "GNU"], ["Projeto de software livre que forneceu os comandos básicos e o compilador GCC usados com o Linux.", "Free software project that provided the basic commands and the GCC compiler used with Linux."]],
      ["so-opensource", ["Código aberto", "Open source"], ["Software cujo código pode ser lido, estudado, modificado e compartilhado por qualquer pessoa.", "Software whose code can be read, studied, modified and shared by anyone."]],
    ],
  ),
  page(
    "bk-so-4-distros",
    ["Distribuições e pacotes", "Distributions and packages"],
    [
      r`
Como o Linux é só uma peça, alguém precisa **montar o quebra-cabeça**: escolher o kernel, as ferramentas, a interface e o instalador. Quem faz isso e entrega um sistema pronto é uma **distribuição** (ou *distro*).

| Distro | Estilo |
|---|---|
| **Debian** | estável e conservadora; base de muitas outras |
| **Ubuntu** | derivada do Debian, pensada para quem está começando |
| **Fedora** | traz novidades cedo; patrocinada pela Red Hat |
| **Arch** | você monta do seu jeito, sempre atualizada (é a base do Omarchy) |

## Gerenciador de pacotes

Em vez de baixar um instalador de cada site, o Linux tem uma **loja central** em texto. Um **pacote** é um programa empacotado com a lista do que ele precisa para funcionar (as *dependências*).

- Debian/Ubuntu: ¦apt install gcc¦ (pacotes ¦.deb¦)
- Fedora: ¦dnf install gcc¦ (pacotes ¦.rpm¦)
- Arch: ¦pacman -S gcc¦

Por isso o ButureBlocks é distribuído em três formatos: **.deb** para Debian e Ubuntu, **.rpm** para Fedora e **AppImage**, um arquivo único que roda em qualquer distro sem instalar. O pacote ¦.deb¦ até declara que depende do ¦gcc¦ e do ¦gdb¦: o gerenciador instala os dois junto.

## Qual escolher?

Para começar, Ubuntu ou Fedora. O programa que você escreve em C ou Python roda igual em todas, porque por baixo é o mesmo kernel.
`,
      r`
Since Linux is only one piece, someone has to **put the puzzle together**: pick the kernel, the tools, the interface and the installer. Whoever does that and ships a ready system is a **distribution** (or *distro*).

| Distro | Style |
|---|---|
| **Debian** | stable and conservative; the base of many others |
| **Ubuntu** | derived from Debian, aimed at beginners |
| **Fedora** | brings new things early; sponsored by Red Hat |
| **Arch** | you build it your way, always up to date (the base of Omarchy) |

## Package manager

Instead of downloading an installer from each website, Linux has a **central store** in text mode. A **package** is a program bundled with the list of what it needs to work (the *dependencies*).

- Debian/Ubuntu: ¦apt install gcc¦ (¦.deb¦ packages)
- Fedora: ¦dnf install gcc¦ (¦.rpm¦ packages)
- Arch: ¦pacman -S gcc¦

That is why ButureBlocks is distributed in three formats: **.deb** for Debian and Ubuntu, **.rpm** for Fedora and **AppImage**, a single file that runs on any distro without installing. The ¦.deb¦ even declares that it depends on ¦gcc¦ and ¦gdb¦: the manager installs both along with it.

## Which one to pick?

To start, Ubuntu or Fedora. The program you write in C or Python runs the same on all of them, because underneath it is the same kernel.
`,
    ],
    [
      ["so-distro", ["Distribuição (distro)", "Distribution (distro)"], ["Um sistema Linux pronto: kernel mais ferramentas, interface e instalador, montados por um grupo ou empresa.", "A ready Linux system: kernel plus tools, interface and installer, put together by a group or company."]],
      ["so-pacote", ["Pacote", "Package"], ["Um programa empacotado junto com a lista do que ele precisa, para o gerenciador de pacotes instalar tudo sozinho.", "A program bundled with the list of what it needs, so the package manager installs everything by itself."]],
      ["so-dependencia", ["Dependência", "Dependency"], ["Algo de que um programa precisa para funcionar, como uma biblioteca ou outro programa.", "Something a program needs in order to work, such as a library or another program."]],
    ],
  ),
  quiz("bk-so-4-quiz", ["Quiz: Linux", "Quiz: Linux"], [
    choice(["O que o Linux é, tecnicamente?", "What is Linux, technically?"], [["Um kernel", "A kernel"], ["Um sistema completo com interface", "A complete system with an interface"], ["Um navegador", "A browser"], ["Um compilador", "A compiler"]], 0, ["Linux é o núcleo; as distribuições o juntam com o resto.", "Linux is the core; distributions combine it with the rest."]),
    choice(["Quem criou o kernel Linux, em 1991?", "Who created the Linux kernel, in 1991?"], ["Dennis Ritchie", "Linus Torvalds", "Bill Gates", "Ken Thompson"], 1, ["Linus Torvalds, então estudante na Finlândia.", "Linus Torvalds, then a student in Finland."]),
    choice(["Qual formato de pacote é usado por Debian e Ubuntu?", "Which package format do Debian and Ubuntu use?"], [".deb", ".rpm", ".exe", ".dmg"], 0, ["¦.deb¦ (Debian/Ubuntu) e ¦.rpm¦ (Fedora).", "¦.deb¦ (Debian/Ubuntu) and ¦.rpm¦ (Fedora)."]),
    choice(["Para que serve um gerenciador de pacotes?", "What is a package manager for?"], [["Instalar programas e as dependências deles a partir de um repositório", "Installing programs and their dependencies from a repository"], ["Compactar fotos", "Compressing photos"], ["Escolher o papel de parede", "Choosing the wallpaper"], ["Medir a velocidade da internet", "Measuring internet speed"]], 0, ["Ele resolve e instala tudo o que o programa precisa.", "It resolves and installs everything the program needs."]),
    num(["Em quantos formatos o ButureBlocks é distribuído para Linux (contando .deb, .rpm e AppImage)?", "In how many formats is ButureBlocks distributed for Linux (counting .deb, .rpm and AppImage)?"], 3, ["Um por família de distros, mais o AppImage que roda em todas.", "One per distro family, plus the AppImage that runs on all of them."]),
  ], 24),
  prog(
    "bk-so-4-kernel",
    ["Qual kernel é mais novo?", "Which kernel is newer?"],
    36,
    [r`Versões do kernel aparecem como ¦6.8.0-45-generic¦: os três primeiros números (maior.menor.correção) mandam; o que vem depois do traço é só o nome da distro. Leia ¦n¦ e depois ¦n¦ pares de versões (duas linhas cada: a primeira e a segunda). Para cada par mostre ¦a¦ se a primeira é mais nova, ¦b¦ se a segunda é mais nova, ou ¦igual¦.`, r`Kernel versions look like ¦6.8.0-45-generic¦: the first three numbers (major.minor.patch) rule; whatever follows the dash is just the distro's label. Read ¦n¦ and then ¦n¦ pairs of versions (two lines each: the first and the second). For each pair print ¦a¦ if the first is newer, ¦b¦ if the second is newer, or ¦igual¦.`],
    ["Corte no primeiro \"-\", separe por \".\" e compare os números um a um (não os textos!). O tradutor só compara listas com == e !=.", "Cut at the first \"-\", split by \".\" and compare the numbers one by one (not the strings!). The translator only compares lists with == and !=."],
    [r`def partes(v: str) -> list[int]:
    # devolva [maior, menor, correcao] como inteiros
    return [0, 0, 0]


n = int(input())
for i in range(n):
    a = partes(input())
    b = partes(input())
    print("igual")
`, r`def partes(v: str) -> list[int]:
    # return [major, minor, patch] as integers
    return [0, 0, 0]


n = int(input())
for i in range(n):
    a = partes(input())
    b = partes(input())
    print("igual")
`],
    ["3\n6.8.0-45-generic\n6.10.2\n5.15.0-91\n5.15.0-60\n6.1.9\n6.1.10\n", "2\n6.10.0\n6.9.12-arch1\n4.19.0\n4.19.0-lts\n", "1\n6.9.1\n6.9.1\n"],
  ),
]);

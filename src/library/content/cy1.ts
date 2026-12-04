import { choice, mod, num, order, page, prog, quiz, r } from "../h";

/* ───────── capítulo 1: hacking ético, lei e laboratório ───────── */
export const cy1 = mod("bk-cy-c1", ["1. Hacking ético, lei e laboratório", "1. Ethical hacking, law and the lab"], [
  page(
    "bk-cy-1-etica",
    ["Invadir com permissão", "Breaking in with permission"],
    [
      r`
**Cibersegurança** é proteger sistemas, redes e dados contra uso, acesso ou dano indevidos. Quase tudo no campo cabe em três palavras, a **tríade CIA**:

| Letra | Propriedade | Pergunta |
|---|---|---|
| **C** | Confidencialidade | Só quem deve vê, vê? |
| **I** | Integridade | Os dados podem ter sido alterados sem ninguém perceber? |
| **A** | Disponibilidade | O sistema está no ar quando precisam dele? |

Um vazamento de senhas fere a confidencialidade; alguém mudar o valor de um boleto fere a integridade; um ataque que derruba o site (ou um *ransomware*) fere a disponibilidade.

## Os chapéus

- **Chapéu branco** (*white hat*): ataca **com autorização** para achar falhas antes dos criminosos. É o que este livro ensina.
- **Chapéu preto** (*black hat*): ataca por lucro, vingança ou diversão, sem permissão. É crime.
- **Chapéu cinza** (*gray hat*): invade sem autorização, mas "sem más intenções". **Continua sendo crime**: a intenção não apaga a falta de permissão.

Dentro das empresas, os times têm cores: o **red team** simula atacantes, o **blue team** defende e detecta, e o **purple team** junta os dois para um aprender com o outro.

## As fases de um teste de invasão (pentest)

1. **Reconhecimento**: descobrir o que existe sobre o alvo.
2. **Varredura e enumeração**: achar máquinas, portas e serviços.
3. **Exploração**: provar que uma falha pode ser usada.
4. **Pós-exploração**: medir o estrago possível (e parar aí).
5. **Relatório**: contar o que foi achado e como consertar. **É o entregável que o cliente paga.**

Os capítulos deste livro seguem essas fases, contra uma empresa **fictícia**, a Padaria Pão Quente.

## A lei

No Brasil, invadir dispositivo alheio é crime previsto no **art. 154-A do Código Penal** (incluído pela **Lei 12.737/2012**, a "Lei Carolina Dieckmann", e endurecido pela Lei 14.155/2021). Também valem o **Marco Civil da Internet** (Lei 12.965/2014) e a **LGPD** (Lei 13.709/2018), que trata de dados pessoais.

O que separa um profissional de um criminoso é um papel:

- **Autorização por escrito** de quem tem poder para dá-la;
- **Escopo**: lista exata de IPs, domínios e sistemas que podem ser testados, e o que está **proibido** (por exemplo, derrubar o servidor);
- **Regras de engajamento**: horários, contatos de emergência, o que fazer ao achar dados pessoais.

Testar **um IP fora do escopo é invasão**, mesmo que ele "pareça" do cliente. Quem acha uma falha por conta própria pode procurar programas de **bug bounty** (a empresa convida e paga) ou usar a **divulgação responsável**: avisar o dono em privado, sem acessar dados e sem publicar antes do conserto.
`,
      r`
**Cybersecurity** is protecting systems, networks and data against improper use, access or damage. Almost everything in the field fits in three words, the **CIA triad**:

| Letter | Property | Question |
|---|---|---|
| **C** | Confidentiality | Do only the right people see it? |
| **I** | Integrity | Could the data have been changed without anyone noticing? |
| **A** | Availability | Is the system up when people need it? |

A password leak hurts confidentiality; someone changing the amount on an invoice hurts integrity; an attack that takes the site down (or *ransomware*) hurts availability.

## The hats

- **White hat**: attacks **with permission** to find flaws before criminals do. This is what this book teaches.
- **Black hat**: attacks for profit, revenge or fun, without permission. It is a crime.
- **Gray hat**: breaks in without permission but "with no bad intent". **It is still a crime**: intent does not erase the lack of permission.

Inside companies, teams have colours: the **red team** simulates attackers, the **blue team** defends and detects, and the **purple team** joins the two so each learns from the other.

## The phases of a penetration test (pentest)

1. **Reconnaissance**: find out what exists about the target.
2. **Scanning and enumeration**: find machines, ports and services.
3. **Exploitation**: prove that a flaw can be used.
4. **Post-exploitation**: measure the possible damage (and stop there).
5. **Report**: say what was found and how to fix it. **It is the deliverable the customer pays for.**

The chapters of this book follow these phases, against a **fictional** company, Padaria Pão Quente (the “Hot Loaf Bakery”).

## The law

In Brazil, breaking into someone else's device is a crime under **article 154-A of the Penal Code** (added by **Law 12,737/2012**, the “Carolina Dieckmann Law”, and made harsher by Law 14,155/2021). The **Marco Civil da Internet** (Law 12,965/2014) and the **LGPD** (Law 13,709/2018, on personal data) also apply. Other countries have their own laws, and they are just as firm.

What separates a professional from a criminal is a piece of paper:

- **Written authorisation** from someone with the power to give it;
- **Scope**: the exact list of IPs, domains and systems that may be tested, and what is **forbidden** (for example, taking the server down);
- **Rules of engagement**: hours, emergency contacts, what to do on finding personal data.

Testing **one IP outside the scope is intrusion**, even if it “looks” like the customer's. Someone who finds a flaw on their own can look for **bug bounty** programmes (the company invites and pays) or use **responsible disclosure**: tell the owner in private, without accessing data and without publishing before it is fixed.
`,
    ],
    [
      ["cy-cia", ["Tríade CIA", "CIA triad"], ["Confidencialidade, integridade e disponibilidade: as três propriedades que a segurança protege.", "Confidentiality, integrity and availability: the three properties security protects."]],
      ["cy-pentest", ["Pentest (teste de invasão)", "Pentest (penetration test)"], ["Ataque simulado e autorizado, com escopo definido, que termina num relatório de falhas e correções.", "A simulated, authorised attack with a defined scope that ends in a report of flaws and fixes."]],
      ["cy-escopo", ["Escopo", "Scope"], ["A lista do que pode (e do que não pode) ser testado num pentest. Fora do escopo é invasão.", "The list of what may (and may not) be tested in a pentest. Outside the scope is intrusion."]],
      ["cy-chapeus", ["Chapéu branco, cinza e preto", "White, gray and black hat"], ["Quem ataca com permissão, sem permissão mas sem má intenção, e sem permissão com intenção criminosa. Só o primeiro é legal.", "Who attacks with permission, without permission but without ill intent, and without permission with criminal intent. Only the first is legal."]],
      ["cy-redblue", ["Red team, blue team e purple team", "Red team, blue team and purple team"], ["Red simula o atacante, blue defende e detecta, purple faz os dois aprenderem juntos.", "Red simulates the attacker, blue defends and detects, purple makes the two learn together."]],
      ["cy-bounty", ["Bug bounty e divulgação responsável", "Bug bounty and responsible disclosure"], ["Bug bounty: a empresa paga por falhas achadas dentro das regras. Divulgação responsável: avisar o dono em privado antes de publicar.", "Bug bounty: the company pays for flaws found within the rules. Responsible disclosure: telling the owner in private before publishing."]],
    ],
  ),
  page(
    "bk-cy-1-lab",
    ["Seu laboratório e a Padaria Pão Quente", "Your lab and Padaria Pão Quente"],
    [
      r`
Para praticar **sem cometer crime** e **sem quebrar nada de ninguém**, monte um laboratório isolado no seu próprio computador.

## As peças

- **Máquina virtual (VM)**: um computador "de mentira" dentro do seu, criado com **VirtualBox** ou **VMware**. Você pode apagar, restaurar e errar à vontade.
- **Kali Linux**: distribuição baseada em Debian, mantida pela Offensive Security, que já traz centenas de ferramentas de segurança instaladas. Existe como imagem de VM pronta. Não é um sistema "para o dia a dia": é uma caixa de ferramentas.
- **Alvos de propósito vulneráveis**, feitos para treinar:
  - **Metasploitable 2**: um Linux cheio de serviços falhos de propósito;
  - **DVWA** (*Damn Vulnerable Web Application*): um site com falhas web em níveis de dificuldade;
  - **OWASP Juice Shop** e **WebGoat**: aplicações web modernas, com desafios;
- **Rede isolada**: as VMs ficam numa rede **só-anfitrião** (*host-only*) ou rede interna, **sem rota para a internet**. Assim, nada do que você ataca (nem do que ataca você) sai do seu computador.

Use **snapshots** (fotos do estado da VM) antes de cada experimento: errou, volta ao ponto anterior em segundos.

¦¦¦text
  seu computador (anfitrião)
  ┌──────────────────────────────────────────┐
  │  rede host-only  10.10.0.0/24            │
  │   ┌─────────┐   ┌────────────────┐       │
  │   │  Kali   │──▶│ Metasploitable │       │
  │   │ .0.10   │   │   .0.5         │       │
  │   └─────────┘   └────────────────┘       │
  └──────────────────────────────────────────┘
        sem rota para a internet
¦¦¦

## Onde treinar além do seu laboratório

**TryHackMe**, **Hack The Box**, **picoCTF** e **OverTheWire** (comece pelo jogo *Bandit*) oferecem máquinas e desafios **legais** para atacar. As competições de captura de bandeira (**CTF**, *Capture The Flag*) funcionam assim: cada falha encontrada rende um texto secreto, a "bandeira", que vale pontos.

## O caso da Padaria

No resto do livro você é a pessoa contratada para testar a **Padaria Pão Quente**, que tem um site de pedidos, um servidor antigo de arquivos e um Wi-Fi no balcão. O contrato diz:

- domínio no escopo: ¦padaria.example¦ (um domínio reservado para exemplos, que não existe de verdade);
- rede interna no escopo: ¦10.10.0.0/24¦ (faixa privada);
- **proibido**: derrubar serviços, ler dados pessoais de clientes e testar o que não está na lista.

**Regra de ouro do livro:** tudo o que você vê aqui é para **o seu laboratório** ou para um alvo com **permissão por escrito**. Nunca aponte uma ferramenta para uma rede ou site que você não tem autorização para testar.
`,
      r`
To practise **without committing a crime** and **without breaking anyone's things**, build an isolated lab on your own computer.

## The pieces

- **Virtual machine (VM)**: a “pretend” computer inside yours, created with **VirtualBox** or **VMware**. You can delete, restore and make mistakes freely.
- **Kali Linux**: a Debian-based distribution maintained by Offensive Security that comes with hundreds of security tools installed. It is available as a ready-made VM image. It is not an “everyday” system: it is a toolbox.
- **Deliberately vulnerable targets**, built for training:
  - **Metasploitable 2**: a Linux full of purposely flawed services;
  - **DVWA** (*Damn Vulnerable Web Application*): a website with web flaws at several difficulty levels;
  - **OWASP Juice Shop** and **WebGoat**: modern web applications with challenges;
- **Isolated network**: the VMs sit on a **host-only** or internal network, **with no route to the internet**. That way nothing you attack (or that attacks you) leaves your computer.

Use **snapshots** (photos of the VM's state) before each experiment: made a mistake, go back in seconds.

¦¦¦text
  your computer (host)
  ┌──────────────────────────────────────────┐
  │  host-only network  10.10.0.0/24         │
  │   ┌─────────┐   ┌────────────────┐       │
  │   │  Kali   │──▶│ Metasploitable │       │
  │   │ .0.10   │   │   .0.5         │       │
  │   └─────────┘   └────────────────┘       │
  └──────────────────────────────────────────┘
        no route to the internet
¦¦¦

## Where to practise beyond your lab

**TryHackMe**, **Hack The Box**, **picoCTF** and **OverTheWire** (start with the *Bandit* game) offer **legal** machines and challenges to attack. Capture-the-flag (**CTF**) competitions work like this: each flaw found yields a secret text, the “flag”, worth points.

## The Padaria case

For the rest of the book you are the person hired to test **Padaria Pão Quente**, which has an ordering website, an old file server and Wi-Fi at the counter. The contract says:

- domain in scope: ¦padaria.example¦ (a domain reserved for examples, which does not really exist);
- internal network in scope: ¦10.10.0.0/24¦ (a private range);
- **forbidden**: taking services down, reading customers' personal data and testing anything not on the list.

**The book's golden rule:** everything you see here is for **your lab** or for a target with **written permission**. Never point a tool at a network or site you are not authorised to test.
`,
    ],
    [
      ["cy-vm", ["Máquina virtual", "Virtual machine"], ["Computador simulado dentro de outro, ótimo para treinar porque pode ser restaurado a qualquer momento.", "A simulated computer inside another, great for practice because it can be restored at any time."]],
      ["cy-kali", ["Kali Linux", "Kali Linux"], ["Distribuição Linux baseada em Debian que já vem com centenas de ferramentas de segurança.", "A Debian-based Linux distribution that ships with hundreds of security tools."]],
      ["cy-hostonly", ["Rede host-only", "Host-only network"], ["Rede virtual que liga só o anfitrião e as VMs, sem acesso à internet: o lugar seguro para atacar alvos de treino.", "A virtual network linking only the host and the VMs, with no internet access: the safe place to attack practice targets."]],
      ["cy-snapshot", ["Snapshot", "Snapshot"], ["Foto do estado de uma VM, para voltar a ele depois de um experimento.", "A photo of a VM's state, to go back to it after an experiment."]],
      ["cy-ctf", ["CTF (captura de bandeira)", "CTF (capture the flag)"], ["Competição em que cada falha achada rende uma 'bandeira' (texto secreto) que vale pontos.", "A competition where each flaw found yields a “flag” (secret text) worth points."]],
      ["cy-vulnalvo", ["Alvo vulnerável de propósito", "Deliberately vulnerable target"], ["Sistema criado com falhas conhecidas para treino, como Metasploitable, DVWA e Juice Shop.", "A system built with known flaws for practice, like Metasploitable, DVWA and Juice Shop."]],
    ],
  ),
  prog(
    "bk-cy-1-escopo",
    ["Dentro ou fora do escopo?", "In scope or out of scope?"],
    45,
    [
      r`O contrato lista as redes autorizadas em notação CIDR. Leia ¦n¦, depois ¦n¦ linhas ¦rede/prefixo¦ (o escopo), depois ¦m¦ e depois ¦m¦ linhas com um IP alvo. Para cada alvo imprima ¦IP: IN¦ se ele estiver dentro de **alguma** rede do escopo, ou ¦IP: OUT¦ se estiver fora.\n\nUm IP pertence a ¦a.b.c.d/p¦ quando está entre o endereço de rede e o último endereço do bloco (o bloco tem ¦2^(32-p)¦ endereços). Exemplo: ¦10.10.0.200¦ está em ¦10.10.0.0/24¦, mas ¦10.10.1.5¦ não.`,
      r`The contract lists the authorised networks in CIDR notation. Read ¦n¦, then ¦n¦ lines ¦network/prefix¦ (the scope), then ¦m¦ and then ¦m¦ lines with a target IP. For each target print ¦IP: IN¦ if it is inside **any** network of the scope, or ¦IP: OUT¦ if it is outside.\n\nAn IP belongs to ¦a.b.c.d/p¦ when it lies between the network address and the last address of the block (the block has ¦2^(32-p)¦ addresses). Example: ¦10.10.0.200¦ is in ¦10.10.0.0/24¦, but ¦10.10.1.5¦ is not.`,
    ],
    ["Converta cada IP para um inteiro (a*16777216 + b*65536 + c*256 + d). O início do bloco é ip // bloco * bloco. Dentro: início <= ip < início + bloco.", "Convert each IP to an integer (a*16777216 + b*65536 + c*256 + d). The block start is ip // block * block. Inside: start <= ip < start + block."],
    [
      r`def numero(texto: str) -> int:
    p = texto.split(".")
    return int(p[0]) * 16777216 + int(p[1]) * 65536 + int(p[2]) * 256 + int(p[3])


n = int(input())
redes: list[int] = []
blocos: list[int] = []
for i in range(n):
    texto = input().strip()
    prefixo = int(texto.split("/")[1])
    bloco = 1
    for j in range(32 - prefixo):
        bloco = bloco * 2
    # guarde o início da rede (ip // bloco * bloco) e o tamanho do bloco
m = int(input())
for i in range(m):
    alvo = input().strip()
    ip = numero(alvo)
    dentro = False
    # marque dentro = True se o ip estiver em alguma rede do escopo
    if dentro:
        print(alvo + ": IN")
    else:
        print(alvo + ": OUT")
`,
      r`def numero(texto: str) -> int:
    p = texto.split(".")
    return int(p[0]) * 16777216 + int(p[1]) * 65536 + int(p[2]) * 256 + int(p[3])


n = int(input())
redes: list[int] = []
blocos: list[int] = []
for i in range(n):
    texto = input().strip()
    prefixo = int(texto.split("/")[1])
    bloco = 1
    for j in range(32 - prefixo):
        bloco = bloco * 2
    # store the network start (ip // block * block) and the block size
m = int(input())
for i in range(m):
    alvo = input().strip()
    ip = numero(alvo)
    dentro = False
    # set dentro = True if the ip is in any network of the scope
    if dentro:
        print(alvo + ": IN")
    else:
        print(alvo + ": OUT")
`,
    ],
    ["2\n10.10.0.0/24\n192.168.50.0/30\n5\n10.10.0.5\n10.10.0.255\n10.10.1.5\n192.168.50.3\n192.168.50.4\n", "1\n10.0.0.0/8\n3\n10.200.3.4\n11.0.0.1\n9.255.255.255\n", "3\n172.16.0.0/12\n10.10.0.0/28\n203.0.113.8/29\n6\n172.31.255.255\n172.32.0.0\n10.10.0.15\n10.10.0.16\n203.0.113.15\n203.0.113.16\n"],
  ),
  quiz("bk-cy-1-quiz", ["Quiz: ética, lei e laboratório", "Quiz: ethics, law and the lab"], [
    choice(["Qual destas situações é um teste de invasão legítimo?", "Which of these is a legitimate penetration test?"], [["Um contrato assinado, com escopo e regras definidos", "A signed contract with a defined scope and rules"], ["Testar o Wi-Fi do vizinho “só para ver”", "Testing the neighbour's Wi-Fi “just to see”"], ["Escanear o site de um banco para estudar", "Scanning a bank's site to study"], ["Entrar na rede da escola sem avisar ninguém", "Getting onto the school network without telling anyone"]], 0, ["Autorização por escrito e escopo definido são o que torna o teste legal.", "Written authorisation and a defined scope are what make the test legal."]),
    choice(["Na tríade CIA, a letra “I” protege…", "In the CIA triad, the letter “I” protects…"], [["A integridade: os dados não são alterados sem permissão", "Integrity: data is not changed without permission"], ["A identidade do usuário", "The user's identity"], ["A velocidade da internet", "Internet speed"], ["A impressão de documentos", "Document printing"]], 0, ["Integridade é a garantia de que os dados não foram alterados indevidamente.", "Integrity is the guarantee that data has not been improperly changed."]),
    choice(["Um chapéu cinza invade um sistema “sem más intenções”. Isso é…", "A gray hat breaks into a system “with no bad intent”. That is…"], [["Crime, porque faltou autorização", "A crime, because there was no authorisation"], ["Legal, porque a intenção era boa", "Legal, because the intent was good"], ["Legal, se avisar depois", "Legal, if they tell afterwards"], ["Permitido em fins de semana", "Allowed at weekends"]], 0, ["A boa intenção não substitui a permissão.", "Good intent does not replace permission."]),
    choice(["Você acha uma falha num site que não é seu. A melhor atitude é…", "You find a flaw on a site that is not yours. The best course is…"], [["Avisar o dono em privado, sem acessar dados (divulgação responsável)", "Telling the owner in private, without accessing data (responsible disclosure)"], ["Baixar os dados para provar", "Downloading the data to prove it"], ["Publicar na internet para pressionar", "Publishing it online to apply pressure"], ["Vender a falha", "Selling the flaw"]], 0, ["Divulgação responsável: avisar em privado e esperar o conserto.", "Responsible disclosure: tell in private and wait for the fix."]),
    num(["Quantos endereços tem um bloco ¦/28¦?", "How many addresses does a ¦/28¦ block have?"], 16, ["2^(32-28) = 2^4 = 16 endereços.", "2^(32-28) = 2^4 = 16 addresses."]),
    order(["Ponha as fases de um pentest na ordem:", "Put the phases of a pentest in order:"], [["Reconhecimento", "Reconnaissance"], ["Varredura e enumeração", "Scanning and enumeration"], ["Exploração", "Exploitation"], ["Pós-exploração", "Post-exploitation"], ["Relatório", "Report"]], ["O relatório fecha o trabalho: é o que o cliente recebe.", "The report closes the work: it is what the customer receives."]),
  ], 28),
]);

/* ───────── capítulo 2: Linux para quem faz segurança ───────── */
export const cy2 = mod("bk-cy-c2", ["2. Linux para quem faz segurança", "2. Linux for security people"], [
  page(
    "bk-cy-2-kali",
    ["O Kali por dentro e a linha de comando", "Kali inside out and the command line"],
    [
      r`
O Kali é um **Debian** por baixo: tudo o que você aprendeu em *Sistemas Operacionais* vale aqui (processos, arquivos, permissões). A diferença é o **menu de ferramentas**, organizado por fase de ataque:

| Categoria do menu | Exemplos |
|---|---|
| Coleta de informações | ¦nmap¦, ¦theHarvester¦, ¦recon-ng¦, ¦dnsenum¦ |
| Análise de vulnerabilidades | ¦nikto¦, ¦openvas¦, ¦sqlmap¦ |
| Aplicações web | ¦burpsuite¦, ¦gobuster¦, ¦wpscan¦, ¦zaproxy¦ |
| Ataques a senhas | ¦john¦, ¦hashcat¦, ¦hydra¦ |
| Wi-Fi | ¦aircrack-ng¦, ¦kismet¦ |
| Exploração | ¦metasploit-framework¦, ¦searchsploit¦ |
| Sniffing e spoofing | ¦wireshark¦, ¦tcpdump¦, ¦bettercap¦ |
| Pós-exploração e forense | ¦mimikatz¦ (Windows), ¦autopsy¦ |

Desde 2020 o Kali **não usa mais o usuário root por padrão**: você entra como ¦kali¦ e usa ¦sudo¦ quando precisa de privilégios. Para instalar e atualizar:

¦¦¦bash
sudo apt update
sudo apt full-upgrade
sudo apt install gobuster
¦¦¦

## A linha de comando é a ferramenta principal

Quase tudo se resolve **encadeando programas pequenos com pipes** (¦|¦), a filosofia Unix:

¦¦¦bash
# quem mais errou a senha do SSH? (defesa)
grep "Failed password" /var/log/auth.log | awk '{print $11}' | sort | uniq -c | sort -rn | head
¦¦¦

- ¦grep¦ filtra linhas; ¦awk¦ (ou ¦cut¦) pega uma coluna;
- ¦sort¦ ordena e ¦uniq -c¦ conta repetidos;
- ¦>¦ grava a saída num arquivo, ¦>>¦ acrescenta, ¦tee¦ mostra e grava;
- ¦man comando¦ e ¦comando --help¦ explicam qualquer ferramenta.

Aprender a ler a saída de um comando é **mais importante** que decorar opções. Em todo capítulo você verá o comando, a saída e o que cada coluna quer dizer.
`,
      r`
Kali is **Debian** underneath: everything you learned in *Operating Systems* applies here (processes, files, permissions). The difference is the **tools menu**, organised by attack phase:

| Menu category | Examples |
|---|---|
| Information gathering | ¦nmap¦, ¦theHarvester¦, ¦recon-ng¦, ¦dnsenum¦ |
| Vulnerability analysis | ¦nikto¦, ¦openvas¦, ¦sqlmap¦ |
| Web applications | ¦burpsuite¦, ¦gobuster¦, ¦wpscan¦, ¦zaproxy¦ |
| Password attacks | ¦john¦, ¦hashcat¦, ¦hydra¦ |
| Wi-Fi | ¦aircrack-ng¦, ¦kismet¦ |
| Exploitation | ¦metasploit-framework¦, ¦searchsploit¦ |
| Sniffing and spoofing | ¦wireshark¦, ¦tcpdump¦, ¦bettercap¦ |
| Post-exploitation and forensics | ¦mimikatz¦ (Windows), ¦autopsy¦ |

Since 2020 Kali **no longer uses the root user by default**: you log in as ¦kali¦ and use ¦sudo¦ when you need privileges. To install and update:

¦¦¦bash
sudo apt update
sudo apt full-upgrade
sudo apt install gobuster
¦¦¦

## The command line is the main tool

Almost everything is solved by **chaining small programs with pipes** (¦|¦), the Unix philosophy:

¦¦¦bash
# who failed the SSH password most? (defence)
grep "Failed password" /var/log/auth.log | awk '{print $11}' | sort | uniq -c | sort -rn | head
¦¦¦

- ¦grep¦ filters lines; ¦awk¦ (or ¦cut¦) picks a column;
- ¦sort¦ sorts and ¦uniq -c¦ counts repeats;
- ¦>¦ writes the output to a file, ¦>>¦ appends, ¦tee¦ shows and writes;
- ¦man command¦ and ¦command --help¦ explain any tool.

Learning to read a command's output is **more important** than memorising options. In every chapter you will see the command, the output and what each column means.
`,
    ],
    [
      ["cy-sudo", ["sudo", "sudo"], ["Comando que executa uma ação com privilégios de administrador, sem entrar como root.", "A command that runs an action with administrator privileges without logging in as root."]],
      ["cy-apt", ["apt", "apt"], ["Gerenciador de pacotes do Debian/Kali: instala, atualiza e remove programas.", "The Debian/Kali package manager: installs, updates and removes programs."]],
      ["cy-pipe", ["Pipe (|)", "Pipe (|)"], ["Liga a saída de um programa à entrada do próximo, para montar comandos grandes com peças pequenas.", "Connects one program's output to the next one's input, building big commands from small pieces."]],
      ["cy-grep", ["grep, awk e sort", "grep, awk and sort"], ["Os três ajudantes de análise de texto: filtrar linhas, pegar colunas e ordenar.", "The three text-analysis helpers: filter lines, pick columns and sort."]],
    ],
  ),
  page(
    "bk-cy-2-perm",
    ["Permissões, SUID e os logs", "Permissions, SUID and logs"],
    [
      r`
Lembra das permissões ¦rwx¦ e do ¦chmod 755¦? Para segurança há **três bits especiais** que valem conhecer:

| Bit | Como aparece | O que faz |
|---|---|---|
| **SUID** | ¦-rws r-x r-x¦ (um ¦s¦ no lugar do ¦x¦ do dono) | O programa roda com os poderes **do dono do arquivo**, não de quem o executa |
| **SGID** | ¦s¦ no lugar do ¦x¦ do grupo | Idem, com o grupo do arquivo |
| **Sticky** | ¦drwxrwxrwt¦ (um ¦t¦ no fim) | Numa pasta, cada um só apaga **os próprios** arquivos |

O ¦passwd¦ precisa ser **SUID root**: qualquer usuário troca a própria senha, mas isso exige escrever em ¦/etc/shadow¦, que só o root altera. O problema é que **um SUID root com uma falha vira um atalho para virar root**: é a clássica **escalada de privilégio** (*privilege escalation*).

¦¦¦bash
# lista todos os arquivos SUID do sistema (2>/dev/null esconde erros de acesso)
find / -perm -4000 -type f 2>/dev/null
¦¦¦

Outros sinais perigosos numa listagem ¦ls -l¦:

- arquivo ou pasta **gravável por todos** (¦rw-rw-rw-¦, ¦rwxrwxrwx¦): qualquer um pode trocar o conteúdo. A única exceção comum são pastas como ¦/tmp¦, protegidas pelo **sticky bit**;
- scripts de root **graváveis** por usuários comuns.

## Os logs contam o que aconteceu

| Arquivo | Conteúdo |
|---|---|
| ¦/var/log/auth.log¦ | logins, ¦sudo¦, SSH (no Debian/Kali) |
| ¦/var/log/syslog¦ | mensagens gerais do sistema |
| ¦/var/log/apache2/access.log¦ | pedidos ao servidor web |
| ¦journalctl¦ | os logs do ¦systemd¦ |

Dois comandos de rotina de quem defende: ¦ps aux¦ (quais processos rodam e de quem) e ¦ss -tulpn¦ (quais portas estão abertas e qual programa as abriu). Na **sua** máquina, mostram o que ela expõe. Num ataque, os mesmos logs são o que o *blue team* usa para ver o que aconteceu.
`,
      r`
Remember the ¦rwx¦ permissions and ¦chmod 755¦? For security there are **three special bits** worth knowing:

| Bit | How it looks | What it does |
|---|---|---|
| **SUID** | ¦-rws r-x r-x¦ (an ¦s¦ in place of the owner's ¦x¦) | The program runs with the powers **of the file's owner**, not of whoever runs it |
| **SGID** | ¦s¦ in place of the group's ¦x¦ | Same, with the file's group |
| **Sticky** | ¦drwxrwxrwt¦ (a ¦t¦ at the end) | On a directory, everyone can only delete **their own** files |

¦passwd¦ must be **SUID root**: any user changes their own password, but that requires writing to ¦/etc/shadow¦, which only root can change. The problem is that **a SUID root program with a bug becomes a shortcut to becoming root**: the classic **privilege escalation**.

¦¦¦bash
# list every SUID file on the system (2>/dev/null hides access errors)
find / -perm -4000 -type f 2>/dev/null
¦¦¦

Other dangerous signs in an ¦ls -l¦ listing:

- a file or directory **writable by everyone** (¦rw-rw-rw-¦, ¦rwxrwxrwx¦): anyone can change the content. The only common exception is directories like ¦/tmp¦, protected by the **sticky bit**;
- root scripts that are **writable** by ordinary users.

## Logs tell what happened

| File | Content |
|---|---|
| ¦/var/log/auth.log¦ | logins, ¦sudo¦, SSH (on Debian/Kali) |
| ¦/var/log/syslog¦ | general system messages |
| ¦/var/log/apache2/access.log¦ | requests to the web server |
| ¦journalctl¦ | the ¦systemd¦ logs |

Two routine commands for defenders: ¦ps aux¦ (which processes run and as whom) and ¦ss -tulpn¦ (which ports are open and which program opened them). On **your** machine they show what it exposes. In an attack, the same logs are what the *blue team* uses to see what happened.
`,
    ],
    [
      ["cy-suid", ["SUID e SGID", "SUID and SGID"], ["Bits que fazem um programa rodar com os poderes do dono (ou do grupo) do arquivo. SUID root com falha é rota para virar root.", "Bits that make a program run with the powers of the file's owner (or group). A flawed SUID root program is a route to becoming root."]],
      ["cy-sticky", ["Sticky bit", "Sticky bit"], ["Numa pasta, faz cada pessoa poder apagar só os próprios arquivos (como em /tmp).", "On a directory, lets each person delete only their own files (as in /tmp)."]],
      ["cy-privesc", ["Escalada de privilégio", "Privilege escalation"], ["Passar de um usuário comum a um com mais poderes (por exemplo, root), explorando uma falha ou má configuração.", "Going from an ordinary user to one with more power (for example root) by exploiting a flaw or misconfiguration."]],
      ["cy-authlog", ["auth.log", "auth.log"], ["Arquivo que registra logins, sudo e tentativas de SSH, a primeira parada para ver tentativas de invasão.", "File that records logins, sudo and SSH attempts: the first stop for spotting intrusion attempts."]],
    ],
  ),
  prog(
    "bk-cy-2-suid",
    ["Caçando SUID e arquivos graváveis", "Hunting SUID and writable files"],
    45,
    [
      r`Leia ¦n¦ e depois ¦n¦ linhas ¦modo dono nome¦ (o modo como no ¦ls -l¦, com 10 caracteres, por exemplo ¦-rwsr-xr-x¦). Para cada linha, na ordem:\n\n- se o **dono do bit** for ¦s¦ (SUID, posição 3 contando de 0) **e** o dono do arquivo for ¦root¦, imprima ¦SUID-ROOT nome¦;\n- se **outros** podem escrever (posição 8 é ¦w¦), imprima ¦GRAVAVEL nome¦, **exceto** numa pasta (posição 0 é ¦d¦) com sticky bit (posição 9 é ¦t¦), que é o caso normal de ¦/tmp¦.\n\nUma linha pode gerar duas mensagens (SUID primeiro). No fim imprima ¦achados: K¦ (o total de mensagens).`,
      r`Read ¦n¦ and then ¦n¦ lines ¦mode owner name¦ (the mode as in ¦ls -l¦, 10 characters, for example ¦-rwsr-xr-x¦). For each line, in order:\n\n- if the **owner's bit** is ¦s¦ (SUID, position 3 counting from 0) **and** the file's owner is ¦root¦, print ¦SUID-ROOT name¦;\n- if **others** can write (position 8 is ¦w¦), print ¦GRAVAVEL name¦, **except** on a directory (position 0 is ¦d¦) with the sticky bit (position 9 is ¦t¦), which is the normal case of ¦/tmp¦.\n\nOne line can produce two messages (SUID first). At the end print ¦achados: K¦ (the total number of messages).`,
    ],
    ["Texto indexa como lista: modo[3], modo[8], modo[0], modo[9]. Teste o SUID, depois o gravável.", "Text indexes like a list: modo[3], modo[8], modo[0], modo[9]. Test SUID first, then writable."],
    [
      r`n = int(input())
achados = 0
for i in range(n):
    partes = input().split()
    modo = partes[0]
    dono = partes[1]
    nome = partes[2]
    # SUID root: modo[3] é "s" e o dono é root
    # gravável por outros: modo[8] é "w", menos pasta com sticky (modo[0] "d" e modo[9] "t")
print("achados: " + str(achados))
`,
      r`n = int(input())
achados = 0
for i in range(n):
    partes = input().split()
    modo = partes[0]
    dono = partes[1]
    nome = partes[2]
    # SUID root: modo[3] is "s" and the owner is root
    # writable by others: modo[8] is "w", except a directory with sticky (modo[0] "d" and modo[9] "t")
print("achados: " + str(achados))
`,
    ],
    ["4\n-rwsr-xr-x root /usr/bin/passwd\n-rwxr-xr-x root /bin/ls\ndrwxrwxrwt root /tmp\n-rw-rw-rw- bob /srv/notas.txt\n", "3\n-rwsr-xr-x bob /home/bob/ferramenta\n-rwsr-xr-x root /usr/bin/sudo\ndrwxrwxrwx www /var/www/uploads\n", "2\n-rwxr-xr-x root /usr/bin/id\n-rw-r----- root /etc/shadow\n"],
  ),
  quiz("bk-cy-2-quiz", ["Quiz: Linux e permissões", "Quiz: Linux and permissions"], [
    choice(["O que faz o bit SUID num programa?", "What does the SUID bit do to a program?"], [["O programa roda com os poderes do dono do arquivo", "The program runs with the file owner's powers"], ["Apaga o programa depois de rodar", "Deletes the program after it runs"], ["Impede que outros o leiam", "Stops others from reading it"], ["Faz o programa rodar mais rápido", "Makes the program run faster"]], 0, ["Por isso um SUID root com falha pode virar uma escalada de privilégio.", "That is why a flawed SUID root program can become a privilege escalation."]),
    choice(["Qual comando lista os arquivos SUID do sistema?", "Which command lists the SUID files on the system?"], ["find / -perm -4000 -type f 2>/dev/null", "ls -SUID /", "grep suid /etc/passwd", "chmod +s /"], 0, ["¦-perm -4000¦ procura o bit SUID; ¦2>/dev/null¦ esconde os erros.", "¦-perm -4000¦ looks for the SUID bit; ¦2>/dev/null¦ hides the errors."]),
    choice(["Onde ver tentativas de login e de SSH no Kali/Debian?", "Where to see login and SSH attempts on Kali/Debian?"], ["/var/log/auth.log", "/etc/hosts", "/usr/bin/ssh", "/proc/cpuinfo"], 0, ["O auth.log registra autenticações e ¦sudo¦.", "auth.log records authentication and ¦sudo¦."]),
    choice(["Por que ¦/tmp¦ pode ser gravável por todos sem ser um problema grave?", "Why can ¦/tmp¦ be writable by everyone without being a serious problem?"], [["Por causa do sticky bit: cada um só apaga o que é seu", "Because of the sticky bit: everyone only deletes their own files"], ["Porque ninguém usa o /tmp", "Because nobody uses /tmp"], ["Porque o root o apaga a cada segundo", "Because root wipes it every second"], ["Porque o Linux ignora permissões lá", "Because Linux ignores permissions there"]], 0, ["O bit ¦t¦ evita que um usuário apague os arquivos do outro.", "The ¦t¦ bit stops one user from deleting another's files."]),
    choice(["Qual comando mostra as portas abertas e o programa de cada uma?", "Which command shows the open ports and each one's program?"], ["ss -tulpn", "ls -l", "cat /etc/shadow", "whoami"], 0, ["¦ss -tulpn¦ lista sockets TCP/UDP em escuta com o processo dono.", "¦ss -tulpn¦ lists listening TCP/UDP sockets with the owning process."]),
  ], 24),
]);

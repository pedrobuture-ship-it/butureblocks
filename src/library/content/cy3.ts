import { choice, mod, num, page, prog, quiz, r } from "../h";

/* ───────── capítulo 5: tráfego de rede ───────── */
export const cy5 = mod("bk-cy-c5", ["5. Tráfego de rede: ver o que passa no fio", "5. Network traffic: seeing what crosses the wire"], [
  page(
    "bk-cy-5-captura",
    ["Wireshark e tcpdump", "Wireshark and tcpdump"],
    [
      r`
Toda comunicação em rede é feita de **pacotes**. Um **analisador de pacotes** (*sniffer*) lê cada um e mostra seu conteúdo, cabeçalho por cabeçalho. É como ver a rede "por dentro", e é a principal ferramenta de quem **diagnostica** problemas e de quem **investiga** incidentes.

## As duas ferramentas

- **Wireshark**: interface gráfica, a mais completa. Colore, filtra e reconstrói conversas.
- **tcpdump** (e o ¦tshark¦, a versão em texto do Wireshark): linha de comando, perfeito para servidores sem tela.

¦¦¦bash
# captura 100 pacotes da placa eth0 e grava num arquivo
sudo tcpdump -i eth0 -c 100 -w captura.pcap
# lê a captura depois, mostrando só o tráfego HTTP
tcpdump -r captura.pcap 'tcp port 80'
¦¦¦

O arquivo ¦.pcap¦ guarda os pacotes e pode ser aberto no Wireshark depois. Em redes com **switch**, uma máquina normalmente só recebe o que é destinado a ela.

## Dois tipos de filtro

| Filtro | Quando | Exemplo |
|---|---|---|
| **De captura** (BPF) | antes de gravar, para não encher o disco | ¦host 10.10.0.5 and tcp port 21¦ |
| **De exibição** (Wireshark) | depois, para olhar só uma parte | ¦ip.addr == 10.10.0.5¦, ¦tcp.flags.syn == 1¦ |

## O que se aprende olhando

- **O handshake**: três pacotes, SYN, SYN-ACK, ACK. Ver um SYN atrás do outro, para portas diferentes, sem ACK no fim, é a **assinatura de uma varredura**, e é assim que um IDS a percebe.
- **Seguir fluxo TCP** (*Follow TCP Stream*): o Wireshark remonta a conversa inteira como texto.
- **Texto claro**: em **HTTP, FTP e Telnet** os dados (inclusive senhas) viajam **sem criptografia**; quem estiver no caminho lê. Em **HTTPS, SSH e SFTP** o conteúdo é cifrado, e o analisador vê só endereços, portas, tamanhos e o nome do site (SNI).

Por isso a defesa se resume a **usar protocolos cifrados** e a **nunca mandar senha em texto claro**.

Só capture tráfego da **sua** rede ou com permissão: interceptar comunicação alheia sem autorização também é crime.
`,
      r`
All network communication is made of **packets**. A **packet analyser** (*sniffer*) reads each one and shows its content, header by header. It is like seeing the network “from the inside”, and it is the main tool of whoever **diagnoses** problems and **investigates** incidents.

## The two tools

- **Wireshark**: graphical interface, the most complete. It colours, filters and rebuilds conversations.
- **tcpdump** (and ¦tshark¦, Wireshark's text version): command line, perfect for servers with no screen.

¦¦¦bash
# capture 100 packets from the eth0 card and write them to a file
sudo tcpdump -i eth0 -c 100 -w capture.pcap
# read the capture later, showing only the HTTP traffic
tcpdump -r capture.pcap 'tcp port 80'
¦¦¦

The ¦.pcap¦ file stores the packets and can be opened in Wireshark later. On networks with a **switch**, a machine normally only receives what is addressed to it.

## Two kinds of filter

| Filter | When | Example |
|---|---|---|
| **Capture** (BPF) | before saving, to avoid filling the disk | ¦host 10.10.0.5 and tcp port 21¦ |
| **Display** (Wireshark) | afterwards, to look at only part | ¦ip.addr == 10.10.0.5¦, ¦tcp.flags.syn == 1¦ |

## What you learn by looking

- **The handshake**: three packets, SYN, SYN-ACK, ACK. Seeing one SYN after another, to different ports, with no ACK at the end, is the **signature of a scan**, and it is how an IDS notices one.
- **Follow TCP Stream**: Wireshark rebuilds the whole conversation as text.
- **Clear text**: in **HTTP, FTP and Telnet** the data (including passwords) travels **unencrypted**; whoever is on the path reads it. In **HTTPS, SSH and SFTP** the content is encrypted, and the analyser sees only addresses, ports, sizes and the site's name (SNI).

That is why the defence boils down to **using encrypted protocols** and **never sending a password in clear text**.

Only capture traffic from **your** network or with permission: intercepting other people's communication without authorisation is also a crime.
`,
    ],
    [
      ["cy-sniffer", ["Sniffer (analisador de pacotes)", "Sniffer (packet analyser)"], ["Programa que lê os pacotes que passam pela rede e mostra o conteúdo, como o Wireshark e o tcpdump.", "A program that reads the packets crossing the network and shows their content, like Wireshark and tcpdump."]],
      ["cy-pcap", ["pcap", "pcap"], ["Arquivo com pacotes capturados, que pode ser aberto no Wireshark.", "A file with captured packets that can be opened in Wireshark."]],
      ["cy-bpf", ["Filtro BPF", "BPF filter"], ["Linguagem de filtro usada antes de gravar a captura (host, port, tcp), como no tcpdump.", "Filter language used before saving a capture (host, port, tcp), as in tcpdump."]],
      ["cy-cleartext", ["Texto claro", "Clear text"], ["Dados sem criptografia, como em HTTP, FTP e Telnet: quem está no caminho lê, inclusive senhas.", "Data without encryption, as in HTTP, FTP and Telnet: whoever is on the path reads it, including passwords."]],
    ],
  ),
  page(
    "bk-cy-5-mitm",
    ["ARP e o homem do meio: como detectar e se defender", "ARP and the man in the middle: detecting and defending"],
    [
      r`
Numa rede local, os pacotes são entregues por **endereço MAC**, não por IP. O **ARP** é o "quem tem o IP 10.10.0.1?" que descobre o MAC dono de cada IP. Ele tem um problema de nascença: **não tem autenticação**. Qualquer máquina pode responder.

## O risco

No **ARP spoofing**, uma máquina da rede responde com informação falsa e faz o tráfego de outras passar por ela. É um ataque de **homem do meio** (**MITM**, *man-in-the-middle*): quem está no meio **vê** (e pode **alterar**) o que passa.

¦¦¦text
  Normal:   vítima ──────────────▶ roteador ──▶ internet
  Com MITM: vítima ──▶ intruso ──▶ roteador ──▶ internet
¦¦¦

O estrago depende do protocolo:

- tráfego em **texto claro** (HTTP, FTP): o intruso lê tudo;
- tráfego **cifrado** (HTTPS, SSH): ele só vê que existe uma conversa. Para ler, teria de enganar o usuário com um certificado falso, e o navegador **avisa em tela cheia**.

Variações do mesmo princípio: **DNS spoofing** (respostas falsas de nomes) e **DHCP falso** (um roteador impostor).

## Como detectar

Na tabela ARP (¦arp -a¦), **um mesmo IP aparece com dois MACs diferentes**, ou o MAC do roteador muda de repente. O ¦arpwatch¦ e os IDS avisam quando isso acontece.

## Como se defender

- **Use HTTPS em tudo** e **HSTS** (o site avisa ao navegador "só fale comigo por HTTPS"); use **VPN** em redes não confiáveis;
- em redes gerenciadas, ligue **Dynamic ARP Inspection** e **segurança de porta** no switch;
- **segmente a rede** (VLANs): um intruso só enxerga a própria faixa;
- use **802.1X** para só deixar entrar quem se autentica.

No Wi-Fi público a conclusão é a mesma: **cifre por conta própria**, porque a rede não é confiável.
`,
      r`
On a local network, packets are delivered by **MAC address**, not IP. **ARP** is the “who has IP 10.10.0.1?” that finds the MAC owning each IP. It has a birth defect: **no authentication**. Any machine can answer.

## The risk

In **ARP spoofing**, a machine on the network answers with false information and makes other machines' traffic pass through it. It is a **man-in-the-middle** attack (**MITM**): whoever is in the middle **sees** (and can **change**) what passes.

¦¦¦text
  Normal:   victim ──────────────▶ router ──▶ internet
  With MITM: victim ──▶ intruder ──▶ router ──▶ internet
¦¦¦

The damage depends on the protocol:

- **clear-text** traffic (HTTP, FTP): the intruder reads everything;
- **encrypted** traffic (HTTPS, SSH): they only see that a conversation exists. To read it they would have to trick the user with a fake certificate, and the browser **warns on a full screen**.

Variations on the same principle: **DNS spoofing** (fake name answers) and **rogue DHCP** (an impostor router).

## How to detect it

In the ARP table (¦arp -a¦), **the same IP shows up with two different MACs**, or the router's MAC suddenly changes. ¦arpwatch¦ and IDSs warn when this happens.

## How to defend

- **Use HTTPS everywhere** and **HSTS** (the site tells the browser “only talk to me over HTTPS”); use a **VPN** on untrusted networks;
- on managed networks, turn on **Dynamic ARP Inspection** and **port security** on the switch;
- **segment the network** (VLANs): an intruder only sees their own range;
- use **802.1X** to let in only who authenticates.

On public Wi-Fi the conclusion is the same: **encrypt on your own**, because the network is not trustworthy.
`,
    ],
    [
      ["cy-arp", ["ARP", "ARP"], ["Protocolo que descobre o endereço MAC dono de um IP na rede local. Não tem autenticação.", "The protocol that finds the MAC address owning an IP on the local network. It has no authentication."]],
      ["cy-arpspoof", ["ARP spoofing", "ARP spoofing"], ["Respostas ARP falsas que fazem o tráfego de outras máquinas passar por quem as enviou.", "Fake ARP replies that make other machines' traffic pass through whoever sent them."]],
      ["cy-mitm", ["Homem do meio (MITM)", "Man-in-the-middle (MITM)"], ["Ataque em que alguém fica entre duas pontas, lendo e talvez alterando o que passa.", "An attack where someone sits between two ends, reading and perhaps changing what passes."]],
      ["cy-hsts", ["HSTS", "HSTS"], ["Cabeçalho que manda o navegador usar só HTTPS com aquele site, dificultando downgrade e MITM.", "A header telling the browser to use only HTTPS with that site, making downgrade and MITM harder."]],
      ["cy-dai", ["Dynamic ARP Inspection", "Dynamic ARP Inspection"], ["Recurso de switch gerenciável que descarta respostas ARP que não batem com a tabela confiável.", "A managed-switch feature that drops ARP replies not matching the trusted table."]],
    ],
  ),
  prog(
    "bk-cy-5-varredura",
    ["Detectando uma varredura SYN", "Detecting a SYN scan"],
    55,
    [
      r`Num registro de pacotes, uma **varredura** aparece como um IP que manda SYN para **muitas portas diferentes** e nunca confirma (nunca manda ¦ACK¦). Leia o limite ¦L¦, depois ¦n¦ e depois ¦n¦ linhas ¦origem porta flag¦ (a flag é ¦SYN¦ ou ¦ACK¦).\n\nPara cada origem, na ordem em que apareceu, conte as **portas distintas** com SYN. Se ela tiver **pelo menos L** portas distintas **e nenhum ACK**, imprima ¦VARREDURA origem (K portas)¦. Se nenhuma origem se encaixar, imprima ¦nenhuma¦.`,
      r`In a packet log, a **scan** shows up as an IP sending SYN to **many different ports** and never confirming (never sending ¦ACK¦). Read the limit ¦L¦, then ¦n¦ and then ¦n¦ lines ¦source port flag¦ (the flag is ¦SYN¦ or ¦ACK¦).\n\nFor each source, in the order it appeared, count the **distinct ports** with SYN. If it has **at least L** distinct ports **and no ACK**, print ¦VARREDURA source (K portas)¦. If no source fits, print ¦nenhuma¦.`,
    ],
    ["Para cada origem, uma lista de portas (sem repetir) e uma lista de quem mandou ACK. Guarde a ordem de chegada.", "For each source, a list of ports (no repeats) and a list of who sent ACK. Keep the order of arrival."],
    [
      r`limite = int(input())
n = int(input())
ordem: list[str] = []
portas: dict[str, list[str]] = {}
confirmou: list[str] = []
for i in range(n):
    partes = input().split()
    origem = partes[0]
    porta = partes[1]
    flag = partes[2]
    # registre a origem, as portas com SYN (sem repetir) e quem mandou ACK
achou = False
# para cada origem em ordem: se tiver pelo menos "limite" portas e nenhum ACK, imprima VARREDURA
if not achou:
    print("nenhuma")
`,
      r`limite = int(input())
n = int(input())
ordem: list[str] = []
portas: dict[str, list[str]] = {}
confirmou: list[str] = []
for i in range(n):
    partes = input().split()
    origem = partes[0]
    porta = partes[1]
    flag = partes[2]
    # record the source, the ports with SYN (no repeats) and who sent ACK
achou = False
# for each source in order: if it has at least "limite" ports and no ACK, print VARREDURA
if not achou:
    print("nenhuma")
`,
    ],
    ["3\n9\n10.10.0.99 21 SYN\n10.10.0.99 22 SYN\n10.10.0.5 80 SYN\n10.10.0.5 80 ACK\n10.10.0.99 23 SYN\n10.10.0.99 22 SYN\n10.10.0.77 443 SYN\n10.10.0.77 80 SYN\n10.10.0.77 8080 SYN\n", "2\n4\n10.10.0.8 80 SYN\n10.10.0.8 80 SYN\n10.10.0.8 80 SYN\n10.10.0.8 80 ACK\n", "4\n7\n192.0.2.5 1 SYN\n192.0.2.5 2 SYN\n192.0.2.5 3 SYN\n192.0.2.5 4 SYN\n192.0.2.6 1 SYN\n192.0.2.6 2 SYN\n192.0.2.6 3 ACK\n"],
  ),
  prog(
    "bk-cy-5-arp",
    ["Detector de ARP spoofing", "ARP spoofing detector"],
    50,
    [
      r`Leia ¦n¦ e depois ¦n¦ linhas ¦ip mac¦ (respostas ARP vistas na rede, na ordem). A **primeira vez** que um IP aparece, guarde o MAC dele como o verdadeiro. Se depois o **mesmo IP** aparecer com **outro MAC**, imprima ¦ALERTA ip mac_original mac_novo¦ (uma linha por ocorrência). Se nada estranho aconteceu, imprima ¦OK¦ no fim.`,
      r`Read ¦n¦ and then ¦n¦ lines ¦ip mac¦ (ARP replies seen on the network, in order). The **first time** an IP shows up, store its MAC as the real one. If later the **same IP** shows up with **another MAC**, print ¦ALERTA ip original_mac new_mac¦ (one line per occurrence). If nothing odd happened, print ¦OK¦ at the end.`,
    ],
    ["Um dicionário ip → mac. Se o ip ainda não está no dicionário, guarde; se está e o mac é diferente, alerte.", "A dictionary ip → mac. If the ip is not in the dictionary yet, store it; if it is and the mac differs, alert."],
    [
      r`n = int(input())
tabela: dict[str, str] = {}
alertas = 0
for i in range(n):
    partes = input().split()
    ip = partes[0]
    mac = partes[1]
    # guarde o primeiro mac de cada ip; se aparecer outro, imprima o ALERTA
if alertas == 0:
    print("OK")
`,
      r`n = int(input())
tabela: dict[str, str] = {}
alertas = 0
for i in range(n):
    partes = input().split()
    ip = partes[0]
    mac = partes[1]
    # store the first mac of each ip; if another shows up, print the ALERTA
if alertas == 0:
    print("OK")
`,
    ],
    ["5\n10.10.0.1 aa:aa:aa:aa:aa:01\n10.10.0.5 bb:bb:bb:bb:bb:05\n10.10.0.1 cc:cc:cc:cc:cc:66\n10.10.0.5 bb:bb:bb:bb:bb:05\n10.10.0.1 cc:cc:cc:cc:cc:66\n", "3\n10.10.0.1 aa:aa:aa:aa:aa:01\n10.10.0.2 aa:aa:aa:aa:aa:01\n10.10.0.1 aa:aa:aa:aa:aa:01\n", "4\n10.10.0.9 dd:dd:dd:dd:dd:09\n10.10.0.8 ee:ee:ee:ee:ee:08\n10.10.0.9 ff:ff:ff:ff:ff:99\n10.10.0.8 ee:ee:ee:ee:ee:77\n"],
  ),
  quiz("bk-cy-5-quiz", ["Quiz: tráfego de rede", "Quiz: network traffic"], [
    choice(["Qual protocolo expõe senhas a quem está no caminho?", "Which protocol exposes passwords to anyone on the path?"], [["HTTP e FTP (texto claro)", "HTTP and FTP (clear text)"], "SSH", "HTTPS", "SFTP"], 0, ["Os cifrados (HTTPS, SSH, SFTP) escondem o conteúdo.", "The encrypted ones (HTTPS, SSH, SFTP) hide the content."]),
    choice(["Qual a diferença entre filtro de captura e de exibição?", "What is the difference between a capture filter and a display filter?"], [["Captura filtra antes de gravar; exibição filtra o que já foi gravado", "Capture filters before saving; display filters what was already saved"], ["São a mesma coisa", "They are the same thing"], ["Captura só vale no Windows", "Capture only works on Windows"], ["Exibição apaga pacotes", "Display deletes packets"]], 0, ["Captura (BPF) economiza disco; exibição só muda o que você vê.", "Capture (BPF) saves disk; display only changes what you see."]),
    choice(["O ARP não tem autenticação. Isso permite…", "ARP has no authentication. That allows…"], [["ARP spoofing e ataques de homem do meio na rede local", "ARP spoofing and man-in-the-middle attacks on the local network"], ["Cifrar tráfego", "Encrypting traffic"], ["Aumentar a velocidade", "Raising the speed"], ["Trocar o roteador", "Swapping the router"]], 0, ["Qualquer máquina pode responder 'o IP é meu'.", "Any machine can answer “that IP is mine”."]),
    choice(["Sinal clássico de ARP spoofing na tabela ARP:", "A classic sign of ARP spoofing in the ARP table:"], [["Um IP com dois MACs diferentes", "One IP with two different MACs"], ["Tabela vazia", "An empty table"], ["MAC com 12 dígitos", "A MAC with 12 digits"], ["Dois IPs diferentes", "Two different IPs"]], 0, ["O MAC do roteador mudar de repente também é um alerta.", "The router's MAC suddenly changing is also an alert."]),
    choice(["Para se proteger de MITM em Wi-Fi público, o mais eficaz é…", "To protect yourself from MITM on public Wi-Fi, the most effective thing is…"], [["Usar HTTPS e uma VPN", "Using HTTPS and a VPN"], ["Aumentar o brilho da tela", "Raising the screen brightness"], ["Desligar o antivírus", "Turning the antivirus off"], ["Digitar mais rápido", "Typing faster"]], 0, ["Cifrar de ponta a ponta torna o que passa ilegível para quem está no meio.", "End-to-end encryption makes what passes unreadable to whoever is in the middle."]),
    choice(["Para que serve o HSTS?", "What is HSTS for?"], [["Dizer ao navegador para usar só HTTPS com o site", "Telling the browser to use only HTTPS with the site"], ["Acelerar o DNS", "Speeding up DNS"], ["Gerar certificados", "Generating certificates"], ["Bloquear o ping", "Blocking ping"]], 0, ["Evita que alguém force a conexão para HTTP.", "It stops someone from forcing the connection down to HTTP."]),
  ], 24),
]);

/* ───────── capítulo 6: senhas, hashes e criptografia ───────── */
export const cy6 = mod("bk-cy-c6", ["6. Senhas, hashes e criptografia aplicada", "6. Passwords, hashes and applied cryptography"], [
  page(
    "bk-cy-6-hashes",
    ["Hash, sal e a diferença entre codificar e cifrar", "Hash, salt and the difference between encoding and encrypting"],
    [
      r`
Três palavras que costumam ser confundidas:

| Palavra | O que faz | Volta ao original? | Exemplo |
|---|---|---|---|
| **Codificação** | muda a **forma** dos dados | Sim, sem chave | Base64, URL encoding |
| **Criptografia** (cifra) | esconde os dados com uma **chave** | Sim, **com** a chave | AES, RSA |
| **Hash** (resumo) | faz uma "impressão digital" de tamanho fixo | **Não** | SHA-256, bcrypt |

**Base64 não é segurança.** Qualquer um decodifica na hora. Ver algo em Base64 num cookie ou cabeçalho **não esconde nada**.

## Como um sistema deve guardar senhas

Um sistema **não deve guardar a senha**, mas o hash dela. No login, calcula o hash do que foi digitado e compara. Boas propriedades de um hash: **mesma entrada, mesmo resultado**; **mudar uma letra muda tudo**; e **não dá para voltar** do hash à senha.

- **MD5** e **SHA-1** estão **quebrados** e são rápidos demais. **SHA-256** é seguro como hash, mas **rápido demais para senhas**.
- Para senhas, use funções **lentas de propósito**: **bcrypt**, **scrypt**, **Argon2**. A lentidão (e, no Argon2, o uso de memória) multiplica o custo de cada tentativa de quem tenta adivinhar senhas depois de um vazamento do banco.

## O sal

Duas pessoas com a mesma senha teriam **o mesmo hash**, e um vazamento revelaria as duas de uma vez. O **sal** (*salt*) é um texto aleatório **único por usuário**, misturado à senha antes do hash. O hash passa a ser diferente para cada um, e as **tabelas arco-íris** (listas prontas de hashes de senhas comuns) deixam de servir. O sal **não é segredo**; fica guardado junto do hash.

No Linux, ¦/etc/shadow¦ guarda: ¦usuario:$6$SAL$HASH...¦. O ¦$6$¦ diz qual algoritmo (SHA-512-crypt); em sistemas novos, ¦$y$¦ é o yescrypt.

## Quanto vale uma senha: entropia

Se há ¦N¦ senhas possíveis, a **entropia** é ¦log₂(N)¦ **bits**. Uma senha de 8 letras minúsculas tem ¦26⁸ ≈ 2,1 × 10¹¹¦ possibilidades (37 bits); 8 caracteres de todo o teclado (95 símbolos) dão ¦95⁸ ≈ 6,6 × 10¹⁵¦ (52 bits). Cada bit **dobra** o trabalho de quem tenta adivinhar. Uma **frase longa** (quatro palavras ao acaso) costuma ser mais forte **e** mais fácil de lembrar do que ¦P@ssw0rd!¦.
`,
      r`
Three words that are often confused:

| Word | What it does | Goes back to the original? | Example |
|---|---|---|---|
| **Encoding** | changes the **form** of the data | Yes, no key | Base64, URL encoding |
| **Encryption** (cipher) | hides the data with a **key** | Yes, **with** the key | AES, RSA |
| **Hash** (digest) | makes a fixed-size “fingerprint” | **No** | SHA-256, bcrypt |

**Base64 is not security.** Anyone decodes it instantly. Seeing something in Base64 in a cookie or header **hides nothing**.

## How a system should store passwords

A system **should not store the password**, but its hash. At login it computes the hash of what was typed and compares. Good properties of a hash: **same input, same result**; **changing one letter changes everything**; and **you cannot go back** from the hash to the password.

- **MD5** and **SHA-1** are **broken** and far too fast. **SHA-256** is secure as a hash, but **too fast for passwords**.
- For passwords, use functions that are **slow on purpose**: **bcrypt**, **scrypt**, **Argon2**. The slowness (and, in Argon2, the memory use) multiplies the cost of each guess for whoever tries to guess passwords after a database leak.

## The salt

Two people with the same password would have **the same hash**, and a leak would reveal both at once. The **salt** is a random text **unique per user**, mixed with the password before hashing. The hash becomes different for each person, and **rainbow tables** (ready-made lists of hashes of common passwords) stop being useful. The salt **is not a secret**; it is stored next to the hash.

On Linux, ¦/etc/shadow¦ stores: ¦user:$6$SALT$HASH...¦. The ¦$6$¦ says which algorithm (SHA-512-crypt); on newer systems, ¦$y$¦ is yescrypt.

## How much a password is worth: entropy

If there are ¦N¦ possible passwords, the **entropy** is ¦log₂(N)¦ **bits**. An 8-lowercase-letter password has ¦26⁸ ≈ 2.1 × 10¹¹¦ possibilities (37 bits); 8 characters from the whole keyboard (95 symbols) give ¦95⁸ ≈ 6.6 × 10¹⁵¦ (52 bits). Each bit **doubles** the work of whoever tries to guess. A **long phrase** (four random words) is usually stronger **and** easier to remember than ¦P@ssw0rd!¦.
`,
    ],
    [
      ["cy-hash", ["Hash", "Hash"], ["Impressão digital de tamanho fixo de um dado. Não se desfaz: só dá para 'adivinhar' a entrada e comparar.", "A fixed-size fingerprint of some data. It cannot be undone: you can only “guess” the input and compare."]],
      ["cy-sal", ["Sal (salt)", "Salt"], ["Texto aleatório único por usuário misturado à senha antes do hash, para hashes iguais não revelarem senhas iguais.", "A random per-user text mixed with the password before hashing, so equal hashes do not reveal equal passwords."]],
      ["cy-rainbow", ["Tabela arco-íris", "Rainbow table"], ["Lista pronta de hashes de senhas comuns, inútil contra hashes com sal.", "A ready-made list of hashes of common passwords, useless against salted hashes."]],
      ["cy-entropia", ["Entropia de senha", "Password entropy"], ["Medida em bits do número de senhas possíveis (log2). Cada bit dobra o trabalho de quem tenta adivinhar.", "A measure in bits of the number of possible passwords (log2). Each bit doubles the work of whoever tries to guess."]],
      ["cy-base64", ["Base64", "Base64"], ["Codificação que escreve bytes com 64 símbolos de texto. Não é criptografia: qualquer um decodifica.", "An encoding that writes bytes with 64 text symbols. It is not encryption: anyone decodes it."]],
      ["cy-kdf", ["bcrypt, scrypt e Argon2", "bcrypt, scrypt and Argon2"], ["Funções de hash lentas de propósito, próprias para guardar senhas.", "Hash functions that are deliberately slow, meant for storing passwords."]],
    ],
  ),
  page(
    "bk-cy-6-politica",
    ["Políticas de senha, MFA e auditoria", "Password policy, MFA and auditing"],
    [
      r`
Como defender as contas de uma empresa como a Padaria? Em camadas.

## Boas práticas de política

- **Comprimento vale mais que complexidade**: exija pelo menos 12 caracteres e **aceite frases**. Trocas forçadas a cada 30 dias levam as pessoas a escrever ¦Senha1¦, ¦Senha2¦…; a orientação atual (NIST SP 800-63B) é **trocar só quando houver suspeita de vazamento**.
- **Barre senhas conhecidas**: compare as novas com listas de senhas **vazadas** e comuns (o serviço *Have I Been Pwned* oferece isso sem expor a senha) e rejeite as que aparecem.
- **Gerenciador de senhas**: uma senha longa e única por site, sem precisar lembrar de nenhuma.
- **Nunca reutilize senhas**: quando um site vaza, atacantes testam o mesmo e-mail e senha nos outros (*credential stuffing*). Cada reuso é uma porta aberta.

## Autenticação multifator (MFA)

Combina **algo que você sabe** (senha), **algo que você tem** (celular, chave de segurança) e **algo que você é** (biometria). Mesmo que a senha vaze, a conta continua protegida. Do mais fraco ao mais forte: **SMS** (pode ser desviado) → **app de códigos (TOTP)** → **chave de segurança FIDO2/passkey**, que também resiste a phishing porque só funciona no site verdadeiro.

## Limitar tentativas online

Em serviços expostos (SSH, painel web, e-mail), quem tenta adivinhar senhas faz **muitas tentativas pela rede**. Contramedidas:

- **limite de tentativas** com bloqueio progressivo ou CAPTCHA;
- **fail2ban** (Capítulo 10) banindo IPs com falhas repetidas;
- **SSH por chave**, com a senha desativada;
- **alertas** para muitos logins falhos ou vindos de lugares incomuns.

## Auditar as próprias senhas

Uma equipe de defesa pode **testar a robustez das senhas da própria empresa** (com autorização): calcular o espaço de busca de cada política, verificar se algum hash guardado corresponde a uma senha de uma lista de senhas fracas e medir a entropia. Esse tipo de auditoria encontra as contas fracas **antes** de um vazamento. É o que as atividades deste capítulo fazem, com um hash de brinquedo definido no enunciado.
`,
      r`
How do you defend a company's accounts, like the Bakery's? In layers.

## Good policy practice

- **Length beats complexity**: require at least 12 characters and **accept phrases**. Forced changes every 30 days lead people to write ¦Password1¦, ¦Password2¦…; current guidance (NIST SP 800-63B) is to **change only when a leak is suspected**.
- **Block known passwords**: compare new ones with lists of **leaked** and common passwords (the *Have I Been Pwned* service offers this without exposing the password) and reject those that appear.
- **Password manager**: a long, unique password per site, with nothing to remember.
- **Never reuse passwords**: when a site leaks, attackers try the same email and password on others (*credential stuffing*). Each reuse is an open door.

## Multi-factor authentication (MFA)

It combines **something you know** (password), **something you have** (phone, security key) and **something you are** (biometrics). Even if the password leaks, the account stays protected. From weakest to strongest: **SMS** (can be diverted) → **code app (TOTP)** → **FIDO2/passkey security key**, which also resists phishing because it only works on the real site.

## Limiting online attempts

On exposed services (SSH, web panel, email), whoever tries to guess passwords makes **many attempts over the network**. Countermeasures:

- **attempt limits** with progressive lockout or CAPTCHA;
- **fail2ban** (Chapter 10) banning IPs with repeated failures;
- **SSH by key**, with the password disabled;
- **alerts** for many failed logins or logins from unusual places.

## Auditing your own passwords

A defence team can **test the strength of the company's own passwords** (with authorisation): compute the search space of each policy, check whether any stored hash matches a password from a list of weak passwords, and measure entropy. This kind of audit finds weak accounts **before** a leak. It is what this chapter's activities do, with a toy hash defined in the statement.
`,
    ],
    [
      ["cy-mfa", ["MFA (autenticação multifator)", "MFA (multi-factor authentication)"], ["Combinar algo que você sabe, tem e é, para a conta resistir mesmo que a senha vaze.", "Combining something you know, have and are, so the account holds even if the password leaks."]],
      ["cy-fido", ["FIDO2 e passkey", "FIDO2 and passkey"], ["Chaves de segurança e credenciais sem senha que só funcionam no site verdadeiro, resistindo a phishing.", "Security keys and passwordless credentials that only work on the real site, resisting phishing."]],
      ["cy-stuffing", ["Credential stuffing", "Credential stuffing"], ["Testar e-mails e senhas vazados de um site em vários outros, contando com a reutilização de senhas.", "Trying emails and passwords leaked from one site on many others, counting on password reuse."]],
      ["cy-gerenciador", ["Gerenciador de senhas", "Password manager"], ["Programa que guarda uma senha longa e única para cada site, protegida por uma senha mestra.", "A program that stores a long, unique password for each site, protected by a master password."]],
      ["cy-nist", ["NIST SP 800-63B", "NIST SP 800-63B"], ["Guia americano de identidade digital: prefere senhas longas e checar vazadas a trocas periódicas forçadas.", "A US digital identity guide: prefers long passwords and checking leaked ones over forced periodic changes."]],
    ],
  ),
  prog(
    "bk-cy-6-espaco",
    ["Calculadora de espaço de senhas", "Password space calculator"],
    55,
    [
      r`Uma política de senha descreve cada posição com um código: ¦?l¦ letra minúscula (26 opções), ¦?u¦ maiúscula (26), ¦?d¦ dígito (10), ¦?s¦ símbolo (33) e ¦?a¦ qualquer caractere imprimível (95). Qualquer outro caractere é fixo (1 opção, não conta).\n\nLeia a velocidade ¦v¦ (tentativas por segundo que um sistema aguenta) e depois ¦n¦ políticas, uma por linha. Para cada uma, o **espaço** é o produto das opções, os **bits** são a quantidade de vezes que se divide o espaço por 2 (divisão inteira) até chegar a 1 ou menos, e o **tempo** é ¦espaço / v¦ arredondado **para cima**, em segundos. Imprima ¦política espaco=E bits=B tempo=Ts¦.`,
      r`A password policy describes each position with a code: ¦?l¦ lowercase letter (26 options), ¦?u¦ uppercase (26), ¦?d¦ digit (10), ¦?s¦ symbol (33) and ¦?a¦ any printable character (95). Any other character is fixed (1 option, does not count).\n\nRead the speed ¦v¦ (attempts per second a system can take) and then ¦n¦ policies, one per line. For each one, the **space** is the product of the options, the **bits** are the number of times the space can be divided by 2 (integer division) until it reaches 1 or less, and the **time** is ¦space / v¦ rounded **up**, in seconds. Print ¦policy espaco=E bits=B tempo=Ts¦.`,
    ],
    ["Percorra a política com um índice: se for \"?\", olhe o próximo caractere e avance 2; senão avance 1. Teto da divisão: (a + b - 1) // b.", "Walk the policy with an index: if it is \"?\", look at the next character and advance 2; otherwise advance 1. Ceiling of a division: (a + b - 1) // b."],
    [
      r`velocidade = int(input())
n = int(input())
for i in range(n):
    mascara = input().strip()
    espaco = 1
    j = 0
    # multiplique espaco pelas opções de cada ?x (l,u: 26; d: 10; s: 33; a: 95)
    bits = 0
    # bits: quantas vezes dá para dividir o espaço por 2 até chegar a 1 ou menos
    segundos = 0
    # segundos: teto de espaco / velocidade
    print(mascara + " espaco=" + str(espaco) + " bits=" + str(bits) + " tempo=" + str(segundos) + "s")
`,
      r`velocidade = int(input())
n = int(input())
for i in range(n):
    mascara = input().strip()
    espaco = 1
    j = 0
    # multiply espaco by the options of each ?x (l,u: 26; d: 10; s: 33; a: 95)
    bits = 0
    # bits: how many times the space can be divided by 2 until it reaches 1 or less
    segundos = 0
    # segundos: ceiling of espaco / velocidade
    print(mascara + " espaco=" + str(espaco) + " bits=" + str(bits) + " tempo=" + str(segundos) + "s")
`,
    ],
    ["1000\n3\n?l?l?l?l?d?d\n?a?a?a?a?a?a?a?a\nabc?d?d\n", "100\n2\n?d?d?d?d\n?u?l?l?l?l?l?d?d?s\n", "1000000\n3\n?l?l?l?l?l?l?l?l\n?l?u?d?s\n?a\n"],
  ),
  prog(
    "bk-cy-6-dicionario",
    ["Auditoria de senhas fracas", "Weak password audit"],
    60,
    [
      r`A equipe de defesa da Padaria quer saber quais contas têm senha fraca. Para o exercício, o sistema guarda o hash de brinquedo ¦h = ((h * 31 + ord(c)) % 1000003)¦, começando em ¦h = 7¦, calculado sobre ¦sal + senha¦ (letra por letra). Leia ¦m¦ e depois ¦m¦ senhas fracas conhecidas. Depois leia ¦n¦ e ¦n¦ linhas ¦usuario sal hash¦.\n\nPara cada usuário, imprima ¦usuario: senha¦ se alguma das senhas fracas, junto com o sal dele, produz o hash guardado (use a **primeira** da lista que bater), ou ¦usuario: -¦ se nenhuma bater (a senha **não** está na lista).`,
      r`The Bakery's defence team wants to know which accounts have a weak password. For the exercise, the system stores the toy hash ¦h = ((h * 31 + ord(c)) % 1000003)¦, starting at ¦h = 7¦, computed over ¦salt + password¦ (letter by letter). Read ¦m¦ and then ¦m¦ known weak passwords. Then read ¦n¦ and ¦n¦ lines ¦user salt hash¦.\n\nFor each user, print ¦user: password¦ if any of the weak passwords, together with their salt, produces the stored hash (use the **first** one on the list that matches), or ¦user: -¦ if none matches (the password is **not** on the list).`,
    ],
    ["Escreva a função resumo(texto) -> int com o laço do enunciado e teste resumo(sal + p) para cada p da lista.", "Write the function resumo(texto) -> int with the loop from the statement and test resumo(sal + p) for each p in the list."],
    [
      r`def resumo(texto: str) -> int:
    # h começa em 7; para cada letra: h = (h * 31 + ord(c)) % 1000003
    return 0


m = int(input())
palavras: list[str] = []
for i in range(m):
    palavras.append(input().strip())
n = int(input())
for i in range(n):
    partes = input().split()
    usuario = partes[0]
    sal = partes[1]
    alvo = int(partes[2])
    achada = "-"
    # para cada palavra fraca: se resumo(sal + p) == alvo, é a senha (a primeira que bater)
    print(usuario + ": " + achada)
`,
      r`def resumo(texto: str) -> int:
    # h starts at 7; for each letter: h = (h * 31 + ord(c)) % 1000003
    return 0


m = int(input())
palavras: list[str] = []
for i in range(m):
    palavras.append(input().strip())
n = int(input())
for i in range(n):
    partes = input().split()
    usuario = partes[0]
    sal = partes[1]
    alvo = int(partes[2])
    achada = "-"
    # for each weak word: if resumo(sal + p) == alvo, it is the password (the first that matches)
    print(usuario + ": " + achada)
`,
    ],
    ["4\n123456\nsenha\npadaria\nqwerty\n3\nana x1 989936\nbia k9 90619\ncaio zz 644708\n", "2\nadmin\n12345\n3\nloja a 194919\ncaixa b 948128\ndono c 453050\n", "3\npao\npaozinho\nquente\n3\nu1 s 592422\nu2 s 1332\nu3 t 750829\n"],
  ),
  prog(
    "bk-cy-6-base64",
    ["Base64 à mão", "Base64 by hand"],
    60,
    [
      r`Base64 **não é criptografia**: é só uma forma de escrever bytes com 64 símbolos (¦A-Z a-z 0-9 + /¦, nessa ordem). Cada 3 bytes (24 bits) viram 4 símbolos de 6 bits; se sobrarem 1 ou 2 bytes, completa-se com ¦=¦.\n\nLeia ¦n¦ e depois ¦n¦ linhas no formato ¦M texto¦, onde ¦M¦ é ¦E¦ (codificar o texto em Base64) ou ¦D¦ (decodificar o texto de Base64 para ASCII). Imprima o resultado de cada uma. Os textos não têm espaços nem acentos.`,
      r`Base64 is **not encryption**: it is just a way to write bytes with 64 symbols (¦A-Z a-z 0-9 + /¦, in that order). Every 3 bytes (24 bits) become 4 symbols of 6 bits; if 1 or 2 bytes are left over, it is padded with ¦=¦.\n\nRead ¦n¦ and then ¦n¦ lines in the format ¦M text¦, where ¦M¦ is ¦E¦ (encode the text to Base64) or ¦D¦ (decode the text from Base64 to ASCII). Print the result of each one. The texts have no spaces or accents.`,
    ],
    ["Junte 3 bytes em v = b0*65536 + b1*256 + b2 e extraia 6 bits com v // 262144 % 64, v // 4096 % 64, v // 64 % 64, v % 64. Na volta, use T.find(letra).", "Join 3 bytes as v = b0*65536 + b1*256 + b2 and extract 6 bits with v // 262144 % 64, v // 4096 % 64, v // 64 % 64, v % 64. Going back, use T.find(letter)."],
    [
      r`T = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"


def codificar(s: str) -> str:
    # 3 bytes -> 4 símbolos; complete com "=" quando faltar byte
    return ""


def decodificar(s: str) -> str:
    # 4 símbolos -> até 3 bytes; "=" não conta
    return ""


n = int(input())
for i in range(n):
    linha = input()
    modo = linha[0]
    texto = linha[2:]
    if modo == "E":
        print(codificar(texto))
    else:
        print(decodificar(texto))
`,
      r`T = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"


def codificar(s: str) -> str:
    # 3 bytes -> 4 symbols; pad with "=" when a byte is missing
    return ""


def decodificar(s: str) -> str:
    # 4 symbols -> up to 3 bytes; "=" does not count
    return ""


n = int(input())
for i in range(n):
    linha = input()
    modo = linha[0]
    texto = linha[2:]
    if modo == "E":
        print(codificar(texto))
    else:
        print(decodificar(texto))
`,
    ],
    ["4\nE Man\nE Ma\nE M\nE Padaria\n", "3\nD TWFu\nD UGFkYXJpYQ==\nD U2VuaGE=\n", "3\nE senha123\nD c2VuaGExMjM=\nE ab\n"],
  ),
  quiz("bk-cy-6-quiz", ["Quiz: senhas e criptografia", "Quiz: passwords and cryptography"], [
    choice(["Base64 é…", "Base64 is…"], [["Uma codificação reversível sem chave, não uma proteção", "A reversible encoding with no key, not a protection"], ["Uma criptografia forte", "Strong encryption"], ["Um hash", "A hash"], ["Um tipo de firewall", "A kind of firewall"]], 0, ["Qualquer um decodifica na hora.", "Anyone decodes it instantly."]),
    choice(["Para que serve o sal numa senha?", "What is the salt for in a password?"], [["Fazer hashes diferentes para senhas iguais e inutilizar tabelas prontas", "Making different hashes for equal passwords and defeating ready-made tables"], ["Deixar o hash menor", "Making the hash shorter"], ["Esconder o usuário", "Hiding the user"], ["Cifrar o hash com chave", "Encrypting the hash with a key"]], 0, ["O sal é único por usuário e pode ficar guardado junto do hash.", "The salt is unique per user and can be stored next to the hash."]),
    choice(["Qual destas é a melhor escolha para guardar senhas?", "Which of these is the best choice to store passwords?"], ["Argon2 ou bcrypt", "MD5", "SHA-1", "Base64"], 0, ["Funções lentas de propósito encarecem cada tentativa de adivinhação.", "Deliberately slow functions make each guess more expensive."]),
    choice(["Qual MFA resiste melhor a phishing?", "Which MFA resists phishing best?"], [["Chave de segurança FIDO2 / passkey", "FIDO2 security key / passkey"], ["Código por SMS", "SMS code"], ["Pergunta secreta", "Secret question"], ["Senha mais longa", "A longer password"]], 0, ["A chave só funciona no site verdadeiro.", "The key only works on the real site."]),
    num(["Quantos bits de entropia tem (aproximadamente) um espaço de ¦2^20¦ senhas?", "How many bits of entropy does a space of ¦2^20¦ passwords have?"], 20, ["log2(2^20) = 20.", "log2(2^20) = 20."]),
    choice(["Reutilizar a mesma senha em vários sites é perigoso porque…", "Reusing the same password on several sites is dangerous because…"], [["Um vazamento em um site abre as contas nos outros (credential stuffing)", "A leak on one site opens the accounts on the others (credential stuffing)"], ["Deixa o computador lento", "It slows the computer down"], ["Gasta memória", "It uses memory"], ["Não tem problema nenhum", "There is no problem"]], 0, ["Por isso: senha única por site, num gerenciador.", "Hence: one unique password per site, in a manager."]),
  ], 28),
]);

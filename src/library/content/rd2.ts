import { choice, mod, order, page, prog, quiz, r } from "../h";

/* ───────── capítulo 5: transporte ───────── */
export const rd5 = mod("bk-rd-c5", ["5. Transporte: TCP e UDP", "5. Transport: TCP and UDP"], [
  page(
    "bk-rd-5-portas",
    ["Portas: o apartamento dentro do prédio", "Ports: the flat inside the building"],
    [
      r`
O IP leva o pacote até a **máquina**. Mas numa máquina rodam muitos programas ao mesmo tempo: o navegador, o app de música, o cliente de e-mail. Para quem entregar? Para isso existe a **porta** (*port*), um número de **0 a 65535**. O IP é o endereço do prédio; a porta é o **número do apartamento**.

Uma conexão é identificada por **quatro informações**: IP de origem, porta de origem, IP de destino e porta de destino. Dois navegadores abertos no mesmo site usam **portas de origem diferentes**, e é assim que as respostas não se misturam.

## Portas bem conhecidas

| Porta | Serviço |
|---|---|
| ¦22¦ | SSH (terminal remoto) |
| ¦25¦ / ¦587¦ | envio de e-mail (SMTP) |
| ¦53¦ | DNS |
| ¦80¦ | HTTP |
| ¦443¦ | HTTPS |
| ¦3306¦ | MySQL |
| ¦5432¦ | PostgreSQL |

As portas **de 0 a 1023** são "reservadas" aos serviços padrão (precisam de permissão de administrador no Unix). As portas altas, de **49152 em diante**, são as **efêmeras**: o sistema escolhe uma ao acaso para cada conexão que **você** abre.

Quando você roda um servidor de testes em ¦localhost:3000¦, está dizendo "a máquina eu mesmo, o apartamento 3000". Se o programa avisa **"porta já em uso"** (*address already in use*), outro processo já é dono dessa porta.

## O socket

O programa pede ao sistema operacional um **socket**: uma "tomada" que representa uma ponta de conexão (um IP e uma porta). Escrever no socket envia dados; ler recebe. É o que você vê por baixo de ¦fetch¦, de ¦curl¦ e dos servidores do livro de Arquitetura. Lá no livro de Sistemas Operacionais isso aparece como uma *syscall*, e tudo é arquivo: o socket também.
`,
      r`
IP takes the packet to the **machine**. But many programs run on a machine at the same time: the browser, the music app, the email client. Who gets it? That is what the **port** is for, a number from **0 to 65535**. IP is the building's address; the port is the **flat number**.

A connection is identified by **four pieces of information**: source IP, source port, destination IP and destination port. Two browsers open on the same site use **different source ports**, which is how the answers do not get mixed up.

## Well-known ports

| Port | Service |
|---|---|
| ¦22¦ | SSH (remote terminal) |
| ¦25¦ / ¦587¦ | sending email (SMTP) |
| ¦53¦ | DNS |
| ¦80¦ | HTTP |
| ¦443¦ | HTTPS |
| ¦3306¦ | MySQL |
| ¦5432¦ | PostgreSQL |

Ports **0 to 1023** are "reserved" for standard services (they need administrator permission on Unix). The high ports, **49152 and up**, are the **ephemeral** ones: the system picks one at random for each connection **you** open.

When you run a test server on ¦localhost:3000¦, you are saying "the machine itself, flat 3000". If the program warns **"address already in use"**, another process already owns that port.

## The socket

The program asks the operating system for a **socket**: a "plug" representing one end of a connection (an IP and a port). Writing to the socket sends data; reading receives. It is what you see underneath ¦fetch¦, ¦curl¦ and the servers of the Architecture book. In the Operating Systems book this appears as a *syscall*, and everything is a file: the socket too.
`,
    ],
    [
      ["rd-porta", ["Porta de rede", "Network port"], ["O número de 0 a 65535 que diz a qual programa da máquina o pacote se destina.", "The number from 0 to 65535 that says which program on the machine the packet is for."]],
      ["rd-efemera", ["Porta efêmera", "Ephemeral port"], ["Porta alta escolhida pelo sistema para cada conexão que você abre, só enquanto ela dura.", "A high port picked by the system for each connection you open, only while it lasts."]],
      ["rd-socket", ["Socket", "Socket"], ["Uma ponta de conexão, formada por um IP e uma porta, que o programa lê e escreve como um arquivo.", "One end of a connection, made of an IP and a port, which the program reads and writes like a file."]],
      ["rd-localhost", ["localhost:3000", "localhost:3000"], ["A própria máquina (127.0.0.1) e a porta 3000, comum em servidores de teste.", "The machine itself (127.0.0.1) and port 3000, common in test servers."]],
    ],
  ),
  page(
    "bk-rd-5-tcp",
    ["TCP: a entrega com recibo, e UDP: a carta solta", "TCP: delivery with a receipt, and UDP: the loose letter"],
    [
      r`
A camada de transporte tem dois protocolos principais, com filosofias opostas.

## TCP: confiável, em ordem

O **TCP** (*Transmission Control Protocol*) garante que os bytes chegam **todos, sem erro e na ordem**. Como? Com um "recibo" para cada pedaço.

**Antes de conversar**, os dois lados fazem o **aperto de mão de três vias** (*three-way handshake*):

¦¦¦text
Cliente  --SYN------------>  Servidor    "quero conversar, minha sequência começa em 100"
Cliente  <-SYN+ACK-------   Servidor    "ok, a minha começa em 500, recebi até 100"
Cliente  --ACK------------>  Servidor    "recebi até 500, pode mandar"
¦¦¦

Depois, cada segmento tem um **número de sequência**, e o receptor devolve **ACK** ("recebi até o byte tal"). Se um ACK não volta a tempo, o emissor **reenvia**. O receptor **reordena** o que chegou fora de ordem. Dois cuidados completam o TCP:

- **Controle de fluxo**: o receptor avisa quanto cabe no seu buffer, para o emissor não afogá-lo.
- **Controle de congestionamento**: o emissor começa devagar e **acelera até perder pacotes**, então recua. É por isso que o download "esquenta" no começo.

## UDP: rápido, sem garantias

O **UDP** só põe a porta e manda. **Sem conexão, sem recibo, sem ordem, sem reenvio**. Se um pacote se perde, fica perdido. Parece pior, mas é **muito mais leve e rápido**, e é perfeito quando um atraso é pior que uma falha:

- **Chamadas de vídeo e jogos online**: um quadro atrasado não serve mais, melhor seguir em frente.
- **DNS**: uma pergunta e uma resposta pequenas.
- **Streaming ao vivo**.

| | **TCP** | **UDP** |
|---|---|---|
| Conexão | sim (handshake) | não |
| Entrega e ordem | garantidas | não |
| Velocidade | menor | maior |
| Usos | web, e-mail, arquivos, SSH | voz, jogos, DNS |

O **QUIC**, usado no HTTP/3, é uma mistura: roda sobre UDP, mas refaz no próprio aplicativo a confiabilidade, com menos espera.
`,
      r`
The transport layer has two main protocols, with opposite philosophies.

## TCP: reliable, in order

**TCP** (*Transmission Control Protocol*) guarantees the bytes arrive **all, error-free and in order**. How? With a "receipt" for each piece.

**Before talking**, both sides do the **three-way handshake**:

¦¦¦text
Client  --SYN------------>  Server    "I want to talk, my sequence starts at 100"
Client  <-SYN+ACK-------   Server    "ok, mine starts at 500, I got up to 100"
Client  --ACK------------>  Server    "I got up to 500, go ahead"
¦¦¦

After that, each segment has a **sequence number**, and the receiver sends back an **ACK** ("received up to byte such-and-such"). If an ACK does not return in time, the sender **resends**. The receiver **reorders** what arrived out of order. Two precautions complete TCP:

- **Flow control**: the receiver says how much fits in its buffer, so the sender does not drown it.
- **Congestion control**: the sender starts slow and **speeds up until it loses packets**, then backs off. That is why a download "warms up" at the start.

## UDP: fast, no guarantees

**UDP** just adds the port and sends. **No connection, no receipt, no order, no resend**. If a packet is lost, it stays lost. It sounds worse, but it is **much lighter and faster**, and perfect when a delay is worse than a failure:

- **Video calls and online games**: a late frame is useless, better to move on.
- **DNS**: one small question and one small answer.
- **Live streaming**.

| | **TCP** | **UDP** |
|---|---|---|
| Connection | yes (handshake) | no |
| Delivery and order | guaranteed | no |
| Speed | lower | higher |
| Uses | web, email, files, SSH | voice, games, DNS |

**QUIC**, used in HTTP/3, is a mix: it runs on UDP, but rebuilds reliability in the application itself, with less waiting.
`,
    ],
    [
      ["rd-tcp", ["TCP", "TCP"], ["Protocolo de transporte confiável: conexão, números de sequência, recibos (ACK), reenvio e ordem garantida.", "A reliable transport protocol: connection, sequence numbers, receipts (ACK), resend and guaranteed order."]],
      ["rd-handshake", ["Aperto de mão de três vias", "Three-way handshake"], ["SYN, SYN+ACK, ACK: os três passos com que o TCP abre uma conexão.", "SYN, SYN+ACK, ACK: the three steps TCP uses to open a connection."]],
      ["rd-ack", ["ACK e número de sequência", "ACK and sequence number"], ["O número que ordena os segmentos e o recibo que confirma até onde o receptor recebeu.", "The number that orders the segments and the receipt confirming how far the receiver got."]],
      ["rd-congestionamento", ["Controle de congestionamento", "Congestion control"], ["O TCP acelera até perder pacotes e então recua, para não sobrecarregar a rede.", "TCP speeds up until it loses packets and then backs off, so as not to overload the network."]],
      ["rd-udp", ["UDP", "UDP"], ["Protocolo de transporte sem conexão e sem garantias: leve e rápido, usado em voz, jogos e DNS.", "A transport protocol with no connection and no guarantees: light and fast, used in voice, games and DNS."]],
    ],
  ),
  quiz("bk-rd-5-quiz", ["Quiz: transporte", "Quiz: transport"], [
    choice(["Qual a porta padrão do HTTPS?", "What is the default HTTPS port?"], ["22", "80", "443", "53"], 2, ["80 é HTTP; 443 é HTTPS.", "80 is HTTP; 443 is HTTPS."]),
    choice(["Para que serve a porta?", "What is the port for?"], [["Dizer a qual programa da máquina o pacote se destina", "Saying which program on the machine the packet is for"], ["Escolher a cor do Wi-Fi", "Choosing the Wi-Fi colour"], ["Medir a velocidade", "Measuring speed"], ["Dar nome ao site", "Naming the website"]], 0, ["IP = prédio; porta = apartamento.", "IP = building; port = flat."]),
    order(["Ponha o handshake do TCP na ordem:", "Put the TCP handshake in order:"], [["SYN (cliente pede para conversar)", "SYN (client asks to talk)"], ["SYN+ACK (servidor aceita)", "SYN+ACK (server accepts)"], ["ACK (cliente confirma)", "ACK (client confirms)"]], ["Três passos antes de enviar dados.", "Three steps before sending data."]),
    choice(["Qual protocolo é melhor para uma chamada de vídeo ao vivo?", "Which protocol is better for a live video call?"], [["UDP", "UDP"], ["TCP, sempre", "TCP, always"], ["FTP", "FTP"], ["Nenhum", "None"]], 0, ["Um quadro atrasado não serve mais; melhor seguir em frente.", "A late frame is useless; better to move on."]),
    choice(["O que o TCP faz quando um ACK não volta a tempo?", "What does TCP do when an ACK does not return in time?"], [["Reenvia o segmento", "Resends the segment"], ["Desiste da conexão em silêncio", "Silently gives up on the connection"], ["Troca de protocolo", "Switches protocol"], ["Apaga o arquivo", "Deletes the file"]], 0, ["Esse é o preço da confiabilidade.", "That is the price of reliability."]),
    choice(["O que significa \"address already in use\" ao iniciar um servidor?", "What does \"address already in use\" mean when starting a server?"], [["Outro processo já usa aquela porta", "Another process already uses that port"], ["O IP acabou", "The IP ran out"], ["O disco está cheio", "The disk is full"], ["O DNS caiu", "DNS is down"]], 0, ["Uma porta só pode ter um dono por vez.", "A port can only have one owner at a time."]),
  ], 24),
  prog(
    "bk-rd-5-pacotes",
    ["Remontando uma mensagem", "Reassembling a message"],
    55,
    [r`Os pacotes chegam **fora de ordem**, repetidos ou faltando. Leia ¦k¦ (quantos pacotes a mensagem tem, numerados de 1 a ¦k¦), depois ¦n¦ e depois ¦n¦ linhas ¦seq texto¦ (o texto é uma palavra). Se a mesma ¦seq¦ chegar duas vezes, vale a primeira. Mostre ¦mensagem: ¦ seguida dos textos dos pacotes recebidos, na ordem de ¦seq¦, separados por espaço. Depois, se faltou algum, ¦faltam: ¦ e os números que faltaram separados por espaço; senão, ¦completo¦.`, r`Packets arrive **out of order**, repeated or missing. Read ¦k¦ (how many packets the message has, numbered 1 to ¦k¦), then ¦n¦ and then ¦n¦ lines ¦seq text¦ (the text is one word). If the same ¦seq¦ arrives twice, the first one counts. Print ¦mensagem: ¦ followed by the texts of the received packets, in ¦seq¦ order, separated by spaces. Then, if any is missing, ¦faltam: ¦ and the missing numbers separated by spaces; otherwise ¦completo¦.`],
    ["Duas listas de tamanho k (textos e se recebeu). Posição = seq - 1. Depois percorra de 1 a k.", "Two lists of size k (texts and whether received). Position = seq - 1. Then walk from 1 to k."],
    [r`k = int(input())
n = int(input())
textos: list[str] = []
chegou: list[bool] = []
for i in range(k):
    textos.append("")
    chegou.append(False)
for i in range(n):
    partes = input().split()
    seq = int(partes[0])
    # guarde o texto na posição seq - 1 se ainda não havia chegado
print("mensagem:")
print("completo")
`, r`k = int(input())
n = int(input())
textos: list[str] = []
chegou: list[bool] = []
for i in range(k):
    textos.append("")
    chegou.append(False)
for i in range(n):
    partes = input().split()
    seq = int(partes[0])
    # store the text at position seq - 1 if it had not arrived yet
print("mensagem:")
print("completo")
`],
    ["5\n6\n3 mundo\n1 ola\n2 meu\n2 repetido\n5 fim\n4 bom\n", "4\n3\n4 d\n1 a\n3 c\n", "3\n1\n2 b\n"],
  ),
]);

/* ───────── capítulo 6: DNS ───────── */
export const rd6 = mod("bk-rd-c6", ["6. DNS: a lista telefônica", "6. DNS: the phone book"], [
  page(
    "bk-rd-6-dns",
    ["Do nome ao número", "From name to number"],
    [
      r`
Ninguém decora ¦142.250.219.46¦. Decoramos ¦google.com¦. O **DNS** (*Domain Name System*) é o sistema que **traduz nomes em endereços IP**. É um dos serviços mais importantes da internet: se o DNS cai, "a internet cai", mesmo com tudo funcionando por baixo.

## Um nome tem partes, lidas da direita para a esquerda

¦¦¦text
   www . exemplo . com . br .
    |       |       |    |   └─ raiz (o ponto final, quase sempre omitido)
    |       |       |    └───── domínio de topo de país (TLD)
    |       |       └────────── domínio de topo (TLD genérico)
    |       └────────────────── o nome registrado por você
    └────────────────────────── subdomínio
¦¦¦

O DNS é uma **hierarquia**: em vez de um servidor com tudo, há uma árvore, com cada nível sabendo apenas quem cuida do nível abaixo.

## Quem participa

- O **resolvedor** (*resolver*): o servidor que **faz o trabalho por você**, em geral o do seu provedor, o ¦8.8.8.8¦ do Google ou o ¦1.1.1.1¦ da Cloudflare.
- Os **servidores raiz**: sabem quem cuida de cada TLD (¦.com¦, ¦.br¦).
- Os servidores do **TLD**: sabem quem cuida de cada domínio registrado.
- O **servidor autoritativo**: o que tem a resposta definitiva para o domínio.

## A conversa, passo a passo

Seu navegador quer ¦www.exemplo.com¦:

1. Pergunta ao **resolvedor**.
2. O resolvedor, que não sabe, pergunta à **raiz**: "quem cuida de ¦.com¦?" A raiz indica o servidor do TLD.
3. Pergunta ao **TLD**: "quem cuida de ¦exemplo.com¦?" Ele indica o servidor autoritativo.
4. Pergunta ao **autoritativo**: "qual o IP de ¦www.exemplo.com¦?" Ele responde.
5. O resolvedor devolve o IP ao navegador, e **guarda**.

Tudo isso em menos de 100 ms, quase sempre sobre **UDP, porta 53**.
`,
      r`
Nobody memorises ¦142.250.219.46¦. We memorise ¦google.com¦. **DNS** (*Domain Name System*) is the system that **translates names into IP addresses**. It is one of the most important services on the internet: if DNS goes down, "the internet goes down", even with everything underneath working.

## A name has parts, read from right to left

¦¦¦text
   www . example . com . br .
    |       |        |    |   └─ root (the final dot, almost always omitted)
    |       |        |    └───── country top-level domain (TLD)
    |       |        └────────── generic top-level domain (TLD)
    |       └─────────────────── the name you registered
    └─────────────────────────── subdomain
¦¦¦

DNS is a **hierarchy**: instead of one server with everything, there is a tree, each level knowing only who takes care of the level below.

## Who takes part

- The **resolver**: the server that **does the work for you**, usually your provider's, Google's ¦8.8.8.8¦ or Cloudflare's ¦1.1.1.1¦.
- The **root servers**: they know who handles each TLD (¦.com¦, ¦.br¦).
- The **TLD** servers: they know who handles each registered domain.
- The **authoritative server**: the one with the definitive answer for the domain.

## The conversation, step by step

Your browser wants ¦www.example.com¦:

1. It asks the **resolver**.
2. The resolver, which does not know, asks the **root**: "who handles ¦.com¦?" The root points to the TLD server.
3. It asks the **TLD**: "who handles ¦example.com¦?" It points to the authoritative server.
4. It asks the **authoritative**: "what is the IP of ¦www.example.com¦?" It answers.
5. The resolver returns the IP to the browser, and **keeps it**.

All of this in under 100 ms, almost always over **UDP, port 53**.
`,
    ],
    [
      ["rd-dns", ["DNS", "DNS (system)"], ["O sistema que traduz nomes como exemplo.com em endereços IP, organizado em hierarquia.", "The system that translates names like example.com into IP addresses, organised in a hierarchy."]],
      ["rd-resolvedor", ["Resolvedor DNS", "DNS resolver"], ["O servidor que faz as perguntas à hierarquia por você e guarda as respostas (8.8.8.8, 1.1.1.1).", "The server that asks the hierarchy on your behalf and keeps the answers (8.8.8.8, 1.1.1.1)."]],
      ["rd-tld", ["Domínio de topo (TLD)", "Top-level domain (TLD)"], ["A última parte do nome: .com, .org, .br. Cada um tem servidores que sabem quem cuida dos domínios dele.", "The last part of the name: .com, .org, .br. Each has servers that know who handles its domains."]],
      ["rd-autoritativo", ["Servidor autoritativo", "Authoritative server"], ["O servidor que guarda a resposta definitiva de um domínio.", "The server that keeps a domain's definitive answer."]],
    ],
  ),
  page(
    "bk-rd-6-cache",
    ["Cache, TTL e os tipos de registro", "Cache, TTL and record types"],
    [
      r`
Se cada visita a um site repetisse as cinco perguntas, o DNS seria lento e sobrecarregado. A solução é o **cache**: quem recebe uma resposta **a guarda por um tempo**, e responde as próximas perguntas **na hora**.

## TTL: por quanto tempo vale

Cada resposta de DNS vem com um **TTL** (*time to live*), em segundos: "pode guardar por 300 segundos". Depois disso, a cópia **expira** e é preciso perguntar de novo. O cache existe em vários lugares: no **navegador**, no **sistema operacional**, no **roteador de casa**, no **resolvedor** do provedor.

O TTL é um **equilíbrio**:

- **TTL longo** (um dia): menos consultas, mais rápido; mas, se o IP mudar, **demora a propagar**.
- **TTL curto** (1 minuto): mudanças valem logo, mas mais consultas.

É por isso que, ao trocar um site de servidor, a gente **baixa o TTL com antecedência**, e por isso se diz que "o DNS demora a propagar": é o cache dos outros expirando.

## Os registros mais comuns

| Tipo | O que guarda | Exemplo |
|---|---|---|
| **A** | nome → IPv4 | ¦exemplo.com → 93.184.216.34¦ |
| **AAAA** | nome → IPv6 | ¦exemplo.com → 2606:2800::1¦ |
| **CNAME** | apelido para outro nome | ¦www → exemplo.com¦ |
| **MX** | servidor de e-mail do domínio | ¦exemplo.com → mail.exemplo.com¦ |
| **TXT** | texto livre (verificações, SPF) | ¦"v=spf1 …"¦ |
| **NS** | quem é o servidor autoritativo | ¦ns1.provedor.com¦ |

Quando o nome **não existe**, a resposta é **NXDOMAIN** ("domínio inexistente").

## Para ver na prática

¦¦¦bash
dig exemplo.com          # a consulta completa
nslookup exemplo.com     # a versão simples, que existe até no Windows
¦¦¦

E o arquivo ¦/etc/hosts¦ (no Windows, ¦C:\Windows\System32\drivers\etc\hosts¦) é um mini-DNS **local**: uma linha ali vale mais que qualquer servidor.
`,
      r`
If every visit to a site repeated the five questions, DNS would be slow and overloaded. The solution is **caching**: whoever receives an answer **keeps it for a while**, and answers the next questions **immediately**.

## TTL: for how long it is valid

Each DNS answer comes with a **TTL** (*time to live*), in seconds: "you may keep this for 300 seconds". After that, the copy **expires** and you must ask again. Caches exist in several places: in the **browser**, in the **operating system**, in the **home router**, in the provider's **resolver**.

TTL is a **balance**:

- **Long TTL** (a day): fewer queries, faster; but if the IP changes, it **takes long to propagate**.
- **Short TTL** (1 minute): changes apply soon, but more queries.

That is why, when moving a site to another server, we **lower the TTL in advance**, and why people say "DNS takes time to propagate": it is the others' caches expiring.

## The most common records

| Type | What it stores | Example |
|---|---|---|
| **A** | name → IPv4 | ¦example.com → 93.184.216.34¦ |
| **AAAA** | name → IPv6 | ¦example.com → 2606:2800::1¦ |
| **CNAME** | alias to another name | ¦www → example.com¦ |
| **MX** | the domain's email server | ¦example.com → mail.example.com¦ |
| **TXT** | free text (verifications, SPF) | ¦"v=spf1 …"¦ |
| **NS** | who the authoritative server is | ¦ns1.provider.com¦ |

When the name **does not exist**, the answer is **NXDOMAIN** ("non-existent domain").

## To see it in practice

¦¦¦bash
dig example.com          # the full query
nslookup example.com     # the simple version, which even exists on Windows
¦¦¦

And the ¦/etc/hosts¦ file (on Windows, ¦C:\Windows\System32\drivers\etc\hosts¦) is a **local** mini-DNS: a line there beats any server.
`,
    ],
    [
      ["rd-dnscache", ["Cache de DNS", "DNS cache"], ["A cópia da resposta guardada por um tempo no navegador, no sistema, no roteador e no resolvedor.", "The copy of the answer kept for a while in the browser, the system, the router and the resolver."]],
      ["rd-ttldns", ["TTL do DNS", "DNS TTL"], ["Os segundos pelos quais uma resposta de DNS pode ser guardada. Por isso o DNS \"demora a propagar\".", "The seconds for which a DNS answer may be kept. That is why DNS \"takes time to propagate\"."]],
      ["rd-registros", ["Registros A, CNAME e MX", "A, CNAME and MX records"], ["A: nome para IPv4; CNAME: apelido; MX: servidor de e-mail. (AAAA é o A para IPv6.)", "A: name to IPv4; CNAME: alias; MX: email server. (AAAA is A for IPv6.)"]],
      ["rd-nxdomain", ["NXDOMAIN", "NXDOMAIN"], ["A resposta do DNS para um nome que não existe.", "DNS's answer for a name that does not exist."]],
      ["rd-hosts", ["Arquivo hosts", "Hosts file"], ["Um mini-DNS local, em /etc/hosts, que vale mais que qualquer servidor.", "A local mini-DNS, in /etc/hosts, that beats any server."]],
    ],
  ),
  quiz("bk-rd-6-quiz", ["Quiz: DNS", "Quiz: DNS"], [
    choice(["O que o DNS faz?", "What does DNS do?"], [["Traduz nomes em endereços IP", "Translates names into IP addresses"], ["Criptografa páginas", "Encrypts pages"], ["Dá IP às máquinas", "Gives IPs to machines"], ["Baixa arquivos", "Downloads files"]], 0, ["A lista telefônica da internet.", "The internet's phone book."]),
    choice(["Qual registro DNS diz o servidor de e-mail de um domínio?", "Which DNS record gives a domain's email server?"], ["A", "CNAME", "MX", "TXT"], 2, ["MX = Mail eXchange.", "MX = Mail eXchange."]),
    choice(["O que o TTL de uma resposta de DNS define?", "What does the TTL of a DNS answer define?"], [["Por quantos segundos ela pode ser guardada em cache", "For how many seconds it can be cached"], ["O tamanho da resposta", "The answer's size"], ["A velocidade do site", "The site's speed"], ["O dono do domínio", "The domain's owner"]], 0, ["Depois disso é preciso perguntar de novo.", "After that you must ask again."]),
    choice(["Por que \"o DNS demora a propagar\" depois de uma mudança?", "Why does \"DNS take time to propagate\" after a change?"], [["Os caches de outros lugares só expiram com o TTL", "Caches elsewhere only expire with the TTL"], ["Porque a luz é lenta", "Because light is slow"], ["Porque o servidor dorme", "Because the server sleeps"], ["Porque o site quebrou", "Because the site broke"]], 0, ["Por isso se baixa o TTL antes de migrar.", "That is why you lower the TTL before migrating."]),
    choice(["O que NXDOMAIN significa?", "What does NXDOMAIN mean?"], [["O nome não existe", "The name does not exist"], ["O servidor caiu", "The server is down"], ["Acesso negado", "Access denied"], ["O site é seguro", "The site is secure"]], 0, ["Non-eXistent Domain.", "Non-eXistent Domain."]),
    order(["Ponha em ordem a consulta de um nome que não está em cache:", "Put in order the lookup of a name that is not cached:"], [["Perguntar ao resolvedor", "Ask the resolver"], ["Resolvedor pergunta à raiz", "Resolver asks the root"], ["Resolvedor pergunta ao servidor do TLD", "Resolver asks the TLD server"], ["Resolvedor pergunta ao autoritativo e recebe o IP", "Resolver asks the authoritative and gets the IP"]], ["Da raiz para baixo na hierarquia.", "From the root down the hierarchy."]),
  ], 24),
  prog(
    "bk-rd-6-resolver",
    ["Um resolvedor com cache", "A caching resolver"],
    55,
    [r`Simule um resolvedor DNS. Leia ¦n¦ e depois ¦n¦ registros ¦nome ip ttl¦ (o servidor autoritativo). Depois leia ¦m¦ e ¦m¦ consultas ¦tempo nome¦ (o tempo cresce). Para cada consulta mostre: ¦nome -> ip (cache)¦ se a resposta está no cache e ainda vale (**tempo menor que** o instante em que foi guardada mais o ttl); ¦nome -> ip (resolvido)¦ se foi buscada no autoritativo (e então vai para o cache); ou ¦nome -> NXDOMAIN¦ se o nome não existe.`, r`Simulate a DNS resolver. Read ¦n¦ and then ¦n¦ records ¦name ip ttl¦ (the authoritative server). Then read ¦m¦ and ¦m¦ queries ¦time name¦ (time increases). For each query print: ¦name -> ip (cache)¦ if the answer is cached and still valid (**time less than** the instant it was stored plus the ttl); ¦name -> ip (resolvido)¦ if it was fetched from the authoritative (and then goes into the cache); or ¦name -> NXDOMAIN¦ if the name does not exist.`],
    ["Três dicionários: ips[nome], ttls[nome] e expira[nome] (preenchido só ao resolver, com tempo + ttl).", "Three dictionaries: ips[name], ttls[name] and expira[name] (filled only on resolving, with time + ttl)."],
    [r`n = int(input())
ips: dict[str, str] = {}
ttls: dict[str, int] = {}
for i in range(n):
    partes = input().split()
    ips[partes[0]] = partes[1]
    ttls[partes[0]] = int(partes[2])
expira: dict[str, int] = {}
m = int(input())
for i in range(m):
    partes = input().split()
    tempo = int(partes[0])
    nome = partes[1]
    # cache válido? senão resolva no autoritativo (e guarde); senão NXDOMAIN
    print(nome, "-> NXDOMAIN")
`, r`n = int(input())
ips: dict[str, str] = {}
ttls: dict[str, int] = {}
for i in range(n):
    partes = input().split()
    ips[partes[0]] = partes[1]
    ttls[partes[0]] = int(partes[2])
expira: dict[str, int] = {}
m = int(input())
for i in range(m):
    partes = input().split()
    tempo = int(partes[0])
    nome = partes[1]
    # valid cache? otherwise resolve at the authoritative (and store); otherwise NXDOMAIN
    print(nome, "-> NXDOMAIN")
`],
    ["2\nsite.com 1.1.1.1 10\nloja.com 2.2.2.2 5\n6\n0 site.com\n3 site.com\n9 loja.com\n12 site.com\n20 xyz.com\n20 loja.com\n", "1\na.com 9.9.9.9 100\n3\n0 a.com\n99 a.com\n100 a.com\n", "1\nz.org 5.5.5.5 1\n2\n0 z.org\n1 z.org\n"],
  ),
]);

/* ───────── capítulo 7: serviços do dia a dia ───────── */
export const rd7 = mod("bk-rd-c7", ["7. NAT, firewall e VPN", "7. NAT, firewall and VPN"], [
  page(
    "bk-rd-7-nat",
    ["NAT: um IP para a casa toda", "NAT: one IP for the whole house"],
    [
      r`
Lembra que os endereços IPv4 **acabaram**? Sua casa tem dezenas de dispositivos (celulares, TV, notebook, lâmpada inteligente), mas o provedor entrega **um só IP público**. Como todos navegam? Pelo **NAT** (*Network Address Translation*), feito pelo seu roteador.

## Como o NAT funciona

Dentro de casa, cada dispositivo tem um IP **privado** (¦192.168.1.x¦). Quando o celular (¦192.168.1.20¦) abre um site:

1. O pacote sai com origem ¦192.168.1.20:51000¦.
2. O roteador **troca a origem** para o seu IP público e uma porta nova: ¦200.10.5.7:40001¦, e **anota** a troca numa tabela.
3. O site responde para ¦200.10.5.7:40001¦.
4. O roteador consulta a tabela e **devolve** ao ¦192.168.1.20:51000¦.

¦¦¦text
Tabela NAT
192.168.1.20:51000  <->  200.10.5.7:40001
192.168.1.33:49822  <->  200.10.5.7:40002
¦¦¦

Do lado de fora, só se vê **um** IP, o do roteador. Um efeito colateral bom: quem está na internet **não consegue iniciar** uma conexão para um dispositivo seu, porque não há linha na tabela. Funciona como um firewall "de graça", mas não é segurança de verdade.

## O problema: o servidor em casa

Se **você** quer ser o servidor (um jogo, um site no seu computador), ninguém de fora consegue chegar. A solução é o **encaminhamento de portas** (*port forwarding*): você diz ao roteador "tudo que chegar na porta 8080, mande para ¦192.168.1.50¦". É por isso que hospedar em casa dá trabalho, e por que servidores ficam na nuvem, com IP público.

## NAT e IPv6

Com **IPv6** há endereços de sobra, e **cada dispositivo pode ter um IP público**. O NAT deixa de ser necessário (o firewall continua sendo).

## NAT em operadoras: CGNAT

Algumas operadoras colocam **vários clientes atrás de um mesmo IP público**, o **CGNAT**. Resultado: nem o encaminhamento de portas da sua casa adianta. Se você não consegue hospedar nada, pergunte ao provedor.
`,
      r`
Remember that IPv4 addresses **ran out**? Your home has dozens of devices (phones, TV, laptop, smart bulb), but the provider gives **one public IP only**. How does everyone browse? Through **NAT** (*Network Address Translation*), done by your router.

## How NAT works

Inside the house, each device has a **private** IP (¦192.168.1.x¦). When the phone (¦192.168.1.20¦) opens a site:

1. The packet leaves with source ¦192.168.1.20:51000¦.
2. The router **swaps the source** for its public IP and a new port: ¦200.10.5.7:40001¦, and **notes** the swap in a table.
3. The site answers to ¦200.10.5.7:40001¦.
4. The router looks up the table and **hands it back** to ¦192.168.1.20:51000¦.

¦¦¦text
NAT table
192.168.1.20:51000  <->  200.10.5.7:40001
192.168.1.33:49822  <->  200.10.5.7:40002
¦¦¦

From outside, only **one** IP is seen, the router's. A nice side effect: someone on the internet **cannot start** a connection to a device of yours, since there is no row in the table. It acts as a "free" firewall, but it is not real security.

## The problem: the server at home

If **you** want to be the server (a game, a site on your computer), nobody outside can reach you. The solution is **port forwarding**: you tell the router "everything arriving on port 8080, send to ¦192.168.1.50¦". That is why hosting at home is hard work, and why servers live in the cloud, with a public IP.

## NAT and IPv6

With **IPv6** there are addresses to spare, and **each device can have a public IP**. NAT is no longer necessary (the firewall still is).

## NAT at carriers: CGNAT

Some carriers put **several customers behind the same public IP**, the **CGNAT**. Result: not even port forwarding at your home helps. If you cannot host anything, ask your provider.
`,
    ],
    [
      ["rd-nat", ["NAT", "NAT"], ["O roteador troca o IP privado de saída pelo público (e uma porta nova), e guarda a troca numa tabela para devolver as respostas.", "The router swaps the outgoing private IP for the public one (and a new port), keeping the swap in a table to return answers."]],
      ["rd-portforward", ["Encaminhamento de portas", "Port forwarding"], ["Regra no roteador que manda o que chega numa porta para um dispositivo de dentro de casa.", "A router rule that sends what arrives on a port to a device inside the house."]],
      ["rd-cgnat", ["CGNAT", "CGNAT"], ["Várias casas atrás do mesmo IP público, feito pela operadora; impede hospedar algo em casa.", "Several homes behind the same public IP, done by the carrier; it prevents hosting anything at home."]],
    ],
  ),
  page(
    "bk-rd-7-firewall",
    ["Firewall, proxy e VPN", "Firewall, proxy and VPN"],
    [
      r`
## Firewall: o porteiro

O **firewall** é um filtro de pacotes: lê as **regras** e decide, para cada pacote, **permitir** ou **bloquear**. Cada regra olha para o **protocolo**, o **IP** e a **porta**.

¦¦¦text
1. allow  tcp  443    # navegação segura
2. allow  tcp  22     # SSH
3. deny   tcp  any    # o resto do TCP
¦¦¦

Duas ideias importantes:

- **A primeira regra que casa vale**, e as seguintes são ignoradas. A **ordem** importa: colocar um "deny tudo" no topo bloqueia tudo.
- A política padrão (**quando nenhuma regra casa**) deve ser **negar**: o que não foi explicitamente permitido, não passa. É o princípio do **privilégio mínimo**.

Há firewalls no **roteador**, no **sistema operacional** (¦ufw¦, ¦iptables¦, o do Windows) e **na nuvem** (os *security groups*). Um firewall "com estado" (*stateful*) **lembra** das conexões que você abriu e deixa as **respostas** voltarem automaticamente.

## Proxy: o intermediário

Um **proxy** fica **no meio** e fala em nome de alguém.

- **Proxy direto** (*forward*): você o configura, e ele faz os pedidos por você. Escolas e empresas usam para filtrar e guardar cache.
- **Proxy reverso** (*reverse*): fica **na frente dos servidores**, esconde-os e distribui o trabalho; é o papel do ¦nginx¦ e do **balanceador de carga** do livro de Arquitetura.

## VPN: um túnel privado

Uma **VPN** (*Virtual Private Network*) cria um **túnel cifrado** até outra rede. Todo o seu tráfego entra no túnel e **sai de lá**.

- Para o **trabalho**: você acessa a rede interna da empresa como se estivesse lá.
- Para a **privacidade em redes públicas**: o café não vê o que você faz.

O que a VPN **não** faz: ela não esconde você do site em que está logado, e você passa a **confiar no provedor da VPN**, que vê o seu tráfego em vez do café. Não é mágica, é trocar em quem se confia.
`,
      r`
## Firewall: the doorman

The **firewall** is a packet filter: it reads the **rules** and decides, for each packet, to **allow** or **block**. Each rule looks at the **protocol**, the **IP** and the **port**.

¦¦¦text
1. allow  tcp  443    # secure browsing
2. allow  tcp  22     # SSH
3. deny   tcp  any    # the rest of TCP
¦¦¦

Two important ideas:

- **The first rule that matches wins**, and the following ones are ignored. **Order** matters: putting a "deny all" at the top blocks everything.
- The default policy (**when no rule matches**) should be to **deny**: what was not explicitly allowed does not pass. That is the **least privilege** principle.

There are firewalls in the **router**, in the **operating system** (¦ufw¦, ¦iptables¦, Windows's) and **in the cloud** (*security groups*). A **stateful** firewall **remembers** the connections you opened and lets the **answers** come back automatically.

## Proxy: the intermediary

A **proxy** sits **in the middle** and speaks on someone's behalf.

- **Forward proxy**: you configure it, and it makes the requests for you. Schools and companies use it to filter and cache.
- **Reverse proxy**: sits **in front of the servers**, hides them and spreads the work; it is the role of ¦nginx¦ and the **load balancer** of the Architecture book.

## VPN: a private tunnel

A **VPN** (*Virtual Private Network*) creates an **encrypted tunnel** to another network. All your traffic enters the tunnel and **comes out there**.

- For **work**: you reach the company's internal network as if you were there.
- For **privacy on public networks**: the café does not see what you do.

What a VPN does **not** do: it does not hide you from the site you are logged in to, and you start to **trust the VPN provider**, which sees your traffic instead of the café. It is not magic, it is swapping whom you trust.
`,
    ],
    [
      ["rd-firewall", ["Firewall", "Firewall"], ["O filtro que lê as regras e permite ou bloqueia cada pacote, por protocolo, IP e porta. A primeira regra que casa vale.", "The filter that reads the rules and allows or blocks each packet, by protocol, IP and port. The first matching rule wins."]],
      ["rd-negarpadrao", ["Negar por padrão", "Default deny"], ["O que não foi explicitamente permitido não passa; é a política mais segura.", "What was not explicitly allowed does not pass; it is the safest policy."]],
      ["rd-proxy", ["Proxy", "Proxy"], ["Um intermediário que fala em nome de alguém: direto (para o cliente) ou reverso (na frente dos servidores).", "An intermediary that speaks on someone's behalf: forward (for the client) or reverse (in front of the servers)."]],
      ["rd-vpn", ["VPN", "VPN"], ["Um túnel cifrado até outra rede, que troca em quem você confia; não torna você invisível.", "An encrypted tunnel to another network, which swaps whom you trust; it does not make you invisible."]],
    ],
  ),
  quiz("bk-rd-7-quiz", ["Quiz: NAT, firewall e VPN", "Quiz: NAT, firewall and VPN"], [
    choice(["Para que serve o NAT?", "What is NAT for?"], [["Vários dispositivos compartilharem um IP público", "Many devices sharing one public IP"], ["Traduzir nomes de sites", "Translating website names"], ["Cifrar o Wi-Fi", "Encrypting Wi-Fi"], ["Dar velocidade", "Giving speed"]], 0, ["O roteador troca o IP privado pelo público e anota a troca.", "The router swaps the private IP for the public one and notes the swap."]),
    choice(["Por que é difícil ser servidor numa rede doméstica?", "Why is it hard to be a server on a home network?"], [["O NAT não deixa quem está fora iniciar a conexão", "NAT does not let outsiders start the connection"], ["O Wi-Fi não envia dados", "Wi-Fi does not send data"], ["Servidores precisam de monitor", "Servers need a monitor"], ["O IPv6 proíbe", "IPv6 forbids it"]], 0, ["Só com encaminhamento de portas, e nem sempre (CGNAT).", "Only with port forwarding, and not always (CGNAT)."]),
    choice(["Num firewall, qual regra vale quando duas casam com o pacote?", "In a firewall, which rule counts when two match the packet?"], [["A primeira da lista", "The first in the list"], ["A última", "The last"], ["As duas", "Both"], ["A mais longa", "The longest"]], 0, ["Por isso a ordem importa.", "That is why order matters."]),
    choice(["Qual deve ser a política padrão quando nenhuma regra casa?", "What should the default policy be when no rule matches?"], [["Negar", "Deny"], ["Permitir", "Allow"], ["Perguntar ao usuário", "Ask the user"], ["Reiniciar", "Restart"]], 0, ["Privilégio mínimo.", "Least privilege."]),
    choice(["O que um proxy reverso faz?", "What does a reverse proxy do?"], [["Fica na frente dos servidores e distribui o trabalho", "Sits in front of the servers and spreads the work"], ["Baixa vírus", "Downloads viruses"], ["Troca a senha", "Changes the password"], ["Guarda fotos", "Stores photos"]], 0, ["É o papel do nginx e do balanceador.", "It is the role of nginx and the load balancer."]),
    choice(["O que a VPN NÃO faz?", "What does a VPN NOT do?"], [["Esconder você do site em que está logado", "Hide you from the site you are logged in to"], ["Cifrar o túnel", "Encrypt the tunnel"], ["Dar acesso à rede da empresa", "Give access to the company's network"], ["Proteger no Wi-Fi do café", "Protect you on the café's Wi-Fi"]], 0, ["Você passa a confiar no provedor da VPN.", "You start trusting the VPN provider."]),
  ], 24),
  prog(
    "bk-rd-7-regras",
    ["Um firewall de regras", "A rule-based firewall"],
    55,
    [r`Implemente um firewall. Leia ¦n¦ e depois ¦n¦ regras ¦ação protocolo porta¦, onde ação é ¦allow¦ ou ¦deny¦ e a porta pode ser um número ou ¦any¦. Depois leia ¦m¦ e ¦m¦ pacotes ¦protocolo porta¦. Para cada pacote, a **primeira regra** com o mesmo protocolo e a mesma porta (ou ¦any¦) decide; se nenhuma casa, o padrão é ¦deny¦. Mostre ¦allow¦ ou ¦deny¦ para cada pacote.`, r`Implement a firewall. Read ¦n¦ and then ¦n¦ rules ¦action protocol port¦, where action is ¦allow¦ or ¦deny¦ and the port can be a number or ¦any¦. Then read ¦m¦ and ¦m¦ packets ¦protocol port¦. For each packet, the **first rule** with the same protocol and the same port (or ¦any¦) decides; if none matches, the default is ¦deny¦. Print ¦allow¦ or ¦deny¦ for each packet.`],
    ["Para cada pacote, percorra as regras na ordem e pare na primeira que casa (use uma variável decisao e um indicador de que já decidiu).", "For each packet, walk the rules in order and stop at the first that matches (use a decision variable and a flag saying it already decided)."],
    [r`n = int(input())
acoes: list[str] = []
protos: list[str] = []
portas: list[str] = []
for i in range(n):
    p = input().split()
    acoes.append(p[0])
    protos.append(p[1])
    portas.append(p[2])
m = int(input())
for i in range(m):
    pacote = input().split()
    decisao = "deny"
    # a primeira regra que casa decide
    print(decisao)
`, r`n = int(input())
acoes: list[str] = []
protos: list[str] = []
portas: list[str] = []
for i in range(n):
    p = input().split()
    acoes.append(p[0])
    protos.append(p[1])
    portas.append(p[2])
m = int(input())
for i in range(m):
    pacote = input().split()
    decisao = "deny"
    # the first matching rule decides
    print(decisao)
`],
    ["3\nallow tcp 443\nallow tcp 22\ndeny tcp any\n5\ntcp 443\ntcp 22\ntcp 80\nudp 53\ntcp 8080\n", "2\ndeny udp any\nallow udp 53\n3\nudp 53\nudp 123\ntcp 53\n", "1\nallow tcp any\n2\ntcp 1\nudp 1\n"],
  ),
]);

/* ───────── capítulo 8: diagnóstico e segurança ───────── */
export const rd8 = mod("bk-rd-c8", ["8. Diagnóstico e segurança", "8. Troubleshooting and security"], [
  page(
    "bk-rd-8-diagnostico",
    ["ping, traceroute e a lista de perguntas", "ping, traceroute and the list of questions"],
    [
      r`
"Não abre" é a frase mais vaga da informática. Diagnosticar rede é **fazer perguntas de baixo para cima**, até achar onde quebra.

## As ferramentas

- **¦ping destino¦**: manda um pedido de eco (**ICMP**) e mede o **RTT**. Mostra se a máquina responde, **quanto demora** e se há **perda**.
- **¦traceroute destino¦** (no Windows, ¦tracert¦): mostra **cada roteador do caminho** e o tempo até ele. Descobre onde o caminho fica lento ou para. Funciona manipulando o **TTL**: manda pacotes com TTL 1, 2, 3... e cada roteador que o descarta se identifica.
- **¦ip addr¦** (no Windows, ¦ipconfig¦): mostra o **seu IP**, a máscara e o gateway.
- **¦dig¦** ou **¦nslookup¦**: testa o **DNS**.
- **¦curl -v URL¦**: faz o pedido **HTTP**, mostrando cabeçalhos, TLS e o código de status.
- **¦ss -tulpn¦**: quais portas **a sua máquina** está ouvindo e quem é o dono.

## O roteiro (de baixo para cima)

| Passo | Teste | Se falhar… |
|---|---|---|
| 1. Estou ligado à rede? | o Wi-Fi conectou? tenho um IP? | enlace ou DHCP |
| 2. Alcanço o gateway? | ¦ping 192.168.1.1¦ | problema na rede local |
| 3. Alcanço a internet? | ¦ping 8.8.8.8¦ (um IP, **sem nome**) | problema do provedor ou da rota |
| 4. O DNS funciona? | ¦ping google.com¦ ou ¦dig¦ | DNS |
| 5. O serviço responde? | ¦curl -v https://site¦ | porta, firewall, servidor, certificado |

O passo 3 antes do 4 é um truque valioso: se o ¦ping 8.8.8.8¦ funciona e o ¦ping google.com¦ não, o problema **é o DNS**, e não a conexão.

## Lendo um ping

¦¦¦text
64 bytes from 8.8.8.8: icmp_seq=1 ttl=117 time=18.2 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=117 time=19.0 ms
5 packets transmitted, 4 received, 20% packet loss
rtt min/avg/max = 18.2/21.3/26.7 ms
¦¦¦

O que olhar: a **perda** (o ideal é zero), o **tempo médio** e a **variação** entre o mínimo e o máximo (o *jitter*).
`,
      r`
"It won't open" is the vaguest phrase in computing. Diagnosing a network is **asking questions from the bottom up**, until you find where it breaks.

## The tools

- **¦ping destination¦**: sends an echo request (**ICMP**) and measures the **RTT**. It shows whether the machine answers, **how long it takes** and whether there is **loss**.
- **¦traceroute destination¦** (on Windows, ¦tracert¦): shows **each router on the path** and the time to it. It finds where the path gets slow or stops. It works by manipulating the **TTL**: it sends packets with TTL 1, 2, 3... and each router that discards one identifies itself.
- **¦ip addr¦** (on Windows, ¦ipconfig¦): shows **your IP**, the mask and the gateway.
- **¦dig¦** or **¦nslookup¦**: tests **DNS**.
- **¦curl -v URL¦**: makes the **HTTP** request, showing headers, TLS and the status code.
- **¦ss -tulpn¦**: which ports **your machine** is listening on and who owns them.

## The routine (bottom up)

| Step | Test | If it fails… |
|---|---|---|
| 1. Am I on the network? | did Wi-Fi connect? do I have an IP? | link or DHCP |
| 2. Do I reach the gateway? | ¦ping 192.168.1.1¦ | local network problem |
| 3. Do I reach the internet? | ¦ping 8.8.8.8¦ (an IP, **no name**) | provider or route problem |
| 4. Does DNS work? | ¦ping google.com¦ or ¦dig¦ | DNS |
| 5. Does the service answer? | ¦curl -v https://site¦ | port, firewall, server, certificate |

Step 3 before 4 is a valuable trick: if ¦ping 8.8.8.8¦ works and ¦ping google.com¦ does not, the problem **is DNS**, not the connection.

## Reading a ping

¦¦¦text
64 bytes from 8.8.8.8: icmp_seq=1 ttl=117 time=18.2 ms
64 bytes from 8.8.8.8: icmp_seq=2 ttl=117 time=19.0 ms
5 packets transmitted, 4 received, 20% packet loss
rtt min/avg/max = 18.2/21.3/26.7 ms
¦¦¦

What to look at: the **loss** (ideally zero), the **average time** and the **spread** between minimum and maximum (the *jitter*).
`,
    ],
    [
      ["rd-ping", ["ping e ICMP", "ping and ICMP"], ["A ferramenta que manda um eco e mede o RTT e a perda: a primeira pergunta de qualquer diagnóstico.", "The tool that sends an echo and measures RTT and loss: the first question in any diagnosis."]],
      ["rd-traceroute", ["traceroute", "traceroute"], ["Mostra cada roteador do caminho, usando TTLs crescentes para que cada um se identifique.", "Shows each router on the path, using increasing TTLs so each one identifies itself."]],
      ["rd-dig", ["dig e curl", "dig and curl"], ["dig testa o DNS; curl -v faz o pedido HTTP mostrando cabeçalhos e status.", "dig tests DNS; curl -v makes the HTTP request showing headers and status."]],
    ],
  ),
  page(
    "bk-rd-8-seguranca",
    ["Ameaças da rede e como se defender", "Network threats and how to defend"],
    [
      r`
Toda a internet foi desenhada por pessoas que **confiavam umas nas outras**. Hoje não dá para confiar. Veja as ameaças mais comuns e o que as impede.

| Ameaça | Como é | Defesa |
|---|---|---|
| **Escuta** (*sniffing*) | alguém no caminho lê os pacotes (Wi-Fi aberto) | **criptografia**: HTTPS, WPA3, VPN |
| **Homem no meio** (*MITM*) | alguém se faz passar por um lado da conversa | **certificados** e HTTPS válidos |
| **Phishing** | um site falso que imita o verdadeiro para roubar a senha | olhar o **domínio** e usar **chave de acesso** (passkey) |
| **DNS falso** (*spoofing*) | uma resposta de DNS forjada leva ao IP errado | **DNSSEC**, DNS sobre HTTPS e HTTPS |
| **Negação de serviço** (**DoS**/**DDoS**) | milhares de máquinas inundam um servidor até ele cair | filtros, **CDN**, limite de taxa |
| **Varredura de portas** | um programa testa as portas para achar serviços abertos | **firewall** e fechar o que não usa |
| **Força bruta** | tentar milhares de senhas no SSH | chaves, limite de tentativas, ¦fail2ban¦ |

## A chave de tudo: criptografia

O **TLS** (o "S" de HTTPS) faz três coisas:

1. **Cifra** a conversa (ninguém no meio lê).
2. **Autentica** o servidor, por um **certificado** assinado por uma autoridade que o navegador já conhece.
3. Garante a **integridade** (ninguém altera no meio sem ser notado).

A troca de chaves usa **criptografia assimétrica**: uma chave **pública** (que todos conhecem, cifra) e uma **privada** (só você, decifra). Depois, a conversa usa uma **chave simétrica** (a mesma nos dois lados), muito mais rápida.

## Defesa em camadas

Nenhuma proteção basta sozinha. A ideia da **defesa em profundidade** é empilhar várias:

- atualizar o sistema e o roteador (muitos ataques exploram falhas já corrigidas);
- trocar a senha padrão do roteador (¦admin/admin¦ é a primeira que o atacante tenta);
- **negar por padrão** no firewall e fechar portas que não usa;
- cifrar tudo o que passa pela rede.

A lição final do livro: toda a rede é feita de camadas e de **confiança combinada**. Entender cada camada é entender onde essa confiança pode ser quebrada.
`,
      r`
The whole internet was designed by people who **trusted each other**. Today you cannot trust. Here are the most common threats and what stops them.

| Threat | What it is | Defence |
|---|---|---|
| **Eavesdropping** (*sniffing*) | someone on the path reads the packets (open Wi-Fi) | **encryption**: HTTPS, WPA3, VPN |
| **Man in the middle** (*MITM*) | someone pretends to be one side of the conversation | valid **certificates** and HTTPS |
| **Phishing** | a fake site imitating the real one to steal the password | check the **domain** and use a **passkey** |
| **DNS spoofing** | a forged DNS answer leads to the wrong IP | **DNSSEC**, DNS over HTTPS and HTTPS |
| **Denial of service** (**DoS**/**DDoS**) | thousands of machines flood a server until it falls | filters, **CDN**, rate limiting |
| **Port scanning** | a program tests ports to find open services | **firewall** and closing what you do not use |
| **Brute force** | trying thousands of passwords on SSH | keys, attempt limits, ¦fail2ban¦ |

## The key to everything: cryptography

**TLS** (the "S" of HTTPS) does three things:

1. **Encrypts** the conversation (nobody in the middle reads it).
2. **Authenticates** the server, through a **certificate** signed by an authority the browser already knows.
3. Guarantees **integrity** (nobody changes it midway without being noticed).

The key exchange uses **asymmetric cryptography**: a **public** key (which everyone knows, encrypts) and a **private** one (only you, decrypts). Afterwards, the conversation uses a **symmetric key** (the same on both sides), much faster.

## Defence in layers

No protection is enough alone. The idea of **defence in depth** is to stack several:

- update the system and the router (many attacks exploit already-fixed flaws);
- change the router's default password (¦admin/admin¦ is the first the attacker tries);
- **default deny** on the firewall and close ports you do not use;
- encrypt everything that crosses the network.

The book's final lesson: the whole network is made of layers and of **agreed trust**. Understanding each layer is understanding where that trust can be broken.
`,
    ],
    [
      ["rd-mitm", ["Homem no meio (MITM)", "Man in the middle (MITM)"], ["Alguém se faz passar por um lado da conversa. Certificados e HTTPS válidos o impedem.", "Someone pretends to be one side of the conversation. Valid certificates and HTTPS prevent it."]],
      ["rd-ddos", ["DoS e DDoS", "DoS and DDoS"], ["Inundar um servidor com pedidos, de uma ou de milhares de máquinas, até ele não atender mais ninguém.", "Flooding a server with requests, from one or thousands of machines, until it serves nobody."]],
      ["rd-phishing", ["Phishing", "Phishing"], ["Um site ou mensagem falsos que imitam os verdadeiros para roubar senhas.", "A fake site or message imitating the real ones to steal passwords."]],
      ["rd-tls", ["TLS e certificado", "TLS and certificate"], ["Cifra a conversa, autentica o servidor com um certificado assinado e garante a integridade.", "Encrypts the conversation, authenticates the server with a signed certificate and guarantees integrity."]],
      ["rd-assimetrica", ["Criptografia assimétrica", "Asymmetric cryptography"], ["Um par de chaves: a pública cifra, a privada decifra. Serve para trocar a chave simétrica, mais rápida.", "A pair of keys: the public one encrypts, the private one decrypts. Used to exchange the faster symmetric key."]],
      ["rd-profundidade", ["Defesa em profundidade", "Defence in depth"], ["Empilhar várias proteções, porque nenhuma sozinha basta.", "Stacking several protections, because none is enough alone."]],
    ],
  ),
  quiz("bk-rd-8-quiz", ["Quiz final: diagnóstico e segurança", "Final quiz: troubleshooting and security"], [
    choice(["O ¦ping 8.8.8.8¦ funciona, mas o ¦ping google.com¦ não. Onde está o problema?", "¦ping 8.8.8.8¦ works but ¦ping google.com¦ does not. Where is the problem?"], [["No DNS", "In DNS"], ["No cabo", "In the cable"], ["No roteador, com certeza", "In the router, for sure"], ["No Wi-Fi", "In Wi-Fi"]], 0, ["Com o IP, funciona; com o nome, não: o DNS.", "With the IP it works; with the name it does not: DNS."]),
    choice(["Como o traceroute descobre os roteadores do caminho?", "How does traceroute find the routers on the path?"], [["Manda pacotes com TTL 1, 2, 3...", "It sends packets with TTL 1, 2, 3..."], ["Pergunta ao DNS", "It asks DNS"], ["Lê o cabo", "It reads the cable"], ["Adivinha", "It guesses"]], 0, ["Cada roteador que descarta um pacote se identifica.", "Each router that discards a packet identifies itself."]),
    choice(["Qual a defesa mais eficaz contra a escuta num Wi-Fi aberto?", "What is the most effective defence against eavesdropping on open Wi-Fi?"], [["Usar HTTPS ou uma VPN", "Using HTTPS or a VPN"], ["Falar baixo", "Speaking quietly"], ["Reiniciar o celular", "Restarting the phone"], ["Nada", "Nothing"]], 0, ["A criptografia impede que quem está no meio leia.", "Encryption stops whoever is in the middle from reading."]),
    choice(["Num ataque DDoS…", "In a DDoS attack…"], [["Milhares de máquinas inundam um servidor", "Thousands of machines flood a server"], ["Alguém rouba a senha", "Someone steals the password"], ["O cabo é cortado", "The cable is cut"], ["O DNS vira A", "DNS becomes A"]], 0, ["O objetivo é derrubar a disponibilidade.", "The goal is to bring availability down."]),
    choice(["Na criptografia assimétrica, qual chave você pode divulgar a todos?", "In asymmetric cryptography, which key can you share with everyone?"], [["A pública", "The public one"], ["A privada", "The private one"], ["As duas", "Both"], ["Nenhuma", "Neither"]], 0, ["A privada fica só com você.", "The private one stays only with you."]),
    choice(["Qual a primeira providência de segurança num roteador novo?", "What is the first security step on a new router?"], [["Trocar a senha padrão", "Changing the default password"], ["Pintar de preto", "Painting it black"], ["Desligar o Wi-Fi para sempre", "Turning Wi-Fi off forever"], ["Esconder o cabo", "Hiding the cable"]], 0, ["admin/admin é a primeira que o atacante tenta.", "admin/admin is the first the attacker tries."]),
  ], 24),
  prog(
    "bk-rd-8-ping",
    ["Resumo de um ping", "Ping summary"],
    36,
    [r`Leia ¦n¦ e depois ¦n¦ linhas, cada uma com o RTT em ms (um inteiro) ou ¦-¦ para pacote perdido. Mostre ¦enviados=N recebidos=R perda=P%¦, onde a perda é inteira (¦perdidos * 100 // enviados¦). Se ao menos um pacote voltou, mostre também ¦min=A media=M max=B¦ (a média é a divisão inteira da soma pelo número de recebidos); senão, mostre ¦sem resposta¦.`, r`Read ¦n¦ and then ¦n¦ lines, each with the RTT in ms (an integer) or ¦-¦ for a lost packet. Print ¦enviados=N recebidos=R perda=P%¦, where the loss is an integer (¦lost * 100 // sent¦). If at least one packet came back, also print ¦min=A media=M max=B¦ (the average is the integer division of the sum by the number received); otherwise print ¦sem resposta¦.`],
    ["Guarde os valores recebidos numa lista de inteiros e use min(), max() e sum().", "Keep the received values in a list of ints and use min(), max() and sum()."],
    [r`n = int(input())
rtts: list[int] = []
for i in range(n):
    valor = input().strip()
    if valor != "-":
        rtts.append(int(valor))
recebidos = len(rtts)
perda = 0
# calcule a perda
print("enviados=" + str(n), "recebidos=" + str(recebidos), "perda=" + str(perda) + "%")
print("sem resposta")
`, r`n = int(input())
rtts: list[int] = []
for i in range(n):
    valor = input().strip()
    if valor != "-":
        rtts.append(int(valor))
recebidos = len(rtts)
perda = 0
# compute the loss
print("enviados=" + str(n), "recebidos=" + str(recebidos), "perda=" + str(perda) + "%")
print("sem resposta")
`],
    ["5\n18\n19\n-\n26\n20\n", "3\n-\n-\n-\n", "4\n30\n30\n30\n31\n"],
  ),
]);

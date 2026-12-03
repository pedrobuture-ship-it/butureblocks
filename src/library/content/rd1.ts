import { choice, mod, num, order, page, prog, quiz, r } from "../h";

/* ───────── capítulo 1: o que é uma rede ───────── */
export const rd1 = mod("bk-rd-c1", ["1. O que é uma rede", "1. What a network is"], [
  page(
    "bk-rd-1-rede",
    ["Pontos, fios e pacotes", "Dots, wires and packets"],
    [
      r`
Uma **rede** de computadores é um grupo de máquinas ligadas para **trocar informação**. Cada máquina (um celular, um servidor, uma TV) é um **nó**; cada ligação entre dois nós, por cabo, fibra ou ondas de rádio, é um **enlace** (*link*). Só isso. A internet inteira é essa ideia repetida bilhões de vezes.

## Os tamanhos de rede

| Sigla | Nome | Exemplo |
|---|---|---|
| **PAN** | rede pessoal | o fone Bluetooth ligado ao celular |
| **LAN** | rede local | o Wi-Fi da sua casa ou da escola |
| **MAN** | rede metropolitana | a rede de uma cidade |
| **WAN** | rede de longa distância | a ligação entre cidades e países |

A **internet** é uma "rede de redes": milhares de redes de empresas, provedores, universidades e governos que combinaram falar o mesmo idioma (os protocolos) para se conectarem.

## Por que mandar em pacotes?

Imagine enviar um livro de 500 páginas pelo correio. Em vez de um envelope gigante, você manda **uma página por envelope**, cada um com endereço e número. Cada envelope pode ir por um caminho, e o destinatário reorganiza no fim.

É a **comutação de pacotes** (*packet switching*), a base da internet: a mensagem é cortada em **pacotes** pequenos (algo como 1500 bytes), cada um com a origem, o destino e um número de ordem. Vantagens: o mesmo fio é compartilhado por milhões de conversas, e, se um caminho falha, os pacotes seguintes seguem por outro. O contrário é a **comutação de circuitos** do telefone antigo, que reservava uma linha inteira só para a sua ligação.

## O papel de cada equipamento

- **Roteador**: decide para onde cada pacote vai a seguir, entre redes diferentes.
- **Switch**: liga as máquinas de uma mesma rede local.
- **Modem**: converte o sinal do provedor (fibra, cabo) para a sua rede.
- **Ponto de acesso**: a parte do Wi-Fi que fala por ondas de rádio.

Em casa, a "caixinha do provedor" costuma ser tudo isso numa peça só.
`,
      r`
A computer **network** is a group of machines connected to **exchange information**. Each machine (a phone, a server, a TV) is a **node**; each connection between two nodes, by cable, fibre or radio waves, is a **link**. That is all. The whole internet is this idea repeated billions of times.

## Sizes of network

| Acronym | Name | Example |
|---|---|---|
| **PAN** | personal network | the Bluetooth headset linked to a phone |
| **LAN** | local network | the Wi-Fi at your home or school |
| **MAN** | metropolitan network | a city's network |
| **WAN** | wide area network | the link between cities and countries |

The **internet** is a "network of networks": thousands of networks of companies, providers, universities and governments that agreed to speak the same language (the protocols) in order to connect.

## Why send in packets?

Imagine posting a 500-page book. Instead of one giant envelope, you send **one page per envelope**, each with an address and a number. Each envelope may take a different path, and the receiver puts them in order at the end.

This is **packet switching**, the basis of the internet: the message is cut into small **packets** (around 1500 bytes), each with the source, the destination and a sequence number. Advantages: the same wire is shared by millions of conversations, and if one path fails, the next packets go another way. The opposite is the old telephone's **circuit switching**, which reserved a whole line just for your call.

## The role of each device

- **Router**: decides where each packet goes next, between different networks.
- **Switch**: connects the machines of one local network.
- **Modem**: converts the provider's signal (fibre, cable) for your network.
- **Access point**: the part of Wi-Fi that talks by radio.

At home, the "provider's little box" is usually all of these in one piece.
`,
    ],
    [
      ["rd-no", ["Nó e enlace", "Node and link"], ["Nó é qualquer máquina de uma rede; enlace é a ligação entre dois nós, por cabo, fibra ou rádio.", "A node is any machine on a network; a link is the connection between two nodes, by cable, fibre or radio."]],
      ["rd-lan", ["LAN e WAN", "LAN and WAN"], ["Rede local (a da sua casa) e rede de longa distância (entre cidades e países).", "Local network (your home's) and wide area network (between cities and countries)."]],
      ["rd-pacote", ["Pacote", "Packet"], ["Um pedaço pequeno de uma mensagem, com origem, destino e número de ordem.", "A small piece of a message, with a source, a destination and a sequence number."]],
      ["rd-roteador", ["Roteador", "Router"], ["O equipamento que decide para onde cada pacote vai a seguir, entre redes diferentes.", "The device that decides where each packet goes next, between different networks."]],
      ["rd-switch", ["Switch", "Switch"], ["O equipamento que liga as máquinas de uma mesma rede local.", "The device that connects the machines of one local network."]],
    ],
  ),
  page(
    "bk-rd-1-medidas",
    ["Banda, latência e perda", "Bandwidth, latency and loss"],
    [
      r`
Quando alguém diz "minha internet está ruim", pode ser três problemas diferentes. Saber qual é metade da solução.

## Largura de banda (*bandwidth*)

Quanto dá para enviar **por segundo**. Mede-se em **bits por segundo**: ¦Mbps¦ (milhões) ou ¦Gbps¦ (bilhões). Pense na largura de uma estrada: mais pistas, mais carros ao mesmo tempo.

Cuidado com a confusão clássica: a banda usa **bits**, os arquivos usam **bytes**. Um byte tem 8 bits. Uma conexão de **100 Mbps** baixa no máximo **12,5 MB** por segundo. Por isso um arquivo de 100 MB leva pelo menos 8 segundos (100 × 8 ÷ 100).

## Latência (*latency*)

O **tempo de ida** de um pacote, em milissegundos (¦ms¦). Pense no comprimento da estrada: mesmo com mil pistas, uma viagem de São Paulo a Tóquio demora. A luz na fibra leva cerca de 5 ms para cada 1000 km, então a física impõe um mínimo. Para jogos online e chamadas de vídeo, a latência importa mais do que a banda. O **RTT** (*round-trip time*) é a ida e a volta, e é o que o comando ¦ping¦ mede.

## Perda de pacotes (*packet loss*)

Pacotes que **não chegam**: o Wi-Fi falhou, um roteador ficou sobrecarregado. Mesmo 1% de perda já atrapalha uma chamada de vídeo. Perdidos os pacotes, é preciso reenviar (e esperar) ou conviver com buracos na imagem e no som.

## Jitter

É a **variação** da latência: um pacote chega em 20 ms, o seguinte em 80 ms. Dá som picotado em chamadas, mesmo com média boa.

| Sintoma | Provável causa |
|---|---|
| Download demora | pouca **banda** |
| Jogo com "lag" | **latência** alta |
| Vídeo congela e a voz some | **perda** ou **jitter** |

A conta que você mais fará: **tempo = tamanho em bits ÷ banda em bits por segundo**.
`,
      r`
When someone says "my internet is bad", it can be three different problems. Knowing which is half the solution.

## Bandwidth

How much can be sent **per second**. It is measured in **bits per second**: ¦Mbps¦ (millions) or ¦Gbps¦ (billions). Think of a road's width: more lanes, more cars at the same time.

Beware of the classic confusion: bandwidth uses **bits**, files use **bytes**. A byte has 8 bits. A **100 Mbps** connection downloads at most **12.5 MB** per second. That is why a 100 MB file takes at least 8 seconds (100 × 8 ÷ 100).

## Latency

The **travel time** of a packet, in milliseconds (¦ms¦). Think of the road's length: even with a thousand lanes, a trip from São Paulo to Tokyo takes a while. Light in fibre takes about 5 ms for every 1000 km, so physics imposes a minimum. For online games and video calls, latency matters more than bandwidth. The **RTT** (*round-trip time*) is the way there and back, and is what the ¦ping¦ command measures.

## Packet loss

Packets that **do not arrive**: the Wi-Fi failed, a router got overloaded. Even 1% loss already hurts a video call. Once packets are lost, they must be resent (and waited for) or you live with holes in picture and sound.

## Jitter

It is the **variation** in latency: one packet arrives in 20 ms, the next in 80 ms. It makes choppy audio in calls, even with a good average.

| Symptom | Probable cause |
|---|---|
| Download takes long | little **bandwidth** |
| Game "lag" | high **latency** |
| Video freezes and voice drops | **loss** or **jitter** |

The calculation you will do most: **time = size in bits ÷ bandwidth in bits per second**.
`,
    ],
    [
      ["rd-banda", ["Largura de banda", "Bandwidth"], ["Quanto dá para enviar por segundo, em bits por segundo (Mbps, Gbps).", "How much can be sent per second, in bits per second (Mbps, Gbps)."]],
      ["rd-latencia", ["Latência e RTT", "Latency and RTT"], ["O tempo que um pacote leva para chegar; o RTT é a ida e a volta, medido pelo ping.", "The time a packet takes to arrive; RTT is the round trip, measured by ping."]],
      ["rd-perda", ["Perda de pacotes", "Packet loss"], ["Pacotes que não chegam ao destino e precisam ser reenviados ou ficam como buracos.", "Packets that do not reach the destination and must be resent or become holes."]],
      ["rd-jitter", ["Jitter", "Jitter"], ["A variação da latência entre um pacote e outro, que picota som e vídeo.", "The variation in latency from one packet to another, which chops sound and video."]],
    ],
  ),
  quiz("bk-rd-1-quiz", ["Quiz: o que é uma rede", "Quiz: what a network is"], [
    choice(["A internet é…", "The internet is…"], [["Uma rede de redes", "A network of networks"], ["Um computador gigante", "A giant computer"], ["Um programa da Google", "A Google program"], ["Um tipo de cabo", "A type of cable"]], 0, ["Milhares de redes combinaram falar os mesmos protocolos.", "Thousands of networks agreed to speak the same protocols."]),
    choice(["Qual equipamento decide para onde cada pacote vai, entre redes diferentes?", "Which device decides where each packet goes, between different networks?"], ["Switch", "Roteador", "Modem", "Cabo"], 1, ["O roteador olha o destino do pacote.", "The router looks at the packet's destination."]),
    choice(["Por que a internet usa pacotes e não uma linha reservada por ligação?", "Why does the internet use packets and not a line reserved per call?"], [["O mesmo fio é compartilhado por milhões de conversas", "The same wire is shared by millions of conversations"], ["Porque é mais lento", "Because it is slower"], ["Porque pacotes não se perdem nunca", "Because packets are never lost"], ["Por tradição", "Out of tradition"]], 0, ["E se um caminho falha, os pacotes seguem por outro.", "And if one path fails, packets go another way."]),
    num(["Quantos bits tem 1 byte?", "How many bits are in 1 byte?"], 8, ["Por isso 100 Mbps são só 12,5 MB por segundo.", "That is why 100 Mbps is only 12.5 MB per second."]),
    num(["Em quantos segundos (no mínimo) se baixa um arquivo de 50 MB numa conexão de 100 Mbps?", "In how many seconds (at least) is a 50 MB file downloaded over a 100 Mbps connection?"], 4, ["50 × 8 ÷ 100 = 4.", "50 × 8 ÷ 100 = 4."]),
    choice(["Num jogo online, o que mais atrapalha?", "In an online game, what hurts the most?"], [["Latência alta", "High latency"], ["Pouca memória no disco", "Little disk memory"], ["Cor do monitor", "Monitor colour"], ["Cabo curto", "A short cable"]], 0, ["Latência é o tempo de ida e volta.", "Latency is the round-trip time."]),
  ], 24),
  prog(
    "bk-rd-1-transferencia",
    ["Quanto tempo leva o download", "How long the download takes"],
    36,
    [r`Leia ¦n¦ e depois ¦n¦ linhas ¦tamanho velocidade¦: o tamanho de um arquivo em **MB** (megabytes) e a velocidade da conexão em **Mbps** (megabits por segundo). Para cada uma, mostre o tempo mínimo em segundos, **arredondado para cima**, no formato ¦N s¦. Lembre-se: 1 byte tem 8 bits.`, r`Read ¦n¦ and then ¦n¦ lines ¦size speed¦: a file's size in **MB** (megabytes) and the connection speed in **Mbps** (megabits per second). For each one, print the minimum time in seconds, **rounded up**, in the format ¦N s¦. Remember: 1 byte has 8 bits.`],
    ["tempo = (MB * 8) / Mbps. Para arredondar para cima com inteiros: (a + b - 1) // b.", "time = (MB * 8) / Mbps. To round up with integers: (a + b - 1) // b."],
    [r`n = int(input())
for i in range(n):
    partes = input().split()
    mb = int(partes[0])
    mbps = int(partes[1])
    segundos = 0
    # bits = mb * 8; arredonde para cima a divisão por mbps
    print(segundos, "s")
`, r`n = int(input())
for i in range(n):
    partes = input().split()
    mb = int(partes[0])
    mbps = int(partes[1])
    segundos = 0
    # bits = mb * 8; round the division by mbps up
    print(segundos, "s")
`],
    ["3\n100 100\n700 50\n1 1000\n", "2\n4000 200\n25 8\n", "1\n9 3\n"],
  ),
]);

/* ───────── capítulo 2: camadas ───────── */
export const rd2 = mod("bk-rd-c2", ["2. Camadas: uma carta dentro de outra", "2. Layers: a letter inside another"], [
  page(
    "bk-rd-2-camadas",
    ["Por que dividir em camadas", "Why split into layers"],
    [
      r`
Mandar um vídeo de um celular na sua casa até um servidor do outro lado do mundo envolve cabo, rádio, endereços, ordem, erros, criptografia... Se um único programa cuidasse de tudo, seria impossível de construir. A solução é a mesma da arquitetura de software: **camadas**. Cada camada resolve **um problema** e só conversa com a de cima e a de baixo.

## O modelo TCP/IP, em quatro camadas

| Camada | Pergunta que responde | Exemplos |
|---|---|---|
| **Aplicação** | o que as aplicações dizem? | HTTP, DNS, e-mail |
| **Transporte** | como entregar ao programa certo, e com que garantia? | TCP, UDP |
| **Internet** (rede) | como chegar à outra máquina, através de várias redes? | IP |
| **Enlace** (acesso) | como mandar o sinal até o vizinho? | Ethernet, Wi-Fi |

Existe também o **modelo OSI**, de sete camadas (física, enlace, rede, transporte, sessão, apresentação, aplicação). É mais usado para ensinar e dar nome às coisas: quando alguém fala "problema na camada 3", quer dizer no IP; "camada 7" é a aplicação.

## A vantagem do "contrato" entre camadas

O navegador não sabe se você está no Wi-Fi, na fibra ou no 4G: ele só pede ao TCP para entregar bytes. E o Wi-Fi não sabe se carrega um vídeo ou um e-mail. Dá para **trocar uma camada sem mexer nas outras**: foi assim que a internet passou de cabo de cobre para fibra e rádio sem reescrever os sites.

Cada camada oferece um **serviço** à de cima e usa o da de baixo, como as camadas do backend que você viu no livro de Arquitetura (rota, serviço, repositório).

## O IP é a cintura da ampulheta

Há mil aplicações em cima e mil tecnologias de enlace embaixo, mas um único protocolo no meio: o **IP**. Todo mundo precisa falar IP para estar na internet, e é isso que a une.
`,
      r`
Sending a video from a phone in your home to a server on the other side of the world involves cable, radio, addresses, order, errors, encryption... If a single program handled everything it would be impossible to build. The solution is the same as in software architecture: **layers**. Each layer solves **one problem** and only talks to the one above and the one below.

## The TCP/IP model, in four layers

| Layer | Question it answers | Examples |
|---|---|---|
| **Application** | what do the applications say? | HTTP, DNS, email |
| **Transport** | how to deliver to the right program, and with what guarantee? | TCP, UDP |
| **Internet** (network) | how to reach the other machine, across several networks? | IP |
| **Link** (access) | how to send the signal to the neighbour? | Ethernet, Wi-Fi |

There is also the **OSI model**, with seven layers (physical, data link, network, transport, session, presentation, application). It is used more to teach and name things: when someone says "layer 3 problem" they mean IP; "layer 7" is the application.

## The advantage of the "contract" between layers

The browser does not know whether you are on Wi-Fi, fibre or 4G: it just asks TCP to deliver bytes. And Wi-Fi does not know whether it is carrying a video or an email. You can **swap one layer without touching the others**: that is how the internet went from copper cable to fibre and radio without rewriting the websites.

Each layer offers a **service** to the one above and uses the one below, like the backend layers you saw in the Architecture book (route, service, repository).

## IP is the waist of the hourglass

There are a thousand applications on top and a thousand link technologies below, but a single protocol in the middle: **IP**. Everyone must speak IP to be on the internet, and that is what unites it.
`,
    ],
    [
      ["rd-camada", ["Camada", "Layer"], ["Cada camada resolve um problema só e conversa apenas com a de cima e a de baixo.", "Each layer solves a single problem and only talks to the one above and the one below."]],
      ["rd-tcpip", ["Modelo TCP/IP", "TCP/IP model"], ["Quatro camadas: aplicação, transporte, internet e enlace.", "Four layers: application, transport, internet and link."]],
      ["rd-osi", ["Modelo OSI", "OSI model"], ["O modelo de sete camadas usado para ensinar e dar nome aos problemas (camada 3 = IP, camada 7 = aplicação).", "The seven-layer model used to teach and name problems (layer 3 = IP, layer 7 = application)."]],
      ["rd-protocolo", ["Protocolo", "Protocol"], ["O conjunto de regras que duas máquinas combinam para conversar: o idioma da rede.", "The set of rules two machines agree on to talk: the network's language."]],
    ],
  ),
  page(
    "bk-rd-2-encapsulamento",
    ["Encapsulamento: o pacote vira envelope", "Encapsulation: the packet becomes an envelope"],
    [
      r`
Quando seu navegador envia "GET /index.html", essa mensagem desce as camadas, e **cada uma coloca a sua "carta" por fora da anterior**, como bonecas russas:

¦¦¦text
Aplicação:  [ GET /index.html ]
Transporte: [ cab. TCP | GET /index.html ]
Internet:   [ cab. IP | cab. TCP | GET /index.html ]
Enlace:     [ cab. Ethernet | cab. IP | cab. TCP | GET /index.html | rodapé ]
¦¦¦

Esse processo é o **encapsulamento**. Cada **cabeçalho** (*header*) carrega as informações que **aquela camada** precisa:

- **TCP**: porta de origem e de destino, número de sequência, confirmações.
- **IP**: endereço de origem e de destino, TTL.
- **Ethernet**: endereço MAC de origem e de destino.

O nome da peça muda conforme a camada: na aplicação é uma **mensagem**; no transporte, um **segmento** (TCP) ou **datagrama** (UDP); na internet, um **pacote**; no enlace, um **quadro** (*frame*).

## A viagem

1. Seu computador monta o quadro e o manda ao **roteador**.
2. O roteador **desencapsula até o IP**, lê o destino, escolhe o próximo salto, e **encapsula de novo** num quadro novo (o Ethernet muda a cada salto, o IP **não**).
3. Isso se repete até o servidor.
4. No destino, o **desencapsulamento** vai tirando as cartas na ordem inversa: o Ethernet entrega ao IP, o IP ao TCP, o TCP ao programa certo.

O truque está aí: o **roteador só abre até a camada 3**. Ele não lê o conteúdo da sua conversa, só o endereço de destino, como um carteiro que lê só o envelope.

## O que o ¦TTL¦ faz

O IP tem um contador, o **TTL** (*time to live*), que cada roteador diminui em 1. Se chegar a zero, o pacote é descartado. Isso impede que um pacote perdido fique **girando em círculos para sempre**.
`,
      r`
When your browser sends "GET /index.html", that message goes down the layers, and **each one puts its own "letter" around the previous one**, like Russian dolls:

¦¦¦text
Application: [ GET /index.html ]
Transport:   [ TCP hdr | GET /index.html ]
Internet:    [ IP hdr | TCP hdr | GET /index.html ]
Link:        [ Ethernet hdr | IP hdr | TCP hdr | GET /index.html | trailer ]
¦¦¦

This process is **encapsulation**. Each **header** carries the information that **that layer** needs:

- **TCP**: source and destination port, sequence number, acknowledgements.
- **IP**: source and destination address, TTL.
- **Ethernet**: source and destination MAC address.

The name of the piece changes by layer: at the application it is a **message**; at transport, a **segment** (TCP) or **datagram** (UDP); at internet, a **packet**; at link, a **frame**.

## The journey

1. Your computer builds the frame and sends it to the **router**.
2. The router **unwraps up to IP**, reads the destination, picks the next hop, and **wraps again** in a new frame (Ethernet changes at each hop, IP **does not**).
3. This repeats until the server.
4. At the destination, **decapsulation** takes off the letters in reverse order: Ethernet hands over to IP, IP to TCP, TCP to the right program.

The trick is there: the **router only opens up to layer 3**. It does not read the content of your conversation, only the destination address, like a postman who reads only the envelope.

## What ¦TTL¦ does

IP has a counter, the **TTL** (*time to live*), that each router reduces by 1. If it reaches zero, the packet is discarded. This stops a lost packet from **going round in circles forever**.
`,
    ],
    [
      ["rd-encapsulamento", ["Encapsulamento", "Encapsulation"], ["Cada camada embrulha a mensagem da camada de cima com o seu cabeçalho, como bonecas russas.", "Each layer wraps the message from the layer above with its own header, like Russian dolls."]],
      ["rd-cabecalho", ["Cabeçalho (header)", "Header"], ["As informações que cada camada coloca na frente dos dados, como endereços e portas.", "The information each layer puts in front of the data, such as addresses and ports."]],
      ["rd-quadro", ["Quadro, pacote e segmento", "Frame, packet and segment"], ["Os nomes da peça em cada camada: quadro no enlace, pacote no IP, segmento no TCP.", "The piece's names at each layer: frame at link, packet at IP, segment at TCP."]],
      ["rd-ttl", ["TTL", "TTL"], ["Contador que cada roteador diminui; ao chegar a zero o pacote é descartado, para não girar para sempre.", "A counter each router decrements; at zero the packet is discarded, so it does not loop forever."]],
    ],
  ),
  quiz("bk-rd-2-quiz", ["Quiz: camadas", "Quiz: layers"], [
    choice(["Qual camada do TCP/IP cuida do endereço IP?", "Which TCP/IP layer handles the IP address?"], ["Aplicação", "Transporte", "Internet", "Enlace"], 2, ["A camada internet (ou rede, camada 3 do OSI).", "The internet (or network) layer, OSI layer 3."]),
    choice(["O que é o encapsulamento?", "What is encapsulation?"], [["Cada camada embrulha a mensagem com o seu cabeçalho", "Each layer wraps the message with its header"], ["Criptografar a senha", "Encrypting the password"], ["Apagar pacotes", "Deleting packets"], ["Cortar o cabo", "Cutting the cable"]], 0, ["Como bonecas russas.", "Like Russian dolls."]),
    choice(["Um roteador abre o pacote até qual camada?", "Up to which layer does a router open the packet?"], [["Até o IP (camada 3)", "Up to IP (layer 3)"], ["Até a aplicação, para ler tudo", "Up to the application, to read everything"], ["Nenhuma", "None"], ["Só a física", "Only the physical"]], 0, ["Ele só precisa do endereço de destino.", "It only needs the destination address."]),
    choice(["Para que serve o TTL do IP?", "What is the IP's TTL for?"], [["Impedir que um pacote perdido circule para sempre", "Stopping a lost packet from circulating forever"], ["Medir a velocidade", "Measuring speed"], ["Criptografar", "Encrypting"], ["Escolher a cor do Wi-Fi", "Choosing the Wi-Fi colour"]], 0, ["Cada roteador diminui 1; em zero, descarta.", "Each router decrements 1; at zero, it discards."]),
    order(["Ponha as camadas na ordem em que a mensagem DESCE, da aplicação ao fio:", "Put the layers in the order a message GOES DOWN, from application to wire:"], [["Aplicação", "Application"], ["Transporte", "Transport"], ["Internet (IP)", "Internet (IP)"], ["Enlace", "Link"]], ["Cada camada embrulha a anterior.", "Each layer wraps the previous."]),
  ], 24),
  prog(
    "bk-rd-2-encapsular",
    ["Embrulhar e desembrulhar", "Wrap and unwrap"],
    36,
    [r`Leia uma linha com os dados, depois ¦k¦ e depois ¦k¦ nomes de cabeçalhos, **na ordem em que são colocados** (o primeiro fica mais por dentro). Mostre duas linhas: o pacote final, no formato ¦ETH[IP[TCP[dados]]]¦ (cada cabeçalho com colchetes em volta do que já havia), e a ordem em que o destino desembrulha, separada por ¦ > ¦ (do mais de fora para o mais de dentro).`, r`Read a line with the data, then ¦k¦ and then ¦k¦ header names, **in the order they are added** (the first stays innermost). Print two lines: the final packet, in the format ¦ETH[IP[TCP[data]]]¦ (each header with brackets around what was already there), and the order in which the destination unwraps, separated by ¦ > ¦ (from outermost to innermost).`],
    ["A cada cabeçalho: pacote = nome + \"[\" + pacote + \"]\". Para desembrulhar, junte os nomes na ordem inversa.", "For each header: packet = name + \"[\" + packet + \"]\". To unwrap, join the names in reverse order."],
    [r`dados = input().strip()
k = int(input())
nomes: list[str] = []
for i in range(k):
    nomes.append(input().strip())
pacote = dados
# embrulhe com cada cabeçalho, na ordem dada
print(pacote)
# mostre a ordem de desembrulhar (inversa), separada por " > "
print("")
`, r`dados = input().strip()
k = int(input())
nomes: list[str] = []
for i in range(k):
    nomes.append(input().strip())
pacote = dados
# wrap with each header, in the given order
print(pacote)
# print the unwrapping order (reversed), separated by " > "
print("")
`],
    ["oi\n3\nTCP\nIP\nETH\n", "GET\n2\nTLS\nTCP\n", "x\n1\nUDP\n"],
  ),
]);

/* ───────── capítulo 3: IP e sub-redes ───────── */
export const rd3 = mod("bk-rd-c3", ["3. Endereços IP e sub-redes", "3. IP addresses and subnets"], [
  page(
    "bk-rd-3-ip",
    ["O endereço IP", "The IP address"],
    [
      r`
Para uma carta chegar, precisa de endereço. Para um pacote, também: o **endereço IP**. No **IPv4**, ele tem **32 bits**, escritos em quatro números de 0 a 255 separados por pontos (a **notação decimal pontuada**):

¦¦¦text
192.168.1.10   =   11000000.10101000.00000001.00001010
¦¦¦

Cada número é um **byte** (8 bits), por isso vai de 0 a 255. Isso dá 2³² ≈ **4,3 bilhões** de endereços. Parece muito, mas o mundo tem mais dispositivos do que isso, e os endereços **IPv4 acabaram** na prática.

## Parte da rede e parte da máquina

Um endereço tem duas partes, como "rua" e "número da casa": a **rede** (a quem pertence) e o **host** (qual máquina dentro dela). Quem diz onde termina uma e começa a outra é a **máscara de sub-rede**, ou o **prefixo CIDR**:

¦¦¦text
192.168.1.10/24   -> os 24 primeiros bits são a rede, os 8 últimos são o host
máscara: 255.255.255.0
¦¦¦

O número depois da barra é **quantos bits** são da rede. Com ¦/24¦, sobram 8 bits para hosts: 2⁸ = 256 endereços. Mas **dois são reservados**:

- o **primeiro** (host tudo zero) é o **endereço da rede**;
- o **último** (host tudo um) é o **broadcast**, "para todos desta rede".

Então ¦/24¦ comporta **254 máquinas**. A fórmula: **2^(32 − prefixo) − 2**.

## Endereços privados

Alguns blocos **nunca são roteados na internet**, e servem para redes de casa, escola e empresa:

| Bloco | Uso |
|---|---|
| ¦10.0.0.0/8¦ | redes grandes |
| ¦172.16.0.0/12¦ | redes médias |
| ¦192.168.0.0/16¦ | casa (o seu roteador) |

E o ¦127.0.0.1¦ (**localhost**) é "eu mesmo": a própria máquina, usado por servidores de teste que você roda no computador.

## IPv6

A solução definitiva: endereços de **128 bits**, escritos em hexadecimal, como ¦2001:db8::1¦. São 3,4 × 10³⁸ endereços, o bastante para dar um a cada grão de areia da Terra, e mais.
`,
      r`
For a letter to arrive, it needs an address. For a packet too: the **IP address**. In **IPv4** it has **32 bits**, written as four numbers from 0 to 255 separated by dots (**dotted decimal notation**):

¦¦¦text
192.168.1.10   =   11000000.10101000.00000001.00001010
¦¦¦

Each number is a **byte** (8 bits), which is why it goes from 0 to 255. That gives 2³² ≈ **4.3 billion** addresses. It sounds like a lot, but the world has more devices than that, and **IPv4 addresses have run out** in practice.

## Network part and host part

An address has two parts, like "street" and "house number": the **network** (who it belongs to) and the **host** (which machine inside it). What says where one ends and the other begins is the **subnet mask**, or the **CIDR prefix**:

¦¦¦text
192.168.1.10/24   -> the first 24 bits are the network, the last 8 are the host
mask: 255.255.255.0
¦¦¦

The number after the slash is **how many bits** belong to the network. With ¦/24¦, 8 bits remain for hosts: 2⁸ = 256 addresses. But **two are reserved**:

- the **first** (host all zeros) is the **network address**;
- the **last** (host all ones) is the **broadcast**, "to everyone on this network".

So ¦/24¦ holds **254 machines**. The formula: **2^(32 − prefix) − 2**.

## Private addresses

Some blocks are **never routed on the internet**, and serve home, school and company networks:

| Block | Use |
|---|---|
| ¦10.0.0.0/8¦ | large networks |
| ¦172.16.0.0/12¦ | medium networks |
| ¦192.168.0.0/16¦ | home (your router) |

And ¦127.0.0.1¦ (**localhost**) is "myself": the machine itself, used by test servers you run on your computer.

## IPv6

The lasting solution: **128-bit** addresses, written in hexadecimal, like ¦2001:db8::1¦. That is 3.4 × 10³⁸ addresses, enough to give one to every grain of sand on Earth, and more.
`,
    ],
    [
      ["rd-ipv4", ["Endereço IPv4", "IPv4 address"], ["Número de 32 bits escrito como quatro bytes separados por pontos, como 192.168.1.10.", "A 32-bit number written as four bytes separated by dots, like 192.168.1.10."]],
      ["rd-cidr", ["Máscara e CIDR", "Mask and CIDR"], ["O prefixo (/24) diz quantos bits do endereço são da rede; o resto é do host.", "The prefix (/24) says how many bits of the address belong to the network; the rest is the host's."]],
      ["rd-broadcast", ["Endereço de rede e broadcast", "Network address and broadcast"], ["O primeiro endereço de uma sub-rede (o nome dela) e o último (para todos). Nenhum dos dois serve a uma máquina.", "The first address of a subnet (its name) and the last (for everyone). Neither can be used by a machine."]],
      ["rd-privado", ["IP privado e localhost", "Private IP and localhost"], ["Blocos que não são roteados na internet (10.x, 172.16.x, 192.168.x); 127.0.0.1 é a própria máquina.", "Blocks that are not routed on the internet (10.x, 172.16.x, 192.168.x); 127.0.0.1 is the machine itself."]],
      ["rd-ipv6", ["IPv6", "IPv6"], ["Endereços de 128 bits, em hexadecimal, que resolvem a falta de endereços IPv4.", "128-bit addresses, in hexadecimal, that solve the shortage of IPv4 addresses."]],
    ],
  ),
  page(
    "bk-rd-3-rotas",
    ["Rotas, gateway e DHCP", "Routes, gateway and DHCP"],
    [
      r`
Como seu computador decide **para onde mandar** um pacote? Ele tem uma **tabela de rotas**: uma lista de "para este destino, mande por ali".

A regra básica, que você pode ler na sua máquina:

1. Se o destino está **na mesma sub-rede** (compara o prefixo), manda **direto**.
2. Se **não está**, manda para o **gateway padrão** (*default gateway*): o roteador da sua casa. É a "porta de saída" da rede.

¦¦¦text
Destino         Por onde
192.168.1.0/24  direto, pela placa Wi-Fi
0.0.0.0/0       gateway 192.168.1.1   (todo o resto)
¦¦¦

O ¦0.0.0.0/0¦ significa "qualquer destino", é a **rota padrão**.

## Roteadores e salto a salto

Cada roteador do caminho tem a sua tabela e escolhe o **próximo salto** (*next hop*). Nenhum conhece o caminho inteiro: cada um sabe só "para chegar lá, passe por aquele vizinho". Entre grandes redes, o protocolo **BGP** faz os roteadores trocarem avisos do tipo "eu alcanço estes endereços". Um erro de configuração de BGP já tirou do ar serviços inteiros por horas.

Quando duas rotas servem, vale a **mais específica**, a de **maior prefixo**: ¦10.1.2.0/24¦ ganha de ¦10.1.0.0/16¦, que ganha de ¦0.0.0.0/0¦.

## Quem dá o endereço: o DHCP

Você não digita o IP quando entra no Wi-Fi. O **DHCP** entrega, automaticamente:

- um **endereço IP** emprestado por um tempo (o **aluguel**, *lease*);
- a **máscara**;
- o **gateway**;
- o endereço do **servidor DNS**.

A conversa tem quatro passos, e vale decorar a sigla **DORA**: *Discover* (quem é o servidor?), *Offer* (eu ofereço este IP), *Request* (aceito esse), *Acknowledge* (confirmado).

Servidores e impressoras costumam ter **IP fixo**, para ficarem sempre no mesmo lugar.
`,
      r`
How does your computer decide **where to send** a packet? It has a **routing table**: a list of "for this destination, send that way".

The basic rule, which you can read on your machine:

1. If the destination is **in the same subnet** (compare the prefix), send **directly**.
2. If it **is not**, send to the **default gateway**: your home router. It is the network's "exit door".

¦¦¦text
Destination     Via
192.168.1.0/24  direct, through the Wi-Fi card
0.0.0.0/0       gateway 192.168.1.1   (everything else)
¦¦¦

¦0.0.0.0/0¦ means "any destination", it is the **default route**.

## Routers and hop by hop

Each router on the path has its own table and chooses the **next hop**. None knows the whole path: each only knows "to get there, go through that neighbour". Between large networks, the **BGP** protocol makes routers exchange notices like "I can reach these addresses". A BGP misconfiguration has already taken whole services offline for hours.

When two routes fit, the **most specific** wins, the one with the **longest prefix**: ¦10.1.2.0/24¦ beats ¦10.1.0.0/16¦, which beats ¦0.0.0.0/0¦.

## Who gives the address: DHCP

You do not type the IP when you join Wi-Fi. **DHCP** delivers, automatically:

- an **IP address** lent for some time (the **lease**);
- the **mask**;
- the **gateway**;
- the address of the **DNS server**.

The conversation has four steps, and it is worth memorising the acronym **DORA**: *Discover* (who is the server?), *Offer* (I offer this IP), *Request* (I accept that one), *Acknowledge* (confirmed).

Servers and printers usually have a **fixed IP**, to stay always in the same place.
`,
    ],
    [
      ["rd-rotas", ["Tabela de rotas", "Routing table"], ["A lista que diz, para cada destino, por onde o pacote deve sair. Vale a rota de maior prefixo.", "The list that says, for each destination, where the packet must leave. The longest-prefix route wins."]],
      ["rd-gateway", ["Gateway padrão", "Default gateway"], ["O roteador para onde a máquina manda tudo que não é da própria sub-rede.", "The router to which the machine sends everything outside its own subnet."]],
      ["rd-bgp", ["BGP", "BGP"], ["O protocolo com que as grandes redes da internet avisam umas às outras quais endereços alcançam.", "The protocol with which the internet's large networks tell each other which addresses they can reach."]],
      ["rd-dhcp", ["DHCP", "DHCP"], ["O serviço que entrega ao dispositivo, automaticamente, IP, máscara, gateway e DNS (Discover, Offer, Request, Acknowledge).", "The service that automatically gives a device IP, mask, gateway and DNS (Discover, Offer, Request, Acknowledge)."]],
    ],
  ),
  quiz("bk-rd-3-quiz", ["Quiz: endereços IP", "Quiz: IP addresses"], [
    choice(["Quantos bits tem um endereço IPv4?", "How many bits does an IPv4 address have?"], ["16", "32", "64", "128"], 1, ["Quatro bytes de 8 bits.", "Four bytes of 8 bits."]),
    num(["Quantos endereços úteis (para máquinas) tem uma rede ¦/24¦?", "How many usable addresses (for machines) does a ¦/24¦ network have?"], 254, ["256 menos o da rede e o de broadcast.", "256 minus the network and broadcast addresses."]),
    num(["Quantos endereços úteis tem uma rede ¦/30¦?", "How many usable addresses does a ¦/30¦ network have?"], 2, ["2^(32−30) − 2 = 2.", "2^(32−30) − 2 = 2."]),
    choice(["Qual destes é um endereço privado?", "Which of these is a private address?"], ["8.8.8.8", "192.168.0.15", "200.10.5.1", "1.1.1.1"], 1, ["192.168.0.0/16 é um bloco privado.", "192.168.0.0/16 is a private block."]),
    choice(["Para onde vai um pacote cujo destino NÃO está na sua sub-rede?", "Where does a packet go whose destination is NOT in its subnet?"], [["Para o gateway padrão", "To the default gateway"], ["Direto ao destino", "Straight to the destination"], ["Para o DNS", "To the DNS"], ["É descartado", "It is discarded"]], 0, ["O roteador da sua casa.", "Your home router."]),
    choice(["O que o DHCP faz?", "What does DHCP do?"], [["Entrega IP, máscara, gateway e DNS automaticamente", "Automatically gives IP, mask, gateway and DNS"], ["Criptografa o Wi-Fi", "Encrypts the Wi-Fi"], ["Traduz nomes", "Translates names"], ["Baixa arquivos", "Downloads files"]], 0, ["O aluguel de um endereço.", "The lease of an address."]),
  ], 24),
  prog(
    "bk-rd-3-cidr",
    ["Calculadora de sub-rede", "Subnet calculator"],
    55,
    [r`Leia ¦n¦ e depois ¦n¦ blocos no formato ¦a.b.c.d/p¦ (com ¦p¦ de 8 a 30). Para cada um mostre ¦rede=X broadcast=Y hosts=N¦: o endereço da rede (host todo zero), o de broadcast (host todo um) e quantas máquinas cabem (2^(32-p) - 2). Os endereços saem com pontos.`, r`Read ¦n¦ and then ¦n¦ blocks in the format ¦a.b.c.d/p¦ (with ¦p¦ from 8 to 30). For each one print ¦rede=X broadcast=Y hosts=N¦: the network address (host all zeros), the broadcast (host all ones) and how many machines fit (2^(32-p) - 2). Addresses are printed with dots.`],
    ["ip = a*16777216 + b*65536 + c*256 + d. O bloco tem 2^(32-p) endereços: rede = ip // bloco * bloco. Para voltar a pontos, divida por 16777216, 65536, 256 e 1 (com % 256).", "ip = a*16777216 + b*65536 + c*256 + d. The block has 2^(32-p) addresses: network = ip // block * block. To go back to dots, divide by 16777216, 65536, 256 and 1 (with % 256)."],
    [r`def pontos(x: int) -> str:
    # transforme o número em a.b.c.d
    return str(x)


n = int(input())
for i in range(n):
    texto = input().strip()
    endereco = texto.split("/")[0]
    p = int(texto.split("/")[1])
    partes = endereco.split(".")
    ip = int(partes[0]) * 16777216 + int(partes[1]) * 65536 + int(partes[2]) * 256 + int(partes[3])
    bloco = 1
    for j in range(32 - p):
        bloco = bloco * 2
    # calcule rede, broadcast e hosts
    print("rede=" + pontos(ip), "broadcast=" + pontos(ip), "hosts=" + str(bloco))
`, r`def pontos(x: int) -> str:
    # turn the number into a.b.c.d
    return str(x)


n = int(input())
for i in range(n):
    texto = input().strip()
    endereco = texto.split("/")[0]
    p = int(texto.split("/")[1])
    partes = endereco.split(".")
    ip = int(partes[0]) * 16777216 + int(partes[1]) * 65536 + int(partes[2]) * 256 + int(partes[3])
    bloco = 1
    for j in range(32 - p):
        bloco = bloco * 2
    # compute network, broadcast and hosts
    print("rede=" + pontos(ip), "broadcast=" + pontos(ip), "hosts=" + str(bloco))
`],
    ["3\n192.168.1.10/24\n10.20.30.40/16\n172.16.5.130/26\n", "2\n200.100.50.25/30\n8.8.8.8/8\n", "1\n192.168.0.200/25\n"],
  ),
]);

/* ───────── capítulo 4: enlace ───────── */
export const rd4 = mod("bk-rd-c4", ["4. Ethernet, MAC e Wi-Fi", "4. Ethernet, MAC and Wi-Fi"], [
  page(
    "bk-rd-4-ethernet",
    ["MAC, switch e ARP", "MAC, switch and ARP"],
    [
      r`
O IP leva o pacote até a **rede** certa. Mas, dentro da rede, como chegar à **máquina** certa? Pelo **endereço MAC** (*Media Access Control*), um número de 48 bits gravado na placa de rede na fábrica, escrito como ¦3C:22:FB:9A:01:7E¦. Os três primeiros bytes identificam o **fabricante**.

| | **IP** | **MAC** |
|---|---|---|
| Camada | internet (3) | enlace (2) |
| Muda quando você troca de rede? | **sim** (o Wi-Fi do café dá outro) | **não** (é da placa) |
| Vale até | o destino final | só **um salto** |

## Ethernet e o switch

A **Ethernet** é o padrão dos cabos de rede e das redes locais. O **switch** liga as máquinas e tem uma ideia esperta: ele **aprende sozinho** quem está em qual porta.

1. Chega um quadro pela porta 3, de origem ¦AA¦. O switch **anota**: "AA está na porta 3".
2. Ele olha o **destino**. Se **já sabe** em qual porta o destino está, manda **só para ela**.
3. Se **não sabe**, **inunda** (*flood*): manda por todas as portas, menos a de chegada. Quem for o destino responde, e o switch aprende.
4. O endereço de **broadcast** (¦FF:FF:FF:FF:FF:FF¦) sempre inunda.

Assim a rede fica eficiente sem ninguém configurar nada. (Antigamente, o **hub** repetia tudo para todos, e as conversas atrapalhavam umas às outras.)

## ARP: "de quem é este IP?"

Seu computador quer falar com ¦192.168.1.20¦, mas o quadro precisa do **MAC**. Ele grita em broadcast: **"quem tem 192.168.1.20? Respondam ao MAC meu"**. Quem tem responde com o seu MAC. É o **ARP** (*Address Resolution Protocol*), que fica numa tabelinha de memória por alguns minutos. É a ponte entre o IP e o MAC.

Para falar com alguém **de fora** da rede, a máquina faz o ARP do **gateway** e entrega o quadro a ele.
`,
      r`
IP takes the packet to the right **network**. But inside the network, how do you reach the right **machine**? Through the **MAC address** (*Media Access Control*), a 48-bit number burned into the network card at the factory, written like ¦3C:22:FB:9A:01:7E¦. The first three bytes identify the **manufacturer**.

| | **IP** | **MAC** |
|---|---|---|
| Layer | internet (3) | link (2) |
| Changes when you switch networks? | **yes** (the café's Wi-Fi gives another) | **no** (it belongs to the card) |
| Valid up to | the final destination | only **one hop** |

## Ethernet and the switch

**Ethernet** is the standard of network cables and local networks. The **switch** connects the machines and has a clever idea: it **learns by itself** who is on which port.

1. A frame arrives on port 3, source ¦AA¦. The switch **notes**: "AA is on port 3".
2. It looks at the **destination**. If it **already knows** which port the destination is on, it sends **only to it**.
3. If it **does not know**, it **floods**: sends out all ports except the one it came in on. Whoever is the destination answers, and the switch learns.
4. The **broadcast** address (¦FF:FF:FF:FF:FF:FF¦) always floods.

That way the network is efficient with nobody configuring anything. (In the old days, the **hub** repeated everything to everybody, and conversations got in each other's way.)

## ARP: "whose IP is this?"

Your computer wants to talk to ¦192.168.1.20¦, but the frame needs the **MAC**. It shouts in broadcast: **"who has 192.168.1.20? Answer to my MAC"**. Whoever has it answers with its MAC. This is **ARP** (*Address Resolution Protocol*), kept in a little memory table for a few minutes. It is the bridge between IP and MAC.

To talk to someone **outside** the network, the machine does ARP for the **gateway** and hands the frame to it.
`,
    ],
    [
      ["rd-mac", ["Endereço MAC", "MAC address"], ["O número de 48 bits da placa de rede, de fábrica; vale só dentro da rede local, para um salto.", "The 48-bit number of the network card, from the factory; valid only inside the local network, for one hop."]],
      ["rd-ethernet", ["Ethernet", "Ethernet"], ["O padrão dos cabos e das redes locais com fio.", "The standard of cables and wired local networks."]],
      ["rd-switchlearn", ["Aprendizado do switch", "Switch learning"], ["O switch anota em qual porta cada origem apareceu e usa isso para mandar quadros só ao destino certo; sem saber, inunda.", "The switch notes on which port each source appeared and uses it to send frames only to the right destination; if it does not know, it floods."]],
      ["rd-arp", ["ARP", "ARP"], ["O protocolo que descobre o MAC de um IP da mesma rede, perguntando em broadcast.", "The protocol that finds the MAC of an IP on the same network, by asking in broadcast."]],
    ],
  ),
  page(
    "bk-rd-4-wifi",
    ["Wi-Fi, Bluetooth e o ar compartilhado", "Wi-Fi, Bluetooth and the shared air"],
    [
      r`
No cabo, cada par de fios é seu. No **Wi-Fi**, o meio é o **ar**, e **todo mundo escuta todo mundo**. Daí vêm as peculiaridades.

## Como o Wi-Fi funciona

O padrão **IEEE 802.11** define o Wi-Fi. Um **ponto de acesso** (*access point*) anuncia o nome da rede, o **SSID**, e os dispositivos se associam a ele. Como só uma máquina pode "falar" por vez em cada canal, elas **esperam o ar ficar livre** antes de enviar (o CSMA/CA, "educado" como uma conversa em grupo: ninguém interrompe). Mais gente no mesmo canal, mais fila e mais lento, por isso o Wi-Fi do prédio cheio fica ruim.

| Faixa | Alcance | Velocidade | Observação |
|---|---|---|---|
| **2,4 GHz** | maior, atravessa paredes | menor | congestionada (micro-ondas, Bluetooth, vizinhos) |
| **5 GHz** | menor | maior | menos congestionada |
| **6 GHz** (Wi-Fi 6E/7) | ainda menor | muito alta | quase vazia |

Escolher o **canal** menos usado e ficar **perto** do roteador ajuda mais do que muita configuração.

## Segurança do ar

Como qualquer um escuta, o Wi-Fi **cifra** os quadros. **WPA2** e **WPA3** são os padrões atuais. Regras: **nunca** use redes sem senha para algo sensível, desconfie de redes com nomes iguais ao do café (o "gêmeo malvado"), e use **WPA3** se o roteador tiver. O **WEP**, antigo, quebra em minutos.

## Outros enlaces

- **Bluetooth**: curto alcance e baixo consumo (fones, relógios).
- **4G/5G**: a rede celular, com torres e licenças de operadoras; a banda é compartilhada pela região.
- **Fibra óptica**: pulsos de luz num fio de vidro, com latência baixíssima e banda enorme; os **cabos submarinos** carregam quase toda a internet entre continentes.
- **Satélite**: cobre onde não há cabo, mas a viagem até o espaço soma latência.

A camada de enlace muda; o IP em cima continua o mesmo.
`,
      r`
On a cable, each pair of wires is yours. On **Wi-Fi**, the medium is the **air**, and **everyone hears everyone**. From that come its peculiarities.

## How Wi-Fi works

The **IEEE 802.11** standard defines Wi-Fi. An **access point** announces the network's name, the **SSID**, and devices associate with it. Since only one machine can "talk" at a time on each channel, they **wait for the air to be free** before sending (CSMA/CA, "polite" like a group conversation: nobody interrupts). More people on the same channel, more queueing and slower, which is why Wi-Fi in a crowded building gets bad.

| Band | Range | Speed | Note |
|---|---|---|---|
| **2.4 GHz** | longer, goes through walls | lower | congested (microwaves, Bluetooth, neighbours) |
| **5 GHz** | shorter | higher | less congested |
| **6 GHz** (Wi-Fi 6E/7) | even shorter | very high | nearly empty |

Choosing the least used **channel** and staying **close** to the router helps more than a lot of configuration.

## Security of the air

Since anyone listens, Wi-Fi **encrypts** the frames. **WPA2** and **WPA3** are the current standards. Rules: **never** use networks without a password for anything sensitive, distrust networks named like the café's (the "evil twin"), and use **WPA3** if the router has it. The old **WEP** breaks in minutes.

## Other links

- **Bluetooth**: short range and low consumption (headsets, watches).
- **4G/5G**: the cellular network, with towers and carrier licences; bandwidth is shared across the area.
- **Optical fibre**: pulses of light in a glass thread, with very low latency and huge bandwidth; **submarine cables** carry almost all the internet between continents.
- **Satellite**: covers where there is no cable, but the trip to space adds latency.

The link layer changes; the IP on top stays the same.
`,
    ],
    [
      ["rd-wifi", ["Wi-Fi (802.11)", "Wi-Fi (802.11)"], ["A rede local sem fio: um ponto de acesso anuncia o SSID e os dispositivos dividem o ar, um de cada vez.", "The wireless local network: an access point announces the SSID and devices share the air, one at a time."]],
      ["rd-wpa", ["WPA2 e WPA3", "WPA2 and WPA3"], ["Os padrões atuais de criptografia do Wi-Fi. O WEP, antigo, é quebrado em minutos.", "The current Wi-Fi encryption standards. The old WEP is broken in minutes."]],
      ["rd-fibra", ["Fibra óptica", "Optical fibre"], ["Pulsos de luz num fio de vidro: latência baixa e banda enorme. Os cabos submarinos ligam os continentes.", "Pulses of light in a glass thread: low latency and huge bandwidth. Submarine cables connect the continents."]],
    ],
  ),
  quiz("bk-rd-4-quiz", ["Quiz: enlace", "Quiz: link layer"], [
    choice(["O endereço MAC identifica…", "The MAC address identifies…"], [["A placa de rede, dentro da rede local", "The network card, inside the local network"], ["O site", "The website"], ["A cidade", "The city"], ["O programa", "The program"]], 0, ["Vale por um salto; o IP vale até o destino final.", "It is valid for one hop; IP is valid to the final destination."]),
    choice(["O que um switch faz com um quadro cujo destino ele NÃO conhece?", "What does a switch do with a frame whose destination it does NOT know?"], [["Inunda por todas as portas, menos a de chegada", "Floods out all ports except the arrival one"], ["Descarta", "Discards"], ["Manda ao roteador", "Sends to the router"], ["Espera o usuário", "Waits for the user"]], 0, ["Quem for o destino responde, e o switch aprende.", "Whoever is the destination answers, and the switch learns."]),
    choice(["Para que serve o ARP?", "What is ARP for?"], [["Descobrir o MAC de um IP da mesma rede", "Finding the MAC of an IP on the same network"], ["Traduzir nomes de sites", "Translating website names"], ["Criptografar o Wi-Fi", "Encrypting Wi-Fi"], ["Dar IP às máquinas", "Giving IPs to machines"], ], 0, ["Pergunta em broadcast: quem tem este IP?", "It asks in broadcast: who has this IP?"]),
    choice(["Qual destes pontos fracos é típico da faixa de 2,4 GHz?", "Which of these weak points is typical of the 2.4 GHz band?"], [["É muito congestionada", "It is heavily congested"], ["Não atravessa paredes", "It does not go through walls"], ["Não existe mais", "It no longer exists"], ["É mais rápida que 5 GHz", "It is faster than 5 GHz"]], 0, ["Microondas, Bluetooth e os vizinhos usam a mesma faixa.", "Microwaves, Bluetooth and neighbours use the same band."]),
    choice(["Qual padrão de segurança de Wi-Fi NÃO é seguro hoje?", "Which Wi-Fi security standard is NOT safe today?"], ["WPA3", "WPA2", "WEP", "Nenhum"], 2, ["O WEP quebra em minutos.", "WEP breaks in minutes."]),
  ], 24),
  prog(
    "bk-rd-4-switch",
    ["Um switch que aprende", "A learning switch"],
    55,
    [r`Simule um switch. Leia ¦n¦ e depois ¦n¦ quadros ¦origem destino porta¦ (a porta por onde o quadro **chegou**). A cada quadro: primeiro aprenda que ¦origem¦ está naquela porta; depois decida e mostre: ¦encaminha para porta P¦ se o destino é conhecido em outra porta, ¦descarta¦ se o destino é conhecido na **mesma** porta de chegada, ou ¦inunda¦ se o destino é desconhecido ou é ¦FF¦ (broadcast).`, r`Simulate a switch. Read ¦n¦ and then ¦n¦ frames ¦source destination port¦ (the port the frame **arrived** on). At each frame: first learn that ¦source¦ is on that port; then decide and print: ¦encaminha para porta P¦ if the destination is known on another port, ¦descarta¦ if the destination is known on the **same** arrival port, or ¦inunda¦ if the destination is unknown or is ¦FF¦ (broadcast).`],
    ["Use um dicionário nome -> porta: tabela[origem] = porta. Depois consulte \"destino in tabela\".", "Use a dictionary name -> port: table[source] = port. Then check \"destino in tabela\"."],
    [r`n = int(input())
tabela: dict[str, int] = {}
for i in range(n):
    partes = input().split()
    origem = partes[0]
    destino = partes[1]
    porta = int(partes[2])
    # aprenda a origem e decida o que fazer com o quadro
    print("inunda")
`, r`n = int(input())
tabela: dict[str, int] = {}
for i in range(n):
    partes = input().split()
    origem = partes[0]
    destino = partes[1]
    porta = int(partes[2])
    # learn the source and decide what to do with the frame
    print("inunda")
`],
    ["5\nA B 1\nB A 2\nA B 1\nC FF 3\nA C 1\n", "4\nX Y 1\nY X 1\nX Y 1\nZ X 2\n", "3\nM N 4\nN M 4\nM N 4\n"],
  ),
]);

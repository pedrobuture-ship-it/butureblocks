import { choice, mod, page, prog, quiz, r } from "../h";

/* ───────── capítulo 3: reconhecimento e OSINT ───────── */
export const cy3 = mod("bk-cy-c3", ["3. Reconhecimento e OSINT", "3. Reconnaissance and OSINT"], [
  page(
    "bk-cy-3-osint",
    ["Descobrir sem encostar no alvo", "Finding out without touching the target"],
    [
      r`
Antes de mandar um único pacote para a Padaria, dá para saber **muito** sobre ela usando só informação pública. Isso é a **inteligência de fontes abertas** (**OSINT**, *Open Source Intelligence*).

- **Reconhecimento passivo**: não interage com o alvo; consulta terceiros (registros, buscadores, redes sociais). Praticamente indetectável.
- **Reconhecimento ativo**: conversa com o alvo (pings, varreduras). Deixa rastros nos logs deles. É o que vem no próximo capítulo.

## Ferramentas e fontes

| Ferramenta | O que entrega |
|---|---|
| ¦whois padaria.example¦ | quem registrou o domínio, datas, servidores DNS, contato |
| ¦theHarvester -d padaria.example -b all¦ | e-mails, subdomínios e nomes achados em buscadores e bases públicas |
| ¦recon-ng¦ | framework com módulos de coleta, ao estilo do Metasploit |
| **Google dorks** | operadores de busca: ¦site:padaria.example filetype:pdf¦, ¦inurl:admin¦, ¦intitle:"index of"¦ |
| **Shodan** e **Censys** | buscadores de dispositivos expostos (câmeras, servidores, painéis) |
| **Wayback Machine** | versões antigas do site, com páginas e arquivos que já foram removidos |
| ¦exiftool arquivo.pdf¦ | **metadados**: autor, programa usado, até a máquina e o caminho da pasta |

## Por que as pessoas importam

Os nomes de funcionários em redes sociais profissionais alimentam **listas de e-mail** (o padrão costuma ser ¦nome.sobrenome@empresa¦), úteis para ataques de **engenharia social** (Capítulo 9). Uma foto do crachá, do monitor ou da rede Wi-Fi no escritório pode revelar mais do que parece.

## Como se defender

- **Divulgue o mínimo** e revise o que está público (cargos, tecnologias, fotos).
- **Limpe os metadados** de documentos antes de publicar.
- Use o **registro com privacidade** do domínio (esconde nome e telefone).
- Monitore o que aparece em buscadores sobre a empresa (inclusive vazamentos).

Um bom reconhecimento é a parte mais lenta e **a que mais decide o resultado** de um pentest.
`,
      r`
Before sending a single packet to the Bakery, you can learn **a lot** about it using only public information. This is **open-source intelligence** (**OSINT**).

- **Passive reconnaissance**: does not interact with the target; it queries third parties (registries, search engines, social networks). Practically undetectable.
- **Active reconnaissance**: talks to the target (pings, scans). Leaves traces in their logs. That is what comes in the next chapter.

## Tools and sources

| Tool | What it delivers |
|---|---|
| ¦whois padaria.example¦ | who registered the domain, dates, DNS servers, contact |
| ¦theHarvester -d padaria.example -b all¦ | emails, subdomains and names found in search engines and public databases |
| ¦recon-ng¦ | framework with collection modules, Metasploit-style |
| **Google dorks** | search operators: ¦site:padaria.example filetype:pdf¦, ¦inurl:admin¦, ¦intitle:"index of"¦ |
| **Shodan** and **Censys** | search engines for exposed devices (cameras, servers, panels) |
| **Wayback Machine** | old versions of the site, with pages and files that were removed |
| ¦exiftool file.pdf¦ | **metadata**: author, the program used, even the machine and the folder path |

## Why people matter

Employee names on professional social networks feed **email lists** (the pattern is often ¦first.last@company¦), useful for **social engineering** attacks (Chapter 9). A photo of a badge, a monitor or the Wi-Fi network in the office can reveal more than it seems.

## How to defend

- **Disclose the minimum** and review what is public (job titles, technologies, photos).
- **Strip the metadata** from documents before publishing.
- Use the domain's **privacy registration** (hides name and phone).
- Monitor what shows up in search engines about the company (including leaks).

Good reconnaissance is the slowest part and **the one that decides most of a pentest's result**.
`,
    ],
    [
      ["cy-osint", ["OSINT", "OSINT"], ["Inteligência de fontes abertas: informação pública (registros, buscadores, redes sociais) usada para conhecer um alvo.", "Open-source intelligence: public information (registries, search engines, social networks) used to learn about a target."]],
      ["cy-passivo", ["Reconhecimento passivo × ativo", "Passive × active reconnaissance"], ["Passivo consulta terceiros e não toca o alvo; ativo interage com ele e deixa rastros.", "Passive queries third parties and does not touch the target; active interacts with it and leaves traces."]],
      ["cy-dork", ["Google dork", "Google dork"], ["Busca com operadores avançados (site:, filetype:, inurl:) para achar arquivos e páginas que não deveriam estar públicos.", "A search with advanced operators (site:, filetype:, inurl:) to find files and pages that should not be public."]],
      ["cy-metadados", ["Metadados", "Metadata"], ["Dados escondidos em arquivos (autor, programa, caminho), que podem revelar mais do que o conteúdo.", "Data hidden in files (author, program, path) that can reveal more than the content."]],
      ["cy-whois", ["whois", "whois"], ["Consulta que mostra quem registrou um domínio, quando e quais servidores DNS usa.", "A lookup that shows who registered a domain, when, and which DNS servers it uses."]],
    ],
  ),
  page(
    "bk-cy-3-dns",
    ["DNS: o mapa da empresa", "DNS: the company's map"],
    [
      r`
O DNS (Capítulo 6 do livro de *Redes*) é uma mina de informação, porque **cada serviço da empresa tem um nome**. Os registros que mais interessam:

| Tipo | Guarda | Para o pentester |
|---|---|---|
| **A** / **AAAA** | IPv4 / IPv6 de um nome | quais máquinas existem |
| **CNAME** | apelido para outro nome | aponta para serviços de terceiros |
| **MX** | servidores de e-mail | onde o e-mail mora |
| **NS** | servidores de nomes | quem responde pelo domínio |
| **TXT** | texto livre | **SPF**, **DKIM** e **DMARC** (proteção contra e-mail falso) e verificações de serviços |

## Consultando

¦¦¦bash
dig padaria.example A
dig padaria.example MX +short
dig padaria.example TXT
host -t ns padaria.example
¦¦¦

## Achando subdomínios

Um domínio tem **subdomínios** (¦loja.padaria.example¦, ¦vpn.padaria.example¦, ¦teste.padaria.example¦). Os esquecidos (¦teste¦, ¦homolog¦, ¦antigo¦) costumam ser os mais fracos. Formas de achar:

- **Certificate Transparency**: certificados HTTPS são registrados publicamente; o site **crt.sh** lista todos os nomes emitidos para o domínio.
- **Força bruta de nomes**: ferramentas como ¦dnsenum¦, ¦dnsrecon¦, ¦gobuster dns¦ e ¦amass¦ testam listas de palavras comuns (¦www¦, ¦mail¦, ¦dev¦, ¦vpn¦…).
- **Transferência de zona**: ¦dig axfr padaria.example @ns1.padaria.example¦ pede ao servidor de nomes **uma cópia da zona inteira**. Servidores bem configurados **recusam**; um mal configurado entrega o mapa completo de graça.
- **Subdomain takeover**: um CNAME que aponta para um serviço de terceiros que não existe mais (por exemplo, um site hospedado e apagado) pode ser reivindicado por outra pessoa.

## Como se defender

Restrinja a transferência de zona aos servidores secundários, **remova registros velhos**, mantenha **SPF, DKIM e DMARC** corretos e monitore os certificados emitidos em nome da sua empresa.

Quando o inventário de nomes e IPs estiver pronto, o último passo antes de agir é **conferir cada um contra o escopo**: nome ou IP fora do contrato **não se toca**.
`,
      r`
DNS (Chapter 6 of the *Networks* book) is a goldmine of information, because **every service of the company has a name**. The records that matter most:

| Type | Holds | For the pentester |
|---|---|---|
| **A** / **AAAA** | IPv4 / IPv6 of a name | which machines exist |
| **CNAME** | alias to another name | points to third-party services |
| **MX** | mail servers | where the email lives |
| **NS** | name servers | who answers for the domain |
| **TXT** | free text | **SPF**, **DKIM** and **DMARC** (protection against fake email) and service verifications |

## Querying

¦¦¦bash
dig padaria.example A
dig padaria.example MX +short
dig padaria.example TXT
host -t ns padaria.example
¦¦¦

## Finding subdomains

A domain has **subdomains** (¦loja.padaria.example¦, ¦vpn.padaria.example¦, ¦teste.padaria.example¦). The forgotten ones (¦teste¦, ¦homolog¦, ¦antigo¦) are often the weakest. Ways to find them:

- **Certificate Transparency**: HTTPS certificates are logged publicly; the **crt.sh** site lists every name issued for the domain.
- **Brute-forcing names**: tools like ¦dnsenum¦, ¦dnsrecon¦, ¦gobuster dns¦ and ¦amass¦ try lists of common words (¦www¦, ¦mail¦, ¦dev¦, ¦vpn¦…).
- **Zone transfer**: ¦dig axfr padaria.example @ns1.padaria.example¦ asks the name server for **a copy of the whole zone**. Well-configured servers **refuse**; a misconfigured one hands over the complete map for free.
- **Subdomain takeover**: a CNAME pointing to a third-party service that no longer exists (for example, a hosted site that was deleted) can be claimed by someone else.

## How to defend

Restrict zone transfer to secondary servers, **remove old records**, keep **SPF, DKIM and DMARC** correct and monitor the certificates issued in your company's name.

When the inventory of names and IPs is ready, the last step before acting is **checking each one against the scope**: a name or IP outside the contract **is not touched**.
`,
    ],
    [
      ["cy-axfr", ["Transferência de zona (AXFR)", "Zone transfer (AXFR)"], ["Pedido que copia a zona DNS inteira de um servidor. Se ele aceitar de qualquer um, entrega o mapa da empresa.", "A request that copies a server's whole DNS zone. If it accepts anyone, it hands over the company's map."]],
      ["cy-subdominio", ["Subdomínio", "Subdomain"], ["Nome abaixo de um domínio (loja.padaria.example). Os esquecidos costumam ser os mais fracos.", "A name below a domain (loja.padaria.example). The forgotten ones are often the weakest."]],
      ["cy-ct", ["Certificate Transparency", "Certificate Transparency"], ["Registro público de todos os certificados HTTPS emitidos, que revela nomes de subdomínios (crt.sh).", "A public log of every HTTPS certificate issued, which reveals subdomain names (crt.sh)."]],
      ["cy-spf", ["SPF, DKIM e DMARC", "SPF, DKIM and DMARC"], ["Registros DNS que dizem quem pode enviar e-mail em nome do domínio e como tratar o que for falso.", "DNS records saying who may send email on the domain's behalf and how to treat what is fake."]],
      ["cy-takeover", ["Subdomain takeover", "Subdomain takeover"], ["Reivindicar um subdomínio cujo CNAME aponta para um serviço de terceiros que não existe mais.", "Claiming a subdomain whose CNAME points to a third-party service that no longer exists."]],
    ],
  ),
  prog(
    "bk-cy-3-inventario",
    ["Inventário de subdomínios", "Subdomain inventory"],
    50,
    [
      r`Leia o domínio do escopo (uma linha), depois ¦n¦ e depois ¦n¦ linhas ¦tipo nome valor¦ (registros DNS). Considere **só os registros ¦A¦**. Um nome está **dentro do escopo** se for igual ao domínio ou terminar com ¦.domínio¦.\n\nImprima o inventário dos nomes dentro do escopo, **em ordem alfabética**, como ¦nome ip¦ (se o mesmo nome aparecer duas vezes, vale o primeiro). No fim, imprima ¦fora do escopo: K¦, onde K é a quantidade de nomes **diferentes** de registros A que ficaram fora.`,
      r`Read the scope domain (one line), then ¦n¦ and then ¦n¦ lines ¦type name value¦ (DNS records). Consider **only ¦A¦ records**. A name is **in scope** if it equals the domain or ends with ¦.domain¦.\n\nPrint the inventory of in-scope names, **in alphabetical order**, as ¦name ip¦ (if the same name appears twice, the first one wins). At the end print ¦fora do escopo: K¦, where K is the number of **different** A-record names that were out of scope.`,
    ],
    ["Um dicionário nome → ip e uma lista de nomes dentro do escopo. Use nome.endswith(\".\" + dominio). sorted(lista) ordena.", "A dictionary name → ip and a list of in-scope names. Use nome.endswith(\".\" + dominio). sorted(list) sorts."],
    [
      r`dominio = input().strip()
n = int(input())
nomes: list[str] = []
ips: dict[str, str] = {}
fora: list[str] = []
for i in range(n):
    partes = input().split()
    tipo = partes[0]
    nome = partes[1]
    valor = partes[2]
    # só os registros A: dentro do escopo, guarde o primeiro ip de cada nome; fora, conte o nome uma vez
for nome in sorted(nomes):
    print(nome + " " + ips[nome])
print("fora do escopo: " + str(len(fora)))
`,
      r`dominio = input().strip()
n = int(input())
nomes: list[str] = []
ips: dict[str, str] = {}
fora: list[str] = []
for i in range(n):
    partes = input().split()
    tipo = partes[0]
    nome = partes[1]
    valor = partes[2]
    # only A records: in scope, keep the first ip of each name; out of scope, count the name once
for nome in sorted(nomes):
    print(nome + " " + ips[nome])
print("fora do escopo: " + str(len(fora)))
`,
    ],
    ["padaria.example\n8\nA www.padaria.example 10.10.0.20\nA loja.padaria.example 10.10.0.21\nMX padaria.example 10.10.0.30\nA teste.padaria.example 10.10.0.99\nA www.padaria.example 10.10.0.77\nA padaria.example 10.10.0.20\nA cdn.terceiro.example 203.0.113.9\nTXT padaria.example v=spf1\n", "padaria.example\n4\nA outro.example 192.0.2.1\nA padaria.example 10.10.0.5\nA xpadaria.example 10.10.0.6\nCNAME ftp.padaria.example padaria.example\n", "exemplo.com\n5\nA b.exemplo.com 10.0.0.2\nA a.exemplo.com 10.0.0.1\nA c.exemplo.com.br 10.0.0.3\nA a.exemplo.com 10.0.0.9\nA c.exemplo.com.br 10.0.0.4\n"],
  ),
  quiz("bk-cy-3-quiz", ["Quiz: reconhecimento", "Quiz: reconnaissance"], [
    choice(["Qual destes é reconhecimento passivo?", "Which of these is passive reconnaissance?"], [["Consultar o whois e o crt.sh do domínio", "Querying whois and crt.sh for the domain"], ["Varrer as portas do servidor", "Scanning the server's ports"], ["Tentar logar no painel de admin", "Trying to log into the admin panel"], ["Mandar pings para toda a rede", "Pinging the whole network"]], 0, ["Passivo não envia nada ao alvo: só consulta fontes públicas.", "Passive sends nothing to the target: it only queries public sources."]),
    choice(["Que registro DNS indica os servidores de e-mail de um domínio?", "Which DNS record shows a domain's mail servers?"], ["MX", "A", "NS", "PTR"], 0, ["MX = *Mail Exchanger*.", "MX = Mail Exchanger."]),
    choice(["O que a busca ¦site:padaria.example filetype:pdf¦ faz?", "What does the search ¦site:padaria.example filetype:pdf¦ do?"], [["Lista PDFs publicados no domínio", "Lists PDFs published on the domain"], ["Hackeia o site", "Hacks the site"], ["Apaga os PDFs", "Deletes the PDFs"], ["Traduz os PDFs", "Translates the PDFs"]], 0, ["É um Google dork: operadores avançados para achar arquivos expostos.", "It is a Google dork: advanced operators to find exposed files."]),
    choice(["Para que serve olhar os metadados de um PDF publicado?", "What is looking at the metadata of a published PDF for?"], [["Podem revelar autor, programa e caminhos internos", "They can reveal author, program and internal paths"], ["Para acelerar o download", "To speed up the download"], ["Para deixar o arquivo menor", "To make the file smaller"], ["Para traduzir o texto", "To translate the text"]], 0, ["Metadados vazam informação sem que ninguém perceba.", "Metadata leaks information without anyone noticing."]),
    choice(["Uma transferência de zona (AXFR) aceita de qualquer IP é…", "A zone transfer (AXFR) accepted from any IP is…"], [["Uma má configuração: entrega o mapa do domínio", "A misconfiguration: it hands over the domain's map"], ["O comportamento correto", "The correct behaviour"], ["Impossível", "Impossible"], ["Uma proteção contra spam", "Protection against spam"]], 0, ["Só os servidores secundários deveriam poder pedir a zona.", "Only secondary servers should be able to request the zone."]),
    choice(["Antes de testar um IP achado no reconhecimento, você deve…", "Before testing an IP found in reconnaissance, you must…"], [["Conferir se ele está no escopo do contrato", "Check that it is in the contract's scope"], ["Testar logo, que é mais rápido", "Test it right away, it is quicker"], ["Pedir desculpas depois", "Apologise afterwards"], ["Ver se ele responde ao ping", "See if it answers ping"]], 0, ["Fora do escopo é invasão, mesmo parecendo do cliente.", "Out of scope is intrusion, even if it looks like the customer's."]),
  ], 24),
]);

/* ───────── capítulo 4: varredura e enumeração ───────── */
export const cy4 = mod("bk-cy-c4", ["4. Varredura e enumeração", "4. Scanning and enumeration"], [
  page(
    "bk-cy-4-nmap",
    ["Nmap: o canivete das portas", "Nmap: the port Swiss army knife"],
    [
      r`
O **nmap** (*Network Mapper*) é a ferramenta mais famosa do Kali. Ele descobre **máquinas ativas**, **portas abertas**, **serviços e versões** e até o **sistema operacional**.

## Como ele sabe se uma porta está aberta

Lembra do *handshake* do TCP (SYN, SYN-ACK, ACK)? O nmap usa as **respostas** a um SYN:

| O nmap manda | A porta responde | Estado |
|---|---|---|
| SYN | **SYN-ACK** (aceitou) | **open** (aberta) |
| SYN | **RST** (recusou) | **closed** (fechada: a máquina está lá, mas nada escuta) |
| SYN | **nada** ou erro ICMP | **filtered** (um firewall engole ou bloqueia) |

## As varreduras mais usadas

| Opção | Faz |
|---|---|
| ¦-sS¦ | **SYN scan** ("meia-abertura"): manda SYN, vê a resposta e **não completa** a conexão. Padrão com root |
| ¦-sT¦ | **Connect scan**: completa o handshake (sem root, mais barulhento nos logs) |
| ¦-sU¦ | **UDP**: lento, mas DNS, SNMP e outros serviços moram aí |
| ¦-sV¦ | descobre o **serviço e a versão** de cada porta aberta |
| ¦-O¦ | tenta adivinhar o **sistema operacional** |
| ¦-A¦ | agressivo: ¦-sV¦ + ¦-O¦ + scripts + traceroute |
| ¦-p 22,80¦ / ¦-p-¦ | portas específicas / **todas** (1 a 65535) |
| ¦-Pn¦ | não faz ping antes (assume que o host existe) |
| ¦-T0¦ a ¦-T5¦ | velocidade: ¦-T2¦ é discreto, ¦-T4¦ é rápido |
| ¦-oN¦ ¦-oG¦ ¦-oX¦ ¦-oA¦ | grava a saída em texto, em formato "grepável", em XML ou nos três |

## Lendo uma saída

¦¦¦bash
nmap -sV -p 21,22,80,445 10.10.0.5
¦¦¦
¦¦¦text
PORT    STATE    SERVICE      VERSION
21/tcp  open     ftp          vsftpd 2.3.4
22/tcp  open     ssh          OpenSSH 4.7p1 Debian 8ubuntu1
80/tcp  open     http         Apache httpd 2.2.8
445/tcp filtered microsoft-ds
¦¦¦

Interpretação: três serviços no ar, **todos antigos** (vale pesquisar vulnerabilidades por versão), e o SMB está atrás de um filtro.

## Scripts (NSE)

O **Nmap Scripting Engine** roda scripts prontos: ¦--script default¦ (segurança), ¦--script vuln¦ (testa vulnerabilidades conhecidas), ¦--script ftp-anon¦ (o FTP aceita login anônimo?).

## Barulho, discrição e ética

Varredura **deixa rastros**: um IDS vê muitas conexões a portas diferentes. Em teste real, combine horário e velocidade com o cliente, e **nunca varra fora do escopo**.
`,
      r`
**nmap** (*Network Mapper*) is Kali's most famous tool. It finds **live machines**, **open ports**, **services and versions** and even the **operating system**.

## How it knows a port is open

Remember the TCP *handshake* (SYN, SYN-ACK, ACK)? nmap uses the **responses** to a SYN:

| nmap sends | The port answers | State |
|---|---|---|
| SYN | **SYN-ACK** (accepted) | **open** |
| SYN | **RST** (refused) | **closed** (the machine is there, but nothing listens) |
| SYN | **nothing** or an ICMP error | **filtered** (a firewall swallows or blocks it) |

## The most used scans

| Option | Does |
|---|---|
| ¦-sS¦ | **SYN scan** (“half-open”): sends SYN, sees the reply and **does not complete** the connection. Default with root |
| ¦-sT¦ | **Connect scan**: completes the handshake (works without root, noisier in the logs) |
| ¦-sU¦ | **UDP**: slow, but DNS, SNMP and other services live there |
| ¦-sV¦ | finds the **service and version** of each open port |
| ¦-O¦ | tries to guess the **operating system** |
| ¦-A¦ | aggressive: ¦-sV¦ + ¦-O¦ + scripts + traceroute |
| ¦-p 22,80¦ / ¦-p-¦ | specific ports / **all** (1 to 65535) |
| ¦-Pn¦ | skips the ping beforehand (assumes the host exists) |
| ¦-T0¦ to ¦-T5¦ | speed: ¦-T2¦ is discreet, ¦-T4¦ is fast |
| ¦-oN¦ ¦-oG¦ ¦-oX¦ ¦-oA¦ | writes the output as text, in “greppable” format, XML or all three |

## Reading an output

¦¦¦bash
nmap -sV -p 21,22,80,445 10.10.0.5
¦¦¦
¦¦¦text
PORT    STATE    SERVICE      VERSION
21/tcp  open     ftp          vsftpd 2.3.4
22/tcp  open     ssh          OpenSSH 4.7p1 Debian 8ubuntu1
80/tcp  open     http         Apache httpd 2.2.8
445/tcp filtered microsoft-ds
¦¦¦

Interpretation: three services up, **all old** (worth researching vulnerabilities by version), and SMB sits behind a filter.

## Scripts (NSE)

The **Nmap Scripting Engine** runs ready-made scripts: ¦--script default¦ (safe ones), ¦--script vuln¦ (tests known vulnerabilities), ¦--script ftp-anon¦ (does FTP accept anonymous login?).

## Noise, discretion and ethics

Scanning **leaves traces**: an IDS sees many connections to different ports. In a real test, agree hours and speed with the customer, and **never scan outside the scope**.
`,
    ],
    [
      ["cy-nmap", ["nmap", "nmap"], ["Ferramenta de varredura de rede: acha hosts, portas abertas, serviços, versões e o sistema operacional.", "A network scanning tool: finds hosts, open ports, services, versions and the operating system."]],
      ["cy-synscan", ["SYN scan (meia-abertura)", "SYN scan (half-open)"], ["Manda SYN e lê a resposta (SYN-ACK = aberta, RST = fechada) sem completar a conexão.", "Sends SYN and reads the reply (SYN-ACK = open, RST = closed) without completing the connection."]],
      ["cy-portstate", ["open, closed e filtered", "open, closed and filtered"], ["Aberta: algo escuta. Fechada: a máquina responde RST. Filtrada: um firewall esconde a resposta.", "Open: something listens. Closed: the machine answers RST. Filtered: a firewall hides the reply."]],
      ["cy-nse", ["NSE (scripts do nmap)", "NSE (nmap scripts)"], ["Scripts prontos que o nmap roda para detectar serviços e vulnerabilidades (--script).", "Ready-made scripts nmap runs to detect services and vulnerabilities (--script)."]],
      ["cy-ids-noise", ["Barulho de varredura", "Scan noise"], ["Quanto mais rápido e amplo o scan, mais rastros: IDS e logs notam muitas portas testadas.", "The faster and wider the scan, the more traces: IDSs and logs notice many ports being probed."]],
    ],
  ),
  page(
    "bk-cy-4-enum",
    ["Banners, SMB, SNMP e a enumeração", "Banners, SMB, SNMP and enumeration"],
    [
      r`
Achar a porta é só o começo. A **enumeração** é perguntar a cada serviço **o que ele sabe contar**: usuários, pastas compartilhadas, versões.

## Banner grabbing

Muitos serviços se apresentam assim que você conecta. O **netcat** (¦nc¦) é um "telefone" que conversa em TCP:

¦¦¦bash
nc -nv 10.10.0.5 21
¦¦¦
¦¦¦text
(UNKNOWN) [10.10.0.5] 21 (ftp) open
220 (vsFTPd 2.3.4)
¦¦¦

O **banner** entrega o programa e a versão. Com ¦-sV¦ o nmap faz isso para você em todas as portas.

## De versão para vulnerabilidade

Versão velha é a **dica mais valiosa**. Procure em bases públicas:

¦¦¦bash
searchsploit vsftpd 2.3.4
¦¦¦

O ¦searchsploit¦ consulta o **Exploit-DB** offline e diz se há falhas conhecidas para aquela versão. Achar não é explorar: no relatório, "serviço desatualizado com falha conhecida" já é um achado.

## Serviços clássicos de enumerar

- **FTP**: aceita **login anônimo**? (¦ftp 10.10.0.5¦, usuário ¦anonymous¦.) Se sim, quem vê os arquivos?
- **SMB** (compartilhamento de arquivos do Windows, porta 445): ¦smbclient -L //10.10.0.5 -N¦ lista os compartilhamentos; ¦enum4linux¦ junta usuários, grupos e políticas.
- **SNMP** (gerenciamento de equipamentos, UDP 161): usa uma "senha" chamada **community string**; o padrão ¦public¦ ainda aparece e deixa ler muita coisa (¦snmpwalk -v2c -c public 10.10.0.5¦).
- **SSH**: a versão e os métodos de login aceitos (senha? chave?).
- **HTTP**: o cabeçalho ¦Server¦, as pastas e o que o site revela (Capítulo 7).

## Rapidez extra

Para redes enormes, o **masscan** dispara pacotes em altíssima velocidade (ideia: ele acha as portas e o nmap detalha depois). Em redes de clientes, velocidade alta **derruba equipamentos**: respeite o combinado.

## Como se defender

- **Feche e remova** serviços que ninguém usa;
- desligue o **FTP anônimo** e troque o **SNMP ¦public¦**;
- **esconda a versão** nos banners quando possível e, principalmente, **mantenha tudo atualizado**;
- deixe só o necessário atrás do firewall e **audite você mesmo**, de dentro, com o mesmo nmap.
`,
      r`
Finding the port is only the start. **Enumeration** is asking each service **what it can tell you**: users, shared folders, versions.

## Banner grabbing

Many services introduce themselves as soon as you connect. **netcat** (¦nc¦) is a “telephone” that talks TCP:

¦¦¦bash
nc -nv 10.10.0.5 21
¦¦¦
¦¦¦text
(UNKNOWN) [10.10.0.5] 21 (ftp) open
220 (vsFTPd 2.3.4)
¦¦¦

The **banner** gives the program and version. With ¦-sV¦ nmap does this for you on every port.

## From version to vulnerability

An old version is **the most valuable hint**. Look in public databases:

¦¦¦bash
searchsploit vsftpd 2.3.4
¦¦¦

¦searchsploit¦ queries **Exploit-DB** offline and says whether there are known flaws for that version. Finding is not exploiting: in the report, “outdated service with a known flaw” is already a finding.

## Classic services to enumerate

- **FTP**: does it accept **anonymous login**? (¦ftp 10.10.0.5¦, user ¦anonymous¦.) If so, who can see the files?
- **SMB** (Windows file sharing, port 445): ¦smbclient -L //10.10.0.5 -N¦ lists the shares; ¦enum4linux¦ gathers users, groups and policies.
- **SNMP** (device management, UDP 161): uses a “password” called the **community string**; the default ¦public¦ still shows up and lets you read a lot (¦snmpwalk -v2c -c public 10.10.0.5¦).
- **SSH**: the version and the accepted login methods (password? key?).
- **HTTP**: the ¦Server¦ header, the folders and what the site reveals (Chapter 7).

## Extra speed

For huge networks, **masscan** fires packets at very high speed (idea: it finds the ports and nmap details them afterwards). On customer networks, high speed **brings equipment down**: respect what was agreed.

## How to defend

- **Close and remove** services nobody uses;
- turn off **anonymous FTP** and change the **SNMP ¦public¦**;
- **hide the version** in banners when possible and, above all, **keep everything updated**;
- leave only what is needed behind the firewall and **audit yourself**, from inside, with the same nmap.
`,
    ],
    [
      ["cy-enum", ["Enumeração", "Enumeration"], ["Perguntar a cada serviço o que ele sabe contar: usuários, pastas, versões e configurações.", "Asking each service what it can tell: users, folders, versions and settings."]],
      ["cy-banner", ["Banner grabbing", "Banner grabbing"], ["Ler a mensagem de apresentação de um serviço (programa e versão) ao conectar nele, por exemplo com nc.", "Reading a service's greeting (program and version) on connecting to it, for example with nc."]],
      ["cy-netcat", ["netcat (nc)", "netcat (nc)"], ["Ferramenta que abre conexões TCP/UDP cruas para conversar com um serviço, o 'telefone' da rede.", "A tool that opens raw TCP/UDP connections to talk to a service, the network's “telephone”."]],
      ["cy-smb", ["SMB", "SMB"], ["Protocolo de compartilhamento de arquivos e impressoras do Windows (porta 445), alvo frequente de enumeração.", "The Windows file and printer sharing protocol (port 445), a frequent enumeration target."]],
      ["cy-snmp", ["SNMP e community string", "SNMP and community string"], ["Protocolo de gerenciamento de equipamentos; a 'public' padrão deixa ler muita informação.", "A device management protocol; the default “public” lets you read a lot of information."]],
      ["cy-searchsploit", ["searchsploit", "searchsploit"], ["Busca offline no Exploit-DB por falhas conhecidas de um programa e versão.", "An offline search in Exploit-DB for known flaws of a program and version."]],
    ],
  ),
  prog(
    "bk-cy-4-varredura",
    ["Classificando portas como o nmap", "Classifying ports like nmap"],
    50,
    [
      r`Leia ¦n¦ e depois ¦n¦ linhas ¦porta resposta¦, onde a resposta ao SYN foi ¦synack¦, ¦rst¦ ou ¦nada¦ (ou ¦icmp¦, que também conta como filtrada). Imprima uma linha por porta:\n\n- ¦synack¦: ¦PORTA/tcp open SERVIÇO¦, onde o serviço vem da tabela ¦21 ftp, 22 ssh, 25 smtp, 80 http, 443 https, 3306 mysql¦ (qualquer outra porta: ¦desconhecido¦);\n- ¦rst¦: ¦PORTA/tcp closed¦;\n- ¦nada¦ ou ¦icmp¦: ¦PORTA/tcp filtered¦.\n\nNo fim imprima o resumo ¦open=A closed=C filtered=F¦.`,
      r`Read ¦n¦ and then ¦n¦ lines ¦port response¦, where the response to the SYN was ¦synack¦, ¦rst¦ or ¦nada¦ (“nothing”; or ¦icmp¦, which also counts as filtered). Print one line per port:\n\n- ¦synack¦: ¦PORT/tcp open SERVICE¦, where the service comes from the table ¦21 ftp, 22 ssh, 25 smtp, 80 http, 443 https, 3306 mysql¦ (any other port: ¦desconhecido¦);\n- ¦rst¦: ¦PORT/tcp closed¦;\n- ¦nada¦ or ¦icmp¦: ¦PORT/tcp filtered¦.\n\nAt the end print the summary ¦open=A closed=C filtered=F¦.`,
    ],
    ["Um dicionário porta → serviço. Três contadores. Use if/elif/else para as três respostas.", "A dictionary port → service. Three counters. Use if/elif/else for the three responses."],
    [
      r`servicos: dict[str, str] = {"21": "ftp", "22": "ssh", "25": "smtp", "80": "http", "443": "https", "3306": "mysql"}
n = int(input())
abertas = 0
fechadas = 0
filtradas = 0
for i in range(n):
    partes = input().split()
    porta = partes[0]
    resposta = partes[1]
    # imprima o estado da porta e some no contador certo
print("open=" + str(abertas) + " closed=" + str(fechadas) + " filtered=" + str(filtradas))
`,
      r`servicos: dict[str, str] = {"21": "ftp", "22": "ssh", "25": "smtp", "80": "http", "443": "https", "3306": "mysql"}
n = int(input())
abertas = 0
fechadas = 0
filtradas = 0
for i in range(n):
    partes = input().split()
    porta = partes[0]
    resposta = partes[1]
    # print the port's state and add it to the right counter
print("open=" + str(abertas) + " closed=" + str(fechadas) + " filtered=" + str(filtradas))
`,
    ],
    ["5\n21 synack\n23 rst\n80 synack\n139 nada\n445 icmp\n", "3\n3306 synack\n8080 synack\n22 rst\n", "4\n1 nada\n2 nada\n3 rst\n443 synack\n"],
  ),
  prog(
    "bk-cy-4-grepavel",
    ["Auditando a saída grepável", "Auditing the greppable output"],
    55,
    [
      r`A opção ¦-oG¦ do nmap grava uma linha por máquina. Leia ¦k¦ e depois ¦k¦ linhas com **versões antigas conhecidas** (por exemplo ¦vsftpd 2.3.4¦). Leia depois ¦n¦ e ¦n¦ linhas assim:\n\n¦Host: 10.10.0.5 Ports: 21/open/tcp//ftp//vsftpd 2.3.4/, 22/closed/tcp//ssh///¦\n\nDepois de ¦Ports: ¦ vêm as portas separadas por ¦, ¦. Cada porta tem campos separados por ¦/¦: **porta/estado/protocolo/dono/serviço/rpc/versão**. Para cada porta **aberta** (¦open¦), na ordem, imprima ¦IP PORTA/SERVIÇO VERSÃO¦, com ¦ [VELHO]¦ no fim se a versão estiver na lista. No fim imprima ¦abertas: N¦.`,
      r`nmap's ¦-oG¦ option writes one line per machine. Read ¦k¦ and then ¦k¦ lines with **known old versions** (for example ¦vsftpd 2.3.4¦). Then read ¦n¦ and ¦n¦ lines like this:\n\n¦Host: 10.10.0.5 Ports: 21/open/tcp//ftp//vsftpd 2.3.4/, 22/closed/tcp//ssh///¦\n\nAfter ¦Ports: ¦ come the ports separated by ¦, ¦. Each port has fields separated by ¦/¦: **port/state/protocol/owner/service/rpc/version**. For each **open** port (¦open¦), in order, print ¦IP PORT/SERVICE VERSION¦, with ¦ [VELHO]¦ at the end if the version is in the list. At the end print ¦abertas: N¦.`,
    ],
    ["linha.split(\" \")[1] é o IP. linha.split(\"Ports: \")[1].split(\", \") são as portas; cada uma .split(\"/\"): campos 0, 1, 4 e 6.", "linha.split(\" \")[1] is the IP. linha.split(\"Ports: \")[1].split(\", \") are the ports; each one .split(\"/\"): fields 0, 1, 4 and 6."],
    [
      r`k = int(input())
velhos: list[str] = []
for i in range(k):
    velhos.append(input().strip())
n = int(input())
total = 0
for i in range(n):
    linha = input().strip()
    # separe o IP e as portas; para cada porta open imprima "ip porta/servico versao" (com " [VELHO]" se for velha)
print("abertas: " + str(total))
`,
      r`k = int(input())
velhos: list[str] = []
for i in range(k):
    velhos.append(input().strip())
n = int(input())
total = 0
for i in range(n):
    linha = input().strip()
    # split the IP and the ports; for each open port print "ip port/service version" (with " [VELHO]" if it is old)
print("abertas: " + str(total))
`,
    ],
    ["2\nvsftpd 2.3.4\nOpenSSH 4.7p1 Debian 8ubuntu1\n2\nHost: 10.10.0.5 Ports: 21/open/tcp//ftp//vsftpd 2.3.4/, 22/open/tcp//ssh//OpenSSH 4.7p1 Debian 8ubuntu1/, 80/closed/tcp//http///\nHost: 10.10.0.20 Ports: 22/open/tcp//ssh//OpenSSH 9.2p1/, 80/open/tcp//http//nginx 1.24.0/\n", "0\n1\nHost: 10.10.0.30 Ports: 3306/filtered/tcp//mysql///, 25/closed/tcp//smtp///\n", "1\nApache httpd 2.2.8\n3\nHost: 10.10.0.7 Ports: 80/open/tcp//http//Apache httpd 2.2.8/\nHost: 10.10.0.8 Ports: 80/open/tcp//http//Apache httpd 2.4.57/\nHost: 10.10.0.9 Ports: 445/open/tcp//microsoft-ds//Samba smbd 3.X/, 139/open/tcp//netbios-ssn//Samba smbd 3.X/\n"],
  ),
  quiz("bk-cy-4-quiz", ["Quiz: varredura e enumeração", "Quiz: scanning and enumeration"], [
    choice(["Num SYN scan, a resposta RST significa que a porta está…", "In a SYN scan, an RST response means the port is…"], [["closed (fechada)", "closed"], ["open (aberta)", "open"], ["filtered (filtrada)", "filtered"], ["criptografada", "encrypted"]], 0, ["RST = a máquina respondeu, mas nada escuta ali.", "RST = the machine answered, but nothing listens there."]),
    choice(["Uma porta que não responde nada ao SYN é classificada como…", "A port that answers nothing to the SYN is classified as…"], ["filtered", "open", "closed", ["ociosa", "idle"]], 0, ["Provavelmente um firewall está descartando o pacote.", "A firewall is probably dropping the packet."]),
    choice(["Qual opção do nmap descobre serviço e versão?", "Which nmap option finds the service and version?"], ["-sV", "-sU", "-Pn", "-oG"], 0, ["¦-sV¦ = *version detection*.", "¦-sV¦ = version detection."]),
    choice(["Por que um scan ¦-T5¦ em rede de cliente é arriscado?", "Why is a ¦-T5¦ scan on a customer network risky?"], [["Muito rápido: acende alarmes e pode derrubar equipamentos", "Very fast: it triggers alarms and can bring equipment down"], ["Porque o nmap não funciona nessa velocidade", "Because nmap does not work at that speed"], ["Porque deixa a rede mais segura", "Because it makes the network safer"], ["Porque apaga os logs", "Because it wipes the logs"]], 0, ["Velocidade e escopo se combinam com o cliente.", "Speed and scope are agreed with the customer."]),
    choice(["Achamos ¦vsFTPd 2.3.4¦ no banner. O próximo passo mais útil é…", "We found ¦vsFTPd 2.3.4¦ in the banner. The most useful next step is…"], [["Procurar falhas conhecidas daquela versão (searchsploit)", "Looking for known flaws of that version (searchsploit)"], ["Ignorar", "Ignoring it"], ["Reiniciar o servidor", "Restarting the server"], ["Mudar o escopo", "Changing the scope"]], 0, ["Versão velha + falha conhecida = achado para o relatório.", "Old version + known flaw = a finding for the report."]),
    choice(["Qual a community string padrão do SNMP que deve ser trocada?", "Which default SNMP community string should be changed?"], ["public", "admin123", "snmp", "root"], 0, ["Qualquer um lê dados com ¦public¦.", "Anyone can read data with ¦public¦."]),
  ], 24),
]);

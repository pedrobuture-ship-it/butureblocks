import { choice, mod, page, prog, quiz, r } from "../h";

/* ───────── capítulo 9: Wi-Fi e engenharia social ───────── */
export const cy9 = mod("bk-cy-c9", ["9. Wi-Fi e engenharia social", "9. Wi-Fi and social engineering"], [
  page(
    "bk-cy-9-wifi",
    ["Segurança do Wi-Fi: protocolos e como endurecer", "Wi-Fi security: protocols and how to harden"],
    [
      r`
O Wi-Fi do balcão da Padaria usa o ar como meio: **qualquer um dentro do alcance recebe o sinal**. Por isso a segurança depende da **cifra** e da **senha**.

## Evolução dos protocolos

| Protocolo | Situação | Observação |
|---|---|---|
| **Aberto** | sem proteção | tudo passa em texto claro; evite sem VPN |
| **WEP** | **quebrado** há mais de 20 anos | nunca use |
| **WPA** | obsoleto | substituído pelo WPA2 |
| **WPA2-PSI/Personal** | ainda comum | seguro **se a senha for longa e única**; a senha curta é o ponto fraco |
| **WPA2/WPA3-Enterprise** | o mais robusto | cada pessoa entra com **usuário e senha próprios** (802.1X/RADIUS) |
| **WPA3-Personal** | atual | troca de chaves **SAE**, que dificulta adivinhar a senha offline e dá **sigilo futuro** |

Pontos de atenção:

- **WPS** (o botão ou PIN de "conexão fácil") tem falhas de projeto: **desligue**.
- **Senhas de Wi-Fi** devem ser frases longas e diferentes das de outros serviços.
- Um **portal cativo** (a página "faça login") não cifra nada: ele só controla o acesso.

## O que se estuda numa auditoria de Wi-Fi

O pacote **aircrack-ng** do Kali e o **Kismet** servem para **enxergar** o ambiente: quais redes existem (SSID, canal, cifra), quais clientes estão ligados e se há **pontos de acesso não autorizados**. Para uma auditoria da Padaria, o foco é **inventariar** e **comparar com a lista autorizada**. Testar a rede de **outra pessoa** é crime; use só o seu laboratório ou escopo escrito.

## Ameaças a conhecer (e como mitigar)

- **Ponto de acesso falso** (*evil twin*): um AP com o **mesmo nome** da rede legítima, para atrair clientes. Mitigação: **WPA3/Enterprise com certificado validado**, **wireless IDS** que detecta APs desconhecidos, e conectar-se a redes públicas **só com VPN**.
- **Quadros de desautenticação**: o Wi-Fi tradicional permite que alguém mande "desconecte" a um cliente. Mitigação: **802.11w (Protected Management Frames)**, obrigatório no WPA3.
- **Rede de convidados separada**: clientes e visitantes numa **VLAN própria**, sem acesso ao caixa e às câmeras. Esta é a medida mais valiosa para a Padaria.
- **Atualizar o firmware do roteador** e **trocar a senha de administração** de fábrica.
`,
      r`
The Bakery's counter Wi-Fi uses the air as a medium: **anyone within range receives the signal**. So security depends on the **cipher** and the **password**.

## Protocol evolution

| Protocol | Status | Note |
|---|---|---|
| **Open** | no protection | everything passes in clear text; avoid without a VPN |
| **WEP** | **broken** for over 20 years | never use |
| **WPA** | obsolete | replaced by WPA2 |
| **WPA2-PSK/Personal** | still common | safe **if the password is long and unique**; a short password is the weak point |
| **WPA2/WPA3-Enterprise** | the most robust | each person joins with **their own username and password** (802.1X/RADIUS) |
| **WPA3-Personal** | current | **SAE** key exchange, which makes offline password guessing harder and gives **forward secrecy** |

Points of attention:

- **WPS** (the “easy connect” button or PIN) has design flaws: **turn it off**.
- **Wi-Fi passwords** should be long phrases, different from other services'.
- A **captive portal** (the “log in” page) encrypts nothing: it only controls access.

## What is studied in a Wi-Fi audit

Kali's **aircrack-ng** suite and **Kismet** serve to **see** the environment: which networks exist (SSID, channel, cipher), which clients are connected and whether there are **unauthorised access points**. For an audit of the Bakery, the focus is to **inventory** and **compare against the authorised list**. Testing **someone else's** network is a crime; use only your lab or a written scope.

## Threats to know (and how to mitigate)

- **Rogue access point** (*evil twin*): an AP with the **same name** as the legitimate network, to attract clients. Mitigation: **WPA3/Enterprise with validated certificate**, **wireless IDS** that detects unknown APs, and joining public networks **only with a VPN**.
- **Deauthentication frames**: traditional Wi-Fi lets someone send “disconnect” to a client. Mitigation: **802.11w (Protected Management Frames)**, mandatory in WPA3.
- **Separate guest network**: customers and visitors on **their own VLAN**, with no access to the till and cameras. This is the most valuable measure for the Bakery.
- **Update the router firmware** and **change the factory administration password**.
`,
    ],
    [
      ["cy-wpa", ["WEP, WPA2 e WPA3", "WEP, WPA2 and WPA3"], ["Gerações de proteção do Wi-Fi: WEP é quebrado, WPA2 é seguro com senha forte e WPA3 melhora a troca de chaves.", "Generations of Wi-Fi protection: WEP is broken, WPA2 is safe with a strong password and WPA3 improves key exchange."]],
      ["cy-enterprise", ["WPA-Enterprise (802.1X)", "WPA-Enterprise (802.1X)"], ["Wi-Fi em que cada pessoa tem usuário e senha próprios, validados por um servidor (RADIUS).", "Wi-Fi where each person has their own username and password, validated by a server (RADIUS)."]],
      ["cy-wps", ["WPS", "WPS"], ["Botão ou PIN de conexão fácil do Wi-Fi, com falhas de projeto. Deve ser desligado.", "The Wi-Fi easy-connect button or PIN, with design flaws. It should be turned off."]],
      ["cy-eviltwin", ["Evil twin (AP falso)", "Evil twin (rogue AP)"], ["Ponto de acesso com o mesmo nome da rede legítima para atrair clientes. Mitigado por certificados validados e IDS sem fio.", "An access point with the same name as the legitimate network to attract clients. Mitigated by validated certificates and wireless IDS."]],
      ["cy-pmf", ["802.11w (PMF)", "802.11w (PMF)"], ["Proteção dos quadros de gerenciamento do Wi-Fi, que impede mandar 'desconecte' falso.", "Protection of Wi-Fi management frames, which stops fake “disconnect” messages."]],
      ["cy-guest", ["Rede de convidados", "Guest network"], ["Rede separada (VLAN) para visitantes, sem acesso aos sistemas internos.", "A separate network (VLAN) for visitors, with no access to internal systems."]],
    ],
  ),
  page(
    "bk-cy-9-social",
    ["Engenharia social e phishing: a falha humana", "Social engineering and phishing: the human flaw"],
    [
      r`
A engenharia social ataca **a pessoa**, não o computador. Costuma ser o caminho **mais fácil** para entrar numa empresa, porque convencer alguém é mais barato que quebrar um sistema.

## Os gatilhos psicológicos

**Urgência** ("sua conta será bloqueada hoje"), **autoridade** ("sou da diretoria"), **medo**, **curiosidade** ("veja sua fatura") e **gentileza** ("pode segurar a porta?"). O atacante quer que você aja **sem pensar**.

## Tipos de ataque

| Tipo | O que é |
|---|---|
| **Phishing** | e-mail ou mensagem em massa que imita um serviço legítimo para roubar dados |
| **Spear phishing** | phishing **dirigido** a uma pessoa, usando o que o OSINT revelou (Capítulo 3) |
| **Whaling** | spear phishing contra executivos |
| **Vishing** / **Smishing** | por voz (telefone) / por SMS |
| **Pretexting** | inventar uma história convincente ("sou do suporte, preciso confirmar seu acesso") |
| **Tailgating** | entrar logo atrás de alguém que abriu a porta |
| **Baiting** | deixar um pendrive "esquecido" para alguém espetar |
| **BEC** | golpe do e-mail do chefe ou do fornecedor para desviar um pagamento |

## Sinais de um golpe

- **Remetente** parecido, mas errado (¦padaria-suporte.top¦, ¦paadaria.example¦);
- **link** cujo endereço real, ao passar o mouse, **não é** o do texto;
- **pressa**, ameaça ou prêmio inesperado;
- pedido de **senha, código** ou pagamento por um canal incomum;
- **anexo** que não era esperado (¦.zip¦, ¦.html¦, macros do Office).

Em endereços, observe: o **domínio de verdade** é o que vem logo **antes da primeira barra** (e depois do ¦@¦, se houver); um **IP no lugar do nome**, muitos subdomínios, ¦http¦ sem cifra, terminações como ¦.xyz¦ e ¦.top¦ e caracteres parecidos (**homógrafos**, ¦xn--¦) são **indícios**, não provas.

## Simulações e defesa

Empresas fazem **campanhas de phishing simuladas** (com autorização e sem punir quem errou) para treinar. O **SET** (*Social-Engineer Toolkit*) do Kali é usado por equipes autorizadas para montar essas simulações.

Defesas:

- **MFA com chave FIDO2** (o phishing não consegue reaproveitar);
- **SPF, DKIM e DMARC** no domínio, para o e-mail falso ser barrado;
- **filtros de e-mail** e **navegação segura**;
- **cultura**: ninguém é demitido por **reportar** um e-mail suspeito, e todos sabem **a quem** reportar;
- **procedimentos**: pagamentos e mudanças de conta bancária só por **outro canal verificado** (ligar de volta).
`,
      r`
Social engineering attacks **the person**, not the computer. It is often the **easiest** way into a company, because convincing someone is cheaper than breaking a system.

## The psychological triggers

**Urgency** (“your account will be blocked today”), **authority** (“I'm from the board”), **fear**, **curiosity** (“see your invoice”) and **kindness** (“can you hold the door?”). The attacker wants you to act **without thinking**.

## Kinds of attack

| Type | What it is |
|---|---|
| **Phishing** | mass email or message imitating a legitimate service to steal data |
| **Spear phishing** | phishing **aimed** at one person, using what OSINT revealed (Chapter 3) |
| **Whaling** | spear phishing against executives |
| **Vishing** / **Smishing** | by voice (phone) / by SMS |
| **Pretexting** | inventing a convincing story (“I'm from support, I need to confirm your access”) |
| **Tailgating** | walking in right behind someone who opened the door |
| **Baiting** | leaving a “forgotten” USB stick for someone to plug in |
| **BEC** | the boss's or supplier's email scam to divert a payment |

## Signs of a scam

- **sender** similar but wrong (¦padaria-support.top¦, ¦paadaria.example¦);
- a **link** whose real address, on hover, **is not** the text's;
- **hurry**, a threat or an unexpected prize;
- a request for a **password, code** or payment through an unusual channel;
- an **attachment** you did not expect (¦.zip¦, ¦.html¦, Office macros).

In addresses, note: the **real domain** is what comes right **before the first slash** (and after the ¦@¦, if there is one); an **IP instead of a name**, many subdomains, unencrypted ¦http¦, endings like ¦.xyz¦ and ¦.top¦ and look-alike characters (**homographs**, ¦xn--¦) are **hints**, not proof.

## Simulations and defence

Companies run **simulated phishing campaigns** (authorised and without punishing those who slip) to train. Kali's **SET** (*Social-Engineer Toolkit*) is used by authorised teams to build these simulations.

Defences:

- **MFA with a FIDO2 key** (phishing cannot reuse it);
- **SPF, DKIM and DMARC** on the domain, so fake email is blocked;
- **email filters** and **safe browsing**;
- **culture**: nobody is fired for **reporting** a suspicious email, and everyone knows **whom** to report to;
- **procedures**: payments and bank-account changes only through **another verified channel** (call back).
`,
    ],
    [
      ["cy-phishing", ["Phishing", "Phishing"], ["Mensagem que imita um serviço legítimo para roubar senhas, dados ou dinheiro.", "A message imitating a legitimate service to steal passwords, data or money."]],
      ["cy-spear", ["Spear phishing e whaling", "Spear phishing and whaling"], ["Phishing dirigido a uma pessoa (ou a um executivo), usando informações reais sobre ela.", "Phishing aimed at one person (or an executive), using real information about them."]],
      ["cy-pretexting", ["Pretexting", "Pretexting"], ["Inventar uma história plausível para convencer alguém a liberar acesso ou informação.", "Inventing a plausible story to convince someone to give access or information."]],
      ["cy-tailgating", ["Tailgating", "Tailgating"], ["Entrar num local restrito logo atrás de alguém autorizado.", "Entering a restricted place right behind an authorised person."]],
      ["cy-bec", ["BEC", "BEC"], ["Golpe do e-mail falso do chefe ou fornecedor para desviar um pagamento.", "The scam of a fake email from the boss or supplier to divert a payment."]],
      ["cy-homografo", ["Homógrafo", "Homograph"], ["Domínio com caracteres que parecem outros (como letras de outros alfabetos) para enganar a leitura.", "A domain with characters that look like others (like letters from other alphabets) to fool the reader."]],
    ],
  ),
  prog(
    "bk-cy-9-url",
    ["Pontuando URLs suspeitas", "Scoring suspicious URLs"],
    55,
    [
      r`Um filtro de e-mail pontua cada link. Leia ¦n¦ e ¦n¦ URLs. Some pontos:\n\n- ¦+1¦ se começa com ¦http://¦ (sem cifra);\n- ¦+2¦ se contém ¦@¦ (o que vem antes do ¦@¦ engana a leitura);\n- ¦+2¦ se o **host** (o texto entre o protocolo e a primeira ¦/¦) é só dígitos e pontos (um IP);\n- ¦+1¦ se o host tem **4 ou mais pontos** (muitos subdomínios);\n- ¦+2¦ se o host termina em ¦xyz¦, ¦top¦, ¦zip¦ ou ¦click¦ (último pedaço depois do último ponto);\n- ¦+2¦ se o host contém ¦xn--¦ (domínio internacionalizado, possível homógrafo).\n\nImprima ¦pontos veredito¦: ¦PHISHING¦ com 4 ou mais pontos, ¦SUSPEITA¦ com 2 ou 3 e ¦OK¦ com 0 ou 1.`,
      r`An email filter scores each link. Read ¦n¦ and ¦n¦ URLs. Add points:\n\n- ¦+1¦ if it starts with ¦http://¦ (unencrypted);\n- ¦+2¦ if it contains ¦@¦ (what comes before the ¦@¦ fools the reader);\n- ¦+2¦ if the **host** (the text between the protocol and the first ¦/¦) is only digits and dots (an IP);\n- ¦+1¦ if the host has **4 or more dots** (many subdomains);\n- ¦+2¦ if the host ends in ¦xyz¦, ¦top¦, ¦zip¦ or ¦click¦ (the last piece after the last dot);\n- ¦+2¦ if the host contains ¦xn--¦ (internationalised domain, possible homograph).\n\nPrint ¦points verdict¦: ¦PHISHING¦ with 4 or more points, ¦SUSPEITA¦ with 2 or 3 and ¦OK¦ with 0 or 1.`,
    ],
    ["Tire o protocolo (url[7:] ou url[8:]), depois host = resto.split(\"/\")[0]. host.count(\".\") conta pontos; host.split(\".\") dá os pedaços.", "Remove the protocol (url[7:] or url[8:]), then host = rest.split(\"/\")[0]. host.count(\".\") counts dots; host.split(\".\") gives the pieces."],
    [
      r`n = int(input())
for i in range(n):
    url = input().strip()
    pontos = 0
    resto = url
    # http:// vale 1 ponto e https:// não; guarde em resto o que vem depois do protocolo
    host = resto.split("/")[0]
    # some os pontos pelas outras regras (@ na URL inteira; as demais, no host)
    if pontos >= 4:
        veredito = "PHISHING"
    elif pontos >= 2:
        veredito = "SUSPEITA"
    else:
        veredito = "OK"
    print(str(pontos) + " " + veredito)
`,
      r`n = int(input())
for i in range(n):
    url = input().strip()
    pontos = 0
    resto = url
    # http:// is worth 1 point and https:// is not; keep in resto what comes after the protocol
    host = resto.split("/")[0]
    # add points by the other rules (@ on the whole URL; the rest on the host)
    if pontos >= 4:
        veredito = "PHISHING"
    elif pontos >= 2:
        veredito = "SUSPEITA"
    else:
        veredito = "OK"
    print(str(pontos) + " " + veredito)
`,
    ],
    ["5\nhttps://padaria.example/pedidos\nhttp://192.0.2.7/login\nhttps://padaria.example@promo.top/premio\nhttp://a.b.c.d.padaria-suporte.xyz/entrar\nhttps://xn--padaria-abc.example/x\n", "3\nhttps://loja.padaria.example\nhttp://padaria.example/cardapio\nhttps://conta.verifica.click/senha\n", "4\nhttp://10.0.0.1\nhttps://um.dois.tres.quatro.cinco.example/\nhttp://x.zip/a@b\nhttps://ok.example/a/b/c\n"],
  ),
  quiz("bk-cy-9-quiz", ["Quiz: Wi-Fi e engenharia social", "Quiz: Wi-Fi and social engineering"], [
    choice(["Qual protocolo de Wi-Fi está quebrado e nunca deve ser usado?", "Which Wi-Fi protocol is broken and must never be used?"], ["WEP", "WPA3", "WPA2-Enterprise", "802.11w"], 0, ["O WEP é quebrável em minutos há mais de 20 anos.", "WEP can be broken in minutes and has been for over 20 years."]),
    choice(["A medida mais valiosa para o Wi-Fi do balcão de uma padaria é…", "The most valuable measure for a bakery's counter Wi-Fi is…"], [["Uma rede de convidados separada (VLAN) da rede do caixa", "A guest network separate (VLAN) from the till network"], ["Esconder o nome da rede", "Hiding the network name"], ["Trocar a cor do roteador", "Changing the router colour"], ["Usar WEP", "Using WEP"]], 0, ["Separar visitantes dos sistemas internos limita qualquer dano.", "Separating visitors from internal systems limits any damage."]),
    choice(["Um *evil twin* é…", "An evil twin is…"], [["Um ponto de acesso falso com o mesmo nome da rede legítima", "A rogue access point with the same name as the legitimate network"], ["Um tipo de cabo", "A kind of cable"], ["Dois roteadores iguais", "Two identical routers"], ["Um antivírus", "An antivirus"]], 0, ["Certificados validados e IDS sem fio ajudam a detectar.", "Validated certificates and wireless IDS help to detect it."]),
    choice(["Qual destes NÃO é um gatilho típico de phishing?", "Which of these is NOT a typical phishing trigger?"], [["Informações detalhadas e sem pressa", "Detailed information with no hurry"], ["Urgência", "Urgency"], ["Medo de perder a conta", "Fear of losing the account"], ["Prêmio inesperado", "An unexpected prize"]], 0, ["Pressa e medo fazem a pessoa agir sem pensar.", "Hurry and fear make the person act without thinking."]),
    choice(["Qual MFA o phishing tem mais dificuldade em contornar?", "Which MFA is hardest for phishing to get around?"], [["Chave de segurança FIDO2", "FIDO2 security key"], ["Código por SMS", "SMS code"], ["Pergunta secreta", "Secret question"], ["Senha mais longa", "Longer password"]], 0, ["A chave só responde ao site verdadeiro.", "The key only answers the real site."]),
    choice(["Pedir a quem pede uma mudança de conta bancária que confirme por outro canal (ligar de volta) protege contra…", "Asking someone who requests a bank-account change to confirm through another channel (calling back) protects against…"], ["BEC", "WEP", "Port scan", "Cache"], 0, ["O golpe do e-mail falso depende de você não verificar.", "The fake-email scam depends on you not verifying."]),
  ], 24),
]);

/* ───────── capítulo 10: defesa, detecção, resposta e relatório ───────── */
export const cy10 = mod("bk-cy-c10", ["10. Defesa, detecção, resposta e relatório", "10. Defence, detection, response and reporting"], [
  page(
    "bk-cy-10-defesa",
    ["Defesa em profundidade, firewall e detecção", "Defence in depth, firewall and detection"],
    [
      r`
Nenhuma proteção é perfeita, então a segurança empilha **camadas** (**defesa em profundidade**): se uma falha, a próxima segura. Para a Padaria:

| Camada | Exemplos |
|---|---|
| **Perímetro** | firewall, segmentação (caixa, câmeras, convidados), VPN |
| **Rede** | IDS/IPS, DNS filtrado, 802.1X |
| **Máquina** | atualizações, **hardening**, antivírus/EDR, disco cifrado |
| **Aplicação** | validação de entrada, consultas parametrizadas, WAF |
| **Dados** | cifra, **backups offline e testados**, mínimo privilégio |
| **Pessoas** | treinamento, MFA, procedimentos |

## Firewall: a lista de regras

Um firewall avalia as regras **de cima para baixo**; a **primeira que casa** decide (permitir ou barrar), e há uma **política padrão** para o que não casar com nada. O bom padrão é **negar tudo e liberar só o necessário**.

¦¦¦bash
# nftables: o que entra
sudo nft add rule inet filter input ct state established,related accept
sudo nft add rule inet filter input tcp dport 22 ip saddr 10.10.0.0/24 accept
sudo nft add rule inet filter input drop
¦¦¦

Nesse exemplo, só SSH vindo da rede interna é aceito, mais as respostas a conexões que a própria máquina abriu. **A ordem importa**: uma regra ¦drop¦ no topo bloquearia tudo.

## Detecção: logs, SIEM e IDS

- **Logs** de sistemas, firewall e aplicações enviados a um lugar central (**SIEM**: Wazuh, Splunk, Elastic), onde regras e alertas cruzam eventos;
- **IDS** (detecta) e **IPS** (detecta e **bloqueia**): **Snort** e **Suricata** comparam o tráfego com **assinaturas**, regras do tipo "alerta se um SYN vai a 20 portas em 5 segundos";
- **fail2ban**: lê logs de serviços (SSH, web) e **bane por um tempo** os IPs com falhas repetidas, um mecanismo simples e muito eficaz contra tentativas de adivinhar senhas;
- **MITRE ATT&CK**: catálogo público de **táticas e técnicas** de atacantes (reconhecimento, acesso inicial, escalada, movimento lateral, exfiltração…). A equipe de defesa o usa como mapa para perguntar: "temos detecção para essa técnica?"

## Hardening em poucos pontos

Desligar serviços não usados, remover contas padrão, SSH por chave (sem senha, sem root), atualizações automáticas, **mínimo privilégio**, cifrar discos e **backups seguindo a regra 3-2-1** (3 cópias, 2 mídias, 1 fora do local, e **teste a restauração**).
`,
      r`
No protection is perfect, so security stacks **layers** (**defence in depth**): if one fails, the next holds. For the Bakery:

| Layer | Examples |
|---|---|
| **Perimeter** | firewall, segmentation (till, cameras, guests), VPN |
| **Network** | IDS/IPS, filtered DNS, 802.1X |
| **Machine** | updates, **hardening**, antivirus/EDR, encrypted disk |
| **Application** | input validation, parameterised queries, WAF |
| **Data** | encryption, **offline and tested backups**, least privilege |
| **People** | training, MFA, procedures |

## Firewall: the list of rules

A firewall evaluates rules **from top to bottom**; the **first one that matches** decides (allow or block), and there is a **default policy** for whatever matches nothing. The good default is **deny everything and allow only what is needed**.

¦¦¦bash
# nftables: what comes in
sudo nft add rule inet filter input ct state established,related accept
sudo nft add rule inet filter input tcp dport 22 ip saddr 10.10.0.0/24 accept
sudo nft add rule inet filter input drop
¦¦¦

In that example, only SSH from the internal network is accepted, plus the replies to connections the machine itself opened. **Order matters**: a ¦drop¦ rule at the top would block everything.

## Detection: logs, SIEM and IDS

- **Logs** from systems, firewall and applications sent to a central place (**SIEM**: Wazuh, Splunk, Elastic), where rules and alerts cross-reference events;
- **IDS** (detects) and **IPS** (detects and **blocks**): **Snort** and **Suricata** compare traffic with **signatures**, rules like “alert if a SYN goes to 20 ports in 5 seconds”;
- **fail2ban**: reads service logs (SSH, web) and **bans for a while** the IPs with repeated failures, a simple and very effective mechanism against password-guessing attempts;
- **MITRE ATT&CK**: a public catalogue of attackers' **tactics and techniques** (reconnaissance, initial access, escalation, lateral movement, exfiltration…). The defence team uses it as a map to ask: “do we have detection for this technique?”

## Hardening in a few points

Turn off unused services, remove default accounts, SSH by key (no password, no root), automatic updates, **least privilege**, encrypted disks and **backups following the 3-2-1 rule** (3 copies, 2 media, 1 off-site, and **test the restore**).
`,
    ],
    [
      ["cy-profundidade", ["Defesa em profundidade", "Defence in depth"], ["Empilhar camadas de proteção para que a falha de uma seja contida pela seguinte.", "Stacking layers of protection so one's failure is contained by the next."]],
      ["cy-firewall", ["Firewall (primeira regra que casa)", "Firewall (first matching rule)"], ["Avalia as regras de cima para baixo e aplica a primeira que casar; a política padrão deve ser negar.", "Evaluates the rules from top to bottom and applies the first match; the default policy should be deny."]],
      ["cy-siem", ["SIEM", "SIEM"], ["Plataforma que reúne logs de muitas fontes e cruza eventos para gerar alertas.", "A platform that gathers logs from many sources and cross-references events to raise alerts."]],
      ["cy-idsips", ["IDS e IPS (Snort, Suricata)", "IDS and IPS (Snort, Suricata)"], ["IDS detecta e avisa por assinaturas e anomalias; IPS também bloqueia.", "IDS detects and warns by signatures and anomalies; IPS also blocks."]],
      ["cy-fail2ban", ["fail2ban", "fail2ban"], ["Lê logs e bane por um tempo os IPs com falhas repetidas de login.", "Reads logs and bans for a while the IPs with repeated login failures."]],
      ["cy-attack", ["MITRE ATT&CK", "MITRE ATT&CK"], ["Catálogo público de táticas e técnicas de atacantes, usado como mapa para checar cobertura de detecção.", "A public catalogue of attackers' tactics and techniques, used as a map to check detection coverage."]],
      ["cy-hardening", ["Hardening", "Hardening"], ["Endurecer um sistema: desligar o que não é usado, remover contas padrão, atualizar e limitar privilégios.", "Hardening a system: turning off what is unused, removing default accounts, updating and limiting privileges."]],
      ["cy-321", ["Backup 3-2-1", "3-2-1 backup"], ["Três cópias, em duas mídias, uma fora do local. E testar a restauração.", "Three copies, on two media, one off-site. And test the restore."]],
    ],
  ),
  page(
    "bk-cy-10-ir",
    ["Resposta a incidentes e o relatório de pentest", "Incident response and the pentest report"],
    [
      r`
## Resposta a incidentes (modelo do NIST)

Quando algo dá errado, improvisar custa caro. O NIST descreve 4 fases:

1. **Preparação**: planos, contatos, ferramentas, backups, treino;
2. **Detecção e análise**: confirmar o que aconteceu, qual o alcance e a gravidade;
3. **Contenção, erradicação e recuperação**: **isolar** as máquinas afetadas, remover a causa, restaurar de backups limpos, trocar credenciais;
4. **Atividade pós-incidente**: **lições aprendidas**, ajustes e comunicação (a **LGPD** exige avisar a ANPD e os titulares quando houver risco relevante a dados pessoais).

Dois cuidados: **preserve evidências** (não apague logs nem reinstale antes de copiar o que for necessário) e **mantenha uma linha do tempo**. Em ransomware, o **backup testado** é o que separa um susto de uma crise.

## O relatório: o produto do pentest

O cliente não recebe "o hack": recebe **um documento** que o leve a agir. Estrutura clássica:

1. **Resumo executivo**: 1 página, sem jargão, com o risco para o negócio e as 3 ações mais importantes;
2. **Escopo e metodologia**: o que foi testado, quando, como (referências como OWASP e PTES);
3. **Achados**, cada um com: **título**, **gravidade (CVSS)**, **onde**, **descrição**, **evidência** (captura de tela, comando e saída), **impacto** e **recomendação** objetiva;
4. **Conclusão** e plano de correção por prioridade;
5. **Anexos** (lista de hosts, ferramentas, versões).

Boas práticas: **escreva para quem vai consertar**, sem humilhar quem errou; **reproduzível** (qualquer pessoa consegue ver o que você viu); e **proteja o próprio relatório**, que é um mapa das fraquezas do cliente.

## Para continuar a aprender

- **Laboratórios legais**: TryHackMe, Hack The Box, picoCTF, OverTheWire (Bandit), VulnHub, OWASP WebGoat/Juice Shop;
- **Certificações** de entrada ao avançado: **CompTIA Security+** (fundamentos), **eJPT** (pentest básico), **CEH**, **OSCP** (muito prática, referência de mercado) e, para defesa, **BTL1** e **CompTIA CySA+**;
- **Carreiras**: pentester, analista SOC (blue team), resposta a incidentes, segurança de aplicações, GRC (governança e conformidade);
- **Leitura**: documentação do Kali e do nmap, **OWASP Testing Guide**, **MITRE ATT&CK**.

O melhor profissional de segurança entende **os dois lados**: sabe atacar para conseguir defender, e **sempre** com autorização.
`,
      r`
## Incident response (NIST model)

When something goes wrong, improvising is expensive. NIST describes 4 phases:

1. **Preparation**: plans, contacts, tools, backups, training;
2. **Detection and analysis**: confirm what happened, the reach and the severity;
3. **Containment, eradication and recovery**: **isolate** the affected machines, remove the cause, restore from clean backups, rotate credentials;
4. **Post-incident activity**: **lessons learned**, adjustments and communication (**LGPD** requires notifying the ANPD and the data subjects when there is relevant risk to personal data).

Two cautions: **preserve evidence** (do not erase logs or reinstall before copying what is needed) and **keep a timeline**. In ransomware, the **tested backup** is what separates a scare from a crisis.

## The report: the product of the pentest

The customer does not receive “the hack”: they receive **a document** that leads them to act. Classic structure:

1. **Executive summary**: 1 page, no jargon, with the business risk and the 3 most important actions;
2. **Scope and methodology**: what was tested, when, how (references like OWASP and PTES);
3. **Findings**, each with: **title**, **severity (CVSS)**, **where**, **description**, **evidence** (screenshot, command and output), **impact** and an objective **recommendation**;
4. **Conclusion** and a correction plan by priority;
5. **Appendices** (host list, tools, versions).

Good practice: **write for whoever will fix it**, without shaming whoever slipped; **reproducible** (anyone can see what you saw); and **protect the report itself**, which is a map of the customer's weaknesses.

## To keep learning

- **Legal labs**: TryHackMe, Hack The Box, picoCTF, OverTheWire (Bandit), VulnHub, OWASP WebGoat/Juice Shop;
- **Certifications** from entry to advanced: **CompTIA Security+** (fundamentals), **eJPT** (basic pentest), **CEH**, **OSCP** (very hands-on, market reference) and, for defence, **BTL1** and **CompTIA CySA+**;
- **Careers**: pentester, SOC analyst (blue team), incident response, application security, GRC (governance and compliance);
- **Reading**: the Kali and nmap documentation, the **OWASP Testing Guide**, **MITRE ATT&CK**.

The best security professional understands **both sides**: knows how to attack to be able to defend, and **always** with authorisation.
`,
    ],
    [
      ["cy-ir", ["Resposta a incidentes", "Incident response"], ["Processo organizado para tratar um incidente: preparar, detectar, conter/erradicar/recuperar e aprender.", "An organised process to handle an incident: prepare, detect, contain/eradicate/recover and learn."]],
      ["cy-contencao", ["Contenção", "Containment"], ["Isolar as máquinas afetadas para o incidente não se espalhar, preservando as evidências.", "Isolating the affected machines so the incident does not spread, preserving the evidence."]],
      ["cy-relatorio", ["Relatório de pentest", "Pentest report"], ["Documento com resumo executivo, escopo, achados com gravidade e evidência, e recomendações priorizadas.", "A document with executive summary, scope, findings with severity and evidence, and prioritised recommendations."]],
      ["cy-lgpd", ["LGPD e comunicação de incidentes", "LGPD and incident notification"], ["A lei de proteção de dados exige avisar a ANPD e os titulares quando um incidente traz risco relevante.", "The data protection law requires notifying the ANPD and data subjects when an incident brings relevant risk."]],
      ["cy-soc", ["SOC", "SOC"], ["Centro de operações de segurança: a equipe que monitora alertas e responde a incidentes.", "Security operations centre: the team that monitors alerts and responds to incidents."]],
      ["cy-oscp", ["Certificações (Security+, eJPT, OSCP)", "Certifications (Security+, eJPT, OSCP)"], ["Caminho comum de aprendizado: fundamentos (Security+), pentest básico (eJPT) e prática avançada (OSCP).", "A common learning path: fundamentals (Security+), basic pentest (eJPT) and advanced hands-on (OSCP)."]],
    ],
  ),
  prog(
    "bk-cy-10-fail2ban",
    ["Um fail2ban de brinquedo", "A toy fail2ban"],
    60,
    [
      r`Leia o limite ¦L¦ (falhas), a janela ¦J¦ (segundos), ¦n¦ e depois ¦n¦ linhas ¦tempo ip resultado¦ (o resultado é ¦fail¦ ou ¦ok¦), em ordem de tempo.\n\nUm IP é **banido** quando, numa falha dele, o número de falhas **suas** nos últimos ¦J¦ segundos (incluindo a atual: ¦tempo_atual - tempo_antigo ≤ J¦) chega a ¦L¦. Nesse momento imprima ¦BAN ip em tempo¦. Depois de banido, as linhas daquele IP são ignoradas. No fim imprima ¦banidos: N¦.`,
      r`Read the limit ¦L¦ (failures), the window ¦J¦ (seconds), ¦n¦ and then ¦n¦ lines ¦time ip result¦ (the result is ¦fail¦ or ¦ok¦), in time order.\n\nAn IP is **banned** when, on one of its failures, the number of **its** failures in the last ¦J¦ seconds (including the current one: ¦current_time - old_time ≤ J¦) reaches ¦L¦. At that moment print ¦BAN ip em time¦. After a ban, that IP's lines are ignored. At the end print ¦banidos: N¦.`,
    ],
    ["Um dicionário ip → lista de tempos das falhas e uma lista de banidos. A cada falha, conte os tempos que cabem na janela.", "A dictionary ip → list of failure times and a list of banned IPs. On each failure, count the times that fit in the window."],
    [
      r`limite = int(input())
janela = int(input())
n = int(input())
falhas: dict[str, list[int]] = {}
banidos: list[str] = []
for i in range(n):
    partes = input().split()
    t = int(partes[0])
    ip = partes[1]
    resultado = partes[2]
    # ignore IPs banidos; em cada fail, guarde o tempo e conte as falhas dentro da janela; se chegar ao limite, imprima BAN
print("banidos: " + str(len(banidos)))
`,
      r`limite = int(input())
janela = int(input())
n = int(input())
falhas: dict[str, list[int]] = {}
banidos: list[str] = []
for i in range(n):
    partes = input().split()
    t = int(partes[0])
    ip = partes[1]
    resultado = partes[2]
    # ignore banned IPs; on each fail, store the time and count the failures inside the window; at the limit, print BAN
print("banidos: " + str(len(banidos)))
`,
    ],
    ["3\n10\n9\n1 10.10.0.99 fail\n3 10.10.0.99 fail\n4 10.10.0.5 ok\n5 10.10.0.99 fail\n6 10.10.0.99 fail\n30 10.10.0.7 fail\n31 10.10.0.7 fail\n32 10.10.0.5 fail\n40 10.10.0.7 fail\n", "2\n5\n6\n1 a fail\n7 a fail\n8 a fail\n9 b fail\n10 b fail\n11 b ok\n", "4\n60\n6\n0 x fail\n20 x fail\n40 x fail\n60 x fail\n100 y fail\n120 y ok\n"],
  ),
  prog(
    "bk-cy-10-firewall",
    ["Simulando um firewall", "Simulating a firewall"],
    65,
    [
      r`Leia ¦r¦ e depois ¦r¦ regras ¦acao proto porta rede¦, onde ¦acao¦ é ¦ACCEPT¦ ou ¦DROP¦, ¦proto¦ é ¦tcp¦ ou ¦udp¦, ¦porta¦ é um número ou ¦*¦ e ¦rede¦ é um CIDR (¦a.b.c.d/p¦) ou ¦*¦ (qualquer origem). Depois leia ¦c¦ e ¦c¦ conexões ¦proto ip porta¦.\n\nAs regras são avaliadas **na ordem** e a **primeira que casa** decide. Uma regra casa quando o protocolo é igual, a porta é igual (ou ¦*¦) e o IP de origem está na rede (ou ¦*¦). Se nenhuma casar, a decisão é ¦DROP¦ (negar por padrão). Imprima a decisão de cada conexão.`,
      r`Read ¦r¦ and then ¦r¦ rules ¦action proto port network¦, where ¦action¦ is ¦ACCEPT¦ or ¦DROP¦, ¦proto¦ is ¦tcp¦ or ¦udp¦, ¦port¦ is a number or ¦*¦ and ¦network¦ is a CIDR (¦a.b.c.d/p¦) or ¦*¦ (any source). Then read ¦c¦ and ¦c¦ connections ¦proto ip port¦.\n\nRules are evaluated **in order** and the **first one that matches** decides. A rule matches when the protocol is equal, the port is equal (or ¦*¦) and the source IP is in the network (or ¦*¦). If none matches, the decision is ¦DROP¦ (deny by default). Print each connection's decision.`,
    ],
    ["Reaproveite a ideia do exercício do escopo: converta o IP em inteiro e compare com o bloco da rede. Pare no primeiro casamento (use uma variável achou).", "Reuse the idea of the scope exercise: convert the IP to an integer and compare it with the network block. Stop at the first match (use a variable achou)."],
    [
      r`def numero(texto: str) -> int:
    p = texto.split(".")
    return int(p[0]) * 16777216 + int(p[1]) * 65536 + int(p[2]) * 256 + int(p[3])


def casa_rede(ip: str, rede: str) -> bool:
    # True se rede == "*" ou se o ip estiver dentro do CIDR
    return False


r = int(input())
acoes: list[str] = []
protos: list[str] = []
portas: list[str] = []
redes: list[str] = []
for i in range(r):
    partes = input().split()
    acoes.append(partes[0])
    protos.append(partes[1])
    portas.append(partes[2])
    redes.append(partes[3])
c = int(input())
for i in range(c):
    partes = input().split()
    proto = partes[0]
    ip = partes[1]
    porta = partes[2]
    decisao = "DROP"
    # percorra as regras na ordem; a primeira que casar (proto, porta ou *, rede) decide
    print(decisao)
`,
      r`def numero(texto: str) -> int:
    p = texto.split(".")
    return int(p[0]) * 16777216 + int(p[1]) * 65536 + int(p[2]) * 256 + int(p[3])


def casa_rede(ip: str, rede: str) -> bool:
    # True if rede == "*" or if the ip is inside the CIDR
    return False


r = int(input())
acoes: list[str] = []
protos: list[str] = []
portas: list[str] = []
redes: list[str] = []
for i in range(r):
    partes = input().split()
    acoes.append(partes[0])
    protos.append(partes[1])
    portas.append(partes[2])
    redes.append(partes[3])
c = int(input())
for i in range(c):
    partes = input().split()
    proto = partes[0]
    ip = partes[1]
    porta = partes[2]
    decisao = "DROP"
    # walk the rules in order; the first match (proto, port or *, network) decides
    print(decisao)
`,
    ],
    ["3\nACCEPT tcp 22 10.10.0.0/24\nACCEPT tcp 80 *\nDROP tcp * *\n5\ntcp 10.10.0.5 22\ntcp 203.0.113.9 22\ntcp 203.0.113.9 80\ntcp 10.10.0.7 3306\nudp 10.10.0.5 53\n", "2\nDROP tcp 23 *\nACCEPT tcp * 10.10.0.0/16\n3\ntcp 10.10.5.5 23\ntcp 10.10.5.5 8080\ntcp 192.168.1.1 8080\n", "1\nACCEPT udp 53 192.168.0.0/16\n3\nudp 192.168.4.4 53\nudp 192.169.0.1 53\ntcp 192.168.4.4 53\n"],
  ),
  quiz("bk-cy-10-quiz", ["Quiz final: a Padaria Pão Quente", "Final quiz: Padaria Pão Quente"], [
    choice(["A Padaria foi atingida por ransomware. O que mais reduz o estrago?", "The Bakery was hit by ransomware. What reduces the damage most?"], [["Backups offline e testados (regra 3-2-1)", "Offline, tested backups (3-2-1 rule)"], ["Pagar o resgate", "Paying the ransom"], ["Apagar os logs", "Deleting the logs"], ["Desligar o roteador e ignorar", "Turning off the router and ignoring it"]], 0, ["Com backup limpo, a recuperação não depende do atacante.", "With a clean backup, recovery does not depend on the attacker."]),
    choice(["No firewall, qual política padrão é a mais segura?", "In the firewall, which default policy is the safest?"], [["Negar tudo e liberar só o necessário", "Deny everything and allow only what is needed"], ["Permitir tudo", "Allow everything"], ["Permitir só ao meio-dia", "Allow only at noon"], ["Depende da cor", "Depends on the colour"]], 0, ["O que não foi pensado fica bloqueado.", "What was not thought of stays blocked."]),
    choice(["Quando um IP erra a senha do SSH 50 vezes em 1 minuto, a ferramenta que o bane automaticamente é…", "When an IP gets the SSH password wrong 50 times in 1 minute, the tool that bans it automatically is…"], ["fail2ban", "nmap", "Wireshark", "searchsploit"], 0, ["O fail2ban lê os logs e bane.", "fail2ban reads the logs and bans."]),
    choice(["Qual a ordem correta da resposta a incidentes do NIST?", "Which is the correct NIST incident-response order?"], [["Preparação → detecção/análise → contenção/erradicação/recuperação → pós-incidente", "Preparation → detection/analysis → containment/eradication/recovery → post-incident"], ["Pós-incidente → preparação → detecção", "Post-incident → preparation → detection"], ["Contenção → preparação → detecção", "Containment → preparation → detection"], ["Recuperação → contenção → preparação", "Recovery → containment → preparation"]], 0, ["Aprender com o incidente fecha o ciclo e melhora a preparação.", "Learning from the incident closes the cycle and improves preparation."]),
    choice(["O item mais importante do relatório para a diretoria é…", "The most important part of the report for the board is…"], [["O resumo executivo, sem jargão", "The executive summary, without jargon"], ["A lista completa de portas", "The full list of ports"], ["O código dos scripts", "The scripts' code"], ["Os logs brutos", "The raw logs"]], 0, ["A diretoria decide com base no risco ao negócio.", "The board decides based on business risk."]),
    choice(["Um scanner reportou uma falha crítica, mas você não confirmou. O correto é…", "A scanner reported a critical flaw, but you did not confirm it. The right thing is…"], [["Validar manualmente antes de relatar (pode ser falso positivo)", "Validate manually before reporting (it may be a false positive)"], ["Copiar a nota direto", "Copy the score straight in"], ["Ignorar a falha", "Ignore the flaw"], ["Atacar o servidor para provar", "Attack the server to prove it"]], 0, ["Falsos positivos desgastam a confiança no relatório.", "False positives wear down trust in the report."]),
    choice(["O que torna um pentest legal, no fim das contas?", "What finally makes a pentest legal?"], [["Autorização por escrito e escopo definido", "Written authorisation and a defined scope"], ["Boa intenção", "Good intent"], ["Usar o Kali", "Using Kali"], ["Não ser descoberto", "Not being discovered"]], 0, ["É o que separa o profissional do criminoso.", "It is what separates the professional from the criminal."]),
  ], 36),
]);

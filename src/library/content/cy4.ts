import { choice, mod, page, prog, quiz, r } from "../h";

/* ───────── capítulo 7: ataques web e OWASP ───────── */
export const cy7 = mod("bk-cy-c7", ["7. Aplicações web e o OWASP Top 10", "7. Web applications and the OWASP Top 10"], [
  page(
    "bk-cy-7-web",
    ["Como a web falha: o OWASP Top 10", "How the web fails: the OWASP Top 10"],
    [
      r`
O site de pedidos da Padaria é um programa que recebe **entradas de desconhecidos** (formulários, URLs, cookies). Quase toda falha web vem de **confiar demais nessas entradas**. A **OWASP** (projeto aberto de segurança de aplicações) publica o **Top 10**, a lista das categorias de risco mais comuns. As que mais aparecem:

| Categoria | Ideia | Defesa principal |
|---|---|---|
| **Controle de acesso quebrado** | o usuário acessa o que não devia (**IDOR**: trocar ¦/pedido/17¦ por ¦/pedido/18¦ e ver o de outra pessoa) | checar no servidor, a cada pedido, **de quem é** o recurso |
| **Falhas criptográficas** | dados sensíveis sem cifra ou com algoritmo fraco | HTTPS, hashes lentos com sal |
| **Injeção** | a entrada vira **parte de um comando** (SQL, shell, HTML) | tratar entrada como **dado**: consultas parametrizadas, escape |
| **Design inseguro** | o sistema nasce sem pensar em abuso | modelagem de ameaças |
| **Configuração incorreta** | painel padrão, mensagem de erro com detalhes, pasta listada | endurecer e revisar |
| **Componentes desatualizados** | biblioteca ou plugin com falha conhecida | inventário e atualização |
| **Falhas de autenticação** | senha fraca, sessão que não expira | MFA, limite de tentativas |
| **Falhas de registro e monitoramento** | ninguém percebe o ataque | logs e alertas |

## As ferramentas do Kali, num relance

- **Navegador e proxy (Burp Suite, ZAP)**: ficam **entre o navegador e o site**, mostrando e permitindo editar cada pedido. É por onde se entende o que a aplicação envia e confia.
- **gobuster, ffuf, dirb**: testam listas de nomes para descobrir **pastas e arquivos esquecidos** (¦/backup¦, ¦/admin¦, ¦/.git¦).
- **nikto**: verifica um servidor atrás de configurações ruins e versões velhas.
- **wpscan**: auditoria de sites WordPress (versões e plugins vulneráveis).
- **sqlmap**: testa se um parâmetro é vulnerável a injeção de SQL. **Só em alvos autorizados**: ele altera e lê o banco.

O trabalho do pentester é **mostrar o problema com o menor impacto possível** (por exemplo, provar o IDOR com uma conta de teste sua) e o do desenvolvedor é **eliminar a causa**, não só filtrar o exemplo.

## O princípio de defesa

> **Nunca confie na entrada.** Valide o que chega (tipo, tamanho, caracteres permitidos), **escape** o que sai para o contexto certo e dê a cada pedaço do sistema **o mínimo de privilégio**.
`,
      r`
The Bakery's ordering site is a program that receives **input from strangers** (forms, URLs, cookies). Almost every web flaw comes from **trusting that input too much**. **OWASP** (an open application-security project) publishes the **Top 10**, the list of the most common risk categories. The ones that show up most:

| Category | Idea | Main defence |
|---|---|---|
| **Broken access control** | the user reaches what they should not (**IDOR**: swapping ¦/order/17¦ for ¦/order/18¦ and seeing someone else's) | check on the server, on every request, **whose** the resource is |
| **Cryptographic failures** | sensitive data unencrypted or with weak algorithms | HTTPS, slow salted hashes |
| **Injection** | the input becomes **part of a command** (SQL, shell, HTML) | treat input as **data**: parameterised queries, escaping |
| **Insecure design** | the system is born without thinking of abuse | threat modelling |
| **Misconfiguration** | default panel, error message with details, listed folder | harden and review |
| **Outdated components** | library or plugin with a known flaw | inventory and updating |
| **Authentication failures** | weak password, session that never expires | MFA, attempt limits |
| **Logging and monitoring failures** | nobody notices the attack | logs and alerts |

## The Kali tools at a glance

- **Browser and proxy (Burp Suite, ZAP)**: sit **between the browser and the site**, showing and letting you edit each request. It is how you understand what the application sends and trusts.
- **gobuster, ffuf, dirb**: try lists of names to discover **forgotten folders and files** (¦/backup¦, ¦/admin¦, ¦/.git¦).
- **nikto**: checks a server for bad configuration and old versions.
- **wpscan**: auditing of WordPress sites (vulnerable versions and plugins).
- **sqlmap**: tests whether a parameter is vulnerable to SQL injection. **Only on authorised targets**: it reads and changes the database.

The pentester's job is to **show the problem with the least possible impact** (for example, prove the IDOR with a test account of your own) and the developer's is to **remove the cause**, not just filter the example.

## The defence principle

> **Never trust input.** Validate what arrives (type, size, allowed characters), **escape** what goes out for the right context, and give each part of the system **the least privilege**.
`,
    ],
    [
      ["cy-owasp", ["OWASP Top 10", "OWASP Top 10"], ["Lista das categorias de risco mais comuns em aplicações web, mantida pela OWASP.", "The list of the most common risk categories in web applications, kept by OWASP."]],
      ["cy-idor", ["IDOR", "IDOR"], ["Referência direta insegura a objeto: trocar um número na URL e acessar o dado de outra pessoa por falta de checagem.", "Insecure direct object reference: swapping a number in the URL and reaching someone else's data for lack of a check."]],
      ["cy-injecao", ["Injeção", "Injection"], ["Falha em que a entrada do usuário vira parte de um comando (SQL, shell, HTML) em vez de ser tratada como dado.", "A flaw where user input becomes part of a command (SQL, shell, HTML) instead of being treated as data."]],
      ["cy-proxy", ["Proxy de interceptação (Burp)", "Intercepting proxy (Burp)"], ["Ferramenta entre o navegador e o site que mostra e edita cada pedido, para estudar o que a aplicação confia.", "A tool between browser and site that shows and edits each request, to study what the application trusts."]],
      ["cy-dirb", ["Descoberta de diretórios", "Directory discovery"], ["Testar nomes de uma lista para achar pastas e arquivos esquecidos (gobuster, ffuf, dirb).", "Trying names from a list to find forgotten folders and files (gobuster, ffuf, dirb)."]],
      ["cy-menorpriv", ["Mínimo privilégio", "Least privilege"], ["Cada usuário, processo ou conta recebe só as permissões de que precisa e nada mais.", "Every user, process or account gets only the permissions it needs and nothing more."]],
    ],
  ),
  page(
    "bk-cy-7-defesa",
    ["Injeção, XSS, CSRF e path traversal: as causas e os consertos", "Injection, XSS, CSRF and path traversal: causes and fixes"],
    [
      r`
## Injeção de SQL

Se o código **cola** o texto do usuário dentro da consulta, o texto pode **mudar a estrutura** da consulta:

¦¦¦python
# ERRADO: concatena a entrada
consulta = "SELECT * FROM usuarios WHERE nome = '" + nome + "'"

# CERTO: consulta parametrizada; o banco recebe o valor à parte
cursor.execute("SELECT * FROM usuarios WHERE nome = ?", (nome,))
¦¦¦

Com o parâmetro, o texto **nunca é interpretado como SQL**, mesmo se tiver aspas. Reforços: validar o formato (lista de caracteres permitidos), usar um **usuário de banco com poucos privilégios** e não mostrar erros do banco ao visitante.

## XSS (*Cross-Site Scripting*)

Acontece quando o site **devolve na página** um texto do usuário **sem escapar**, e o navegador de outra pessoa o executa como código. Pode roubar a sessão ou alterar a página. A cura é **escapar na saída**: trocar ¦<¦ por ¦&lt;¦, ¦>¦ por ¦&gt;¦, ¦&¦ por ¦&amp;¦ e as aspas por entidades. Reforços: o cabeçalho **Content-Security-Policy** (CSP) e cookies com **HttpOnly**.

## CSRF (*Cross-Site Request Forgery*)

O navegador envia os cookies **sozinho**. Uma página maliciosa pode fazer o navegador do usuário (logado) mandar um pedido ao site da Padaria "em nome dele". Defesa: **token anti-CSRF** em cada formulário e cookies **SameSite**.

## Path traversal

Um parâmetro como ¦arquivo=cardapio.pdf¦ pode ser abusado com ¦../¦ para sair da pasta pública e chegar a outros arquivos. Defesa: **normalizar o caminho** (resolver ¦.¦ e ¦..¦) e **conferir se o resultado continua dentro da pasta permitida**.

## Injeção de comandos

Passar entrada do usuário para um comando do sistema (¦ping <entrada>¦) é o mesmo erro da injeção SQL. Defesa: **não chamar o shell**; use a biblioteca da linguagem e valide o formato (um IP, por exemplo).

## Sessões e cookies

Marque cookies de sessão com ¦HttpOnly¦ (o JavaScript não lê), ¦Secure¦ (só HTTPS) e ¦SameSite¦; gere identificadores **aleatórios e longos**; invalide a sessão ao sair.

## O fio comum

Em todos os casos, o ataque funciona porque **dados foram tratados como código**. O conserto é separar os dois: **consulta parametrizada**, **escape de saída**, **validação por lista permitida** e **normalização antes de checar**. Nas atividades, você implementa justamente essas defesas.
`,
      r`
## SQL injection

If the code **pastes** the user's text inside the query, the text can **change the structure** of the query:

¦¦¦python
# WRONG: concatenates the input
query = "SELECT * FROM users WHERE name = '" + name + "'"

# RIGHT: parameterised query; the database receives the value separately
cursor.execute("SELECT * FROM users WHERE name = ?", (name,))
¦¦¦

With the parameter, the text is **never interpreted as SQL**, even if it contains quotes. Reinforcements: validate the format (a list of allowed characters), use a **database user with few privileges** and do not show database errors to the visitor.

## XSS (*Cross-Site Scripting*)

Happens when the site **returns in the page** a user's text **without escaping**, and another person's browser runs it as code. It can steal the session or change the page. The cure is **escaping on output**: replace ¦<¦ with ¦&lt;¦, ¦>¦ with ¦&gt;¦, ¦&¦ with ¦&amp;¦ and quotes with entities. Reinforcements: the **Content-Security-Policy** (CSP) header and cookies with **HttpOnly**.

## CSRF (*Cross-Site Request Forgery*)

The browser sends cookies **by itself**. A malicious page can make the (logged-in) user's browser send a request to the Bakery's site “on their behalf”. Defence: an **anti-CSRF token** in each form and **SameSite** cookies.

## Path traversal

A parameter like ¦file=menu.pdf¦ can be abused with ¦../¦ to leave the public folder and reach other files. Defence: **normalise the path** (resolve ¦.¦ and ¦..¦) and **check that the result is still inside the allowed folder**.

## Command injection

Passing user input to a system command (¦ping <input>¦) is the same mistake as SQL injection. Defence: **do not call the shell**; use the language's library and validate the format (an IP, for example).

## Sessions and cookies

Mark session cookies with ¦HttpOnly¦ (JavaScript cannot read them), ¦Secure¦ (HTTPS only) and ¦SameSite¦; generate **random, long** identifiers; invalidate the session on logout.

## The common thread

In every case the attack works because **data was treated as code**. The fix is to separate the two: **parameterised queries**, **output escaping**, **allow-list validation** and **normalisation before checking**. In the activities you implement exactly these defences.
`,
    ],
    [
      ["cy-sqli", ["Injeção de SQL", "SQL injection"], ["Texto do usuário que muda a estrutura de uma consulta por ter sido colado nela. A cura é a consulta parametrizada.", "User text that changes a query's structure because it was pasted into it. The cure is the parameterised query."]],
      ["cy-parametrizada", ["Consulta parametrizada", "Parameterised query"], ["Consulta em que o valor é enviado separado do texto SQL, e por isso nunca é interpretado como comando.", "A query where the value is sent apart from the SQL text, so it is never interpreted as a command."]],
      ["cy-xss", ["XSS", "XSS"], ["Texto do usuário devolvido na página sem escape, que o navegador de outra pessoa executa como código.", "User text returned in the page without escaping, which another person's browser runs as code."]],
      ["cy-csrf", ["CSRF", "CSRF"], ["Fazer o navegador de um usuário logado enviar um pedido sem ele saber. Defesa: token anti-CSRF e SameSite.", "Making a logged-in user's browser send a request without their knowing. Defence: anti-CSRF token and SameSite."]],
      ["cy-traversal", ["Path traversal", "Path traversal"], ["Usar ../ num parâmetro para sair da pasta permitida. Defesa: normalizar e conferir o resultado.", "Using ../ in a parameter to leave the allowed folder. Defence: normalise and check the result."]],
      ["cy-csp", ["Content-Security-Policy", "Content-Security-Policy"], ["Cabeçalho que diz ao navegador de onde scripts podem ser carregados, reduzindo o dano de um XSS.", "A header that tells the browser where scripts may be loaded from, reducing the damage of an XSS."]],
    ],
  ),
  prog(
    "bk-cy-7-xss",
    ["Escapando HTML", "Escaping HTML"],
    45,
    [
      r`Escreva o escape de saída que impede XSS. Leia ¦n¦ e depois ¦n¦ linhas de texto (podem ter espaços). Para cada uma imprima o texto com estas trocas: ¦&¦ → ¦&amp;¦, ¦<¦ → ¦&lt;¦, ¦>¦ → ¦&gt;¦, ¦"¦ → ¦&quot;¦ e ¦'¦ → ¦&#39;¦. Atenção: troque o ¦&¦ **primeiro**, ou as entidades que você criar seriam escapadas de novo.`,
      r`Write the output escaping that prevents XSS. Read ¦n¦ and then ¦n¦ lines of text (they may contain spaces). For each one print the text with these replacements: ¦&¦ → ¦&amp;¦, ¦<¦ → ¦&lt;¦, ¦>¦ → ¦&gt;¦, ¦"¦ → ¦&quot;¦ and ¦'¦ → ¦&#39;¦. Careful: replace the ¦&¦ **first**, or the entities you create would be escaped again.`,
    ],
    ["texto.replace(\"&\", \"&amp;\") devolve o texto trocado. Faça a troca do & antes das outras.", "texto.replace(\"&\", \"&amp;\") returns the replaced text. Do the & replacement before the others."],
    [
      r`n = int(input())
for i in range(n):
    texto = input()
    # troque & < > " ' pelas entidades (o & primeiro)
    print(texto)
`,
      r`n = int(input())
for i in range(n):
    texto = input()
    # replace & < > " ' with the entities (the & first)
    print(texto)
`,
    ],
    ["3\nPao & cafe\n<b>oi</b>\nElla disse \"oi\" e d'agua\n", "2\n5 < 7 && 9 > 3\nsem nada especial\n", "2\n&lt;ja escapado&gt;\n'''\n"],
  ),
  prog(
    "bk-cy-7-caminho",
    ["Normalizando caminhos", "Normalising paths"],
    55,
    [
      r`O site serve arquivos de uma pasta base. Leia a pasta ¦base¦ (ex.: ¦/srv/padaria¦), depois ¦n¦ e ¦n¦ caminhos pedidos (já completos, a partir da raiz). Normalize cada caminho: separe por ¦/¦, ignore partes vazias e ¦.¦, e cada ¦..¦ remove a parte anterior (se não houver nenhuma, é ignorado). O caminho normalizado é ¦/¦ + partes juntas por ¦/¦.\n\nSe o normalizado for igual a ¦base¦ ou começar com ¦base + "/"¦, imprima ¦OK caminho¦; senão, ¦BLOQUEADO caminho¦.`,
      r`The site serves files from a base folder. Read the folder ¦base¦ (e.g. ¦/srv/padaria¦), then ¦n¦ and ¦n¦ requested paths (already complete, from the root). Normalise each path: split by ¦/¦, ignore empty parts and ¦.¦, and each ¦..¦ removes the previous part (if there is none, it is ignored). The normalised path is ¦/¦ + the parts joined by ¦/¦.\n\nIf the normalised path equals ¦base¦ or starts with ¦base + "/"¦, print ¦OK path¦; otherwise ¦BLOQUEADO path¦.`,
    ],
    ["Use uma lista como pilha: append para uma parte normal, pop para \"..\". '/'.join(lista) junta. startswith confere o prefixo.", "Use a list as a stack: append for a normal part, pop for \"..\". '/'.join(list) joins. startswith checks the prefix."],
    [
      r`base = input().strip()
n = int(input())
for i in range(n):
    pedido = input().strip()
    pilha: list[str] = []
    # percorra pedido.split("/"): ignore "" e "."; ".." tira o último (se houver); o resto entra na pilha
    caminho = "/" + "/".join(pilha)
    # dentro da base? imprima OK ou BLOQUEADO
    print("OK " + caminho)
`,
      r`base = input().strip()
n = int(input())
for i in range(n):
    pedido = input().strip()
    pilha: list[str] = []
    # walk pedido.split("/"): ignore "" and "."; ".." drops the last one (if any); the rest goes on the stack
    caminho = "/" + "/".join(pilha)
    # inside the base? print OK or BLOQUEADO
    print("OK " + caminho)
`,
    ],
    ["/srv/padaria\n5\n/srv/padaria/cardapio.pdf\n/srv/padaria/fotos/../fotos/pao.png\n/srv/padaria/../../etc/passwd\n/srv/padaria2/x\n/srv/padaria\n", "/var/www\n3\n/var/www/./a//b\n/var/www/../www/ok\n/var/../etc/shadow\n", "/data\n3\n/../data/x\n/data/../../../data\n/data/a/b/c/../../d\n"],
  ),
  prog(
    "bk-cy-7-sqli",
    ["Consulta ingênua × segura", "Naive vs safe query"],
    50,
    [
      r`Veja a diferença entre colar a entrada na consulta e usar um parâmetro. Leia ¦n¦ e depois ¦n¦ linhas (cada uma é o nome digitado por um visitante, pode ter aspas e espaços). Para cada entrada imprima 3 linhas:\n\n¦ingenua: SELECT * FROM usuarios WHERE nome = '¦ + entrada + ¦'¦\n¦segura: SELECT * FROM usuarios WHERE nome = ? com ?=¦ + entrada\n¦entrada: permitida¦ ou ¦entrada: rejeitada¦\n\nA entrada é **permitida** se tiver de 3 a 16 caracteres, **todos** letras minúsculas, dígitos ou ¦_¦ (validação por lista permitida). Note como a consulta segura nunca muda de forma.`,
      r`See the difference between pasting the input in the query and using a parameter. Read ¦n¦ and then ¦n¦ lines (each is the name typed by a visitor, may contain quotes and spaces). For each input print 3 lines:\n\n¦ingenua: SELECT * FROM usuarios WHERE nome = '¦ + input + ¦'¦\n¦segura: SELECT * FROM usuarios WHERE nome = ? com ?=¦ + input\n¦entrada: permitida¦ or ¦entrada: rejeitada¦\n\nThe input is **allowed** if it has 3 to 16 characters, **all** lowercase letters, digits or ¦_¦ (allow-list validation). Note how the safe query never changes shape.`,
    ],
    ["Escreva permitido(texto) -> bool que percorre os caracteres: c >= \"a\" and c <= \"z\", ou dígito, ou \"_\".", "Write permitido(texto) -> bool that walks the characters: c >= \"a\" and c <= \"z\", or a digit, or \"_\"."],
    [
      r`def permitido(texto: str) -> bool:
    # 3 a 16 caracteres, todos a-z, 0-9 ou _
    return False


n = int(input())
for i in range(n):
    entrada = input()
    print("ingenua: SELECT * FROM usuarios WHERE nome = '" + entrada + "'")
    print("segura: SELECT * FROM usuarios WHERE nome = ? com ?=" + entrada)
    if permitido(entrada):
        print("entrada: permitida")
    else:
        print("entrada: rejeitada")
`,
      r`def permitido(texto: str) -> bool:
    # 3 to 16 characters, all a-z, 0-9 or _
    return False


n = int(input())
for i in range(n):
    entrada = input()
    print("ingenua: SELECT * FROM usuarios WHERE nome = '" + entrada + "'")
    print("segura: SELECT * FROM usuarios WHERE nome = ? com ?=" + entrada)
    if permitido(entrada):
        print("entrada: permitida")
    else:
        print("entrada: rejeitada")
`,
    ],
    ["3\nana_01\no'brien\nx\n", "2\nJoao Silva\nmaria_9\n", "3\nabc\nabcdefghijklmnopq\nok-nome\n"],
  ),
  quiz("bk-cy-7-quiz", ["Quiz: aplicações web", "Quiz: web applications"], [
    choice(["A melhor defesa contra injeção de SQL é…", "The best defence against SQL injection is…"], [["Consultas parametrizadas", "Parameterised queries"], ["Esconder o site", "Hiding the site"], ["Trocar a cor do botão", "Changing the button colour"], ["Aumentar o timeout", "Raising the timeout"]], 0, ["O valor viaja separado do SQL e nunca vira comando.", "The value travels apart from the SQL and never becomes a command."]),
    choice(["XSS acontece quando o site…", "XSS happens when the site…"], [["Devolve texto do usuário na página sem escapar", "Returns user text in the page without escaping"], ["Usa HTTPS", "Uses HTTPS"], ["Tem muitos usuários", "Has many users"], ["Usa cookies", "Uses cookies"]], 0, ["Escapar na saída (&lt; &gt; &amp;) resolve a causa.", "Escaping on output (&lt; &gt; &amp;) fixes the cause."]),
    choice(["Trocar ¦/pedido/17¦ por ¦/pedido/18¦ e ver o pedido de outra pessoa é…", "Swapping ¦/order/17¦ for ¦/order/18¦ and seeing someone else's order is…"], ["IDOR (controle de acesso quebrado)", "XSS", "CSRF", "Phishing"], 0, ["O servidor deve checar a quem pertence cada pedido.", "The server must check whose each order is."]),
    choice(["Qual cookie flag impede o JavaScript de ler a sessão?", "Which cookie flag stops JavaScript from reading the session?"], ["HttpOnly", "Secure", "SameSite", "Path"], 0, ["HttpOnly limita o dano de um XSS.", "HttpOnly limits the damage of an XSS."]),
    choice(["Para evitar path traversal, o servidor deve…", "To avoid path traversal, the server must…"], [["Normalizar o caminho e conferir se segue dentro da pasta permitida", "Normalise the path and check that it is still inside the allowed folder"], ["Proibir letras", "Forbid letters"], ["Só aceitar PDF", "Only accept PDF"], ["Apagar a pasta", "Delete the folder"]], 0, ["Normalizar primeiro, conferir depois.", "Normalise first, check afterwards."]),
    choice(["Qual ferramenta do Kali fica entre o navegador e o site?", "Which Kali tool sits between the browser and the site?"], ["Burp Suite", "john", "aircrack-ng", "nmap"], 0, ["O proxy de interceptação mostra e edita cada pedido.", "The intercepting proxy shows and edits each request."]),
  ], 26),
]);

/* ───────── capítulo 8: vulnerabilidades, exploração e pós-exploração ───────── */
export const cy8 = mod("bk-cy-c8", ["8. Vulnerabilidades, exploração e pós-exploração", "8. Vulnerabilities, exploitation and post-exploitation"], [
  page(
    "bk-cy-8-vulns",
    ["CVE, CWE, CVSS e o ciclo de uma vulnerabilidade", "CVE, CWE, CVSS and a vulnerability's life cycle"],
    [
      r`
Uma **vulnerabilidade** é uma fraqueza que pode ser usada para violar a tríade CIA. O mundo precisa de nomes comuns para falar delas:

| Sigla | O que identifica | Exemplo |
|---|---|---|
| **CVE** | uma falha **específica**, com ID único | ¦CVE-2021-44228¦ (Log4Shell) |
| **CWE** | um **tipo** de fraqueza | ¦CWE-89¦ (injeção de SQL), ¦CWE-79¦ (XSS) |
| **CVSS** | a **gravidade** em nota de 0 a 10 | ¦9.8 Crítica¦ |
| **NVD** | banco do governo americano com todos os CVEs | nvd.nist.gov |
| **Exploit-DB** | arquivo de códigos de prova de conceito (PoC) | exploit-db.com |

## CVSS: lendo uma nota

O **vetor** descreve a falha, e a nota sai de uma conta:

¦¦¦text
CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H   →  9.8 (Crítica)
¦¦¦

| Métrica | Valores | Pergunta |
|---|---|---|
| **AV** (vetor de ataque) | **N**etwork, **A**djacent, **L**ocal, **P**hysical | de onde se ataca? |
| **AC** (complexidade) | **L**ow, **H**igh | é fácil de reproduzir? |
| **PR** (privilégio) | **N**one, **L**ow, **H**igh | precisa de conta? |
| **UI** (interação) | **N**one, **R**equired | a vítima precisa clicar? |
| **S** (escopo) | **U**nchanged, **C**hanged | afeta além do componente? |
| **C / I / A** | **N**one, **L**ow, **H**igh | impacto em confidencialidade, integridade, disponibilidade |

Faixas de gravidade: **0** nenhuma, **0,1 a 3,9** baixa, **4,0 a 6,9** média, **7,0 a 8,9** alta, **9,0 a 10** crítica.

## O ciclo de vida

1. A falha existe (às vezes por anos) e alguém a **descobre**;
2. o fabricante **corrige** e publica um **CVE** e um **patch**;
3. quem **atualiza** fica seguro; quem não atualiza continua exposto, e o CVE vira roteiro para quem ataca.

Um ***0-day*** é uma falha **sem correção** disponível. Quase todos os incidentes reais, porém, usam falhas **antigas e já corrigidas** em sistemas que ninguém atualizou. Por isso o **gerenciamento de patches** é a defesa mais barata que existe.

## Scanners de vulnerabilidades

**OpenVAS/Greenbone**, **Nessus** e o ¦nmap --script vuln¦ comparam o que está instalado com a base de CVEs e geram um **relatório priorizado por CVSS**. Um scanner **acha candidatas**; o pentester **confirma** (ou descarta os falsos positivos) antes de relatar.
`,
      r`
A **vulnerability** is a weakness that can be used to violate the CIA triad. The world needs common names to talk about them:

| Acronym | What it identifies | Example |
|---|---|---|
| **CVE** | a **specific** flaw, with a unique ID | ¦CVE-2021-44228¦ (Log4Shell) |
| **CWE** | a **type** of weakness | ¦CWE-89¦ (SQL injection), ¦CWE-79¦ (XSS) |
| **CVSS** | the **severity** as a score from 0 to 10 | ¦9.8 Critical¦ |
| **NVD** | the US government database of all CVEs | nvd.nist.gov |
| **Exploit-DB** | an archive of proof-of-concept (PoC) code | exploit-db.com |

## CVSS: reading a score

The **vector** describes the flaw, and the score comes from a calculation:

¦¦¦text
CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H   →  9.8 (Critical)
¦¦¦

| Metric | Values | Question |
|---|---|---|
| **AV** (attack vector) | **N**etwork, **A**djacent, **L**ocal, **P**hysical | where is it attacked from? |
| **AC** (complexity) | **L**ow, **H**igh | is it easy to reproduce? |
| **PR** (privileges) | **N**one, **L**ow, **H**igh | does it need an account? |
| **UI** (interaction) | **N**one, **R**equired | does the victim need to click? |
| **S** (scope) | **U**nchanged, **C**hanged | does it affect beyond the component? |
| **C / I / A** | **N**one, **L**ow, **H**igh | impact on confidentiality, integrity, availability |

Severity bands: **0** none, **0.1 to 3.9** low, **4.0 to 6.9** medium, **7.0 to 8.9** high, **9.0 to 10** critical.

## The life cycle

1. The flaw exists (sometimes for years) and someone **discovers** it;
2. the vendor **fixes** it and publishes a **CVE** and a **patch**;
3. whoever **updates** is safe; whoever does not stays exposed, and the CVE becomes a roadmap for attackers.

A ***0-day*** is a flaw with **no fix** available. Almost all real incidents, however, use **old, already fixed** flaws on systems nobody updated. That is why **patch management** is the cheapest defence there is.

## Vulnerability scanners

**OpenVAS/Greenbone**, **Nessus** and ¦nmap --script vuln¦ compare what is installed with the CVE database and produce a **report prioritised by CVSS**. A scanner **finds candidates**; the pentester **confirms** (or discards false positives) before reporting.
`,
    ],
    [
      ["cy-cve", ["CVE", "CVE"], ["Identificador único de uma falha de segurança específica, como CVE-2021-44228.", "A unique identifier for a specific security flaw, such as CVE-2021-44228."]],
      ["cy-cwe", ["CWE", "CWE"], ["Catálogo de tipos de fraqueza de software, como injeção de SQL (CWE-89) e XSS (CWE-79).", "A catalogue of software weakness types, like SQL injection (CWE-89) and XSS (CWE-79)."]],
      ["cy-cvss", ["CVSS", "CVSS"], ["Sistema que dá uma nota de 0 a 10 para a gravidade de uma vulnerabilidade a partir de um vetor.", "A system that gives a 0 to 10 score for a vulnerability's severity from a vector."]],
      ["cy-0day", ["0-day", "0-day"], ["Falha sem correção disponível. A maioria dos incidentes reais usa falhas antigas já corrigidas.", "A flaw with no fix available. Most real incidents use old, already fixed flaws."]],
      ["cy-patch", ["Gerenciamento de patches", "Patch management"], ["Processo de inventariar e atualizar sistemas; a defesa mais barata e eficaz.", "The process of inventorying and updating systems; the cheapest and most effective defence."]],
      ["cy-falsopos", ["Falso positivo", "False positive"], ["Achado de um scanner que na verdade não é vulnerável. Por isso o pentester confirma antes de relatar.", "A scanner finding that is not actually vulnerable. That is why the pentester confirms before reporting."]],
    ],
  ),
  page(
    "bk-cy-8-pos",
    ["Exploração com método e pós-exploração", "Exploitation with method and post-exploitation"],
    [
      r`
**Explorar** é provar que uma vulnerabilidade pode ser usada na prática. Num teste autorizado, o objetivo **não é causar dano**, e sim **demonstrar o risco** com o mínimo de impacto e parar.

## O Metasploit

O **Metasploit Framework** (¦msfconsole¦) organiza o trabalho em módulos:

- **exploit**: aproveita a falha;
- **payload**: o que roda no alvo depois (a "carga");
- **auxiliary**: varreduras, verificações e testes que não exploram;
- **post**: ações depois de entrar.

O fluxo é sempre o mesmo: ¦search¦ (achar o módulo do CVE), ¦use¦, ¦show options¦, preencher alvo e porta (¦RHOSTS¦, ¦RPORT¦) e **confirmar a versão antes de executar**. Muitos módulos têm uma opção ¦check¦ que **verifica se o alvo é vulnerável sem explorar**. Em teste real, essa é a primeira escolha. Pratique somente no seu laboratório (Metasploitable) ou com escopo escrito.

## Tipos de conexão remota (conceito)

Depois de explorar, o atacante costuma querer um **shell** (linha de comando) no alvo:

- **Shell reverso**: o **alvo** conecta de volta ao atacante. Funciona atrás de firewalls que bloqueiam conexões de entrada;
- **Shell de ligação** (*bind*): o alvo abre uma porta e o atacante conecta.

**Para a defesa:** bloqueie **saída** (*egress filtering*) não só entrada, monitore **conexões de saída incomuns** e processos filhos estranhos de serviços web.

## Pós-exploração

Depois de entrar, as perguntas são: **quem sou eu? o que vejo? posso chegar a mais?**

- **Escalada de privilégio**: ver se há configurações fracas. Ideias de **auditoria** num Linux: ¦sudo -l¦ (o que o usuário pode rodar como root), arquivos **SUID**, **tarefas cron** graváveis, serviços rodando como root e **kernel desatualizado**. Scripts como o **linPEAS** e o **LinEnum** automatizam essas checagens, e **os mesmos checks servem para endurecer o seu próprio servidor**.
- **Movimento lateral**: usar credenciais achadas (senhas, chaves SSH, tokens) para chegar a **outras máquinas**.
- **Persistência**: formas de manter acesso (contas novas, tarefas agendadas). Num teste autorizado, isso é **documentado e desfeito**; **nunca** deixe nada para trás.
- **Provar sem destruir**: para mostrar o alcance, basta um arquivo-prova ou uma captura de tela, **não** copiar dados pessoais.

## Como detectar e responder

Contas ou tarefas novas, logins fora de hora, processos novos como filhos de serviços web, **tráfego de saída incomum**: tudo isso aparece nos logs e num **EDR**. A resposta é **isolar a máquina, preservar evidências e trocar credenciais** (Capítulo 10).
`,
      r`
**Exploiting** is proving that a vulnerability can be used in practice. In an authorised test, the goal is **not to cause damage** but to **demonstrate the risk** with the least impact, and stop.

## Metasploit

The **Metasploit Framework** (¦msfconsole¦) organises work in modules:

- **exploit**: takes advantage of the flaw;
- **payload**: what runs on the target afterwards (the “load”);
- **auxiliary**: scans, checks and tests that do not exploit;
- **post**: actions after getting in.

The flow is always the same: ¦search¦ (find the CVE's module), ¦use¦, ¦show options¦, fill in the target and port (¦RHOSTS¦, ¦RPORT¦) and **confirm the version before running**. Many modules have a ¦check¦ option that **verifies whether the target is vulnerable without exploiting**. In a real test, that is the first choice. Practise only in your lab (Metasploitable) or with a written scope.

## Kinds of remote connection (concept)

After exploiting, an attacker usually wants a **shell** (command line) on the target:

- **Reverse shell**: the **target** connects back to the attacker. Works behind firewalls that block inbound connections;
- **Bind shell**: the target opens a port and the attacker connects.

**For the defence:** block **outbound** traffic (*egress filtering*), not just inbound; monitor **unusual outbound connections** and strange child processes of web services.

## Post-exploitation

After getting in, the questions are: **who am I? what do I see? can I reach more?**

- **Privilege escalation**: checking for weak configurations. **Audit** ideas on Linux: ¦sudo -l¦ (what the user may run as root), **SUID** files, writable **cron jobs**, services running as root and an **outdated kernel**. Scripts like **linPEAS** and **LinEnum** automate those checks, and **the same checks serve to harden your own server**.
- **Lateral movement**: using credentials found (passwords, SSH keys, tokens) to reach **other machines**.
- **Persistence**: ways to keep access (new accounts, scheduled tasks). In an authorised test, this is **documented and undone**; **never** leave anything behind.
- **Prove without destroying**: to show the reach, a proof file or a screenshot is enough; **do not** copy personal data.

## How to detect and respond

New accounts or tasks, logins at odd hours, new processes as children of web services, **unusual outbound traffic**: all of this shows up in logs and in an **EDR**. The response is to **isolate the machine, preserve evidence and rotate credentials** (Chapter 10).
`,
    ],
    [
      ["cy-metasploit", ["Metasploit", "Metasploit"], ["Framework com módulos de exploit, payload, auxiliary e post, para testar falhas conhecidas em laboratório ou escopo autorizado.", "A framework with exploit, payload, auxiliary and post modules to test known flaws in a lab or authorised scope."]],
      ["cy-payload", ["Payload", "Payload"], ["A parte que roda no alvo depois que a falha é explorada.", "The part that runs on the target after the flaw is exploited."]],
      ["cy-revshell", ["Shell reverso × de ligação", "Reverse × bind shell"], ["Reverso: o alvo conecta ao atacante. De ligação: o alvo abre a porta. A defesa é filtrar também a saída.", "Reverse: the target connects to the attacker. Bind: the target opens the port. The defence is to filter outbound traffic too."]],
      ["cy-egress", ["Egress filtering", "Egress filtering"], ["Bloquear também o tráfego de saída da rede, para que máquinas comprometidas não consigam 'ligar para casa'.", "Blocking outbound traffic from the network too, so compromised machines cannot “phone home”."]],
      ["cy-lateral", ["Movimento lateral", "Lateral movement"], ["Usar credenciais achadas para passar de uma máquina comprometida para outras da rede.", "Using credentials found to go from one compromised machine to others on the network."]],
      ["cy-persist", ["Persistência", "Persistence"], ["Mecanismos que mantêm acesso a um sistema (contas, tarefas agendadas). Num pentest são documentados e removidos.", "Mechanisms that keep access to a system (accounts, scheduled tasks). In a pentest they are documented and removed."]],
      ["cy-edr", ["EDR", "EDR"], ["Software nos computadores que detecta e responde a comportamentos suspeitos em tempo real.", "Software on computers that detects and responds to suspicious behaviour in real time."]],
    ],
  ),
  prog(
    "bk-cy-8-cvss",
    ["Calculadora CVSS 3.1", "CVSS 3.1 calculator"],
    70,
    [
      r`Calcule a nota **base** do CVSS 3.1. Leia ¦n¦ e ¦n¦ vetores como ¦AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H¦ (sem o prefixo ¦CVSS:3.1¦).\n\nPesos: **AV** N=0,85 A=0,62 L=0,55 P=0,2; **AC** L=0,77 H=0,44; **PR** N=0,85, L=0,62 (0,68 se S:C), H=0,27 (0,5 se S:C); **UI** N=0,85 R=0,62; **C/I/A** H=0,56 L=0,22 N=0.\n\n¦ISS = 1 - (1-C)(1-I)(1-A)¦. Impacto: se **S:U**, ¦6,42 × ISS¦; se **S:C**, ¦7,52 × (ISS - 0,029) - 3,25 × (ISS - 0,02)^15¦. Exploração: ¦8,22 × AV × AC × PR × UI¦.\n\nSe o impacto for ≤ 0, a nota é 0. Senão, a nota é ¦min(10, impacto + exploração)¦ para S:U, ou ¦min(10, 1,08 × (impacto + exploração))¦ para S:C, **arredondada para cima com uma casa decimal**. Imprima ¦nota gravidade¦ (por exemplo ¦9.8 CRITICA¦), com a gravidade ¦NENHUMA¦ (0), ¦BAIXA¦ (0,1–3,9), ¦MEDIA¦ (4,0–6,9), ¦ALTA¦ (7,0–8,9) ou ¦CRITICA¦ (9,0–10).`,
      r`Compute the CVSS 3.1 **base** score. Read ¦n¦ and ¦n¦ vectors like ¦AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H¦ (without the ¦CVSS:3.1¦ prefix).\n\nWeights: **AV** N=0.85 A=0.62 L=0.55 P=0.2; **AC** L=0.77 H=0.44; **PR** N=0.85, L=0.62 (0.68 if S:C), H=0.27 (0.5 if S:C); **UI** N=0.85 R=0.62; **C/I/A** H=0.56 L=0.22 N=0.\n\n¦ISS = 1 - (1-C)(1-I)(1-A)¦. Impact: if **S:U**, ¦6.42 × ISS¦; if **S:C**, ¦7.52 × (ISS - 0.029) - 3.25 × (ISS - 0.02)^15¦. Exploitability: ¦8.22 × AV × AC × PR × UI¦.\n\nIf the impact is ≤ 0, the score is 0. Otherwise the score is ¦min(10, impact + exploitability)¦ for S:U, or ¦min(10, 1.08 × (impact + exploitability))¦ for S:C, **rounded up to one decimal place**. Print ¦score severity¦ (for example ¦9.8 CRITICA¦), with severity ¦NENHUMA¦ (0), ¦BAIXA¦ (0.1–3.9), ¦MEDIA¦ (4.0–6.9), ¦ALTA¦ (7.0–8.9) or ¦CRITICA¦ (9.0–10).`,
    ],
    ["Monte um dicionário com os pares do vetor (split(\"/\") e split(\":\")). Para arredondar para cima com 1 casa, trabalhe em décimos inteiros: x * 100000 arredondado, dividido por 10000, +1 se sobrar resto (cuidado com erros de ponto flutuante).", "Build a dictionary from the vector pairs (split(\"/\") and split(\":\")). To round up to 1 decimal, work in whole tenths: x * 100000 rounded, divided by 10000, +1 if there is a remainder (beware of floating-point errors)."],
    [
      r`def tenths(x: float) -> int:
    # arredonda para cima com uma casa, devolvendo décimos inteiros (9.8 -> 98)
    return 0


n = int(input())
for k in range(n):
    vetor = input().strip()
    m: dict[str, str] = {}
    for item in vetor.split("/"):
        par = item.split(":")
        m[par[0]] = par[1]
    # calcule av, ac, pr (depende de S), ui, ISS, impacto, exploração e a nota (em décimos); depois monte texto (ex.: 98 vira 9.8) e a gravidade
    nota = 0
    texto = "0.0"
    gravidade = "NENHUMA"
    print(texto + " " + gravidade)
`,
      r`def tenths(x: float) -> int:
    # rounds up to one decimal, returning whole tenths (9.8 -> 98)
    return 0


n = int(input())
for k in range(n):
    vetor = input().strip()
    m: dict[str, str] = {}
    for item in vetor.split("/"):
        par = item.split(":")
        m[par[0]] = par[1]
    # compute av, ac, pr (depends on S), ui, ISS, impact, exploitability and the score (in tenths); then build texto (e.g. 98 becomes 9.8) and the severity
    nota = 0
    texto = "0.0"
    gravidade = "NENHUMA"
    print(texto + " " + gravidade)
`,
    ],
    ["4\nAV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H\nAV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N\nAV:L/AC:H/PR:L/UI:N/S:U/C:L/I:N/A:N\nAV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H\n", "3\nAV:P/AC:H/PR:H/UI:R/S:U/C:N/I:N/A:N\nAV:A/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:N\nAV:N/AC:H/PR:H/UI:N/S:C/C:H/I:L/A:L\n", "3\nAV:L/AC:L/PR:N/UI:R/S:U/C:H/I:H/A:H\nAV:N/AC:L/PR:L/UI:N/S:U/C:N/I:N/A:H\nAV:N/AC:L/PR:N/UI:R/S:U/C:L/I:L/A:L\n"],
  ),
  quiz("bk-cy-8-quiz", ["Quiz: vulnerabilidades e exploração", "Quiz: vulnerabilities and exploitation"], [
    choice(["Qual sigla identifica uma falha específica com ID único?", "Which acronym identifies a specific flaw with a unique ID?"], ["CVE", "CWE", "CVSS", "OWASP"], 0, ["CWE é o tipo de fraqueza; CVSS é a nota.", "CWE is the weakness type; CVSS is the score."]),
    choice(["Uma nota CVSS de 9,8 é classificada como…", "A CVSS score of 9.8 is classified as…"], [["Crítica", "Critical"], ["Baixa", "Low"], ["Média", "Medium"], ["Informativa", "Informational"]], 0, ["9,0 a 10 é crítica.", "9.0 to 10 is critical."]),
    choice(["No vetor CVSS, ¦AV:N¦ significa…", "In a CVSS vector, ¦AV:N¦ means…"], [["Atacável pela rede", "Attackable over the network"], ["Atacável só com acesso físico", "Only with physical access"], ["Não afeta ninguém", "Affects nobody"], ["Precisa de conta de administrador", "Needs an administrator account"]], 0, ["N = Network.", "N = Network."]),
    choice(["Por que *patch management* é a defesa mais barata?", "Why is patch management the cheapest defence?"], [["A maioria dos ataques usa falhas antigas já corrigidas", "Most attacks use old, already fixed flaws"], ["Porque patches são sempre gratuitos", "Because patches are always free"], ["Porque substitui o firewall", "Because it replaces the firewall"], ["Porque impede 0-days", "Because it stops 0-days"]], 0, ["Atualizar fecha as portas que viram roteiro público.", "Updating closes the doors that become a public roadmap."]),
    choice(["Num pentest, depois de provar a falha, o certo é…", "In a pentest, after proving the flaw, the right thing is…"], [["Parar, documentar com o mínimo de impacto e desfazer o que foi alterado", "Stop, document with the least impact and undo what was changed"], ["Copiar os dados pessoais", "Copy the personal data"], ["Deixar uma conta para voltar depois", "Leave an account to come back later"], ["Avisar só no fim do ano", "Only tell them at the end of the year"]], 0, ["O objetivo é demonstrar o risco, não causar dano.", "The goal is to demonstrate the risk, not cause damage."]),
    choice(["Qual defesa ajuda contra shell reverso?", "Which defence helps against a reverse shell?"], [["Filtrar o tráfego de saída (egress filtering)", "Filtering outbound traffic (egress filtering)"], ["Aumentar o monitor", "A bigger monitor"], ["Desligar o Wi-Fi do vizinho", "Turning off the neighbour's Wi-Fi"], ["Usar Base64", "Using Base64"]], 0, ["O alvo é quem inicia a conexão, então a saída precisa de regras.", "The target initiates the connection, so outbound needs rules."]),
  ], 28),
]);

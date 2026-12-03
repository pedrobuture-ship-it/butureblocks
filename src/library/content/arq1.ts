import { choice, mod, num, order, page, prog, quiz, r } from "../h";

/* ───────── capítulo 1: cliente, servidor e a stack ───────── */
export const arq1 = mod("bk-arq-c1", ["1. Cliente, servidor e a stack", "1. Client, server and the stack"], [
  page(
    "bk-arq-1-cliente",
    ["Um restaurante chamado internet", "A restaurant called the internet"],
    [
      r`
Quase todo software que você usa hoje é dividido em pedaços que conversam. A forma mais fácil de entender é um restaurante:

| No restaurante | No software |
|---|---|
| **Salão e cardápio** (o que o cliente vê) | **Frontend**: a interface na tela |
| **Garçom** (leva os pedidos e as respostas) | **API / rede**: o canal de conversa |
| **Cozinha** (onde as regras e o preparo acontecem) | **Backend**: o programa no servidor |
| **Despensa** (onde ficam os ingredientes) | **Banco de dados**: onde os dados ficam guardados |

O cliente não entra na cozinha. Ele **pede** e **recebe**. Isso é o modelo **cliente-servidor**: o **cliente** (seu navegador, um app de celular) faz um **pedido** (*request*); o **servidor** processa e devolve uma **resposta** (*response*). Sempre quem começa a conversa é o cliente.

## Anatomia de um endereço (URL)

Quando você digita ¦https://exemplo.com:8080/usuarios/42?ativo=1¦, cada pedaço tem um papel:

| Pedaço | Valor | Para que serve |
|---|---|---|
| esquema | ¦https¦ | o protocolo (como conversar) |
| host | ¦exemplo.com¦ | qual máquina procurar (o DNS traduz para um número IP) |
| porta | ¦8080¦ | qual serviço da máquina (sem porta, ¦http¦ usa 80 e ¦https¦ usa 443) |
| caminho | ¦/usuarios/42¦ | qual recurso você quer |
| query | ¦?ativo=1¦ | detalhes extras do pedido |

O **DNS** é a "lista telefônica" da internet: transforma ¦exemplo.com¦ no número IP onde o servidor realmente mora.
`,
      r`
Almost all the software you use today is split into pieces that talk to each other. The easiest way to understand it is a restaurant:

| In the restaurant | In software |
|---|---|
| **Dining room and menu** (what the customer sees) | **Frontend**: the interface on screen |
| **Waiter** (carries orders and answers) | **API / network**: the conversation channel |
| **Kitchen** (where rules and cooking happen) | **Backend**: the program on the server |
| **Pantry** (where the ingredients are kept) | **Database**: where data is stored |

The customer never enters the kitchen. They **ask** and **receive**. This is the **client-server** model: the **client** (your browser, a phone app) makes a **request**; the **server** processes it and sends back a **response**. It is always the client that starts the conversation.

## Anatomy of an address (URL)

When you type ¦https://example.com:8080/users/42?active=1¦, each piece has a role:

| Piece | Value | What it is for |
|---|---|---|
| scheme | ¦https¦ | the protocol (how to talk) |
| host | ¦example.com¦ | which machine to look for (DNS translates it into an IP number) |
| port | ¦8080¦ | which service on the machine (with no port, ¦http¦ uses 80 and ¦https¦ uses 443) |
| path | ¦/users/42¦ | which resource you want |
| query | ¦?active=1¦ | extra details of the request |

**DNS** is the internet's "phone book": it turns ¦example.com¦ into the IP number where the server really lives.
`,
    ],
    [
      ["arq-cliente", ["Cliente", "Client"], ["Quem faz o pedido: um navegador, um aplicativo de celular, outro programa.", "Whoever makes the request: a browser, a phone app, another program."]],
      ["arq-servidor", ["Servidor", "Server"], ["Quem recebe o pedido, processa e devolve uma resposta.", "Whoever receives the request, processes it and sends back a response."]],
      ["arq-url", ["URL", "URL"], ["O endereço de um recurso: esquema, host, porta, caminho e query.", "The address of a resource: scheme, host, port, path and query."]],
      ["arq-dns", ["DNS", "DNS"], ["A \"lista telefônica\" da internet: traduz um nome (exemplo.com) em um número IP.", "The internet's \"phone book\": translates a name (example.com) into an IP number."]],
      ["arq-requestresponse", ["Request e response", "Request and response"], ["O pedido que o cliente envia e a resposta que o servidor devolve.", "The request the client sends and the response the server sends back."]],
    ],
  ),
  page(
    "bk-arq-1-stack",
    ["A stack: as camadas do sistema", "The stack: the system's layers"],
    [
      r`
Chamamos de **stack** (pilha) o conjunto de tecnologias empilhadas que compõem um sistema, da tela até o disco. Cuidado com o nome: nada a ver com a *pilha de chamadas* da memória que você viu em Assembly. Aqui "stack" quer dizer "pilha de ferramentas".

## As três camadas

1. **Frontend** (camada de apresentação): roda no dispositivo do usuário. HTML, CSS e JavaScript no navegador; Swift ou Kotlin em apps de celular.
2. **Backend** (camada de lógica): roda no servidor. Valida, aplica as regras do negócio, conversa com o banco. Pode ser feito em Python, Java, Go, JavaScript (Node), C#, Rust…
3. **Banco de dados** (camada de dados): guarda tudo de forma durável. PostgreSQL, MySQL, SQLite, MongoDB…

Quem trabalha nas três é chamado de **full stack**.

## Nomes que aparecem toda hora

- **Biblioteca** (*library*): código pronto que você **chama** quando quer (uma função de matemática).
- **Framework**: um esqueleto que **chama o seu código**. Você preenche os espaços (React, Django, Spring, Express).
- **Pacote / dependência**: o que você instala para usar nas suas obras.
- **Ambiente**: o lugar onde o sistema roda: sua máquina (*desenvolvimento*), um servidor de testes (*homologação*) e o servidor real (*produção*).

Um exemplo concreto é o próprio ButureBlocks: a interface é um **frontend** em React e TypeScript; o "backend" é um programa em Rust, dentro do próprio app, que compila o seu código com o GCC; e os dados de progresso ficam guardados no armazenamento local.
`,
      r`
We call **stack** the set of technologies piled up that make a system, from the screen to the disk. Careful with the name: it has nothing to do with the memory *call stack* you saw in Assembly. Here "stack" means "pile of tools".

## The three layers

1. **Frontend** (presentation layer): runs on the user's device. HTML, CSS and JavaScript in the browser; Swift or Kotlin in phone apps.
2. **Backend** (logic layer): runs on the server. It validates, applies the business rules, talks to the database. It can be written in Python, Java, Go, JavaScript (Node), C#, Rust…
3. **Database** (data layer): stores everything durably. PostgreSQL, MySQL, SQLite, MongoDB…

Whoever works across all three is called **full stack**.

## Names that come up all the time

- **Library**: ready-made code that **you call** when you want (a math function).
- **Framework**: a skeleton that **calls your code**. You fill in the blanks (React, Django, Spring, Express).
- **Package / dependency**: what you install to use in your work.
- **Environment**: the place where the system runs: your machine (*development*), a test server (*staging*) and the real server (*production*).

A concrete example is ButureBlocks itself: the interface is a **frontend** in React and TypeScript; the "backend" is a Rust program, inside the app itself, that builds your code with GCC; and the progress data is kept in local storage.
`,
    ],
    [
      ["arq-frontend", ["Frontend", "Frontend"], ["A parte do sistema que roda no dispositivo do usuário e que ele vê e toca.", "The part of the system that runs on the user's device and that they see and touch."]],
      ["arq-backend", ["Backend", "Backend"], ["A parte que roda no servidor: aplica as regras, valida e conversa com o banco de dados.", "The part that runs on the server: it applies the rules, validates and talks to the database."]],
      ["arq-stack", ["Stack", "Stack"], ["O conjunto de tecnologias empilhadas de um sistema, da interface ao banco.", "The set of technologies stacked in a system, from the interface to the database."]],
      ["arq-fullstack", ["Full stack", "Full stack"], ["Quem (ou o que) trabalha em todas as camadas: frontend, backend e dados.", "Whoever (or whatever) works across all layers: frontend, backend and data."]],
      ["arq-framework", ["Framework", "Framework"], ["Um esqueleto pronto que chama o seu código; você preenche o que é específico.", "A ready skeleton that calls your code; you fill in what is specific."]],
      ["arq-ambiente", ["Ambiente", "Environment"], ["Onde o sistema roda: desenvolvimento, homologação ou produção.", "Where the system runs: development, staging or production."]],
    ],
  ),
  quiz("bk-arq-1-quiz", ["Quiz: cliente, servidor e stack", "Quiz: client, server and stack"], [
    choice(["Quem começa a conversa no modelo cliente-servidor?", "Who starts the conversation in the client-server model?"], ["O cliente", "O servidor", "O banco de dados", "Ninguém"], 0, ["O cliente pede; o servidor responde.", "The client asks; the server answers."]),
    choice(["Na analogia do restaurante, a \"cozinha\" é…", "In the restaurant analogy, the \"kitchen\" is…"], [["O backend", "The backend"], ["O frontend", "The frontend"], ["O DNS", "The DNS"], ["O navegador", "The browser"]], 0, ["É onde as regras e o preparo acontecem.", "It is where the rules and the cooking happen."]),
    choice(["Qual a porta padrão do ¦https¦ quando a URL não traz porta?", "What is the default port of ¦https¦ when the URL has no port?"], ["80", "443", "22", "8080"], 1, ["HTTP usa 80; HTTPS usa 443.", "HTTP uses 80; HTTPS uses 443."]),
    choice(["Qual a diferença entre biblioteca e framework?", "What is the difference between a library and a framework?"], [["Você chama a biblioteca; o framework chama o seu código", "You call a library; a framework calls your code"], ["Não há diferença", "There is no difference"], ["Framework é só para jogos", "A framework is only for games"], ["Biblioteca só existe no Windows", "A library only exists on Windows"]], 0, ["É a chamada \"inversão de controle\".", "It is called \"inversion of control\"."]),
    choice(["O que o DNS faz?", "What does DNS do?"], [["Traduz nomes (exemplo.com) em números IP", "Translates names (example.com) into IP numbers"], ["Criptografa a senha", "Encrypts the password"], ["Guarda os dados do usuário", "Stores the user's data"], ["Desenha a página", "Draws the page"]], 0, ["É a lista telefônica da internet.", "It is the internet's phone book."]),
    order(["Ponha a viagem de um pedido na ordem:", "Put the journey of a request in order:"], [["O navegador (cliente) envia o pedido", "The browser (client) sends the request"], ["O servidor recebe e aplica as regras", "The server receives it and applies the rules"], ["O backend consulta o banco de dados", "The backend queries the database"], ["O servidor devolve a resposta ao cliente", "The server returns the response to the client"]], ["Pedido → regras → dados → resposta.", "Request → rules → data → response."]),
  ], 24),
  prog(
    "bk-arq-1-url",
    ["Desmontando uma URL", "Taking a URL apart"],
    36,
    [r`Leia ¦n¦ e depois ¦n¦ URLs (sempre com ¦http://¦ ou ¦https://¦). Para cada uma mostre numa linha: ¦esquema=... host=... porta=... caminho=... query=...¦. Sem porta na URL, use 80 para http e 443 para https. Sem caminho, use ¦/¦. Sem query, mostre ¦-¦. A query é o que vem depois do ¦?¦ (sem o ¦?¦).`, r`Read ¦n¦ and then ¦n¦ URLs (always with ¦http://¦ or ¦https://¦). For each one print on one line: ¦esquema=... host=... porta=... caminho=... query=...¦. With no port in the URL, use 80 for http and 443 for https. With no path, use ¦/¦. With no query, print ¦-¦. The query is what comes after the ¦?¦ (without the ¦?¦).`],
    ["Separe em etapas: \"://\", depois \"?\", depois a primeira \"/\", depois \":\" no host.", "Split in steps: \"://\", then \"?\", then the first \"/\", then \":\" in the host."],
    [r`n = int(input())
for i in range(n):
    url = input().strip()
    esquema = url.split("://")[0]
    resto = url.split("://")[1]
    # separe a query, o caminho, o host e a porta
    print("esquema=" + esquema, "host=" + resto)
`, r`n = int(input())
for i in range(n):
    url = input().strip()
    esquema = url.split("://")[0]
    resto = url.split("://")[1]
    # split off the query, the path, the host and the port
    print("esquema=" + esquema, "host=" + resto)
`],
    ["3\nhttps://exemplo.com:8080/usuarios/42?ativo=1\nhttp://site.org\nhttps://api.dev/v1/itens?pagina=2&tam=10\n", "2\nhttp://localhost:3000/\nhttps://a.b.c/x\n", "1\nhttp://so.com?q=1\n"],
  ),
]);

/* ───────── capítulo 2: HTTP ───────── */
export const arq2 = mod("bk-arq-c2", ["2. HTTP: a língua da web", "2. HTTP: the language of the web"], [
  page(
    "bk-arq-2-http",
    ["Pedido e resposta, linha por linha", "Request and response, line by line"],
    [
      r`
**HTTP** (*HyperText Transfer Protocol*) é o idioma que navegadores e servidores falam. É texto puro, por isso dá para ler à mão. Um pedido:

¦¦¦text
GET /usuarios/42 HTTP/1.1
Host: exemplo.com
Accept: application/json
¦¦¦

Três partes:

1. A **linha inicial**: o **método** (o que fazer), o **caminho** (em quê) e a versão do protocolo.
2. Os **cabeçalhos** (*headers*): pares ¦nome: valor¦ com informações extras (quem sou, o que aceito, em que idioma).
3. O **corpo** (*body*), opcional: os dados enviados, num pedido ¦POST¦, por exemplo.

A resposta tem o mesmo formato, com **status** na primeira linha:

¦¦¦text
HTTP/1.1 200 OK
Content-Type: application/json

{"id": 42, "nome": "Ana"}
¦¦¦

## Os métodos mais comuns

| Método | Significa | Exemplo |
|---|---|---|
| ¦GET¦ | **ler** | ver o perfil de alguém |
| ¦POST¦ | **criar** | cadastrar um usuário |
| ¦PUT¦ | **substituir** | trocar todos os dados |
| ¦PATCH¦ | **alterar um pedaço** | mudar só o e-mail |
| ¦DELETE¦ | **apagar** | excluir a conta |

O HTTP é **sem estado** (*stateless*): cada pedido é independente, o servidor não "lembra" do anterior. Se o sistema precisa lembrar (você continuar logado), isso é resolvido com cookies ou tokens (veremos no capítulo de segurança).
`,
      r`
**HTTP** (*HyperText Transfer Protocol*) is the language browsers and servers speak. It is plain text, so you can read it by hand. A request:

¦¦¦text
GET /users/42 HTTP/1.1
Host: example.com
Accept: application/json
¦¦¦

Three parts:

1. The **start line**: the **method** (what to do), the **path** (on what) and the protocol version.
2. The **headers**: ¦name: value¦ pairs with extra information (who I am, what I accept, which language).
3. The **body**, optional: the data sent, in a ¦POST¦ request for example.

The response has the same shape, with the **status** on the first line:

¦¦¦text
HTTP/1.1 200 OK
Content-Type: application/json

{"id": 42, "name": "Ana"}
¦¦¦

## The most common methods

| Method | Means | Example |
|---|---|---|
| ¦GET¦ | **read** | see someone's profile |
| ¦POST¦ | **create** | register a user |
| ¦PUT¦ | **replace** | change all the data |
| ¦PATCH¦ | **change a piece** | change only the email |
| ¦DELETE¦ | **delete** | delete the account |

HTTP is **stateless**: each request is independent, the server does not "remember" the previous one. If the system needs to remember (you staying logged in), that is solved with cookies or tokens (we will see them in the security chapter).
`,
    ],
    [
      ["arq-http", ["HTTP", "HTTP"], ["O protocolo em texto com que navegadores e servidores trocam pedidos e respostas.", "The text protocol browsers and servers use to exchange requests and responses."]],
      ["arq-metodo", ["Método HTTP", "HTTP method"], ["O verbo do pedido: GET lê, POST cria, PUT substitui, PATCH altera um pedaço, DELETE apaga.", "The request's verb: GET reads, POST creates, PUT replaces, PATCH changes a piece, DELETE deletes."]],
      ["arq-header", ["Cabeçalho (header)", "Header"], ["Um par nome: valor com informações extras sobre um pedido ou uma resposta.", "A name: value pair with extra information about a request or a response."]],
      ["arq-stateless", ["Sem estado (stateless)", "Stateless"], ["Cada pedido é independente: o servidor não guarda memória do pedido anterior.", "Each request is independent: the server keeps no memory of the previous request."]],
    ],
  ),
  page(
    "bk-arq-2-status",
    ["Códigos de status e JSON", "Status codes and JSON"],
    [
      r`
O **código de status** é um número que resume o que aconteceu. A primeira casa diz a família:

| Família | Significa | Exemplos |
|---|---|---|
| **1xx** | informação | ¦100 Continue¦ |
| **2xx** | **deu certo** | ¦200 OK¦, ¦201 Created¦, ¦204 No Content¦ |
| **3xx** | **redirecionamento** | ¦301 Moved Permanently¦, ¦304 Not Modified¦ |
| **4xx** | **erro do cliente** | ¦400 Bad Request¦, ¦401 Unauthorized¦, ¦403 Forbidden¦, ¦404 Not Found¦ |
| **5xx** | **erro do servidor** | ¦500 Internal Server Error¦, ¦503 Service Unavailable¦ |

Uma regra de bolso: **4xx é "você errou o pedido"**, **5xx é "eu (servidor) errei"**. Quem vê 404 deve conferir o endereço; quem vê 500 deve olhar o log do servidor.

Alguns códigos que confundem:

- ¦401¦: "não sei quem você é" (falta login). ¦403¦: "sei quem você é, mas não pode".
- ¦201¦: criou. ¦204¦: deu certo e não tem nada para devolver (comum em DELETE).
- ¦405¦: o método não é permitido nesse caminho (um POST onde só cabe GET).

## JSON: o formato dos dados

O corpo da maioria das APIs vem em **JSON** (*JavaScript Object Notation*): texto com chaves, valores e listas.

¦¦¦json
{
  "id": 42,
  "nome": "Ana",
  "ativo": true,
  "tags": ["admin", "dev"],
  "endereco": { "cidade": "Recife" }
}
¦¦¦

Os tipos são poucos: texto (entre aspas), número, ¦true¦/¦false¦, ¦null¦, lista ¦[ ]¦ e objeto ¦{ }¦. É quase igual a um dicionário do Python: por isso o JSON é tão fácil de usar.

O cabeçalho ¦Content-Type: application/json¦ avisa que o corpo é JSON.
`,
      r`
The **status code** is a number that sums up what happened. The first digit tells the family:

| Family | Means | Examples |
|---|---|---|
| **1xx** | information | ¦100 Continue¦ |
| **2xx** | **it worked** | ¦200 OK¦, ¦201 Created¦, ¦204 No Content¦ |
| **3xx** | **redirect** | ¦301 Moved Permanently¦, ¦304 Not Modified¦ |
| **4xx** | **client error** | ¦400 Bad Request¦, ¦401 Unauthorized¦, ¦403 Forbidden¦, ¦404 Not Found¦ |
| **5xx** | **server error** | ¦500 Internal Server Error¦, ¦503 Service Unavailable¦ |

A rule of thumb: **4xx is "you got the request wrong"**, **5xx is "I (the server) got it wrong"**. Whoever sees a 404 should check the address; whoever sees a 500 should look at the server log.

A few codes that confuse people:

- ¦401¦: "I do not know who you are" (login missing). ¦403¦: "I know who you are, but you may not".
- ¦201¦: created. ¦204¦: it worked and there is nothing to return (common for DELETE).
- ¦405¦: the method is not allowed on that path (a POST where only GET fits).

## JSON: the data format

The body of most APIs comes as **JSON** (*JavaScript Object Notation*): text with keys, values and lists.

¦¦¦json
{
  "id": 42,
  "name": "Ana",
  "active": true,
  "tags": ["admin", "dev"],
  "address": { "city": "Recife" }
}
¦¦¦

There are few types: string (in quotes), number, ¦true¦/¦false¦, ¦null¦, list ¦[ ]¦ and object ¦{ }¦. It is almost the same as a Python dictionary, which is why JSON is so easy to use.

The ¦Content-Type: application/json¦ header says the body is JSON.
`,
    ],
    [
      ["arq-status", ["Código de status", "Status code"], ["O número de três dígitos que resume o resultado de um pedido: 2xx deu certo, 4xx erro do cliente, 5xx erro do servidor.", "The three-digit number that sums up a request's result: 2xx worked, 4xx client error, 5xx server error."]],
      ["arq-json", ["JSON", "JSON"], ["Formato de texto para dados, com objetos, listas, textos, números e booleanos. É o idioma das APIs.", "A text format for data, with objects, lists, strings, numbers and booleans. It is the language of APIs."]],
      ["arq-404", ["404 Not Found", "404 Not Found"], ["O recurso pedido não existe (ou o endereço está errado).", "The requested resource does not exist (or the address is wrong)."]],
      ["arq-500", ["500 Internal Server Error", "500 Internal Server Error"], ["O servidor falhou ao processar um pedido que estava correto: o problema está do lado dele.", "The server failed to handle a request that was correct: the problem is on its side."]],
    ],
  ),
  quiz("bk-arq-2-quiz", ["Quiz: HTTP", "Quiz: HTTP"], [
    choice(["Qual método HTTP serve para criar um novo recurso?", "Which HTTP method is for creating a new resource?"], ["GET", "POST", "DELETE", "HEAD"], 1, ["POST cria; GET só lê.", "POST creates; GET only reads."]),
    choice(["Um código 404 é…", "A 404 code is…"], [["Erro do cliente: não encontrado", "A client error: not found"], ["Erro do servidor", "A server error"], ["Sucesso", "Success"], ["Redirecionamento", "A redirect"]], 0, ["4xx: você pediu algo que não existe.", "4xx: you asked for something that does not exist."]),
    choice(["Qual código diz \"sei quem você é, mas você não pode\"?", "Which code says \"I know who you are, but you may not\"?"], ["401", "403", "404", "500"], 1, ["401 é falta de login; 403 é falta de permissão.", "401 is missing login; 403 is missing permission."]),
    choice(["O que significa HTTP ser \"sem estado\"?", "What does \"stateless\" mean for HTTP?"], [["Cada pedido é independente do anterior", "Each request is independent of the previous one"], ["O servidor não tem endereço", "The server has no address"], ["Não existe erro", "There are no errors"], ["Só funciona offline", "It only works offline"]], 0, ["Para lembrar de você, usa-se cookie ou token.", "To remember you, a cookie or token is used."]),
    choice(["Qual destes NÃO é um tipo de valor do JSON?", "Which of these is NOT a JSON value type?"], ["texto", "lista", "null", "função"], 3, ["JSON guarda dados, não código.", "JSON stores data, not code."]),
    num(["Um servidor devolveu ¦503¦. A qual família esse código pertence (primeiro dígito)?", "A server returned ¦503¦. Which family does this code belong to (first digit)?"], 5, ["5xx: erro do servidor.", "5xx: server error."]),
  ], 24),
  prog(
    "bk-arq-2-servidor",
    ["Um servidor de brinquedo", "A toy server"],
    55,
    [r`Faça um servidor que só conhece duas rotas: ¦/¦ e ¦/usuarios¦. Leia ¦n¦ e depois ¦n¦ pedidos ¦MÉTODO caminho¦. Para cada um mostre ¦MÉTODO caminho -> status¦ seguindo as regras:\n- caminho que não é ¦/¦ nem ¦/usuarios¦: ¦404¦;\n- ¦GET /¦ e ¦GET /usuarios¦: ¦200¦;\n- ¦POST /usuarios¦: ¦201¦;\n- qualquer outro método nesses caminhos: ¦405¦.`, r`Build a server that only knows two routes: ¦/¦ and ¦/usuarios¦. Read ¦n¦ and then ¦n¦ requests ¦METHOD path¦. For each one print ¦METHOD path -> status¦ following the rules:\n- a path that is neither ¦/¦ nor ¦/usuarios¦: ¦404¦;\n- ¦GET /¦ and ¦GET /usuarios¦: ¦200¦;\n- ¦POST /usuarios¦: ¦201¦;\n- any other method on those paths: ¦405¦.`],
    ["Primeiro teste o caminho (404); depois, método e caminho juntos.", "First test the path (404); then method and path together."],
    [r`n = int(input())
for i in range(n):
    pedido = input().split()
    metodo = pedido[0]
    caminho = pedido[1]
    status = 200
    # decida o status pelas regras
    print(metodo, caminho, "->", status)
`, r`n = int(input())
for i in range(n):
    pedido = input().split()
    metodo = pedido[0]
    caminho = pedido[1]
    status = 200
    # decide the status from the rules
    print(metodo, caminho, "->", status)
`],
    ["5\nGET /\nGET /usuarios\nPOST /usuarios\nDELETE /usuarios\nGET /sumiu\n", "3\nPOST /\nPUT /usuarios\nGET /usuarios/42\n", "2\nGET /\nPOST /usuarios\n"],
  ),
]);

/* ───────── capítulo 3: API e REST ───────── */
export const arq3 = mod("bk-arq-c3", ["3. API e REST", "3. API and REST"], [
  page(
    "bk-arq-3-api",
    ["O que é uma API", "What an API is"],
    [
      r`
**API** (*Application Programming Interface*) é **a interface que um programa oferece para outros programas**. Pense na tomada da parede: você não precisa saber como a usina funciona, só que o plugue encaixa e a energia sai. A tomada é o **contrato**.

A palavra aparece em vários níveis:

- **API de uma biblioteca**: as funções que ela deixa você chamar (¦math.sqrt¦ é parte da API de ¦math¦).
- **API do sistema operacional**: as *syscalls* que você viu no livro de Sistemas Operacionais.
- **API web**: um servidor que responde a pedidos HTTP com dados (em geral JSON). É esta que costuma ser chamada de "a API".

## Endpoint

Cada endereço de uma API web que responde a algo é um **endpoint**: ¦GET /usuarios/42¦ é um endpoint; ¦POST /usuarios¦ é outro. O conjunto de endpoints, com o que cada um recebe e devolve, é o **contrato** da API.

## Por que APIs importam

- O **frontend** e o **backend** conversam por uma API. Uma pode ser trocada sem a outra saber, desde que o contrato seja mantido.
- O mesmo backend serve **site, app de celular e outros sistemas**.
- Empresas vendem acesso a APIs (pagamentos, mapas, inteligência artificial): você usa o serviço sem saber como ele funciona por dentro.

Um bom contrato é **documentado** (qual endereço, quais campos, quais erros) e **estável**: mudar o formato de uma resposta sem avisar quebra quem usava.
`,
      r`
**API** (*Application Programming Interface*) is **the interface a program offers to other programs**. Think of the wall socket: you do not need to know how the power plant works, only that the plug fits and power comes out. The socket is the **contract**.

The word shows up at many levels:

- **A library's API**: the functions it lets you call (¦math.sqrt¦ is part of the ¦math¦ API).
- **The operating system's API**: the *syscalls* you saw in the Operating Systems book.
- **A web API**: a server that answers HTTP requests with data (usually JSON). This is the one usually called "the API".

## Endpoint

Each address of a web API that answers something is an **endpoint**: ¦GET /users/42¦ is an endpoint; ¦POST /users¦ is another. The set of endpoints, with what each receives and returns, is the API's **contract**.

## Why APIs matter

- The **frontend** and the **backend** talk through an API. One can be swapped without the other knowing, as long as the contract is kept.
- The same backend serves **a website, a phone app and other systems**.
- Companies sell access to APIs (payments, maps, artificial intelligence): you use the service without knowing how it works inside.

A good contract is **documented** (which address, which fields, which errors) and **stable**: changing the shape of a response without warning breaks whoever used it.
`,
    ],
    [
      ["arq-api", ["API", "API"], ["A interface que um programa oferece para outros programas usarem, como um contrato.", "The interface a program offers for other programs to use, like a contract."]],
      ["arq-endpoint", ["Endpoint", "Endpoint"], ["Um endereço específico de uma API que responde a algo, como GET /usuarios/42.", "A specific address of an API that answers something, such as GET /users/42."]],
      ["arq-contrato", ["Contrato da API", "API contract"], ["A combinação documentada do que cada endpoint recebe e devolve. Mudá-lo sem aviso quebra quem usa.", "The documented combination of what each endpoint receives and returns. Changing it without warning breaks its users."]],
    ],
  ),
  page(
    "bk-arq-3-rest",
    ["REST: recursos e verbos", "REST: resources and verbs"],
    [
      r`
**REST** é um estilo de desenhar APIs web que usa bem o HTTP. A ideia central: o sistema é feito de **recursos** (substantivos: usuário, pedido, produto), cada um com um endereço, e os **verbos** do HTTP dizem o que fazer com eles.

| Operação (CRUD) | Método | Caminho | Resposta típica |
|---|---|---|---|
| Listar | ¦GET¦ | ¦/usuarios¦ | ¦200¦ + lista |
| Ver um | ¦GET¦ | ¦/usuarios/42¦ | ¦200¦ ou ¦404¦ |
| Criar | ¦POST¦ | ¦/usuarios¦ | ¦201¦ + o novo usuário |
| Substituir | ¦PUT¦ | ¦/usuarios/42¦ | ¦200¦ |
| Alterar parte | ¦PATCH¦ | ¦/usuarios/42¦ | ¦200¦ |
| Apagar | ¦DELETE¦ | ¦/usuarios/42¦ | ¦204¦ |

CRUD são as quatro operações básicas de dados: **C**reate, **R**ead, **U**pdate, **D**elete.

## Boas práticas

- **Substantivos no plural, não verbos**: ¦/usuarios¦, nunca ¦/criarUsuario¦. O verbo já é o método HTTP.
- **Sem estado**: cada pedido traz tudo de que o servidor precisa.
- **Idempotência**: repetir ¦GET¦, ¦PUT¦ ou ¦DELETE¦ dá o mesmo resultado que fazer uma vez. Já ¦POST¦ não é idempotente: duas vezes pode criar dois usuários. Isso importa quando a rede falha e o cliente tenta de novo.
- **Versão no caminho**: ¦/v1/usuarios¦. Quando o contrato precisa mudar de modo incompatível, nasce a ¦/v2¦ e quem usa a ¦v1¦ continua funcionando.
- **Paginação**: listas grandes são entregues aos poucos: ¦/usuarios?pagina=2&tamanho=20¦.
- **Filtros na query**: ¦/usuarios?ativo=true¦.

Uma API que segue isso é chamada de *RESTful*. Nem tudo precisa ser REST (existem GraphQL e gRPC), mas é o padrão que você mais vai encontrar.
`,
      r`
**REST** is a style of designing web APIs that makes good use of HTTP. The central idea: the system is made of **resources** (nouns: user, order, product), each with an address, and HTTP's **verbs** say what to do with them.

| Operation (CRUD) | Method | Path | Typical response |
|---|---|---|---|
| List | ¦GET¦ | ¦/users¦ | ¦200¦ + list |
| See one | ¦GET¦ | ¦/users/42¦ | ¦200¦ or ¦404¦ |
| Create | ¦POST¦ | ¦/users¦ | ¦201¦ + the new user |
| Replace | ¦PUT¦ | ¦/users/42¦ | ¦200¦ |
| Change a part | ¦PATCH¦ | ¦/users/42¦ | ¦200¦ |
| Delete | ¦DELETE¦ | ¦/users/42¦ | ¦204¦ |

CRUD are the four basic data operations: **C**reate, **R**ead, **U**pdate, **D**elete.

## Good practices

- **Plural nouns, not verbs**: ¦/users¦, never ¦/createUser¦. The verb is already the HTTP method.
- **Stateless**: each request carries everything the server needs.
- **Idempotency**: repeating ¦GET¦, ¦PUT¦ or ¦DELETE¦ gives the same result as doing it once. ¦POST¦ is not idempotent: twice may create two users. This matters when the network fails and the client tries again.
- **Version in the path**: ¦/v1/users¦. When the contract must change incompatibly, ¦/v2¦ is born and whoever uses ¦v1¦ keeps working.
- **Pagination**: big lists are delivered little by little: ¦/users?page=2&size=20¦.
- **Filters in the query**: ¦/users?active=true¦.

An API that follows this is called *RESTful*. Not everything has to be REST (there are GraphQL and gRPC), but it is the standard you will meet most.
`,
    ],
    [
      ["arq-rest", ["REST", "REST"], ["Estilo de desenhar APIs web com recursos (substantivos) e os verbos do HTTP.", "A style of designing web APIs with resources (nouns) and HTTP's verbs."]],
      ["arq-recurso", ["Recurso", "Resource"], ["A \"coisa\" que a API expõe, como usuário ou pedido, identificada por um endereço.", "The \"thing\" the API exposes, such as a user or an order, identified by an address."]],
      ["arq-crud", ["CRUD", "CRUD"], ["As quatro operações básicas sobre dados: criar, ler, atualizar e apagar.", "The four basic operations on data: create, read, update and delete."]],
      ["arq-idempotente", ["Idempotência", "Idempotency"], ["Repetir a operação tem o mesmo efeito que fazer uma vez. GET, PUT e DELETE são; POST não.", "Repeating the operation has the same effect as doing it once. GET, PUT and DELETE are; POST is not."]],
      ["arq-paginacao", ["Paginação", "Pagination"], ["Entregar uma lista grande aos poucos, em páginas, em vez de tudo de uma vez.", "Delivering a big list little by little, in pages, instead of all at once."]],
      ["arq-versao", ["Versionamento da API", "API versioning"], ["Colocar a versão no caminho (/v1, /v2) para mudar o contrato sem quebrar quem usa a antiga.", "Putting the version in the path (/v1, /v2) to change the contract without breaking users of the old one."]],
    ],
  ),
  quiz("bk-arq-3-quiz", ["Quiz: API e REST", "Quiz: API and REST"], [
    choice(["Qual é o melhor caminho REST para listar os pedidos?", "Which is the best REST path to list the orders?"], ["GET /pedidos", "GET /listarPedidos", "POST /pedidos/listar", "GET /pedido?acao=listar"], 0, ["Substantivo no plural; o verbo é o método HTTP.", "A plural noun; the verb is the HTTP method."]),
    choice(["Qual destes métodos NÃO é idempotente?", "Which of these methods is NOT idempotent?"], ["GET", "PUT", "DELETE", "POST"], 3, ["Duas vezes ¦POST¦ podem criar dois recursos.", "Two ¦POST¦ requests can create two resources."]),
    choice(["Para que serve o ¦/v1¦ no começo de uma API?", "What is the ¦/v1¦ at the start of an API for?"], [["Versionar o contrato sem quebrar quem usa a versão antiga", "Versioning the contract without breaking users of the old version"], ["Deixar a API mais rápida", "Making the API faster"], ["Criptografar os dados", "Encrypting the data"], ["Nada", "Nothing"]], 0, ["Quando muda de forma incompatível, nasce a ¦/v2¦.", "When it changes incompatibly, ¦/v2¦ is born."]),
    choice(["O que é um endpoint?", "What is an endpoint?"], [["Um endereço da API que responde a algo", "An API address that answers something"], ["O fim de um programa", "The end of a program"], ["Um tipo de banco de dados", "A type of database"], ["Um navegador", "A browser"]], 0, ["Exemplo: ¦GET /usuarios/42¦.", "Example: ¦GET /users/42¦."]),
    choice(["Por que a paginação é útil?", "Why is pagination useful?"], [["Evita enviar uma lista enorme de uma vez", "It avoids sending a huge list at once"], ["Deixa a página mais bonita", "It makes the page prettier"], ["Troca o idioma", "It switches the language"], ["Apaga dados antigos", "It deletes old data"]], 0, ["Menos dados por vez, resposta mais rápida.", "Less data at a time, a faster response."]),
    choice(["Qual código é o ideal depois de criar um usuário com POST?", "Which code is ideal after creating a user with POST?"], ["200", "201", "204", "404"], 1, ["¦201 Created¦.", "¦201 Created¦."]),
  ], 24),
  prog(
    "bk-arq-3-rotas",
    ["Um roteador de API", "An API router"],
    55,
    [r`Implemente o roteador de uma API. Leia ¦n¦ e depois ¦n¦ rotas ¦MÉTODO padrão nome¦; num padrão, um pedaço que começa com ¦:¦ é um parâmetro (ex.: ¦/usuarios/:id¦). Depois leia ¦m¦ e ¦m¦ pedidos ¦MÉTODO caminho¦. Para cada pedido mostre o nome da primeira rota que casa (mesmo método e mesmo número de pedaços, com os pedaços fixos iguais), seguido dos parâmetros ¦nome=valor¦ separados por espaço. Se nenhuma casar, mostre ¦404¦.`, r`Implement an API router. Read ¦n¦ and then ¦n¦ routes ¦METHOD pattern name¦; in a pattern, a piece starting with ¦:¦ is a parameter (e.g. ¦/usuarios/:id¦). Then read ¦m¦ and ¦m¦ requests ¦METHOD path¦. For each request print the name of the first route that matches (same method and same number of pieces, with equal fixed pieces), followed by the ¦name=value¦ parameters separated by spaces. If none matches, print ¦404¦.`],
    ["Separe o padrão e o caminho por \"/\" e compare pedaço a pedaço; se o do padrão começa com \":\", guarde o valor.", "Split the pattern and the path by \"/\" and compare piece by piece; if the pattern's starts with \":\", save the value."],
    [r`n = int(input())
metodos = []
padroes = []
nomes = []
for i in range(n):
    p = input().split()
    metodos.append(p[0])
    padroes.append(p[1])
    nomes.append(p[2])
m = int(input())
for i in range(m):
    pedido = input().split()
    # procure a primeira rota que casa
    print("404")
`, r`n = int(input())
metodos = []
padroes = []
nomes = []
for i in range(n):
    p = input().split()
    metodos.append(p[0])
    padroes.append(p[1])
    nomes.append(p[2])
m = int(input())
for i in range(m):
    pedido = input().split()
    # look for the first matching route
    print("404")
`],
    ["3\nGET /usuarios lista\nGET /usuarios/:id ver\nPOST /usuarios/:id/mensagens enviar\n4\nGET /usuarios\nGET /usuarios/42\nPOST /usuarios/7/mensagens\nDELETE /usuarios/42\n", "2\nGET /itens/:id/:cor item\nGET /itens/:id/cores cores\n3\nGET /itens/9/azul\nGET /itens/9/cores\nGET /itens\n", "1\nGET / inicio\n2\nGET /\nGET /x\n"],
  ),
]);

/* ───────── capítulo 4: frontend ───────── */
export const arq4 = mod("bk-arq-c4", ["4. Frontend e as rotas do front", "4. Frontend and front routes"], [
  page(
    "bk-arq-4-front",
    ["HTML, CSS, JavaScript e componentes", "HTML, CSS, JavaScript and components"],
    [
      r`
O **frontend** na web é feito de três linguagens, cada uma com um papel, como o corpo, a roupa e os músculos:

| Linguagem | Papel | Analogia |
|---|---|---|
| **HTML** | a **estrutura** e o conteúdo: títulos, parágrafos, botões, imagens | o esqueleto |
| **CSS** | a **aparência**: cores, tamanhos, posição | a roupa |
| **JavaScript** | o **comportamento**: reagir a cliques, buscar dados da API | os músculos |

O navegador lê o HTML e monta uma árvore de objetos na memória, o **DOM** (*Document Object Model*). O JavaScript consegue mexer nessa árvore, e é assim que a página muda sem recarregar.

## Componentes e estado

Páginas modernas têm centenas de pedaços repetidos (botões, cartões, listas). Em vez de copiar HTML, usa-se **componentes**: peças reutilizáveis, cada uma com seu visual e seu comportamento, que se encaixam como blocos.

Cada componente tem **estado** (*state*): os dados que mudam e que fazem a tela mudar. Quando o estado muda, a tela se **redesenha** sozinha para refletir o novo valor. Frameworks como **React**, Vue e Svelte automatizam isso.

¦¦¦js
function Contador() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Cliques: {n}</button>;
}
¦¦¦

A interface do ButureBlocks é feita assim: em React e TypeScript, com componentes (a barra de menus, o editor, a Biblioteca em que você está lendo) e estado guardado numa biblioteca chamada *zustand*.

## Falando com o backend

O frontend busca e envia dados pela API, com ¦fetch("/usuarios/42")¦. A resposta chega em JSON, vira estado, e a tela se atualiza. Por isso se diz que o frontend é "só a tela de um sistema": a verdade fica no backend.
`,
      r`
Web **frontend** is made of three languages, each with its own role, like the body, the clothes and the muscles:

| Language | Role | Analogy |
|---|---|---|
| **HTML** | the **structure** and content: headings, paragraphs, buttons, images | the skeleton |
| **CSS** | the **looks**: colours, sizes, position | the clothes |
| **JavaScript** | the **behaviour**: reacting to clicks, fetching data from the API | the muscles |

The browser reads the HTML and builds a tree of objects in memory, the **DOM** (*Document Object Model*). JavaScript can change that tree, and that is how the page changes without reloading.

## Components and state

Modern pages have hundreds of repeated pieces (buttons, cards, lists). Instead of copying HTML we use **components**: reusable pieces, each with its look and its behaviour, that snap together like blocks.

Each component has **state**: the data that changes and makes the screen change. When the state changes, the screen **redraws** by itself to reflect the new value. Frameworks such as **React**, Vue and Svelte automate this.

¦¦¦js
function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Clicks: {n}</button>;
}
¦¦¦

ButureBlocks' interface is made like this: in React and TypeScript, with components (the menu bar, the editor, the Library you are reading in) and state kept in a library called *zustand*.

## Talking to the backend

The frontend fetches and sends data through the API, with ¦fetch("/users/42")¦. The response arrives as JSON, becomes state, and the screen updates. That is why the frontend is said to be "just a system's screen": the truth lives in the backend.
`,
    ],
    [
      ["arq-html", ["HTML", "HTML"], ["A linguagem que descreve a estrutura e o conteúdo de uma página.", "The language that describes a page's structure and content."]],
      ["arq-css", ["CSS", "CSS"], ["A linguagem que descreve a aparência de uma página: cores, tamanhos, posições.", "The language that describes a page's looks: colours, sizes, positions."]],
      ["arq-js", ["JavaScript", "JavaScript"], ["A linguagem que dá comportamento à página e roda no navegador.", "The language that gives the page behaviour and runs in the browser."]],
      ["arq-dom", ["DOM", "DOM"], ["A árvore de objetos que o navegador monta a partir do HTML e que o JavaScript pode alterar.", "The tree of objects the browser builds from the HTML and that JavaScript can change."]],
      ["arq-componente", ["Componente", "Component"], ["Uma peça reutilizável da interface, com seu visual e seu comportamento.", "A reusable piece of the interface, with its look and behaviour."]],
      ["arq-estado", ["Estado (state)", "State"], ["Os dados que mudam num componente e que fazem a tela se redesenhar.", "The data that changes in a component and makes the screen redraw."]],
    ],
  ),
  page(
    "bk-arq-4-rotas",
    ["Rotas do front: mudar de página sem recarregar", "Front routes: changing page without reloading"],
    [
      r`
Num site antigo, cada clique num link faz o navegador **pedir uma página nova** ao servidor e recarregar tudo. Num **SPA** (*Single Page Application*), o navegador baixa o aplicativo **uma vez** e, depois, o próprio JavaScript troca o que aparece na tela.

Mesmo assim, o endereço na barra muda (¦/usuarios/42¦), o botão "voltar" funciona e você pode copiar o link para um amigo. Isso é a **rota do front** (*client-side routing*): o JavaScript usa a *History API* do navegador para mudar a URL sem recarregar e decide qual componente mostrar.

¦¦¦js
<Routes>
  <Route path="/"               element={<Inicio />} />
  <Route path="/usuarios"       element={<Lista />} />
  <Route path="/usuarios/:id"   element={<Perfil />} />
  <Route path="*"               element={<NaoEncontrado />} />
</Routes>
¦¦¦

Veja que o padrão é **igual ao do roteador de API** do capítulo anterior: ¦:id¦ é um parâmetro, e o ¦*¦ no fim é o "pegue tudo" que mostra o 404 da tela.

## Rota do front × rota do back

| | Rota do **front** | Rota do **back** |
|---|---|---|
| Quem decide | JavaScript no navegador | o servidor |
| Resultado | qual componente mostrar | dados (JSON) ou uma página |
| Erro "não encontrado" | tela de 404 desenhada pelo app | resposta HTTP 404 |
| Muda de tela sem recarregar? | sim | não, precisa de um pedido novo |

Um ponto de atenção: se o usuário abrir direto ¦/usuarios/42¦ (digitando o link), o servidor é quem recebe esse pedido. Ele precisa devolver sempre o mesmo aplicativo, para o roteador do front assumir. Por isso servidores de SPA têm a regra "qualquer caminho que não seja da API devolve o ¦index.html¦".

## Renderização no servidor

Há ainda o caminho oposto, o **SSR** (*server-side rendering*): o servidor já devolve o HTML pronto, o que ajuda na primeira carga e nos buscadores. Muitos sistemas misturam os dois.
`,
      r`
On an old website, every click on a link makes the browser **ask the server for a new page** and reload everything. In an **SPA** (*Single Page Application*), the browser downloads the app **once** and afterwards JavaScript itself swaps what appears on screen.

Even so, the address in the bar changes (¦/users/42¦), the "back" button works and you can copy the link to a friend. That is the **front route** (*client-side routing*): JavaScript uses the browser's *History API* to change the URL without reloading and decides which component to show.

¦¦¦js
<Routes>
  <Route path="/"               element={<Home />} />
  <Route path="/users"          element={<List />} />
  <Route path="/users/:id"      element={<Profile />} />
  <Route path="*"               element={<NotFound />} />
</Routes>
¦¦¦

Notice that the pattern is **the same as the API router** of the previous chapter: ¦:id¦ is a parameter, and the ¦*¦ at the end is the "catch all" that shows the screen's 404.

## Front route × back route

| | **Front** route | **Back** route |
|---|---|---|
| Who decides | JavaScript in the browser | the server |
| Result | which component to show | data (JSON) or a page |
| "Not found" error | a 404 screen drawn by the app | an HTTP 404 response |
| Changes screen without reloading? | yes | no, it needs a new request |

One point of attention: if the user opens ¦/users/42¦ directly (typing the link), the server is the one that receives that request. It must always return the same app, so the front router takes over. That is why SPA servers have the rule "any path that is not the API returns ¦index.html¦".

## Server-side rendering

There is also the opposite path, **SSR** (*server-side rendering*): the server already returns the finished HTML, which helps the first load and search engines. Many systems mix both.
`,
    ],
    [
      ["arq-spa", ["SPA", "SPA"], ["Aplicativo de uma página só: o navegador o baixa uma vez e o JavaScript troca o que aparece na tela.", "A single-page application: the browser downloads it once and JavaScript swaps what appears on screen."]],
      ["arq-rotafront", ["Rota do front", "Front route"], ["A ligação entre a URL e o componente que o navegador mostra, decidida pelo JavaScript sem recarregar a página.", "The link between the URL and the component the browser shows, decided by JavaScript without reloading the page."]],
      ["arq-ssr", ["SSR", "SSR"], ["Renderização no servidor: ele já devolve o HTML pronto em vez de deixar o navegador montar tudo.", "Server-side rendering: it returns ready HTML instead of leaving the browser to build everything."]],
      ["arq-fetch", ["fetch", "fetch"], ["A função do navegador que faz pedidos HTTP à API a partir do JavaScript.", "The browser function that makes HTTP requests to the API from JavaScript."]],
    ],
  ),
  quiz("bk-arq-4-quiz", ["Quiz: frontend", "Quiz: frontend"], [
    choice(["Qual linguagem define a APARÊNCIA de uma página?", "Which language defines the LOOKS of a page?"], ["HTML", "CSS", "SQL", "C"], 1, ["HTML é a estrutura; CSS é a aparência.", "HTML is the structure; CSS is the looks."]),
    choice(["O que é o DOM?", "What is the DOM?"], [["A árvore de objetos que o navegador monta do HTML", "The tree of objects the browser builds from HTML"], ["Um servidor", "A server"], ["Um tipo de banco", "A type of database"], ["Um idioma", "A language"]], 0, ["O JavaScript altera essa árvore.", "JavaScript changes that tree."]),
    choice(["O que acontece quando o estado de um componente muda?", "What happens when a component's state changes?"], [["A tela se redesenha para refletir o novo valor", "The screen redraws to reflect the new value"], ["O navegador fecha", "The browser closes"], ["O servidor reinicia", "The server restarts"], ["Nada", "Nothing"]], 0, ["Frameworks como React automatizam isso.", "Frameworks like React automate this."]),
    choice(["Numa SPA, o que a rota do front faz?", "In an SPA, what does the front route do?"], [["Troca o componente e a URL sem recarregar a página", "Swaps the component and the URL without reloading the page"], ["Reinicia o servidor", "Restarts the server"], ["Apaga o cache", "Clears the cache"], ["Cria uma tabela", "Creates a table"]], 0, ["Usa a History API do navegador.", "It uses the browser's History API."]),
    choice(["Qual padrão de rota casa QUALQUER caminho desconhecido (a tela de 404)?", "Which route pattern matches ANY unknown path (the 404 screen)?"], ["/", "/:id", "*", "/404"], 2, ["O ¦*¦ no fim é o \"pega tudo\".", "The ¦*¦ at the end is the \"catch all\"."]),
  ], 24),
  prog(
    "bk-arq-4-template",
    ["Um motor de templates", "A template engine"],
    36,
    [r`Os sites montam textos trocando marcadores por valores. Leia uma linha de modelo com marcadores no formato ¦{{nome}}¦, depois ¦k¦ e ¦k¦ linhas ¦chave valor¦ (o valor é uma palavra só). Mostre o modelo com cada ¦{{chave}}¦ trocado pelo valor. Um marcador sem valor definido fica como está.`, r`Websites build text by swapping placeholders for values. Read a template line with placeholders in the form ¦{{name}}¦, then ¦k¦ and ¦k¦ lines ¦key value¦ (the value is a single word). Print the template with each ¦{{key}}¦ replaced by its value. A placeholder with no defined value stays as it is.`],
    ["Para cada chave: modelo = modelo.replace(\"{{\" + chave + \"}}\", valor).", "For each key: template = template.replace(\"{{\" + key + \"}}\", value)."],
    [r`modelo = input()
k = int(input())
for i in range(k):
    partes = input().split()
    chave = partes[0]
    valor = partes[1]
    # troque {{chave}} por valor no modelo
print(modelo)
`, r`modelo = input()
k = int(input())
for i in range(k):
    partes = input().split()
    chave = partes[0]
    valor = partes[1]
    # replace {{chave}} with valor in the template
print(modelo)
`],
    ["Ola, {{nome}}! Voce tem {{n}} mensagens.\n2\nnome Ana\nn 3\n", "{{a}}+{{b}}={{c}}\n2\na 1\nb 2\n", "Sem marcadores aqui.\n1\nx 5\n"],
  ),
]);

const r = String.raw;

export const CY_SOLUTIONS: Record<string, string> = {
  "bk-cy-1-escopo": r`def numero(texto: str) -> int:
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
    redes.append(numero(texto.split("/")[0]) // bloco * bloco)
    blocos.append(bloco)
m = int(input())
for i in range(m):
    alvo = input().strip()
    ip = numero(alvo)
    dentro = False
    for k in range(n):
        if ip >= redes[k] and ip < redes[k] + blocos[k]:
            dentro = True
    if dentro:
        print(alvo + ": IN")
    else:
        print(alvo + ": OUT")
`,
  "bk-cy-2-suid": r`n = int(input())
achados = 0
for i in range(n):
    partes = input().split()
    modo = partes[0]
    dono = partes[1]
    nome = partes[2]
    if modo[3] == "s" and dono == "root":
        print("SUID-ROOT " + nome)
        achados += 1
    if modo[8] == "w":
        pasta_com_sticky = modo[0] == "d" and modo[9] == "t"
        if not pasta_com_sticky:
            print("GRAVAVEL " + nome)
            achados += 1
print("achados: " + str(achados))
`,
  "bk-cy-3-inventario": r`dominio = input().strip()
n = int(input())
nomes: list[str] = []
ips: dict[str, str] = {}
fora: list[str] = []
for i in range(n):
    partes = input().split()
    tipo = partes[0]
    nome = partes[1]
    valor = partes[2]
    if tipo == "A":
        dentro = nome == dominio or nome.endswith("." + dominio)
        if dentro:
            if nome not in ips:
                ips[nome] = valor
                nomes.append(nome)
        elif nome not in fora:
            fora.append(nome)
for nome in sorted(nomes):
    print(nome + " " + ips[nome])
print("fora do escopo: " + str(len(fora)))
`,
  "bk-cy-4-varredura": r`servicos: dict[str, str] = {"21": "ftp", "22": "ssh", "25": "smtp", "80": "http", "443": "https", "3306": "mysql"}
n = int(input())
abertas = 0
fechadas = 0
filtradas = 0
for i in range(n):
    partes = input().split()
    porta = partes[0]
    resposta = partes[1]
    if resposta == "synack":
        nome = "desconhecido"
        if porta in servicos:
            nome = servicos[porta]
        print(porta + "/tcp open " + nome)
        abertas += 1
    elif resposta == "rst":
        print(porta + "/tcp closed")
        fechadas += 1
    else:
        print(porta + "/tcp filtered")
        filtradas += 1
print("open=" + str(abertas) + " closed=" + str(fechadas) + " filtered=" + str(filtradas))
`,
  "bk-cy-4-grepavel": r`k = int(input())
velhos: list[str] = []
for i in range(k):
    velhos.append(input().strip())
n = int(input())
total = 0
for i in range(n):
    linha = input().strip()
    ip = linha.split(" ")[1]
    portas = linha.split("Ports: ")[1].split(", ")
    for item in portas:
        campos = item.split("/")
        if campos[1] == "open":
            saida = ip + " " + campos[0] + "/" + campos[4] + " " + campos[6]
            if campos[6] in velhos:
                saida = saida + " [VELHO]"
            print(saida)
            total += 1
print("abertas: " + str(total))
`,
  "bk-cy-5-varredura": r`limite = int(input())
n = int(input())
ordem: list[str] = []
portas: dict[str, list[str]] = {}
confirmou: list[str] = []
for i in range(n):
    partes = input().split()
    origem = partes[0]
    porta = partes[1]
    flag = partes[2]
    if origem not in portas:
        portas[origem] = []
        ordem.append(origem)
    if flag == "SYN":
        if porta not in portas[origem]:
            portas[origem].append(porta)
    if flag == "ACK" and origem not in confirmou:
        confirmou.append(origem)
achou = False
for origem in ordem:
    if len(portas[origem]) >= limite and origem not in confirmou:
        print("VARREDURA " + origem + " (" + str(len(portas[origem])) + " portas)")
        achou = True
if not achou:
    print("nenhuma")
`,
  "bk-cy-5-arp": r`n = int(input())
tabela: dict[str, str] = {}
alertas = 0
for i in range(n):
    partes = input().split()
    ip = partes[0]
    mac = partes[1]
    if ip not in tabela:
        tabela[ip] = mac
    elif tabela[ip] != mac:
        print("ALERTA " + ip + " " + tabela[ip] + " " + mac)
        alertas += 1
if alertas == 0:
    print("OK")
`,
  "bk-cy-6-espaco": r`velocidade = int(input())
n = int(input())
for i in range(n):
    mascara = input().strip()
    espaco = 1
    j = 0
    while j < len(mascara):
        c = mascara[j]
        if c == "?":
            tipo = mascara[j + 1]
            if tipo == "l" or tipo == "u":
                espaco = espaco * 26
            elif tipo == "d":
                espaco = espaco * 10
            elif tipo == "s":
                espaco = espaco * 33
            else:
                espaco = espaco * 95
            j += 2
        else:
            j += 1
    bits = 0
    x = espaco
    while x > 1:
        x = x // 2
        bits += 1
    segundos = (espaco + velocidade - 1) // velocidade
    print(mascara + " espaco=" + str(espaco) + " bits=" + str(bits) + " tempo=" + str(segundos) + "s")
`,
  "bk-cy-6-dicionario": r`def resumo(texto: str) -> int:
    h = 7
    for c in texto:
        h = (h * 31 + ord(c)) % 1000003
    return h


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
    for p in palavras:
        if resumo(sal + p) == alvo and achada == "-":
            achada = p
    print(usuario + ": " + achada)
`,
  "bk-cy-6-base64": r`T = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"


def codificar(s: str) -> str:
    saida = ""
    i = 0
    while i < len(s):
        resto = len(s) - i
        b0 = ord(s[i])
        b1 = 0
        b2 = 0
        if resto > 1:
            b1 = ord(s[i + 1])
        if resto > 2:
            b2 = ord(s[i + 2])
        v = b0 * 65536 + b1 * 256 + b2
        saida = saida + T[v // 262144 % 64] + T[v // 4096 % 64]
        if resto > 1:
            saida = saida + T[v // 64 % 64]
        else:
            saida = saida + "="
        if resto > 2:
            saida = saida + T[v % 64]
        else:
            saida = saida + "="
        i += 3
    return saida


def decodificar(s: str) -> str:
    saida = ""
    i = 0
    while i < len(s):
        v = 0
        q = 0
        for j in range(4):
            c = s[i + j]
            v = v * 64
            if c != "=":
                v = v + T.find(c)
                q += 1
        saida = saida + chr(v // 65536 % 256)
        if q > 2:
            saida = saida + chr(v // 256 % 256)
        if q > 3:
            saida = saida + chr(v % 256)
        i += 4
    return saida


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
  "bk-cy-7-xss": r`n = int(input())
for i in range(n):
    texto = input()
    texto = texto.replace("&", "&amp;")
    texto = texto.replace("<", "&lt;")
    texto = texto.replace(">", "&gt;")
    texto = texto.replace("\"", "&quot;")
    texto = texto.replace("'", "&#39;")
    print(texto)
`,
  "bk-cy-7-caminho": r`base = input().strip()
n = int(input())
for i in range(n):
    pedido = input().strip()
    pilha: list[str] = []
    for parte in pedido.split("/"):
        if parte == "" or parte == ".":
            continue
        if parte == "..":
            if len(pilha) > 0:
                pilha.pop()
        else:
            pilha.append(parte)
    caminho = "/" + "/".join(pilha)
    if caminho == base or caminho.startswith(base + "/"):
        print("OK " + caminho)
    else:
        print("BLOQUEADO " + caminho)
`,
  "bk-cy-7-sqli": r`def permitido(texto: str) -> bool:
    if len(texto) < 3 or len(texto) > 16:
        return False
    for c in texto:
        letra = c >= "a" and c <= "z"
        digito = c >= "0" and c <= "9"
        if not (letra or digito or c == "_"):
            return False
    return True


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
  "bk-cy-8-cvss": r`def tenths(x: float) -> int:
    i = int(x * 100000 + 0.5)
    if i % 10000 == 0:
        return i // 10000
    return i // 10000 + 1


n = int(input())
for k in range(n):
    vetor = input().strip()
    m: dict[str, str] = {}
    for item in vetor.split("/"):
        par = item.split(":")
        m[par[0]] = par[1]
    av = 0.2
    if m["AV"] == "N":
        av = 0.85
    elif m["AV"] == "A":
        av = 0.62
    elif m["AV"] == "L":
        av = 0.55
    ac = 0.77
    if m["AC"] == "H":
        ac = 0.44
    mudou = m["S"] == "C"
    pr = 0.85
    if m["PR"] == "L":
        pr = 0.62
        if mudou:
            pr = 0.68
    elif m["PR"] == "H":
        pr = 0.27
        if mudou:
            pr = 0.5
    ui = 0.85
    if m["UI"] == "R":
        ui = 0.62
    pesos: dict[str, float] = {"H": 0.56, "L": 0.22, "N": 0.0}
    iss = 1 - (1 - pesos[m["C"]]) * (1 - pesos[m["I"]]) * (1 - pesos[m["A"]])
    if mudou:
        potencia = 1.0
        for j in range(15):
            potencia = potencia * (iss - 0.02)
        impacto = 7.52 * (iss - 0.029) - 3.25 * potencia
    else:
        impacto = 6.42 * iss
    explorar = 8.22 * av * ac * pr * ui
    nota = 0
    if impacto > 0:
        soma = impacto + explorar
        if mudou:
            soma = 1.08 * soma
        if soma > 10:
            soma = 10.0
        nota = tenths(soma)
    texto = str(nota // 10) + "." + str(nota % 10)
    if nota == 0:
        gravidade = "NENHUMA"
    elif nota < 40:
        gravidade = "BAIXA"
    elif nota < 70:
        gravidade = "MEDIA"
    elif nota < 90:
        gravidade = "ALTA"
    else:
        gravidade = "CRITICA"
    print(texto + " " + gravidade)
`,
  "bk-cy-9-url": r`n = int(input())
for i in range(n):
    url = input().strip()
    pontos = 0
    resto = url
    if url.startswith("http://"):
        pontos += 1
        resto = url[7:]
    elif url.startswith("https://"):
        resto = url[8:]
    host = resto.split("/")[0]
    if "@" in url:
        pontos += 2
    so_numeros = True
    for c in host:
        if not (c == "." or (c >= "0" and c <= "9")):
            so_numeros = False
    if so_numeros:
        pontos += 2
    if host.count(".") >= 4:
        pontos += 1
    ultimo = host.split(".")[len(host.split(".")) - 1]
    if ultimo == "xyz" or ultimo == "top" or ultimo == "zip" or ultimo == "click":
        pontos += 2
    if "xn--" in host:
        pontos += 2
    if pontos >= 4:
        veredito = "PHISHING"
    elif pontos >= 2:
        veredito = "SUSPEITA"
    else:
        veredito = "OK"
    print(str(pontos) + " " + veredito)
`,
  "bk-cy-10-fail2ban": r`limite = int(input())
janela = int(input())
n = int(input())
falhas: dict[str, list[int]] = {}
banidos: list[str] = []
for i in range(n):
    partes = input().split()
    t = int(partes[0])
    ip = partes[1]
    resultado = partes[2]
    if ip in banidos:
        continue
    if resultado == "fail":
        if ip not in falhas:
            falhas[ip] = []
        falhas[ip].append(t)
        recentes = 0
        for antes in falhas[ip]:
            if t - antes <= janela:
                recentes += 1
        if recentes >= limite:
            banidos.append(ip)
            print("BAN " + ip + " em " + str(t))
print("banidos: " + str(len(banidos)))
`,
  "bk-cy-10-firewall": r`def numero(texto: str) -> int:
    p = texto.split(".")
    return int(p[0]) * 16777216 + int(p[1]) * 65536 + int(p[2]) * 256 + int(p[3])


def casa_rede(ip: str, rede: str) -> bool:
    if rede == "*":
        return True
    prefixo = int(rede.split("/")[1])
    bloco = 1
    for j in range(32 - prefixo):
        bloco = bloco * 2
    base = numero(rede.split("/")[0]) // bloco * bloco
    valor = numero(ip)
    return valor >= base and valor < base + bloco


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
    achou = False
    for k in range(r):
        if achou:
            continue
        if protos[k] == proto and (portas[k] == "*" or portas[k] == porta) and casa_rede(ip, redes[k]):
            decisao = acoes[k]
            achou = True
    print(decisao)
`,
};

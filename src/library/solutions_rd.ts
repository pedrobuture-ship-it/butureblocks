const r = String.raw;

export const RD_SOLUTIONS: Record<string, string> = {
  "bk-rd-1-transferencia": r`n = int(input())
for i in range(n):
    partes = input().split()
    mb = int(partes[0])
    mbps = int(partes[1])
    bits = mb * 8
    segundos = (bits + mbps - 1) // mbps
    print(segundos, "s")
`,
  "bk-rd-2-encapsular": r`dados = input().strip()
k = int(input())
nomes: list[str] = []
for i in range(k):
    nomes.append(input().strip())
pacote = dados
for nome in nomes:
    pacote = nome + "[" + pacote + "]"
print(pacote)
ordem: list[str] = []
for i in range(k):
    ordem.append(nomes[k - 1 - i])
print(" > ".join(ordem))
`,
  "bk-rd-3-cidr": r`def pontos(x: int) -> str:
    a = x // 16777216 % 256
    b = x // 65536 % 256
    c = x // 256 % 256
    d = x % 256
    return str(a) + "." + str(b) + "." + str(c) + "." + str(d)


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
    rede = ip // bloco * bloco
    broadcast = rede + bloco - 1
    print("rede=" + pontos(rede), "broadcast=" + pontos(broadcast), "hosts=" + str(bloco - 2))
`,
  "bk-rd-4-switch": r`n = int(input())
tabela: dict[str, int] = {}
for i in range(n):
    partes = input().split()
    origem = partes[0]
    destino = partes[1]
    porta = int(partes[2])
    tabela[origem] = porta
    if destino != "FF" and destino in tabela:
        if tabela[destino] == porta:
            print("descarta")
        else:
            print("encaminha para porta", tabela[destino])
    else:
        print("inunda")
`,
  "bk-rd-5-pacotes": r`k = int(input())
n = int(input())
textos: list[str] = []
chegou: list[bool] = []
for i in range(k):
    textos.append("")
    chegou.append(False)
for i in range(n):
    partes = input().split()
    seq = int(partes[0])
    if not chegou[seq - 1]:
        chegou[seq - 1] = True
        textos[seq - 1] = partes[1]
recebidos: list[str] = []
faltam: list[str] = []
for i in range(k):
    if chegou[i]:
        recebidos.append(textos[i])
    else:
        faltam.append(str(i + 1))
print("mensagem: " + " ".join(recebidos))
if len(faltam) > 0:
    print("faltam: " + " ".join(faltam))
else:
    print("completo")
`,
  "bk-rd-6-resolver": r`n = int(input())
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
    if nome in expira and tempo < expira[nome]:
        print(nome, "->", ips[nome], "(cache)")
    elif nome in ips:
        expira[nome] = tempo + ttls[nome]
        print(nome, "->", ips[nome], "(resolvido)")
    else:
        print(nome, "-> NXDOMAIN")
`,
  "bk-rd-7-regras": r`n = int(input())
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
    decidiu = False
    for j in range(n):
        if decidiu:
            continue
        if protos[j] == pacote[0] and (portas[j] == "any" or portas[j] == pacote[1]):
            decisao = acoes[j]
            decidiu = True
    print(decisao)
`,
  "bk-rd-8-ping": r`n = int(input())
rtts: list[int] = []
for i in range(n):
    valor = input().strip()
    if valor != "-":
        rtts.append(int(valor))
recebidos = len(rtts)
perda = (n - recebidos) * 100 // n
print("enviados=" + str(n), "recebidos=" + str(recebidos), "perda=" + str(perda) + "%")
if recebidos > 0:
    print("min=" + str(min(rtts)), "media=" + str(sum(rtts) // recebidos), "max=" + str(max(rtts)))
else:
    print("sem resposta")
`,
};

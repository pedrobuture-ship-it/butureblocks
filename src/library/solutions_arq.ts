const r = String.raw;

export const ARQ_SOLUTIONS: Record<string, string> = {
  "bk-arq-1-url": r`n = int(input())
for i in range(n):
    url = input().strip()
    esquema = url.split("://")[0]
    resto = url.split("://")[1]
    query = "-"
    if "?" in resto:
        query = resto.split("?")[1]
        resto = resto.split("?")[0]
    caminho = "/"
    if "/" in resto:
        pos = resto.find("/")
        caminho = resto[pos:]
        resto = resto[:pos]
    porta = "80"
    if esquema == "https":
        porta = "443"
    host = resto
    if ":" in resto:
        host = resto.split(":")[0]
        porta = resto.split(":")[1]
    print("esquema=" + esquema, "host=" + host, "porta=" + porta, "caminho=" + caminho, "query=" + query)
`,
  "bk-arq-2-servidor": r`n = int(input())
for i in range(n):
    pedido = input().split()
    metodo = pedido[0]
    caminho = pedido[1]
    status = 200
    if caminho != "/" and caminho != "/usuarios":
        status = 404
    elif metodo == "GET":
        status = 200
    elif metodo == "POST" and caminho == "/usuarios":
        status = 201
    else:
        status = 405
    print(metodo, caminho, "->", status)
`,
  "bk-arq-3-rotas": r`n = int(input())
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
    achou = False
    for j in range(n):
        if achou:
            continue
        if metodos[j] != pedido[0]:
            continue
        a = padroes[j].split("/")
        b = pedido[1].split("/")
        if len(a) != len(b):
            continue
        ok = True
        params = []
        for k in range(len(a)):
            if a[k].startswith(":"):
                params.append(a[k][1:] + "=" + b[k])
            elif a[k] != b[k]:
                ok = False
        if ok:
            achou = True
            linha = nomes[j]
            for q in params:
                linha += " " + q
            print(linha)
    if not achou:
        print("404")
`,
  "bk-arq-4-template": r`modelo = input()
k = int(input())
for i in range(k):
    partes = input().split()
    chave = partes[0]
    valor = partes[1]
    modelo = modelo.replace("{{" + chave + "}}", valor)
print(modelo)
`,
  "bk-arq-5-validar": r`n = int(input())
for i in range(n):
    partes = input().split()
    nome = partes[0]
    idade = partes[1]
    email = partes[2]
    erros = []
    if nome == "-":
        erros.append("nome")
    ok_idade = idade.isdigit() and int(idade) <= 130
    if not ok_idade:
        erros.append("idade")
    ok_email = False
    if "@" in email:
        depois = email.split("@")[1]
        if "." in depois:
            ok_email = True
    if not ok_email:
        erros.append("email")
    if len(erros) == 0:
        print("ok")
    else:
        print("erro: " + ",".join(erros))
`,
  "bk-arq-6-migrar": r`n = int(input())
nomes = []
for i in range(n):
    nomes.append(input().strip())
versao = 0
m = int(input())
for i in range(m):
    cmd = input().strip()
    if cmd == "up":
        if versao < n:
            print("aplicada", nomes[versao])
            versao += 1
        else:
            print("nada para aplicar")
    elif cmd == "down":
        if versao > 0:
            print("revertida", nomes[versao - 1])
            versao -= 1
        else:
            print("nada para desfazer")
    else:
        print("versao", versao)
`,
  "bk-arq-7-senha": r`n = int(input())
for i in range(n):
    senha = input().strip()
    tem_num = False
    tem_up = False
    tem_low = False
    for c in senha:
        if c.isdigit():
            tem_num = True
        if c.isalpha() and c == c.upper():
            tem_up = True
        if c.isalpha() and c == c.lower():
            tem_low = True
    problemas = []
    if len(senha) < 8:
        problemas.append("curta")
    if not tem_num:
        problemas.append("sem_numero")
    if not tem_up:
        problemas.append("sem_maiuscula")
    if not tem_low:
        problemas.append("sem_minuscula")
    if len(problemas) == 0:
        print("forte")
    else:
        print("fraca: " + ",".join(problemas))
`,
  "bk-arq-8-cache": r`cap = int(input())
n = int(input())
chaves = []
valores = []
for i in range(n):
    p = input().split()
    if p[0] == "PUT":
        if p[1] in chaves:
            pos = chaves.index(p[1])
            chaves.pop(pos)
            valores.pop(pos)
        elif len(chaves) == cap:
            chaves.pop(0)
            valores.pop(0)
        chaves.append(p[1])
        valores.append(p[2])
    else:
        if p[1] in chaves:
            pos = chaves.index(p[1])
            v = valores[pos]
            chaves.pop(pos)
            valores.pop(pos)
            chaves.append(p[1])
            valores.append(v)
            print("hit", v)
        else:
            print("miss")
`,
};

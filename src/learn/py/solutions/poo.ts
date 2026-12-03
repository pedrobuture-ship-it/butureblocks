import { r } from "../h";

export const SOL: Record<string, string> = {
  "py-p-ponto": r`class Ponto:
    def __init__(self, x: float, y: float):
        self.x = x
        self.y = y

    def distancia(self, outro):
        dx = self.x - outro.x
        dy = self.y - outro.y
        return (dx ** 2 + dy ** 2) ** 0.5


x1, y1, x2, y2 = map(float, input().split())
a = Ponto(x1, y1)
b = Ponto(x2, y2)
print(f"{a.distancia(b):.2f}")
`,
  "py-p-conta": r`class Conta:
    def __init__(self):
        self.saldo = 0

    def depositar(self, valor: int):
        self.saldo += valor

    def sacar(self, valor: int):
        if valor > self.saldo:
            return False
        self.saldo -= valor
        return True


c = Conta()
recusados = 0
n = int(input())
for _ in range(n):
    op, v = input().split()
    valor = int(v)
    if op == "D":
        c.depositar(valor)
    else:
        if not c.sacar(valor):
            recusados += 1
print(f"saldo={c.saldo} recusados={recusados}")
`,
  "py-p-agenda": r`class Contato:
    def __init__(self, nome: str, telefone: str):
        self.nome = nome
        self.telefone = telefone


def buscar(agenda: list[Contato], nome: str) -> Contato | None:
    for c in agenda:
        if c.nome == nome:
            return c
    return None


agenda: list[Contato] = []
n = int(input())
for _ in range(n):
    nome, tel = input().split()
    agenda.append(Contato(nome, tel))
q = int(input())
for _ in range(q):
    nome = input()
    achado = buscar(agenda, nome)
    if achado is None:
        print("nao encontrado")
    else:
        print(achado.telefone)
`,
  "py-p-fracao": r`import math


class Fracao:
    def __init__(self, num: int, den: int):
        g = math.gcd(num, den)
        self.num = num // g
        self.den = den // g

    def __str__(self):
        return f"{self.num}/{self.den}"

    def __add__(self, outra):
        return Fracao(self.num * outra.den + outra.num * self.den, self.den * outra.den)

    def __mul__(self, outra):
        return Fracao(self.num * outra.num, self.den * outra.den)


a, b, c, d = map(int, input().split())
x = Fracao(a, b)
y = Fracao(c, d)
print(x + y)
print(x * y)
`,
  "py-p-ranking": r`class Aluno:
    def __init__(self, nome: str, nota: int):
        self.nome = nome
        self.nota = nota

    def __str__(self):
        return f"{self.nome}: {self.nota}"

    def __lt__(self, outro):
        if self.nota != outro.nota:
            return self.nota > outro.nota
        return self.nome < outro.nome


alunos: list[Aluno] = []
n = int(input())
for _ in range(n):
    nome, nota = input().split()
    alunos.append(Aluno(nome, int(nota)))
for a in sorted(alunos):
    print(a)
`,
  "py-p-termometro": r`class Termometro:
    def __init__(self):
        self._c = 0.0

    @property
    def celsius(self):
        return self._c

    @celsius.setter
    def celsius(self, valor: float):
        self._c = valor

    @property
    def fahrenheit(self):
        return self._c * 9 / 5 + 32


t = Termometro()
n = int(input())
for _ in range(n):
    op, v = input().split()
    x = float(v)
    if op == "C":
        t.celsius = x
    else:
        t.celsius = (x - 32) * 5 / 9
    print(f"celsius={t.celsius:.1f} fahrenheit={t.fahrenheit:.1f}")
`,
  "py-p-pilha-limite": r`class Pilha:
    def __init__(self, cap: int):
        self.cap = cap
        self.itens: list[int] = []

    def empilhar(self, x: int):
        if len(self.itens) >= self.cap:
            return False
        self.itens.append(x)
        return True

    def desempilhar(self):
        if len(self.itens) == 0:
            return -1
        return self.itens.pop()

    @property
    def tamanho(self):
        return len(self.itens)


cap = int(input())
n = int(input())
p = Pilha(cap)
for _ in range(n):
    partes = input().split()
    if partes[0] == "push":
        if p.empilhar(int(partes[1])):
            print("ok")
        else:
            print("cheia")
    else:
        print(p.desempilhar())
print(f"tamanho={p.tamanho}")
`,
  "py-p-lista-ligada": r`class No:
    def __init__(self, valor: int):
        self.valor = valor
        self.prox: No | None = None


class Lista:
    def __init__(self):
        self.inicio: No | None = None

    def adicionar_no_fim(self, valor: int):
        novo = No(valor)
        if self.inicio is None:
            self.inicio = novo
            return
        atual = self.inicio
        while atual.prox is not None:
            atual = atual.prox
        atual.prox = novo

    def inverter(self):
        anterior: No | None = None
        atual = self.inicio
        while atual is not None:
            seguinte = atual.prox
            atual.prox = anterior
            anterior = atual
            atual = seguinte
        self.inicio = anterior

    def mostrar(self):
        partes: list[str] = []
        atual = self.inicio
        while atual is not None:
            partes.append(str(atual.valor))
            atual = atual.prox
        print(" ".join(partes))


n = int(input())
lista = Lista()
for v in map(int, input().split()):
    lista.adicionar_no_fim(v)
lista.mostrar()
lista.inverter()
lista.mostrar()
`,
  "py-p-bst": r`class NoBST:
    def __init__(self, chave: int):
        self.chave = chave
        self.esq: NoBST | None = None
        self.dir: NoBST | None = None


def inserir(no: NoBST | None, chave: int) -> NoBST:
    if no is None:
        return NoBST(chave)
    if chave < no.chave:
        no.esq = inserir(no.esq, chave)
    else:
        no.dir = inserir(no.dir, chave)
    return no


def buscar(no: NoBST | None, chave: int) -> bool:
    if no is None:
        return False
    if chave == no.chave:
        return True
    if chave < no.chave:
        return buscar(no.esq, chave)
    return buscar(no.dir, chave)


def altura(no: NoBST | None) -> int:
    if no is None:
        return 0
    return 1 + max(altura(no.esq), altura(no.dir))


def em_ordem(no: NoBST | None, saida: list[int]):
    if no is None:
        return
    em_ordem(no.esq, saida)
    saida.append(no.chave)
    em_ordem(no.dir, saida)


n = int(input())
raiz: NoBST | None = None
for k in map(int, input().split()):
    raiz = inserir(raiz, k)
saida: list[int] = []
em_ordem(raiz, saida)
print(" ".join(map(str, saida)))
print(altura(raiz))
q = int(input())
for _ in range(q):
    k = int(input())
    print("sim" if buscar(raiz, k) else "nao")
`,
  "py-p-formas": r`class Forma:
    def area(self):
        raise NotImplementedError


class Retangulo(Forma):
    def __init__(self, l: float, a: float):
        self.l = l
        self.a = a

    def area(self):
        return self.l * self.a


class Quadrado(Retangulo):
    def __init__(self, l: float):
        super().__init__(l, l)


class Circulo(Forma):
    def __init__(self, r: float):
        self.r = r

    def area(self):
        return 3.14159 * self.r ** 2


formas: list[Forma] = []
n = int(input())
for _ in range(n):
    p = input().split()
    if p[0] == "R":
        formas.append(Retangulo(float(p[1]), float(p[2])))
    elif p[0] == "Q":
        formas.append(Quadrado(float(p[1])))
    else:
        formas.append(Circulo(float(p[1])))
total = 0.0
for f in formas:
    print(f"{f.area():.2f}")
    total += f.area()
print(f"total={total:.2f}")
`,
  "py-p-funcionarios": r`class Funcionario:
    def __init__(self, nome: str, base: int):
        self.nome = nome
        self.base = base

    def salario(self):
        return self.base


class Gerente(Funcionario):
    def salario(self):
        return super().salario() + 1000


class Vendedor(Funcionario):
    def __init__(self, nome: str, base: int, vendas: int):
        super().__init__(nome, base)
        self.vendas = vendas

    def salario(self):
        return self.base + self.vendas // 10


equipe: list[Funcionario] = []
n = int(input())
for _ in range(n):
    p = input().split()
    if p[0] == "F":
        equipe.append(Funcionario(p[1], int(p[2])))
    elif p[0] == "G":
        equipe.append(Gerente(p[1], int(p[2])))
    else:
        equipe.append(Vendedor(p[1], int(p[2]), int(p[3])))
melhor = equipe[0]
for f in equipe:
    print(f"{f.nome}: {f.salario()}")
    if f.salario() > melhor.salario():
        melhor = f
print(melhor.nome)
`,
  "py-p-lab-bst": r`class No:
    def __init__(self, chave: int):
        self.chave = chave
        self.esq: No | None = None
        self.dir: No | None = None


ops = 0
raiz: No | None = None
n = int(input())
x = 12345
for i in range(1, n + 1):
    x = (x * 1103515245 + 12345) % 2147483648
    chave = x
    if raiz is None:
        raiz = No(chave)
        continue
    atual = raiz
    while True:
        ops += 1
        if chave < atual.chave:
            if atual.esq is None:
                atual.esq = No(chave)
                break
            atual = atual.esq
        else:
            if atual.dir is None:
                atual.dir = No(chave)
                break
            atual = atual.dir
print(ops)
`,
  "py-p-banco": r`class Conta:
    def __init__(self, numero: int, titular: str):
        self.numero = numero
        self.titular = titular
        self.saldo = 0


class Banco:
    def __init__(self):
        self.contas: list[Conta] = []

    def buscar(self, numero: int) -> Conta | None:
        for c in self.contas:
            if c.numero == numero:
                return c
        return None


banco = Banco()
n = int(input())
for _ in range(n):
    p = input().split()
    cmd = p[0]
    if cmd == "abrir":
        banco.contas.append(Conta(int(p[1]), p[2]))
    elif cmd == "depositar":
        c = banco.buscar(int(p[1]))
        if c is None:
            print("erro")
        else:
            c.saldo += int(p[2])
    elif cmd == "transferir":
        o = banco.buscar(int(p[1]))
        d = banco.buscar(int(p[2]))
        v = int(p[3])
        if o is None or d is None or o.saldo < v:
            print("erro")
        else:
            o.saldo -= v
            d.saldo += v
    else:
        c = banco.buscar(int(p[1]))
        if c is None:
            print("erro")
        else:
            print(f"{c.titular}: {c.saldo}")
`,
  "py-p-batalha": r`class Personagem:
    def __init__(self, nome: str, vida: int, forca: int):
        self.nome = nome
        self.vida = vida
        self.forca = forca

    def dano(self):
        return self.forca

    def atacar(self, alvo: "Personagem"):
        alvo.vida = max(0, alvo.vida - self.dano())


class Guerreiro(Personagem):
    def dano(self):
        return self.forca + 2


class Mago(Personagem):
    def dano(self):
        return self.forca * 2


def ler() -> Personagem:
    t, nome, vida, forca = input().split()
    if t == "G":
        return Guerreiro(nome, int(vida), int(forca))
    return Mago(nome, int(vida), int(forca))


a = ler()
b = ler()
while a.vida > 0 and b.vida > 0:
    a.atacar(b)
    if b.vida > 0:
        b.atacar(a)
    print(a.nome, a.vida, b.nome, b.vida)
if a.vida > 0:
    print(f"vencedor: {a.nome}")
else:
    print(f"vencedor: {b.nome}")
`,
};

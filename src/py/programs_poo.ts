import type { Sample } from "./programs";

/** Programas de orientação a objetos: a saída do CPython e a do caminho Python → C → GCC precisam ser idênticas. */
export const POO_SAMPLES: Sample[] = [
  {
    name: "classes basicas",
    src: `class Pessoa:
    def __init__(self, nome, idade):
        self.nome = nome
        self.idade = idade

    def aniversario(self):
        self.idade += 1

    def apresentar(self):
        return f"{self.nome}, {self.idade} anos"


p = Pessoa("Ana", 30)
p.aniversario()
print(p.apresentar())
print(p.idade)
amigos = [Pessoa("Bia", 20), Pessoa("Caio", 25)]
for a in amigos:
    a.aniversario()
    print(a.apresentar())
total = 0
for a in amigos:
    total += a.idade
print(total)
`,
  },
  {
    name: "lista ligada e None",
    src: `from typing import Optional


class No:
    def __init__(self, valor: int):
        self.valor = valor
        self.prox: Optional[No] = None


class Lista:
    def __init__(self):
        self.inicio: No | None = None
        self.tamanho = 0

    def adicionar(self, valor: int) -> None:
        novo = No(valor)
        if self.inicio is None:
            self.inicio = novo
        else:
            atual = self.inicio
            while atual.prox is not None:
                atual = atual.prox
            atual.prox = novo
        self.tamanho += 1

    def soma(self) -> int:
        total = 0
        atual = self.inicio
        while atual:
            total += atual.valor
            atual = atual.prox
        return total

    def mostrar(self):
        atual = self.inicio
        saida = []
        while atual is not None:
            saida.append(str(atual.valor))
            atual = atual.prox
        print(" -> ".join(saida))


l = Lista()
for i in range(1, 6):
    l.adicionar(i * i)
l.mostrar()
print(l.soma(), l.tamanho)
x: No | None = None
print(x is None)
n = No(3)
print(n.prox is None)
`,
  },
  {
    name: "contas e objetos",
    src: `class Conta:
    def __init__(self, titular: str, saldo: float = 0.0):
        self.titular = titular
        self.saldo = saldo
        self.historico: list[str] = []

    def depositar(self, valor):
        if valor <= 0:
            return False
        self.saldo += valor
        self.historico.append(f"+{valor}")
        return True

    def sacar(self, valor):
        if valor > self.saldo:
            self.historico.append("recusado")
            return False
        self.saldo -= valor
        self.historico.append(f"-{valor}")
        return True

    def maior(self, outra):
        if self.saldo >= outra.saldo:
            return self
        return outra


class Vazia:
    def oi(self):
        print("oi")


def transferir(origem, destino, valor):
    if origem.sacar(valor):
        destino.depositar(valor)
        return True
    return False


a = Conta("Ana", 100.0)
b = Conta("Bia")
print(transferir(a, b, 30.0))
print(transferir(a, b, 300.0))
print(a.saldo, b.saldo)
print(a.historico, b.historico)
m = a.maior(b)
print(m.titular)
print(a == b, a == a, a is m)
contas = {"a": a, "b": b}
contas["c"] = Conta(titular="Caio", saldo=5)
tot = 0.0
for k in sorted(contas):
    tot += contas[k].saldo
print(tot, len(contas))
v = Vazia()
v.oi()
lista = [a, b]
lista.append(Conta("Dani", 1.5))
print(len(lista), lista[2].titular)
melhor = lista[0]
for c in lista:
    if c.saldo > melhor.saldo:
        melhor = c
print(melhor.titular)
`,
  },
  {
    name: "metodos especiais e operadores",
    src: `class Ponto:
    def __init__(self, x: float, y: float):
        self.x = x
        self.y = y

    def __str__(self):
        return f"({self.x}, {self.y})"

    def __repr__(self):
        return f"Ponto({self.x}, {self.y})"

    def __eq__(self, outro):
        return self.x == outro.x and self.y == outro.y

    def __lt__(self, outro):
        return (self.x, self.y) < (outro.x, outro.y)

    def __add__(self, outro):
        return Ponto(self.x + outro.x, self.y + outro.y)

    def __sub__(self, outro):
        return Ponto(self.x - outro.x, self.y - outro.y)

    def __mul__(self, k):
        return Ponto(self.x * k, self.y * k)

    def __neg__(self):
        return Ponto(-self.x, -self.y)

    def __len__(self):
        return 2

    def __bool__(self):
        return self.x != 0 or self.y != 0

    def __getitem__(self, i):
        if i == 0:
            return self.x
        return self.y


a = Ponto(1.0, 2.0)
b = Ponto(3.0, 1.5)
print(a)
print(a + b, a - b, a * 3, -a)
print(repr(a), str(b))
print(f"{a} e {b!r}")
print(a == Ponto(1.0, 2.0), a == b, a != b)
print(a < b, a > b)
pts = [b, a, Ponto(0.5, 9.0)]
print(pts)
pts.sort()
print(pts)
print(sorted(pts, reverse=True))
print(min(pts), max(pts))
print(len(a), bool(Ponto(0.0, 0.0)), a[0], a[1])
print(a in pts, Ponto(7.0, 7.0) in pts)
if Ponto(0.0, 0.0):
    print("zero verdadeiro")
else:
    print("zero falso")
print(pts.index(Ponto(1.0, 2.0)))
`,
  },
  {
    name: "heranca e polimorfismo",
    src: `class Animal:
    def __init__(self, nome: str):
        self.nome = nome

    def som(self):
        raise NotImplementedError

    def apresentar(self):
        return f"{self.nome} diz {self.som()}"

    def __str__(self):
        return f"{type(self).__name__}({self.nome})"


class Cachorro(Animal):
    def som(self):
        return "Au!"


class Gato(Animal):
    def __init__(self, nome: str, vidas: int = 7):
        super().__init__(nome)
        self.vidas = vidas

    def som(self):
        return "Miau"

    def apresentar(self):
        base = super().apresentar()
        return f"{base} ({self.vidas} vidas)"


class Filhote(Cachorro):
    def som(self):
        return "au"


bichos = [Cachorro("Rex"), Gato("Mia"), Filhote("Bob")]
for b in bichos:
    print(b.apresentar())
    print(b)
print(isinstance(bichos[0], Animal), isinstance(bichos[1], Cachorro), isinstance(bichos[2], Cachorro))
g = Gato("Tom", 9)
print(g.vidas, g.nome, g.som())
def falar(a: Animal):
    print(a.som())
falar(g)
falar(Filhote("x"))
total = 0
for b in bichos:
    if isinstance(b, Gato):
        total += b.vidas
print(total)
`,
  },
  {
    name: "propriedades, dataclass e atributos de classe",
    src: `from dataclasses import dataclass, field


class Contador:
    total = 0
    PASSO = 2

    def __init__(self, nome: str):
        self.nome = nome
        Contador.total += 1

    @staticmethod
    def dobro(x: int) -> int:
        return x * 2

    @classmethod
    def com_nome(cls, nome: str):
        return cls(nome + "!")

    @classmethod
    def quantos(cls) -> int:
        return cls.total


class Conta:
    def __init__(self, saldo: float):
        self._saldo = saldo

    @property
    def saldo(self):
        return self._saldo

    @saldo.setter
    def saldo(self, valor):
        if valor < 0:
            raise ValueError("saldo negativo")
        self._saldo = valor

    @property
    def dobro(self):
        return self._saldo * 2


@dataclass
class Ponto:
    x: int
    y: int = 0

    def soma(self):
        return self.x + self.y


@dataclass(frozen=True)
class Cor:
    r: int
    g: int
    b: int


@dataclass(order=True)
class Versao:
    maior: int
    menor: int


@dataclass
class Turma:
    nome: str
    alunos: list[str] = field(default_factory=list)

    def __repr__(self):
        return "Turma"


a = Contador("a")
b = Contador.com_nome("b")
print(Contador.total, Contador.quantos(), Contador.dobro(4), a.dobro(5), b.nome, Contador.PASSO)
c = Conta(10.0)
c.saldo = 25.5
c.saldo += 4.5
print(c.saldo, c.dobro)
p = Ponto(1, 2)
q = Ponto(1)
print(p, q, p == q, p == Ponto(1, 2), p.soma())
q.y = 2
print(p == q)
cores = {Cor(1, 2, 3): "rgb", Cor(0, 0, 0): "preto"}
print(cores[Cor(1, 2, 3)], len(cores), Cor(1, 2, 3) == Cor(1, 2, 3))
vs = [Versao(1, 2), Versao(0, 9), Versao(1, 0)]
print(sorted(vs), Versao(1, 2) < Versao(2, 0), max(vs))
t = Turma("A")
t.alunos.append("zé")
print(t.nome, t.alunos)
`,
  },
];

export const POO_FAILING: Sample[] = [
  { name: "None sem atributo", src: "class No:\n    def __init__(self):\n        self.v = 1\n        self.prox: No | None = None\n\nn = No()\nprint(n.prox.v)\n" },
  { name: "setter com erro", src: "class C:\n    def __init__(self):\n        self._v = 1\n\n    @property\n    def v(self):\n        return self._v\n\n    @v.setter\n    def v(self, x):\n        if x < 0:\n            raise ValueError(\"neg\")\n        self._v = x\n\nc = C()\nc.v = -1\n" },
];

import { choice, lesson, mod, num, prog, quiz, r } from "../h";

export const primeiras = mod("py-p-primeiras", ["Primeiras classes", "First classes"], [
  lesson(
    "py-p-l-objeto",
    ["O que é um objeto?", "What is an object?"],
    [
      r`
Até aqui você guardou dados em variáveis e listas, e escreveu funções separadas para usá-los. Um **objeto** junta as duas coisas: **dados** (os *campos*) e **comportamento** (os *métodos*).

¦¦¦python
class Ponto:
    def __init__(self, x: float, y: float):
        self.x = x
        self.y = y

    def distancia_da_origem(self):
        return (self.x ** 2 + self.y ** 2) ** 0.5


p = Ponto(3.0, 4.0)
print(p.x, p.y)
print(p.distancia_da_origem())
¦¦¦

- ¦class Ponto¦ descreve **como** são os pontos (a "forma do bolo").
- ¦Ponto(3.0, 4.0)¦ **cria** um objeto (um bolo). Cada objeto tem os seus próprios ¦x¦ e ¦y¦.
- ¦__init__¦ roda uma vez, na criação, e prepara os campos.
- ¦p.distancia_da_origem()¦ chama um método **daquele** objeto.

## O que o ButureBlocks faz

Cada classe vira uma ¦struct¦ do C e cada objeto, um bloco de memória com os campos. Abra o painel "C gerado" para ver ¦struct Ponto¦ e a função ¦Ponto_new¦.

## Regras deste modo

Os campos nascem no ¦__init__¦ (em C a ¦struct¦ tem campos fixos) e cada campo guarda **um tipo só**.
`,
      r`
So far you stored data in variables and lists, and wrote separate functions to use them. An **object** joins both: **data** (the *fields*) and **behavior** (the *methods*).

¦¦¦python
class Point:
    def __init__(self, x: float, y: float):
        self.x = x
        self.y = y

    def distance_from_origin(self):
        return (self.x ** 2 + self.y ** 2) ** 0.5


p = Point(3.0, 4.0)
print(p.x, p.y)
print(p.distance_from_origin())
¦¦¦

- ¦class Point¦ describes **what** points look like (the "cake mold").
- ¦Point(3.0, 4.0)¦ **creates** an object (a cake). Each object has its own ¦x¦ and ¦y¦.
- ¦__init__¦ runs once, at creation, and sets up the fields.
- ¦p.distance_from_origin()¦ calls a method **of that** object.

## What ButureBlocks does

Each class becomes a C ¦struct¦ and each object a block of memory with the fields. Open the "Generated C" panel to see ¦struct Point¦ and the ¦Point_new¦ function.

## Rules in this mode

Fields are created in ¦__init__¦ (in C the ¦struct¦ has fixed fields) and each field holds **one type only**.
`,
    ],
  ),
  lesson(
    "py-p-l-self",
    ["self não é mágica", "self is not magic"],
    [
      r`
¦p.dobrar()¦ é só um jeito bonito de escrever ¦Ponto_dobrar(p)¦: o objeto antes do ponto vira o **primeiro argumento**, e dentro do método ele se chama ¦self¦.

¦¦¦python
class Contador:
    def __init__(self):
        self.valor = 0

    def somar(self, n: int):
        self.valor += n


c = Contador()
c.somar(5)
c.somar(2)
print(c.valor)
¦¦¦

No C gerado: ¦void Contador_somar(Contador *self, long long n)¦ e a chamada ¦Contador_somar(c, 5)¦. O ¦self¦ é um **ponteiro** para o objeto: alterar ¦self.valor¦ altera o objeto de quem chamou.

Dois objetos da mesma classe têm campos **separados**: ¦a.somar(1)¦ não muda o ¦b¦.
`,
      r`
¦p.double()¦ is just a pretty way to write ¦Point_double(p)¦: the object before the dot becomes the **first argument**, and inside the method it is called ¦self¦.

¦¦¦python
class Counter:
    def __init__(self):
        self.value = 0

    def add(self, n: int):
        self.value += n


c = Counter()
c.add(5)
c.add(2)
print(c.value)
¦¦¦

In the generated C: ¦void Counter_add(Counter *self, long long n)¦ and the call ¦Counter_add(c, 5)¦. ¦self¦ is a **pointer** to the object: changing ¦self.value¦ changes the caller's object.

Two objects of the same class have **separate** fields: ¦a.add(1)¦ does not change ¦b¦.
`,
    ],
  ),
  prog(
    "py-p-ponto",
    ["Distância entre pontos", "Distance between points"],
    40,
    [r`Leia quatro números ¦x1 y1 x2 y2¦ (reais) numa linha. Crie a classe ¦Ponto¦ (campos ¦x¦ e ¦y¦) com o método ¦distancia(self, outro)¦ e mostre a distância entre os dois pontos com 2 casas decimais.`, r`Read four real numbers ¦x1 y1 x2 y2¦ on one line. Create the class ¦Ponto¦ (fields ¦x¦ and ¦y¦) with the method ¦distancia(self, outro)¦ and print the distance between the two points with 2 decimal places.`],
    ["A distância é a raiz de (dx² + dy²): use ** 0.5.", "The distance is the square root of (dx² + dy²): use ** 0.5."],
    [r`class Ponto:
    def __init__(self, x: float, y: float):
        self.x = x
        self.y = y

    def distancia(self, outro):
        # calcule dx e dy
        return 0.0


x1, y1, x2, y2 = map(float, input().split())
a = Ponto(x1, y1)
b = Ponto(x2, y2)
print(f"{a.distancia(b):.2f}")
`, r`class Ponto:
    def __init__(self, x: float, y: float):
        self.x = x
        self.y = y

    def distancia(self, outro):
        # compute dx and dy
        return 0.0


x1, y1, x2, y2 = map(float, input().split())
a = Ponto(x1, y1)
b = Ponto(x2, y2)
print(f"{a.distancia(b):.2f}")
`],
    ["0 0 3 4\n", "1.5 2.5 1.5 2.5\n", "-1 -1 2 3\n", "10 0 0 10\n"],
  ),
  prog(
    "py-p-conta",
    ["Conta bancária", "Bank account"],
    55,
    [r`Crie a classe ¦Conta¦ com o campo ¦saldo¦ (começa em 0) e os métodos ¦depositar(valor)¦ e ¦sacar(valor)¦. O saque só acontece se houver saldo; senão o saldo não muda.\n\nLeia ¦n¦ e depois ¦n¦ linhas ¦D valor¦ (depósito) ou ¦S valor¦ (saque). No fim mostre o saldo e quantos saques foram recusados: ¦saldo=... recusados=...¦.`, r`Create the class ¦Conta¦ with the field ¦saldo¦ (starts at 0) and the methods ¦depositar(valor)¦ and ¦sacar(valor)¦. A withdrawal only happens if there is enough balance; otherwise the balance does not change.\n\nRead ¦n¦ and then ¦n¦ lines ¦D value¦ (deposit) or ¦S value¦ (withdrawal). At the end print the balance and how many withdrawals were refused: ¦saldo=... recusados=...¦.`],
    ["sacar pode devolver True/False para o programa contar as recusas.", "sacar can return True/False so the program counts the refusals."],
    [r`class Conta:
    def __init__(self):
        self.saldo = 0

    def depositar(self, valor: int):
        pass

    def sacar(self, valor: int):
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
`, r`class Conta:
    def __init__(self):
        self.saldo = 0

    def depositar(self, valor: int):
        pass

    def sacar(self, valor: int):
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
`],
    ["4\nD 100\nS 30\nS 100\nD 5\n", "1\nS 10\n", "3\nD 50\nD 50\nS 100\n", "5\nD 10\nS 10\nS 1\nS 1\nD 7\n"],
  ),
  quiz("py-p-q-primeiras", ["Quiz: primeiras classes", "Quiz: first classes"], [
    choice(["O que o ¦__init__¦ faz?", "What does ¦__init__¦ do?"], [["Prepara os campos quando o objeto é criado", "Sets up the fields when the object is created"], ["Apaga o objeto", "Deletes the object"], ["Imprime o objeto", "Prints the object"], ["Cria a classe", "Creates the class"]], 0, ["Ele roda uma vez por objeto, na criação.", "It runs once per object, at creation."]),
    choice(["No C gerado, o que é o ¦self¦ de um método?", "In the generated C, what is a method's ¦self¦?"], [["Um ponteiro para o objeto", "A pointer to the object"], ["Uma cópia do objeto", "A copy of the object"], ["O nome da classe", "The class name"], ["Uma variável global", "A global variable"]], 0, ["Por ser um ponteiro, o método altera o objeto de quem chamou.", "Being a pointer, the method changes the caller's object."]),
    num(["Um contador começa em 0. Chamamos ¦c.somar(5)¦ e depois ¦c.somar(2)¦. Quanto vale ¦c.valor¦?", "A counter starts at 0. We call ¦c.add(5)¦ and then ¦c.add(2)¦. What is ¦c.value¦?"], 7, ["O estado do objeto persiste entre as chamadas: 0 + 5 + 2.", "The object's state persists between calls: 0 + 5 + 2."]),
    choice(["Dois objetos da mesma classe compartilham os campos?", "Do two objects of the same class share their fields?"], [["Não: cada objeto tem os seus", "No: each object has its own"], ["Sim, todos", "Yes, all of them"], ["Só os números", "Only the numbers"], ["Só os textos", "Only the strings"]], 0, ["Os métodos são compartilhados; os campos, não.", "The methods are shared; the fields are not."]),
  ]),
]);

export const referencias = mod("py-p-referencias", ["Objetos e referências", "Objects and references"], [
  lesson(
    "py-p-l-ref",
    ["Referência, não cópia", "Reference, not copy"],
    [
      r`
Uma variável que guarda um objeto guarda só o **endereço** dele (um ponteiro). Por isso:

¦¦¦python
class Caixa:
    def __init__(self, conteudo: int):
        self.conteudo = conteudo


a = Caixa(1)
b = a            # b aponta para o MESMO objeto
b.conteudo = 99
print(a.conteudo)   # 99!
c = Caixa(99)    # outro objeto, com o mesmo conteúdo
print(a is b, a is c)
¦¦¦

- ¦b = a¦ **não copia** o objeto: os dois nomes apontam para ele.
- ¦a is b¦ pergunta "são **o mesmo** objeto?" (compara os endereços).
- Passar um objeto a uma função também passa o endereço: a função pode alterá-lo.

## None

¦None¦ é "nenhum objeto" (o ponteiro nulo). Uma variável que pode não ter objeto se anota assim: ¦achado: Caixa | None = None¦. Usar ¦achado.conteudo¦ com ¦None¦ dá ¦AttributeError¦. Teste antes: ¦if achado is not None:¦.

## Copiar de verdade

Crie outro objeto: ¦d = Caixa(a.conteudo)¦.
`,
      r`
A variable that holds an object holds only its **address** (a pointer). So:

¦¦¦python
class Box:
    def __init__(self, content: int):
        self.content = content


a = Box(1)
b = a            # b points to the SAME object
b.content = 99
print(a.content)   # 99!
c = Box(99)      # another object, same content
print(a is b, a is c)
¦¦¦

- ¦b = a¦ **does not copy** the object: both names point to it.
- ¦a is b¦ asks "are they **the same** object?" (compares addresses).
- Passing an object to a function also passes the address: the function can change it.

## None

¦None¦ means "no object" (the null pointer). A variable that may hold no object is annotated like this: ¦found: Box | None = None¦. Using ¦found.content¦ with ¦None¦ raises ¦AttributeError¦. Test first: ¦if found is not None:¦.

## Really copying

Create another object: ¦d = Box(a.content)¦.
`,
    ],
  ),
  prog(
    "py-p-agenda",
    ["Agenda de contatos", "Contact book"],
    55,
    [r`Crie a classe ¦Contato¦ (campos ¦nome¦ e ¦telefone¦, ambos texto). Leia ¦n¦ e depois ¦n¦ linhas ¦nome telefone¦. Em seguida leia ¦q¦ e ¦q¦ nomes para procurar. Para cada nome mostre o telefone, ou ¦nao encontrado¦.\n\nDica: guarde os contatos numa lista de ¦Contato¦ e escreva uma função ¦buscar(agenda, nome)¦ que devolve o contato ou ¦None¦.`, r`Create the class ¦Contato¦ (fields ¦nome¦ and ¦telefone¦, both strings). Read ¦n¦ and then ¦n¦ lines ¦name phone¦. Then read ¦q¦ and ¦q¦ names to look up. For each name print the phone, or ¦nao encontrado¦.\n\nHint: keep the contacts in a list of ¦Contato¦ and write a function ¦buscar(agenda, nome)¦ that returns the contact or ¦None¦.`],
    ["Percorra a lista: se c.nome == nome, devolva c; no fim, devolva None.", "Walk the list: if c.nome == nome, return c; at the end, return None."],
    [r`class Contato:
    def __init__(self, nome: str, telefone: str):
        self.nome = nome
        self.telefone = telefone


def buscar(agenda: list[Contato], nome: str) -> Contato | None:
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
`, r`class Contato:
    def __init__(self, nome: str, telefone: str):
        self.nome = nome
        self.telefone = telefone


def buscar(agenda: list[Contato], nome: str) -> Contato | None:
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
`],
    ["3\nana 111\nbia 222\ncaio 333\n3\nbia\nzeca\nana\n", "1\nx 9\n2\nx\ny\n", "2\na 1\nb 2\n1\nb\n"],
  ),
  quiz("py-p-q-referencias", ["Quiz: referências", "Quiz: references"], [
    choice(["Depois de ¦b = a¦ (objetos), alterar ¦b.x¦ altera ¦a.x¦?", "After ¦b = a¦ (objects), does changing ¦b.x¦ change ¦a.x¦?"], [["Sim: são o mesmo objeto", "Yes: they are the same object"], ["Não: b é uma cópia", "No: b is a copy"], ["Só se x for número", "Only if x is a number"], ["Depende do Python", "It depends on Python"]], 0, ["Atribuir copia só o endereço, não o objeto.", "Assignment copies only the address, not the object."]),
    choice(["O que ¦a is b¦ compara?", "What does ¦a is b¦ compare?"], [["Se são o mesmo objeto (o endereço)", "Whether they are the same object (the address)"], ["Se têm os mesmos campos", "Whether they have the same fields"], ["Se têm o mesmo tipo", "Whether they have the same type"], ["Nada: é erro", "Nothing: it is an error"]], 0, ["Para comparar o conteúdo você define __eq__ (próximo módulo).", "To compare content you define __eq__ (next module)."]),
    choice(["O que acontece com ¦x.campo¦ quando ¦x¦ é ¦None¦?", "What happens with ¦x.field¦ when ¦x¦ is ¦None¦?"], ["AttributeError", "Retorna 0", "Retorna None", "Nada"], 0, ["None não tem campos: teste ¦x is not None¦ antes.", "None has no fields: test ¦x is not None¦ first."]),
    choice(["Como copiar de verdade um objeto ¦Caixa¦?", "How do you really copy a ¦Box¦ object?"], [["Criar outro: Caixa(a.conteudo)", "Create another: Box(a.content)"], ["b = a", "b = a"], ["b is a", "b is a"], ["Não dá", "You cannot"]], 0, ["Só ¦Caixa(...)¦ cria um objeto novo.", "Only ¦Box(...)¦ creates a new object."]),
  ]),
]);

export const especiais = mod("py-p-especiais", ["Métodos especiais", "Special methods"], [
  lesson(
    "py-p-l-str",
    ["__str__ e a ordem dos objetos", "__str__ and the order of objects"],
    [
      r`
Métodos com nome entre ¦__ __¦ são chamados pelo próprio Python:

¦¦¦python
class Fracao:
    def __init__(self, num: int, den: int):
        self.num = num
        self.den = den

    def __str__(self):
        return f"{self.num}/{self.den}"

    def __add__(self, outra):
        return Fracao(self.num * outra.den + outra.num * self.den, self.den * outra.den)

    def __eq__(self, outra):
        return self.num * outra.den == outra.num * self.den

    def __lt__(self, outra):
        return self.num * outra.den < outra.num * self.den


a = Fracao(1, 2)
b = Fracao(1, 3)
print(a + b)          # 5/6
print(a == Fracao(2, 4))
print(sorted([a, b]))   # usa __lt__ (e __repr__ para mostrar)
¦¦¦

| Você escreve | O Python chama |
|---|---|
| ¦print(x)¦, ¦str(x)¦ | ¦__str__¦ |
| ¦[x]¦ mostrado, ¦repr(x)¦ | ¦__repr__¦ |
| ¦a == b¦ | ¦__eq__¦ |
| ¦a < b¦, ¦sorted¦, ¦min¦, ¦max¦ | ¦__lt__¦ |
| ¦a + b¦, ¦a - b¦, ¦a * b¦, ¦-a¦ | ¦__add__¦, ¦__sub__¦, ¦__mul__¦, ¦__neg__¦ |
| ¦len(x)¦ | ¦__len__¦ |
| ¦x[i]¦ | ¦__getitem__¦ |

Sem ¦__eq__¦, ¦==¦ compara **endereços**. Sem ¦__lt__¦, não dá para ordenar.
`,
      r`
Methods named between ¦__ __¦ are called by Python itself:

¦¦¦python
class Fraction:
    def __init__(self, num: int, den: int):
        self.num = num
        self.den = den

    def __str__(self):
        return f"{self.num}/{self.den}"

    def __add__(self, other):
        return Fraction(self.num * other.den + other.num * self.den, self.den * other.den)

    def __eq__(self, other):
        return self.num * other.den == other.num * self.den

    def __lt__(self, other):
        return self.num * other.den < other.num * self.den


a = Fraction(1, 2)
b = Fraction(1, 3)
print(a + b)          # 5/6
print(a == Fraction(2, 4))
print(sorted([a, b]))   # uses __lt__ (and __repr__ to display)
¦¦¦

| You write | Python calls |
|---|---|
| ¦print(x)¦, ¦str(x)¦ | ¦__str__¦ |
| ¦[x]¦ displayed, ¦repr(x)¦ | ¦__repr__¦ |
| ¦a == b¦ | ¦__eq__¦ |
| ¦a < b¦, ¦sorted¦, ¦min¦, ¦max¦ | ¦__lt__¦ |
| ¦a + b¦, ¦a - b¦, ¦a * b¦, ¦-a¦ | ¦__add__¦, ¦__sub__¦, ¦__mul__¦, ¦__neg__¦ |
| ¦len(x)¦ | ¦__len__¦ |
| ¦x[i]¦ | ¦__getitem__¦ |

Without ¦__eq__¦, ¦==¦ compares **addresses**. Without ¦__lt__¦, you cannot sort.
`,
    ],
  ),
  prog(
    "py-p-fracao",
    ["Frações", "Fractions"],
    60,
    [r`Crie a classe ¦Fracao¦ (¦num¦, ¦den¦) que se **simplifica** na criação (use ¦math.gcd¦) e tem ¦__str__¦ (¦3/4¦), ¦__add__¦ e ¦__mul__¦. Leia duas frações ¦a b c d¦ (a/b e c/d) e mostre a soma e o produto, um por linha.`, r`Create the class ¦Fracao¦ (¦num¦, ¦den¦) that **simplifies** itself on creation (use ¦math.gcd¦) and has ¦__str__¦ (¦3/4¦), ¦__add__¦ and ¦__mul__¦. Read two fractions ¦a b c d¦ (a/b and c/d) and print the sum and the product, one per line.`],
    ["No __init__, divida num e den pelo gcd. A soma é (a*d + c*b) / (b*d).", "In __init__, divide num and den by the gcd. The sum is (a*d + c*b) / (b*d)."],
    [r`import math


class Fracao:
    def __init__(self, num: int, den: int):
        self.num = num
        self.den = den

    def __str__(self):
        return f"{self.num}/{self.den}"

    def __add__(self, outra):
        return self

    def __mul__(self, outra):
        return self


a, b, c, d = map(int, input().split())
x = Fracao(a, b)
y = Fracao(c, d)
print(x + y)
print(x * y)
`, r`import math


class Fracao:
    def __init__(self, num: int, den: int):
        self.num = num
        self.den = den

    def __str__(self):
        return f"{self.num}/{self.den}"

    def __add__(self, outra):
        return self

    def __mul__(self, outra):
        return self


a, b, c, d = map(int, input().split())
x = Fracao(a, b)
y = Fracao(c, d)
print(x + y)
print(x * y)
`],
    ["1 2 1 3\n", "1 2 1 2\n", "2 4 3 6\n", "5 6 7 8\n"],
  ),
  prog(
    "py-p-ranking",
    ["Ranking de alunos", "Student ranking"],
    60,
    [r`Crie a classe ¦Aluno¦ (¦nome¦, ¦nota¦ inteira) com ¦__lt__¦ de modo que ¦sorted¦ coloque a **maior nota primeiro** (em empate, nome em ordem alfabética) e ¦__str__¦ (¦nome: nota¦). Leia ¦n¦ e ¦n¦ linhas ¦nome nota¦ e mostre o ranking.`, r`Create the class ¦Aluno¦ (¦nome¦, integer ¦nota¦) with ¦__lt__¦ so that ¦sorted¦ puts the **highest grade first** (ties: name in alphabetical order) and ¦__str__¦ (¦nome: nota¦). Read ¦n¦ and ¦n¦ lines ¦name grade¦ and print the ranking.`],
    ["__lt__ diz quem vem antes: a nota maior vem antes; se empatar, o nome menor.", "__lt__ says who comes first: the higher grade comes first; on a tie, the smaller name."],
    [r`class Aluno:
    def __init__(self, nome: str, nota: int):
        self.nome = nome
        self.nota = nota

    def __str__(self):
        return f"{self.nome}: {self.nota}"

    def __lt__(self, outro):
        return False


alunos: list[Aluno] = []
n = int(input())
for _ in range(n):
    nome, nota = input().split()
    alunos.append(Aluno(nome, int(nota)))
for a in sorted(alunos):
    print(a)
`, r`class Aluno:
    def __init__(self, nome: str, nota: int):
        self.nome = nome
        self.nota = nota

    def __str__(self):
        return f"{self.nome}: {self.nota}"

    def __lt__(self, outro):
        return False


alunos: list[Aluno] = []
n = int(input())
for _ in range(n):
    nome, nota = input().split()
    alunos.append(Aluno(nome, int(nota)))
for a in sorted(alunos):
    print(a)
`],
    ["4\nana 80\nbia 95\ncaio 80\ndani 70\n", "1\nx 5\n", "3\nz 10\ny 10\nx 10\n"],
  ),
  quiz("py-p-q-especiais", ["Quiz: métodos especiais", "Quiz: special methods"], [
    choice(["Qual método o ¦print(obj)¦ usa para mostrar o objeto?", "Which method does ¦print(obj)¦ use to show the object?"], ["__str__", "__init__", "__print__", "__show__"], 0, ["Sem __str__ (nem __repr__) aparece algo como <__main__.X object at 0x…>.", "Without __str__ (nor __repr__) you see something like <__main__.X object at 0x…>."]),
    choice(["O que ¦a == b¦ compara se a classe NÃO define ¦__eq__¦?", "What does ¦a == b¦ compare if the class does NOT define ¦__eq__¦?"], [["Os endereços (é o mesmo objeto?)", "The addresses (same object?)"], ["Todos os campos", "All the fields"], ["Só o primeiro campo", "Only the first field"], ["Dá erro", "It is an error"]], 0, ["O padrão é a identidade.", "The default is identity."]),
    choice(["Para usar ¦sorted(lista_de_objetos)¦ a classe precisa de:", "To use ¦sorted(list_of_objects)¦ the class needs:"], ["__lt__", "__len__", "__str__", "__add__"], 0, ["sorted compara os objetos com <.", "sorted compares the objects with <."]),
    choice(["O que ¦a + b¦ chama quando ¦a¦ é um objeto?", "What does ¦a + b¦ call when ¦a¦ is an object?"], ["a.__add__(b)", "a.__init__(b)", "a.__str__()", "b.__add__(a) sempre"], 0, ["Os operadores são açúcar para métodos especiais.", "Operators are sugar for special methods."]),
  ]),
]);

export const encapsulamento = mod("py-p-encapsulamento", ["Encapsulamento", "Encapsulation"], [
  lesson(
    "py-p-l-prop",
    ["Proteger o estado", "Protecting the state"],
    [
      r`
Um objeto deve manter seus dados **sempre válidos** (o *invariante*): um saldo nunca negativo, um termômetro acima do zero absoluto. Em vez de deixar qualquer código mexer nos campos, os métodos **guardam a porta**.

Por convenção, um nome começado por ¦_¦ diz "interno, não mexa": ¦self._saldo¦.

## @property

Uma propriedade parece um campo, mas roda código:

¦¦¦python
class Termometro:
    def __init__(self, celsius: float):
        self._c = celsius

    @property
    def celsius(self):
        return self._c

    @celsius.setter
    def celsius(self, valor):
        if valor < -273.15:
            raise ValueError("abaixo do zero absoluto")
        self._c = valor

    @property
    def fahrenheit(self):
        return self._c * 9 / 5 + 32


t = Termometro(100.0)
print(t.fahrenheit)   # 212.0, sem parênteses
t.celsius = 0.0       # passa pelo setter
¦¦¦

Sem ¦@celsius.setter¦, a propriedade é só de leitura.

## Atributo de classe e @staticmethod

¦¦¦python
class Aluno:
    total = 0                # um só, da classe

    def __init__(self):
        Aluno.total += 1     # conta todos os objetos

    @staticmethod
    def nota_valida(n: int) -> bool:
        return 0 <= n <= 10  # não usa self
¦¦¦
`,
      r`
An object should keep its data **always valid** (the *invariant*): a balance never negative, a thermometer above absolute zero. Instead of letting any code touch the fields, the methods **guard the door**.

By convention, a name starting with ¦_¦ says "internal, do not touch": ¦self._balance¦.

## @property

A property looks like a field, but runs code:

¦¦¦python
class Thermometer:
    def __init__(self, celsius: float):
        self._c = celsius

    @property
    def celsius(self):
        return self._c

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("below absolute zero")
        self._c = value

    @property
    def fahrenheit(self):
        return self._c * 9 / 5 + 32


t = Thermometer(100.0)
print(t.fahrenheit)   # 212.0, no parentheses
t.celsius = 0.0       # goes through the setter
¦¦¦

Without ¦@celsius.setter¦, the property is read-only.

## Class attribute and @staticmethod

¦¦¦python
class Student:
    total = 0                # just one, belongs to the class

    def __init__(self):
        Student.total += 1   # counts all the objects

    @staticmethod
    def valid_grade(n: int) -> bool:
        return 0 <= n <= 10  # does not use self
¦¦¦
`,
    ],
  ),
  prog(
    "py-p-termometro",
    ["Termômetro", "Thermometer"],
    55,
    [r`Crie a classe ¦Termometro¦ com o campo interno ¦_c¦ (graus Celsius) e as propriedades ¦celsius¦ (leitura e escrita) e ¦fahrenheit¦ (só leitura). Leia ¦n¦ e ¦n¦ linhas: ¦C valor¦ define o Celsius; ¦F valor¦ define pelo Fahrenheit (¦c = (f - 32) * 5 / 9¦). Depois de cada linha mostre ¦celsius=... fahrenheit=...¦ com 1 casa decimal.`, r`Create the class ¦Termometro¦ with the internal field ¦_c¦ (degrees Celsius) and the properties ¦celsius¦ (read and write) and ¦fahrenheit¦ (read only). Read ¦n¦ and ¦n¦ lines: ¦C value¦ sets the Celsius; ¦F value¦ sets it from Fahrenheit (¦c = (f - 32) * 5 / 9¦). After each line print ¦celsius=... fahrenheit=...¦ with 1 decimal place.`],
    ["fahrenheit = c * 9 / 5 + 32. Para F, calcule o Celsius e atribua a t.celsius.", "fahrenheit = c * 9 / 5 + 32. For F, compute the Celsius and assign it to t.celsius."],
    [r`class Termometro:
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
        return 0.0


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
`, r`class Termometro:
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
        return 0.0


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
`],
    ["3\nC 100\nF 32\nC -40\n", "1\nF 212\n", "2\nC 36.6\nF 98.6\n"],
  ),
  prog(
    "py-p-pilha-limite",
    ["Pilha com limite", "Bounded stack"],
    60,
    [r`Crie a classe ¦Pilha¦ com capacidade ¦cap¦ (lida da entrada), os métodos ¦empilhar(x)¦ (devolve ¦False¦ se estiver cheia), ¦desempilhar()¦ (devolve o topo; se estiver vazia, devolve ¦-1¦) e a propriedade ¦tamanho¦. Leia ¦cap¦ e ¦n¦, depois ¦n¦ comandos: ¦push x¦ ou ¦pop¦. Para cada comando mostre: ¦ok¦ ou ¦cheia¦ (push) e o valor ou ¦-1¦ (pop). No fim, ¦tamanho=...¦.`, r`Create the class ¦Pilha¦ with capacity ¦cap¦ (read from input), the methods ¦empilhar(x)¦ (returns ¦False¦ if full), ¦desempilhar()¦ (returns the top; if empty, returns ¦-1¦) and the property ¦tamanho¦. Read ¦cap¦ and ¦n¦, then ¦n¦ commands: ¦push x¦ or ¦pop¦. For each command print: ¦ok¦ or ¦cheia¦ (push) and the value or ¦-1¦ (pop). At the end, ¦tamanho=...¦.`],
    ["Guarde os itens em self.itens: list[int] e compare len com cap.", "Keep the items in self.itens: list[int] and compare len with cap."],
    [r`class Pilha:
    def __init__(self, cap: int):
        self.cap = cap
        self.itens: list[int] = []

    def empilhar(self, x: int):
        return True

    def desempilhar(self):
        return -1

    @property
    def tamanho(self):
        return 0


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
`, r`class Pilha:
    def __init__(self, cap: int):
        self.cap = cap
        self.itens: list[int] = []

    def empilhar(self, x: int):
        return True

    def desempilhar(self):
        return -1

    @property
    def tamanho(self):
        return 0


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
`],
    ["2\n5\npush 1\npush 2\npush 3\npop\npop\n", "1\n3\npop\npush 9\npop\n", "3\n4\npush 5\npush 6\npop\npush 7\n"],
  ),
  quiz("py-p-q-encap", ["Quiz: encapsulamento", "Quiz: encapsulation"], [
    choice(["Para que serve o setter de uma propriedade?", "What is a property's setter for?"], [["Validar o valor antes de guardar", "To validate the value before storing it"], ["Deixar o campo mais rápido", "To make the field faster"], ["Apagar o campo", "To delete the field"], ["Criar outra classe", "To create another class"]], 0, ["É a porta que protege o invariante.", "It is the door that protects the invariant."]),
    choice(["Um atributo de classe (¦total = 0¦ dentro da classe) é:", "A class attribute (¦total = 0¦ inside the class) is:", ], [["Um só, compartilhado por todos os objetos", "A single one, shared by all objects"], ["Uma cópia em cada objeto", "A copy in each object"], ["Sempre constante", "Always constant"], ["Um método", "A method"]], 0, ["No C gerado vira uma variável global chamada Classe_total.", "In the generated C it becomes a global variable named Class_total."]),
    choice(["Uma propriedade sem setter, ao receber um valor (¦t.fahrenheit = 5¦):", "A property without a setter, when assigned a value (¦t.fahrenheit = 5¦):"], [["Dá erro: é só de leitura", "Is an error: it is read-only"], ["Guarda o valor", "Stores the value"], ["Ignora em silêncio", "Silently ignores it"], ["Cria um campo novo", "Creates a new field"]], 0, ["No tradutor o erro aparece antes de rodar.", "In the translator the error appears before running."]),
    choice(["Para que serve o prefixo ¦_¦ em ¦self._saldo¦?", "What is the ¦_¦ prefix in ¦self._balance¦ for?"], [["Avisar: é interno, mexa só pelos métodos", "To warn: it is internal, use only the methods"], ["Tornar o campo mais rápido", "To make the field faster"], ["Esconder de verdade o campo", "To truly hide the field"], ["Nada", "Nothing"]], 0, ["É só uma convenção: o Python não impede o acesso.", "It is only a convention: Python does not prevent access."]),
  ]),
]);

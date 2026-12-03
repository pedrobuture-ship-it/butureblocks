import { choice, lab, lesson, mod, num, prog, quiz, r } from "../h";

export const estruturasPoo = mod("py-p-estruturas", ["Estruturas com objetos", "Structures with objects"], [
  lesson(
    "py-p-l-no",
    ["Nós: um objeto aponta para outro", "Nodes: one object points to another"],
    [
      r`
Um objeto pode guardar **outro objeto** (a relação "tem-um"). Com isso se montam estruturas que crescem:

¦¦¦python
class No:
    def __init__(self, valor: int):
        self.valor = valor
        self.prox: No | None = None


class Lista:
    def __init__(self):
        self.inicio: No | None = None

    def adicionar_no_inicio(self, valor: int):
        novo = No(valor)
        novo.prox = self.inicio
        self.inicio = novo
¦¦¦

Cada ¦No¦ guarda um valor e um ponteiro para o próximo; o último aponta para ¦None¦. Para percorrer:

¦¦¦python
atual = lista.inicio
while atual is not None:
    print(atual.valor)
    atual = atual.prox
¦¦¦

## Árvore binária de busca

Cada nó tem ¦esq¦ e ¦dir¦: à esquerda ficam as chaves menores, à direita as maiores. Inserir e buscar descem **um ramo só** a cada passo: se a árvore é equilibrada, custa ¦O(log n)¦; se virou uma "linha", ¦O(n)¦.

Os objetos vivem na memória dinâmica (o *heap*) e nunca são liberados neste modo: o programa termina logo, e o sistema recolhe tudo.
`,
      r`
An object can hold **another object** (the "has-a" relation). With that you build structures that grow:

¦¦¦python
class Node:
    def __init__(self, value: int):
        self.value = value
        self.next: Node | None = None


class List:
    def __init__(self):
        self.head: Node | None = None

    def add_first(self, value: int):
        new = Node(value)
        new.next = self.head
        self.head = new
¦¦¦

Each ¦Node¦ holds a value and a pointer to the next; the last one points to ¦None¦. To walk it:

¦¦¦python
current = list.head
while current is not None:
    print(current.value)
    current = current.next
¦¦¦

## Binary search tree

Each node has ¦left¦ and ¦right¦: smaller keys go left, larger ones right. Insert and search go down **one branch only** at each step: if the tree is balanced, it costs ¦O(log n)¦; if it became a "line", ¦O(n)¦.

Objects live in dynamic memory (the *heap*) and are never freed in this mode: the program ends soon, and the system reclaims everything.
`,
    ],
  ),
  prog(
    "py-p-lista-ligada",
    ["Lista ligada: inverter", "Linked list: reverse"],
    65,
    [r`Implemente a lista ligada com ¦No¦ e ¦Lista¦ (métodos ¦adicionar_no_fim(valor)¦, ¦inverter()¦ e ¦mostrar()¦, que imprime os valores separados por espaço). Leia ¦n¦ e ¦n¦ números, adicione-os na ordem, mostre a lista, inverta-a **trocando os ponteiros** (sem criar nós novos) e mostre de novo.`, r`Implement the linked list with ¦No¦ and ¦Lista¦ (methods ¦adicionar_no_fim(valor)¦, ¦inverter()¦ and ¦mostrar()¦, which prints the values separated by spaces). Read ¦n¦ and ¦n¦ numbers, add them in order, print the list, reverse it **by swapping the pointers** (creating no new nodes) and print it again.`],
    ["Para inverter: guarde o anterior (começa None); em cada nó, aponte prox para o anterior e avance.", "To reverse: keep the previous node (starts None); at each node, point prox to the previous and move on."],
    [r`class No:
    def __init__(self, valor: int):
        self.valor = valor
        self.prox: No | None = None


class Lista:
    def __init__(self):
        self.inicio: No | None = None

    def adicionar_no_fim(self, valor: int):
        pass

    def inverter(self):
        pass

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
`, r`class No:
    def __init__(self, valor: int):
        self.valor = valor
        self.prox: No | None = None


class Lista:
    def __init__(self):
        self.inicio: No | None = None

    def adicionar_no_fim(self, valor: int):
        pass

    def inverter(self):
        pass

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
`],
    ["4\n1 2 3 4\n", "1\n7\n", "5\n5 4 3 2 1\n", "2\n10 20\n"],
  ),
  prog(
    "py-p-bst",
    ["Árvore binária de busca", "Binary search tree"],
    75,
    [r`Implemente uma BST (¦NoBST¦ com ¦chave¦, ¦esq¦, ¦dir¦; ¦Arvore¦ com ¦inserir¦, ¦buscar¦, ¦altura¦ e ¦em_ordem¦). Leia ¦n¦ e as ¦n¦ chaves (distintas); mostre as chaves em ordem crescente, a altura (um nó só tem altura 1; árvore vazia, 0) e depois leia ¦q¦ e ¦q¦ chaves e diga ¦sim¦ ou ¦nao¦ para cada busca.`, r`Implement a BST (¦NoBST¦ with ¦chave¦, ¦esq¦, ¦dir¦; ¦Arvore¦ with ¦inserir¦, ¦buscar¦, ¦altura¦ and ¦em_ordem¦). Read ¦n¦ and the ¦n¦ distinct keys; print the keys in increasing order, the height (a single node has height 1; an empty tree, 0) and then read ¦q¦ and ¦q¦ keys and print ¦sim¦ or ¦nao¦ for each search.`],
    ["Recursão: altura(no) = 1 + max(altura(esq), altura(dir)); em ordem = esq, nó, dir.", "Recursion: height(node) = 1 + max(height(left), height(right)); in-order = left, node, right."],
    [r`class NoBST:
    def __init__(self, chave: int):
        self.chave = chave
        self.esq: NoBST | None = None
        self.dir: NoBST | None = None


def inserir(no: NoBST | None, chave: int) -> NoBST:
    return NoBST(chave)


def buscar(no: NoBST | None, chave: int) -> bool:
    return False


def altura(no: NoBST | None) -> int:
    return 0


def em_ordem(no: NoBST | None, saida: list[int]):
    pass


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
`, r`class NoBST:
    def __init__(self, chave: int):
        self.chave = chave
        self.esq: NoBST | None = None
        self.dir: NoBST | None = None


def inserir(no: NoBST | None, chave: int) -> NoBST:
    return NoBST(chave)


def buscar(no: NoBST | None, chave: int) -> bool:
    return False


def altura(no: NoBST | None) -> int:
    return 0


def em_ordem(no: NoBST | None, saida: list[int]):
    pass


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
`],
    ["5\n50 30 70 20 40\n3\n40\n45\n50\n", "1\n9\n2\n9\n1\n", "6\n1 2 3 4 5 6\n2\n6\n7\n", "7\n4 2 6 1 3 5 7\n2\n3\n8\n"],
  ),
]);

export const heranca = mod("py-p-heranca", ["Herança e polimorfismo", "Inheritance and polymorphism"], [
  lesson(
    "py-p-l-heranca",
    ["É-um: herança e polimorfismo", "Is-a: inheritance and polymorphism"],
    [
      r`
Quando uma classe **é um tipo especial** de outra, ela **herda** os campos e métodos e pode **substituir** (sobrescrever) o que muda:

¦¦¦python
class Forma:
    def __init__(self, nome: str):
        self.nome = nome

    def area(self):
        raise NotImplementedError   # "classe abstrata": quem herda implementa

    def descrever(self):
        return f"{self.nome}: {self.area():.2f}"


class Retangulo(Forma):
    def __init__(self, l: float, a: float):
        super().__init__("retangulo")   # chama o __init__ da base
        self.l = l
        self.a = a

    def area(self):
        return self.l * self.a


class Circulo(Forma):
    def __init__(self, r: float):
        super().__init__("circulo")
        self.r = r

    def area(self):
        return 3.14159 * self.r ** 2


for f in [Retangulo(2.0, 3.0), Circulo(1.0)]:
    print(f.descrever())     # cada um usa a SUA area()
¦¦¦

Isso é **polimorfismo**: o mesmo código (¦f.descrever()¦) faz coisas diferentes conforme o objeto de verdade. ¦isinstance(f, Circulo)¦ pergunta pela classe de verdade.

## Herança ou composição?

Use herança só quando a frase "X **é um** Y" é verdadeira (Cachorro é um Animal). Se for "X **tem um** Y" (Carro tem um Motor), use composição: um campo com o outro objeto.

## Neste modo

Uma lista com objetos de classes diferentes precisa de uma **base comum** (¦list[Forma]¦). O tradutor escolhe a versão certa de cada método em tempo de execução.
`,
      r`
When a class **is a special kind** of another, it **inherits** the fields and methods and can **replace** (override) what changes:

¦¦¦python
class Shape:
    def __init__(self, name: str):
        self.name = name

    def area(self):
        raise NotImplementedError   # "abstract class": subclasses implement it

    def describe(self):
        return f"{self.name}: {self.area():.2f}"


class Rectangle(Shape):
    def __init__(self, w: float, h: float):
        super().__init__("rectangle")   # calls the base __init__
        self.w = w
        self.h = h

    def area(self):
        return self.w * self.h


class Circle(Shape):
    def __init__(self, r: float):
        super().__init__("circle")
        self.r = r

    def area(self):
        return 3.14159 * self.r ** 2


for s in [Rectangle(2.0, 3.0), Circle(1.0)]:
    print(s.describe())     # each uses ITS OWN area()
¦¦¦

This is **polymorphism**: the same code (¦s.describe()¦) does different things depending on the real object. ¦isinstance(s, Circle)¦ asks about the real class.

## Inheritance or composition?

Use inheritance only when "X **is a** Y" is true (Dog is an Animal). If it is "X **has a** Y" (Car has an Engine), use composition: a field holding the other object.

## In this mode

A list holding objects of different classes needs a **common base** (¦list[Shape]¦). The translator picks the right version of each method at run time.
`,
    ],
  ),
  prog(
    "py-p-formas",
    ["Formas e áreas", "Shapes and areas"],
    65,
    [r`Crie a base ¦Forma¦ (método ¦area¦ que levanta ¦NotImplementedError¦) e as classes ¦Retangulo¦ (¦l¦, ¦a¦), ¦Quadrado¦ (herda de ¦Retangulo¦) e ¦Circulo¦ (¦r¦, use ¦3.14159¦). Leia ¦n¦ e ¦n¦ linhas: ¦R l a¦, ¦Q l¦ ou ¦C r¦. Guarde tudo numa ¦list[Forma]¦, mostre a área de cada uma com 2 casas e, no fim, ¦total=...¦.`, r`Create the base ¦Forma¦ (method ¦area¦ raising ¦NotImplementedError¦) and the classes ¦Retangulo¦ (¦l¦, ¦a¦), ¦Quadrado¦ (inherits from ¦Retangulo¦) and ¦Circulo¦ (¦r¦, use ¦3.14159¦). Read ¦n¦ and ¦n¦ lines: ¦R w h¦, ¦Q w¦ or ¦C r¦. Keep everything in a ¦list[Forma]¦, print each area with 2 decimals and, at the end, ¦total=...¦.`],
    ["Quadrado.__init__ chama super().__init__(l, l).", "Quadrado.__init__ calls super().__init__(l, l)."],
    [r`class Forma:
    def area(self):
        raise NotImplementedError


class Retangulo(Forma):
    def __init__(self, l: float, a: float):
        self.l = l
        self.a = a

    def area(self):
        return 0.0


class Quadrado(Retangulo):
    def __init__(self, l: float):
        super().__init__(l, l)


class Circulo(Forma):
    def __init__(self, r: float):
        self.r = r

    def area(self):
        return 0.0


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
`, r`class Forma:
    def area(self):
        raise NotImplementedError


class Retangulo(Forma):
    def __init__(self, l: float, a: float):
        self.l = l
        self.a = a

    def area(self):
        return 0.0


class Quadrado(Retangulo):
    def __init__(self, l: float):
        super().__init__(l, l)


class Circulo(Forma):
    def __init__(self, r: float):
        self.r = r

    def area(self):
        return 0.0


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
`],
    ["3\nR 2 3\nQ 4\nC 1\n", "1\nC 2.5\n", "2\nQ 1.5\nR 10 0.5\n"],
  ),
  prog(
    "py-p-funcionarios",
    ["Funcionários e salários", "Employees and salaries"],
    65,
    [r`Crie ¦Funcionario¦ (¦nome¦, ¦base¦ inteiro, método ¦salario()¦ = base), ¦Gerente¦ (herda; salário = base + 1000) e ¦Vendedor¦ (herda; tem ¦vendas¦ e salário = base + vendas // 10). Leia ¦n¦ linhas: ¦F nome base¦, ¦G nome base¦ ou ¦V nome base vendas¦. Mostre ¦nome: salario¦ de cada um e o nome de quem ganha mais (o primeiro em empate).`, r`Create ¦Funcionario¦ (¦nome¦, integer ¦base¦, method ¦salario()¦ = base), ¦Gerente¦ (inherits; salary = base + 1000) and ¦Vendedor¦ (inherits; has ¦vendas¦ and salary = base + vendas // 10). Read ¦n¦ lines: ¦F name base¦, ¦G name base¦ or ¦V name base sales¦. Print ¦name: salary¦ for each and the name of whoever earns the most (the first on a tie).`],
    ["Cada subclasse sobrescreve salario(); super().salario() reaproveita o da base.", "Each subclass overrides salario(); super().salario() reuses the base one."],
    [r`class Funcionario:
    def __init__(self, nome: str, base: int):
        self.nome = nome
        self.base = base

    def salario(self):
        return self.base


class Gerente(Funcionario):
    pass


class Vendedor(Funcionario):
    def __init__(self, nome: str, base: int, vendas: int):
        super().__init__(nome, base)
        self.vendas = vendas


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
`, r`class Funcionario:
    def __init__(self, nome: str, base: int):
        self.nome = nome
        self.base = base

    def salario(self):
        return self.base


class Gerente(Funcionario):
    pass


class Vendedor(Funcionario):
    def __init__(self, nome: str, base: int, vendas: int):
        super().__init__(nome, base)
        self.vendas = vendas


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
`],
    ["3\nF ana 2000\nG bia 1500\nV caio 1000 20000\n", "1\nF x 10\n", "2\nG a 100\nF b 1100\n"],
  ),
  quiz("py-p-q-heranca", ["Quiz: herança", "Quiz: inheritance"], [
    choice(["Quando usar herança?", "When to use inheritance?"], [["Quando X é um tipo de Y (Cachorro é um Animal)", "When X is a kind of Y (Dog is an Animal)"], ["Quando X tem um Y (Carro tem Motor)", "When X has a Y (Car has an Engine)"], ["Sempre que duas classes têm campos iguais", "Whenever two classes share fields"], ["Nunca", "Never"]], 0, ["Para \"tem-um\", prefira composição.", "For \"has-a\", prefer composition."]),
    choice(["O que ¦super().__init__(...)¦ faz?", "What does ¦super().__init__(...)¦ do?"], [["Chama o __init__ da classe base", "Calls the base class __init__"], ["Cria uma nova classe", "Creates a new class"], ["Apaga o objeto", "Deletes the object"], ["Nada", "Nothing"]], 0, ["Assim a base prepara os campos que ela define.", "That way the base sets up the fields it defines."]),
    choice(["O que é polimorfismo?", "What is polymorphism?"], [["O mesmo código chamar versões diferentes de um método, conforme o objeto", "The same code calling different versions of a method depending on the object"], ["Ter muitas classes", "Having many classes"], ["Copiar objetos", "Copying objects"], ["Esconder campos", "Hiding fields"]], 0, ["No C gerado, o despachante olha a classe de verdade do objeto.", "In the generated C, the dispatcher looks at the object's real class."]),
    choice(["Uma lista com ¦Retangulo¦ e ¦Circulo¦ precisa ser anotada como:", "A list with ¦Rectangle¦ and ¦Circle¦ must be annotated as:"], [["list[Forma] (a base comum)", "list[Shape] (the common base)"], ["list[int]", "list[int]"], ["list[Circulo]", "list[Circle]"], ["Não pode existir", "It cannot exist"]], 0, ["Em C a lista guarda ponteiros de um tipo só: o da base.", "In C the list holds pointers of one type only: the base's."]),
  ]),
]);

export const baixoPoo = mod("py-p-baixo", ["POO por baixo", "OOP underneath"], [
  lesson(
    "py-p-l-struct",
    ["A classe vira struct", "The class becomes a struct"],
    [
      r`
Abra o painel "C gerado" de qualquer programa com classes:

¦¦¦c
struct Pessoa {
    const char *nome;
    long long idade;
};

Pessoa *Pessoa_new(const char *nome, long long idade);   // cria
void Pessoa_aniversario(Pessoa *self);                   // método
¦¦¦

- A **classe** é uma ¦struct¦: os campos, um depois do outro, na memória.
- O **objeto** é um bloco na memória dinâmica (¦calloc¦); a variável guarda só o **ponteiro**. Por isso ¦b = a¦ não copia e ¦None¦ é ¦NULL¦.
- O **método** é uma função comum ¦Classe_metodo¦ cujo primeiro argumento é o ponteiro ¦self¦.

## Herança e a escolha em tempo de execução

Com herança, a ¦struct¦ da filha **começa com os campos da base** (então um ponteiro de Cachorro serve como ponteiro de Animal) e todo objeto ganha um campo ¦_cls¦ dizendo a classe de verdade. Se uma filha sobrescreve um método, a chamada passa por um **despachante**:

¦¦¦c
switch (self->_cls) {
case CLS_Cachorro: return Cachorro_som((Cachorro *)self);
...
default: return Animal_som(self);
}
¦¦¦

É o que o C++ faz com a *vtable* (uma tabela de ponteiros para funções): aqui o ¦switch¦ é a versão mais simples. O custo: uma comparação extra por chamada, contra uma chamada direta. Quem fez as trilhas de C reconhece ¦struct¦, ponteiros e ponteiros para função: a POO é essa técnica com nome e açúcar.
`,
      r`
Open the "Generated C" panel of any program with classes:

¦¦¦c
struct Person {
    const char *name;
    long long age;
};

Person *Person_new(const char *name, long long age);   // creates
void Person_birthday(Person *self);                    // method
¦¦¦

- The **class** is a ¦struct¦: the fields, one after another, in memory.
- The **object** is a block in dynamic memory (¦calloc¦); the variable holds only the **pointer**. That is why ¦b = a¦ does not copy and ¦None¦ is ¦NULL¦.
- The **method** is an ordinary function ¦Class_method¦ whose first argument is the pointer ¦self¦.

## Inheritance and the run-time choice

With inheritance, the child's ¦struct¦ **starts with the base's fields** (so a Dog pointer works as an Animal pointer) and every object gets a ¦_cls¦ field saying the real class. If a child overrides a method, the call goes through a **dispatcher**:

¦¦¦c
switch (self->_cls) {
case CLS_Dog: return Dog_sound((Dog *)self);
...
default: return Animal_sound(self);
}
¦¦¦

This is what C++ does with the *vtable* (a table of function pointers): here the ¦switch¦ is the simplest version. The cost: one extra comparison per call, against a direct call. If you did the C tracks you recognize ¦struct¦, pointers and function pointers: OOP is this technique with a name and sugar.
`,
    ],
  ),
  lab(
    "py-p-lab-bst",
    ["Laboratório: a BST em ordem aleatória", "Lab: the BST in random order"],
    70,
    {
      brief: [r`O programa lê ¦n¦, insere ¦n¦ chaves numa BST (de objetos ¦No¦) e imprime o **total de comparações** (¦ops¦). Do jeito que está, as chaves entram em ordem crescente: a árvore vira uma "linha" e o custo é ¦O(n²)¦. Gere as chaves com o gerador pseudoaleatório do código (¦x = (x * 1103515245 + 12345) % 2147483648¦) em vez de ¦1, 2, 3…¦ e meça de novo: a árvore fica equilibrada e o custo cai para ¦O(n log n)¦.`, r`The program reads ¦n¦, inserts ¦n¦ keys into a BST (of ¦No¦ objects) and prints the **total number of comparisons** (¦ops¦). As it is, the keys come in increasing order: the tree becomes a "line" and the cost is ¦O(n²)¦. Generate the keys with the pseudo-random generator in the code (¦x = (x * 1103515245 + 12345) % 2147483648¦) instead of ¦1, 2, 3…¦ and measure again: the tree stays balanced and the cost drops to ¦O(n log n)¦.`],
      hint: ["Troque a chave por x, atualizando x a cada passo, antes de inserir.", "Use x as the key, updating x at each step, before inserting."],
      starter: [r`class No:
    def __init__(self, chave: int):
        self.chave = chave
        self.esq: No | None = None
        self.dir: No | None = None


ops = 0
raiz: No | None = None
n = int(input())
x = 12345
for i in range(1, n + 1):
    chave = i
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
`, r`class No:
    def __init__(self, chave: int):
        self.chave = chave
        self.esq: No | None = None
        self.dir: No | None = None


ops = 0
raiz: No | None = None
n = int(input())
x = 12345
for i in range(1, n + 1):
    chave = i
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
`],
      ns: [2000, 4000, 8000, 16000, 32000],
      answer: "O(n log n)",
    },
  ),
  quiz("py-p-q-baixo", ["Quiz: POO por baixo", "Quiz: OOP underneath"], [
    choice(["No C gerado, o que é um objeto?", "In the generated C, what is an object?"], [["Um bloco de memória dinâmica com os campos, acessado por ponteiro", "A block of dynamic memory with the fields, accessed through a pointer"], ["Uma variável global", "A global variable"], ["Uma função", "A function"], ["Um arquivo", "A file"]], 0, ["Por isso b = a copia só o ponteiro.", "That is why b = a copies only the pointer."]),
    choice(["Para que serve o campo ¦_cls¦?", "What is the ¦_cls¦ field for?"], [["Dizer a classe de verdade do objeto, para escolher o método certo", "Telling the object's real class, to pick the right method"], ["Contar quantos objetos existem", "Counting how many objects exist"], ["Guardar o nome da variável", "Storing the variable name"], ["Nada", "Nothing"]], 0, ["Ele alimenta o switch do despachante e o isinstance.", "It feeds the dispatcher switch and isinstance."]),
    choice(["Uma BST com 1000 chaves inseridas em ordem crescente tem altura aproximada de:", "A BST with 1000 keys inserted in increasing order has a height of about:"], ["1000", "10", "100", "1"], 0, ["Vira uma lista: cada inserção percorre tudo (O(n²) no total).", "It becomes a list: every insertion walks everything (O(n²) in total)."]),
    num(["Uma BST equilibrada com 1023 chaves tem altura 10. Qual seria a altura com 2047 chaves?", "A balanced BST with 1023 keys has height 10. What would the height be with 2047 keys?"], 11, ["Dobrar as chaves soma só 1 à altura: O(log n).", "Doubling the keys adds only 1 to the height: O(log n)."]),
  ]),
]);

export const projetos = mod("py-p-projetos", ["Projetos", "Projects"], [
  lesson(
    "py-p-l-projetos",
    ["Como montar um projeto com classes", "How to build a project with classes"],
    [
      r`
Um programa maior fica claro quando cada **coisa do problema** vira uma classe:

1. **Liste os substantivos** do enunciado (Conta, Banco, Personagem): são candidatos a classes.
2. Para cada um, decida os **campos** (o que ele sabe) e os **métodos** (o que ele faz).
3. Quem **tem** quem? (Banco tem contas: composição.) Quem **é** quem? (Mago é um Personagem: herança.)
4. O programa principal só **lê os comandos** e chama os métodos. A lógica fica nas classes.
5. Teste cada classe sozinha antes de juntar tudo.

Projetos controlados por comandos lidos da entrada (como os dois a seguir) treinam exatamente isso.
`,
      r`
A bigger program is clear when each **thing in the problem** becomes a class:

1. **List the nouns** in the statement (Account, Bank, Character): they are candidate classes.
2. For each one, decide the **fields** (what it knows) and the **methods** (what it does).
3. Who **has** whom? (A Bank has accounts: composition.) Who **is** whom? (A Mage is a Character: inheritance.)
4. The main program only **reads the commands** and calls the methods. The logic lives in the classes.
5. Test each class alone before putting everything together.

Projects driven by commands read from the input (like the next two) train exactly this.
`,
    ],
  ),
  prog(
    "py-p-banco",
    ["Projeto: Banco", "Project: Bank"],
    90,
    [r`Monte um banco com a classe ¦Conta¦ (¦numero¦, ¦titular¦, ¦saldo¦) e a classe ¦Banco¦ (lista de contas). A primeira linha é ¦n¦ e depois vêm ¦n¦ comandos:\n\n- ¦abrir numero titular¦ (cria a conta com saldo 0)\n- ¦depositar numero valor¦\n- ¦transferir origem destino valor¦ (só se ambas existem e a origem tem saldo)\n- ¦saldo numero¦ (mostra ¦titular: saldo¦)\n\nQuando algo falha, mostre ¦erro¦. Nos outros comandos não se mostra nada, só em ¦saldo¦.`, r`Build a bank with the class ¦Conta¦ (¦numero¦, ¦titular¦, ¦saldo¦) and the class ¦Banco¦ (a list of accounts). The first line is ¦n¦ and then come ¦n¦ commands:\n\n- ¦abrir numero titular¦ (creates the account with balance 0)\n- ¦depositar numero valor¦\n- ¦transferir origem destino valor¦ (only if both exist and the source has enough balance)\n- ¦saldo numero¦ (prints ¦titular: balance¦)\n\nWhen something fails, print ¦erro¦. The other commands print nothing, only ¦saldo¦ does.`],
    ["Escreva Banco.buscar(numero) que devolve a Conta ou None, e use-o em todos os comandos.", "Write Banco.buscar(numero) returning the Conta or None, and use it in every command."],
    [r`class Conta:
    def __init__(self, numero: int, titular: str):
        self.numero = numero
        self.titular = titular
        self.saldo = 0


class Banco:
    def __init__(self):
        self.contas: list[Conta] = []

    def buscar(self, numero: int) -> Conta | None:
        return None


banco = Banco()
n = int(input())
for _ in range(n):
    p = input().split()
    print(p[0])
`, r`class Conta:
    def __init__(self, numero: int, titular: str):
        self.numero = numero
        self.titular = titular
        self.saldo = 0


class Banco:
    def __init__(self):
        self.contas: list[Conta] = []

    def buscar(self, numero: int) -> Conta | None:
        return None


banco = Banco()
n = int(input())
for _ in range(n):
    p = input().split()
    print(p[0])
`],
    ["6\nabrir 1 ana\nabrir 2 bia\ndepositar 1 100\ntransferir 1 2 30\nsaldo 1\nsaldo 2\n", "4\nabrir 1 x\ntransferir 1 2 5\ndepositar 9 1\nsaldo 1\n", "5\nabrir 5 z\ndepositar 5 10\ntransferir 5 5 4\ntransferir 5 5 40\nsaldo 5\n"],
  ),
  prog(
    "py-p-batalha",
    ["Projeto: Batalha por turnos", "Project: Turn-based battle"],
    90,
    [r`Crie a base ¦Personagem¦ (¦nome¦, ¦vida¦, ¦forca¦; método ¦dano()¦ = força) e as classes ¦Guerreiro¦ (dano = força + 2) e ¦Mago¦ (dano = força * 2). Leia dois personagens, cada um numa linha: ¦tipo nome vida forca¦ (¦G¦ ou ¦M¦). A cada rodada o primeiro ataca o segundo e depois, se ainda vivo, o segundo ataca o primeiro (¦vida¦ nunca fica abaixo de 0). Mostre ¦nome vida¦ dos dois ao fim de cada rodada, e ao final ¦vencedor: nome¦ (o primeiro a chegar a 0 perde).`, r`Create the base ¦Personagem¦ (¦nome¦, ¦vida¦, ¦forca¦; method ¦dano()¦ = strength) and the classes ¦Guerreiro¦ (damage = strength + 2) and ¦Mago¦ (damage = strength * 2). Read two characters, each on a line: ¦type name life strength¦ (¦G¦ or ¦M¦). In each round the first attacks the second and then, if still alive, the second attacks the first (¦vida¦ never goes below 0). Print ¦name life¦ of both at the end of each round, and at the end ¦vencedor: name¦ (the first to reach 0 loses).`],
    ["O ataque é: alvo.vida = max(0, alvo.vida - self.dano()). Quem ataca chama dano() polimorficamente.", "The attack is: target.vida = max(0, target.vida - self.dano()). The attacker calls dano() polymorphically."],
    [r`class Personagem:
    def __init__(self, nome: str, vida: int, forca: int):
        self.nome = nome
        self.vida = vida
        self.forca = forca

    def dano(self):
        return self.forca


class Guerreiro(Personagem):
    pass


class Mago(Personagem):
    pass


def ler() -> Personagem:
    t, nome, vida, forca = input().split()
    if t == "G":
        return Guerreiro(nome, int(vida), int(forca))
    return Mago(nome, int(vida), int(forca))


a = ler()
b = ler()
print(a.nome, a.vida, b.nome, b.vida)
`, r`class Personagem:
    def __init__(self, nome: str, vida: int, forca: int):
        self.nome = nome
        self.vida = vida
        self.forca = forca

    def dano(self):
        return self.forca


class Guerreiro(Personagem):
    pass


class Mago(Personagem):
    pass


def ler() -> Personagem:
    t, nome, vida, forca = input().split()
    if t == "G":
        return Guerreiro(nome, int(vida), int(forca))
    return Mago(nome, int(vida), int(forca))


a = ler()
b = ler()
print(a.nome, a.vida, b.nome, b.vida)
`],
    ["G rex 20 5\nM mia 15 4\n", "M x 10 6\nG y 10 1\n", "G a 5 9\nG b 5 9\n"],
  ),
]);

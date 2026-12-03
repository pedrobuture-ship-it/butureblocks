import { choice, lesson, mod, num, prog, quiz, r } from "../h";

export const classificacao = mod("py-m-classificacao", ["Classificação: k-NN e logística", "Classification: k-NN and logistic regression"], [
  lesson(
    "py-m-l-classificacao",
    ["Prevendo categorias", "Predicting categories"],
    [
      r`
Na **classificação**, o rótulo é uma categoria: spam ou não, dígito de 0 a 9, "gato" ou "cachorro". O modelo devolve a **classe** de um exemplo novo.

## Medindo o acerto

- **Acurácia**: fração de acertos. Cuidado: se 99% dos e-mails são normais, um modelo que diz "normal" sempre tem 99% de acurácia e não serve para nada.
- **Precisão**: dos que o modelo chamou de positivo, quantos eram mesmo? ¦VP / (VP + FP)¦.
- **Revocação** (recall): dos positivos de verdade, quantos o modelo achou? ¦VP / (VP + FN)¦.

(VP = verdadeiro positivo, FP = falso positivo, FN = falso negativo.) Uma "revocação" alta para doenças evita deixar doentes sem tratamento; uma "precisão" alta evita alarmes falsos.

## k vizinhos mais próximos (k-NN)

A ideia mais simples: **diga que o exemplo novo é como seus vizinhos**. Para classificar um ponto:

1. Calcule a distância até **todos** os exemplos de treino (distância euclidiana, ¦√((x₁-x₂)² + (y₁-y₂)²)¦; para comparar basta o quadrado).
2. Pegue os ¦k¦ **mais próximos**.
3. A classe mais votada entre eles vence.

Não há "treino": o modelo **é** os dados. Cada previsão custa ¦O(n)¦, mas a ideia vale em muitos problemas. ¦k¦ pequeno demais se confunde com ruído; grande demais ignora detalhes.

## Regressão logística

Um modelo linear que devolve uma **probabilidade**. Primeiro o valor linear ¦z = w₁x₁ + w₂x₂ + b¦, depois a **sigmoide**, que espreme qualquer número entre 0 e 1:

¦¦¦python
def sigmoide(z):
    return 1 / (1 + math.exp(-z))
¦¦¦

Se ¦p ≥ 0,5¦, classe 1. A fronteira de decisão é a reta ¦z = 0¦.

O treino é descida do gradiente, com a perda **entropia cruzada** (que pune muito quem tem certeza e erra). O gradiente tem a mesma forma que o da regressão linear:

¦¦¦
∂perda/∂wⱼ = (1/n) · Σ (pᵢ - yᵢ) · xᵢⱼ
∂perda/∂b  = (1/n) · Σ (pᵢ - yᵢ)
¦¦¦

Um **neurônio** de uma rede neural é exatamente isto: soma ponderada mais função de ativação.
`,
      r`
In **classification**, the label is a category: spam or not, a digit from 0 to 9, "cat" or "dog". The model returns the **class** of a new example.

## Measuring correctness

- **Accuracy**: fraction of correct answers. Careful: if 99% of emails are normal, a model that always says "normal" has 99% accuracy and is useless.
- **Precision**: of those the model called positive, how many really were? ¦TP / (TP + FP)¦.
- **Recall**: of the real positives, how many did the model find? ¦TP / (TP + FN)¦.

(TP = true positive, FP = false positive, FN = false negative.) A high recall for diseases avoids leaving sick people untreated; a high precision avoids false alarms.

## k nearest neighbors (k-NN)

The simplest idea: **say the new example is like its neighbors**. To classify a point:

1. Compute the distance to **all** training examples (Euclidean distance, ¦√((x₁-x₂)² + (y₁-y₂)²)¦; to compare, the square is enough).
2. Take the ¦k¦ **nearest**.
3. The most-voted class among them wins.

There is no "training": the model **is** the data. Each prediction costs ¦O(n)¦, but the idea works in many problems. ¦k¦ too small gets confused by noise; too large ignores detail.

## Logistic regression

A linear model that returns a **probability**. First the linear value ¦z = w₁x₁ + w₂x₂ + b¦, then the **sigmoid**, which squeezes any number between 0 and 1:

¦¦¦python
def sigmoid(z):
    return 1 / (1 + math.exp(-z))
¦¦¦

If ¦p ≥ 0.5¦, class 1. The decision boundary is the line ¦z = 0¦.

Training is gradient descent, with the **cross-entropy** loss (which punishes heavily whoever is sure and wrong). The gradient has the same form as the linear regression one:

¦¦¦
∂loss/∂wⱼ = (1/n) · Σ (pᵢ - yᵢ) · xᵢⱼ
∂loss/∂b  = (1/n) · Σ (pᵢ - yᵢ)
¦¦¦

A **neuron** of a neural network is exactly this: weighted sum plus an activation function.
`,
    ],
  ),
  prog(
    "py-m-acuracia",
    ["Acurácia, precisão e revocação", "Accuracy, precision and recall"],
    50,
    [r`Leia ¦n¦, a linha com os ¦n¦ rótulos **reais** (0 ou 1) e a linha com as ¦n¦ **previsões** (0 ou 1). A classe positiva é ¦1¦. Mostre ¦acuracia=… precisao=… revocacao=…¦ com **4 casas decimais**. Se o denominador de precisão ou revocação for 0, mostre ¦0.0000¦ nela.`, r`Read ¦n¦, the line with the ¦n¦ **true** labels (0 or 1) and the line with the ¦n¦ **predictions** (0 or 1). The positive class is ¦1¦. Print ¦acuracia=… precisao=… revocacao=…¦ with **4 decimal places**. If the denominator of precision or recall is 0, print ¦0.0000¦ for it.`],
    ["Conte VP, FP, FN e VN num laço só.", "Count TP, FP, FN and TN in a single loop."],
    [r`n = int(input())
real = list(map(int, input().split()))
prev = list(map(int, input().split()))
`, r`n = int(input())
real = list(map(int, input().split()))
prev = list(map(int, input().split()))
`],
    ["6\n1 0 1 1 0 0\n1 0 0 1 0 1\n", "4\n0 0 0 0\n0 0 0 0\n", "5\n1 1 1 1 1\n0 0 0 0 0\n", "3\n1 0 1\n1 0 1\n", "10\n1 1 0 0 0 0 0 0 0 0\n0 0 0 0 0 0 0 0 0 0\n"],
  ),
  prog(
    "py-m-knn",
    ["k vizinhos mais próximos", "k nearest neighbors"],
    65,
    [r`Leia ¦n¦ e ¦n¦ linhas ¦x y classe¦ (exemplos de treino: dois reais e a classe inteira). Depois ¦q¦ e ¦q¦ linhas ¦x y¦ (consultas) e, por fim, ¦k¦. Para cada consulta mostre a classe prevista, uma por linha: pegue os ¦k¦ treinos de **menor distância ao quadrado** (empate na distância: o de menor índice) e escolha a classe mais votada (empate nos votos: a **menor** classe).`, r`Read ¦n¦ and ¦n¦ lines ¦x y class¦ (training examples: two reals and the integer class). Then ¦q¦ and ¦q¦ lines ¦x y¦ (queries) and, finally, ¦k¦. For each query print the predicted class, one per line: take the ¦k¦ training examples with **smallest squared distance** (distance tie: the lowest index) and choose the most-voted class (vote tie: the **smallest** class).`],
    ["Para cada consulta, uma lista de tuplas (distancia, indice) e .sort(); depois conte os votos dos k primeiros.", "For each query, a list of tuples (distance, index) and .sort(); then count the votes of the first k."],
    [r`n = int(input())
px: list[float] = []
py: list[float] = []
cl: list[int] = []
for _ in range(n):
    sa, sb, sc = input().split()
    px.append(float(sa))
    py.append(float(sb))
    cl.append(int(sc))
q = int(input())
consultas: list[tuple[float, float]] = []
for _ in range(q):
    qa, qb = map(float, input().split())
    consultas.append((qa, qb))
k = int(input())
`, r`n = int(input())
px: list[float] = []
py: list[float] = []
cl: list[int] = []
for _ in range(n):
    sa, sb, sc = input().split()
    px.append(float(sa))
    py.append(float(sb))
    cl.append(int(sc))
q = int(input())
queries: list[tuple[float, float]] = []
for _ in range(q):
    qa, qb = map(float, input().split())
    queries.append((qa, qb))
k = int(input())
`],
    ["6\n1 1 0\n1 2 0\n2 1 0\n8 8 1\n8 9 1\n9 8 1\n2\n1.5 1.5\n8.5 8.5\n3\n", "4\n0 0 0\n0 1 1\n1 0 1\n1 1 0\n1\n0.9 0.1\n1\n", "5\n0 0 2\n1 1 2\n5 5 1\n6 6 1\n9 9 0\n3\n0 1\n6 5\n9 8\n3\n"],
  ),
  prog(
    "py-m-logistica",
    ["Regressão logística", "Logistic regression"],
    80,
    [r`Leia ¦n¦ e ¦n¦ linhas ¦x1 x2 y¦ (dois atributos reais e o rótulo 0 ou 1). Depois ¦taxa¦ e ¦epocas¦. Comece com ¦w1 = w2 = b = 0¦. A cada época calcule, sobre **todos** os exemplos, ¦p = 1 / (1 + math.exp(-z))¦ com ¦z = w1·x1 + w2·x2 + b¦, e o gradiente ¦(1/n)·Σ(p - y)·x¦ para cada parâmetro; atualize os três **juntos**. Mostre ¦w1=… w2=… b=… acuracia=…¦ com **3 casas decimais** (acurácia: fração com ¦p >= 0.5¦ igual ao rótulo, nos mesmos dados).`, r`Read ¦n¦ and ¦n¦ lines ¦x1 x2 y¦ (two real features and the label 0 or 1). Then ¦rate¦ and ¦epochs¦. Start with ¦w1 = w2 = b = 0¦. At each epoch compute, over **all** examples, ¦p = 1 / (1 + math.exp(-z))¦ with ¦z = w1·x1 + w2·x2 + b¦, and the gradient ¦(1/n)·Σ(p - y)·x¦ for each parameter; update the three **together**. Print ¦w1=… w2=… b=… acuracia=…¦ with **3 decimal places** (accuracy: fraction with ¦p >= 0.5¦ equal to the label, on the same data).`],
    ["A atualização usa os valores da época inteira: acumule g1, g2 e gb antes de mudar w1, w2 e b.", "The update uses the whole epoch's values: accumulate g1, g2 and gb before changing w1, w2 and b."],
    [r`import math

n = int(input())
x1: list[float] = []
x2: list[float] = []
y: list[int] = []
for _ in range(n):
    sa, sb, sc = input().split()
    x1.append(float(sa))
    x2.append(float(sb))
    y.append(int(sc))
taxa = float(input())
epocas = int(input())
w1 = 0.0
w2 = 0.0
b = 0.0
`, r`import math

n = int(input())
x1: list[float] = []
x2: list[float] = []
y: list[int] = []
for _ in range(n):
    sa, sb, sc = input().split()
    x1.append(float(sa))
    x2.append(float(sb))
    y.append(int(sc))
taxa = float(input())
epocas = int(input())
w1 = 0.0
w2 = 0.0
b = 0.0
`],
    ["6\n1 1 0\n1 2 0\n2 1 0\n4 4 1\n4 5 1\n5 4 1\n0.1\n1000\n", "4\n0 0 0\n0 1 0\n1 0 0\n1 1 1\n0.5\n2000\n", "6\n-2 -1 0\n-1 -2 0\n-1 -1 0\n1 2 1\n2 1 1\n1 1 1\n0.3\n500\n", "4\n0 0 0\n1 1 1\n2 2 1\n0 1 0\n0.1\n1\n"],
  ),
  quiz("py-m-q-classificacao", ["Quiz: classificação", "Quiz: classification"], [
    choice(["Um modelo diz \"normal\" para todos os e-mails e 99% deles são normais. Qual a acurácia e o que isso mostra?", "A model says \"normal\" for every email and 99% of them are normal. What is the accuracy and what does it show?"], [["99%, mas o modelo não detecta spam algum: acurácia sozinha engana", "99%, but the model detects no spam at all: accuracy alone misleads"], ["50%", "50%"], ["0%", "0%"], ["100%", "100%"]], 0, ["Por isso se olham também a precisão e a revocação.", "That is why precision and recall are also looked at."]),
    choice(["Revocação (recall) responde a:", "Recall answers:"], [["Dos positivos de verdade, quantos o modelo achou?", "Of the real positives, how many did the model find?"], ["Dos que o modelo chamou de positivo, quantos eram mesmo?", "Of those the model called positive, how many really were?"], ["Quantos exemplos há no total?", "How many examples are there in total?"], ["Qual a taxa de aprendizado?", "What is the learning rate?"]], 0, ["VP / (VP + FN).", "TP / (TP + FN)."]),
    choice(["No k-NN, o que acontece com k = 1 em dados com ruído?", "In k-NN, what happens with k = 1 on noisy data?"], [["O modelo segue o ruído (um vizinho esquisito decide tudo)", "The model follows the noise (one odd neighbor decides everything)"], ["Fica mais robusto", "It becomes more robust"], ["Sempre acerta", "It is always right"], ["Dá erro", "It fails"]], 0, ["k maior suaviza a decisão.", "A larger k smooths the decision."]),
    choice(["Para que serve a sigmoide na regressão logística?", "What is the sigmoid for in logistic regression?"], [["Transformar o valor linear em uma probabilidade entre 0 e 1", "Turning the linear value into a probability between 0 and 1"], ["Normalizar os atributos", "Normalizing the features"], ["Calcular a distância", "Computing the distance"], ["Embaralhar os dados", "Shuffling the data"]], 0, ["sigmoide(0) = 0,5: a fronteira de decisão.", "sigmoid(0) = 0.5: the decision boundary."]),
    num(["Em 10 previsões de um classificador binário houve 3 verdadeiros positivos, 1 falso positivo e 2 falsos negativos. Quantos acertos totais (VP + VN) houve, se os 4 restantes são verdadeiros negativos?", "In 10 predictions of a binary classifier there were 3 true positives, 1 false positive and 2 false negatives. How many correct answers in total (TP + TN) were there, if the remaining 4 are true negatives?"], 7, ["3 + 4 = 7, acurácia 70%.", "3 + 4 = 7, accuracy 70%."]),
  ]),
]);

export const arvores = mod("py-m-arvores", ["Probabilidade e árvores", "Probability and trees"], [
  lesson(
    "py-m-l-arvores",
    ["Naive Bayes e árvores de decisão", "Naive Bayes and decision trees"],
    [
      r`
## Naive Bayes: o filtro de spam

Queremos ¦P(classe | palavras da mensagem)¦. Pelo teorema de Bayes:

¦¦¦
P(spam | palavras) ∝ P(spam) · P(palavra₁ | spam) · P(palavra₂ | spam) · …
¦¦¦

O "ingênuo" (**naive**) é supor que as palavras são **independentes** entre si dada a classe. Falso na vida real, mas funciona surpreendentemente bem. Os números vêm de **contagem** nos exemplos de treino.

Dois detalhes práticos:

- **Suavização de Laplace**: se uma palavra nunca apareceu em e-mails de spam, ¦P = 0¦ anularia o produto todo. Somamos 1 à contagem: ¦(c + 1) / (N + 2)¦.
- **Logaritmos**: multiplicar muitas probabilidades pequenas estoura a precisão (vira 0). Somamos ¦log P¦. Como ¦log¦ é crescente, o maior ¦log¦ é a mesma classe.

## Árvores de decisão

Uma árvore é uma sequência de perguntas: "a renda é maior que 3000?" → "tem dívida?" → aprovar. Para **aprender** a árvore, escolhemos, a cada nó, a pergunta que mais **separa** as classes.

## Impureza

Como medir se um grupo é "misturado"? Com ¦pₖ¦ a fração da classe ¦k¦:

- **Gini**: ¦1 - Σ pₖ²¦. Vale 0 se o grupo é puro (uma classe só) e 0,5 no pior caso com duas classes.
- **Entropia**: ¦-Σ pₖ · log₂(pₖ)¦, em bits. 0 se puro, 1 bit se 50/50.

## Escolhendo a melhor divisão

Para cada limiar candidato ¦t¦ de um atributo numérico, divida os dados em ¦x ≤ t¦ e ¦x > t¦ e calcule a **impureza ponderada**: ¦(n_esq · gini_esq + n_dir · gini_dir) / n¦. O limiar de menor impureza vence. Os candidatos naturais são os **pontos médios** entre valores consecutivos ordenados. Uma árvore de **um** nó assim é um "toco" (**decision stump**); repetir o processo em cada lado forma a árvore.

## Cuidado: overfitting

Uma árvore sem limite cresce até **decorar** os dados de treino (cada folha com 1 exemplo). Limite a profundidade ou o tamanho mínimo das folhas. Florestas aleatórias combinam muitas árvores para errar menos.
`,
      r`
## Naive Bayes: the spam filter

We want ¦P(class | words of the message)¦. By Bayes' theorem:

¦¦¦
P(spam | words) ∝ P(spam) · P(word₁ | spam) · P(word₂ | spam) · …
¦¦¦

The "naive" part is assuming the words are **independent** of each other given the class. False in real life, but it works surprisingly well. The numbers come from **counting** in the training examples.

Two practical details:

- **Laplace smoothing**: if a word has never appeared in spam emails, ¦P = 0¦ would wipe out the whole product. We add 1 to the count: ¦(c + 1) / (N + 2)¦.
- **Logarithms**: multiplying many small probabilities overflows precision (becomes 0). We add ¦log P¦. Since ¦log¦ is increasing, the largest ¦log¦ is the same class.

## Decision trees

A tree is a sequence of questions: "is income above 3000?" → "any debt?" → approve. To **learn** the tree, at each node we choose the question that best **separates** the classes.

## Impurity

How do we measure whether a group is "mixed"? With ¦pₖ¦ the fraction of class ¦k¦:

- **Gini**: ¦1 - Σ pₖ²¦. It is 0 if the group is pure (one class only) and 0.5 in the worst case with two classes.
- **Entropy**: ¦-Σ pₖ · log₂(pₖ)¦, in bits. 0 if pure, 1 bit if 50/50.

## Choosing the best split

For each candidate threshold ¦t¦ of a numeric attribute, split the data into ¦x ≤ t¦ and ¦x > t¦ and compute the **weighted impurity**: ¦(n_left · gini_left + n_right · gini_right) / n¦. The threshold with the lowest impurity wins. The natural candidates are the **midpoints** between consecutive sorted values. A **one**-node tree like this is a **decision stump**; repeating the process on each side forms the tree.

## Beware: overfitting

An unbounded tree grows until it **memorizes** the training data (each leaf with 1 example). Limit the depth or the minimum leaf size. Random forests combine many trees to make fewer mistakes.
`,
    ],
  ),
  prog(
    "py-m-gini",
    ["Gini e entropia", "Gini and entropy"],
    50,
    [r`Leia ¦n¦ e a linha com ¦n¦ rótulos inteiros (classes de ¦0¦ a ¦9¦). Mostre ¦gini=… entropia=…¦ com **4 casas decimais**: ¦gini = 1 - Σ p²¦ e ¦entropia = -Σ p·log₂(p)¦ (só para as classes que aparecem; use ¦math.log2¦).`, r`Read ¦n¦ and the line with ¦n¦ integer labels (classes from ¦0¦ to ¦9¦). Print ¦gini=… entropia=…¦ with **4 decimal places**: ¦gini = 1 - Σ p²¦ and ¦entropy = -Σ p·log₂(p)¦ (only for the classes that appear; use ¦math.log2¦).`],
    ["Conte cada classe numa lista de 10 posições.", "Count each class in a list of 10 positions."],
    [r`import math

n = int(input())
rotulos = list(map(int, input().split()))
cont = [0] * 10
`, r`import math

n = int(input())
rotulos = list(map(int, input().split()))
cont = [0] * 10
`],
    ["4\n0 0 1 1\n", "5\n2 2 2 2 2\n", "6\n0 1 2 0 1 2\n", "8\n0 0 0 0 0 0 0 1\n"],
  ),
  prog(
    "py-m-toco",
    ["Toco de decisão", "Decision stump"],
    75,
    [r`Leia ¦n¦ e ¦n¦ linhas ¦x classe¦ (¦x¦ real e ¦classe¦ 0 ou 1). Ache o **limiar** ¦t¦ que melhor divide os dados em ¦x ≤ t¦ e ¦x > t¦. Os candidatos são os **pontos médios** entre valores ¦x¦ **consecutivos distintos** (ordenados). A qualidade é o **Gini ponderado** ¦(n_esq·gini_esq + n_dir·gini_dir) / n¦; vence o de **menor** Gini (empate: o menor limiar). Mostre ¦limiar=… gini=…¦ com 4 casas decimais. Se todos os ¦x¦ forem iguais, mostre ¦sem divisao¦.`, r`Read ¦n¦ and ¦n¦ lines ¦x class¦ (¦x¦ real and ¦class¦ 0 or 1). Find the **threshold** ¦t¦ that best splits the data into ¦x ≤ t¦ and ¦x > t¦. The candidates are the **midpoints** between **consecutive distinct** ¦x¦ values (sorted). Quality is the **weighted Gini** ¦(n_left·gini_left + n_right·gini_right) / n¦; the **lowest** Gini wins (tie: the smallest threshold). Print ¦limiar=… gini=…¦ with 4 decimal places. If all ¦x¦ are equal, print ¦sem divisao¦.`],
    ["Ordene os valores distintos; para cada candidato percorra os dados contando as classes dos dois lados.", "Sort the distinct values; for each candidate go through the data counting the classes on both sides."],
    [r`n = int(input())
xs: list[float] = []
cs: list[int] = []
for _ in range(n):
    a, b = input().split()
    xs.append(float(a))
    cs.append(int(b))
`, r`n = int(input())
xs: list[float] = []
cs: list[int] = []
for _ in range(n):
    a, b = input().split()
    xs.append(float(a))
    cs.append(int(b))
`],
    ["6\n1 0\n2 0\n3 0\n7 1\n8 1\n9 1\n", "6\n1 0\n2 1\n3 0\n4 1\n5 0\n6 1\n", "4\n5 1\n5 0\n5 1\n5 0\n", "5\n10 1\n1 0\n4 0\n8 1\n6 1\n", "2\n0 0\n1 1\n"],
  ),
  prog(
    "py-m-naive",
    ["Filtro de spam (naive Bayes)", "Spam filter (naive Bayes)"],
    85,
    [r`Leia ¦n¦ e ¦n¦ mensagens de treino, uma por linha: a primeira palavra é a classe (¦spam¦ ou ¦ham¦) e as demais são as palavras da mensagem (cada palavra conta **uma vez** por mensagem, mesmo repetida). Depois leia uma mensagem de teste (só palavras). Calcule para cada classe ¦log(P(classe)) + Σ log((c + 1) / (N + 2))¦ sobre as palavras **distintas** da mensagem de teste que **aparecem no vocabulário de treino**, em que ¦c¦ é o número de mensagens da classe com a palavra e ¦N¦ o número de mensagens da classe. Mostre ¦spam=… ham=… -> classe¦ com 3 casas decimais; em empate, ¦ham¦. (Palavras do teste que não estão no treino são ignoradas.)`, r`Read ¦n¦ and ¦n¦ training messages, one per line: the first word is the class (¦spam¦ or ¦ham¦) and the rest are the message's words (each word counts **once** per message, even if repeated). Then read a test message (words only). Compute for each class ¦log(P(class)) + Σ log((c + 1) / (N + 2))¦ over the **distinct** words of the test message that **appear in the training vocabulary**, where ¦c¦ is the number of messages of the class containing the word and ¦N¦ the number of messages of the class. Print ¦spam=… ham=… -> class¦ with 3 decimal places; on a tie, ¦ham¦. (Test words that are not in the training are ignored.)`],
    ["Um dicionário com chave classe + \" \" + palavra conta mensagens; use set() para as palavras distintas de cada mensagem.", "A dictionary with key class + \" \" + word counts messages; use set() for the distinct words of each message."],
    [r`import math

n = int(input())
total = {"spam": 0, "ham": 0}
cont: dict[str, int] = {}
vocab: set[str] = set()
`, r`import math

n = int(input())
total = {"spam": 0, "ham": 0}
cont: dict[str, int] = {}
vocab: set[str] = set()
`],
    ["4\nspam compre agora barato\nspam barato barato oferta\nham reuniao agora amanha\nham almoco amanha reuniao\ncompre barato agora\n", "4\nspam gratis premio\nspam premio clique\nham ola amigo\nham ola mae\nola premio clique\n", "2\nspam a b\nham c d\nx y z\n"],
  ),
  quiz("py-m-q-arvores", ["Quiz: probabilidade e árvores", "Quiz: probability and trees"], [
    choice(["Por que o naive Bayes é chamado de \"ingênuo\"?", "Why is naive Bayes called \"naive\"?"], [["Supõe que as palavras são independentes dada a classe", "It assumes the words are independent given the class"], ["Porque é muito simples de programar", "Because it is very simple to program"], ["Porque erra sempre", "Because it is always wrong"], ["Porque só usa 2 classes", "Because it only uses 2 classes"]], 0, ["A suposição é falsa, mas o resultado é útil.", "The assumption is false, but the result is useful."]),
    choice(["Para que serve a suavização de Laplace?", "What is Laplace smoothing for?"], [["Evitar probabilidade 0 para palavras nunca vistas em uma classe", "Avoiding probability 0 for words never seen in a class"], ["Deixar o texto mais bonito", "Making the text prettier"], ["Acelerar o treino", "Speeding up training"], ["Remover palavras raras", "Removing rare words"]], 0, ["Um zero anularia todo o produto.", "A zero would wipe out the whole product."]),
    choice(["Por que somar logaritmos em vez de multiplicar probabilidades?", "Why add logarithms instead of multiplying probabilities?"], [["Multiplicar muitos números pequenos perde precisão (vira 0)", "Multiplying many small numbers loses precision (becomes 0)"], ["Porque o log é mais rápido", "Because log is faster"], ["Porque probabilidades são negativas", "Because probabilities are negative"], ["Sem motivo", "No reason"]], 0, ["O log é crescente: o maior log é a mesma classe vencedora.", "Log is increasing: the largest log is the same winning class."]),
    choice(["Um grupo com 50% de cada classe tem Gini:", "A group with 50% of each class has Gini:"], ["0,5", "0", "1", "0,25"], 0, ["1 - (0,5² + 0,5²) = 0,5. O grupo puro tem Gini 0.", "1 - (0.5² + 0.5²) = 0.5. A pure group has Gini 0."]),
    num(["Um grupo tem 2 exemplos da classe A e 2 da classe B. Quantos bits tem a entropia?", "A group has 2 examples of class A and 2 of class B. How many bits is the entropy?"], 1, ["Com 50% e 50%: -(0,5·log₂0,5 + 0,5·log₂0,5) = 1 bit.", "With 50% and 50%: -(0.5·log₂0.5 + 0.5·log₂0.5) = 1 bit."]),
  ]),
]);

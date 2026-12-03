import { choice, lesson, mod, num, prog, quiz, r } from "../h";

export const agrupamento = mod("py-m-agrupamento", ["Agrupamento: k-means", "Clustering: k-means"], [
  lesson(
    "py-m-l-kmeans",
    ["Descobrindo grupos sem rótulos", "Discovering groups without labels"],
    [
      r`
Nem sempre há rótulos. Uma loja tem milhares de clientes e quer **agrupar os parecidos**, sem saber de antemão quais são os grupos. É o **aprendizado não supervisionado**, e o algoritmo mais conhecido é o **k-means**.

## O algoritmo

Escolha ¦k¦ (o número de grupos). Cada grupo tem um **centroide**, o ponto no meio dele.

1. **Inicie** os ¦k¦ centroides (por exemplo, com os primeiros ¦k¦ pontos).
2. **Atribua** cada ponto ao centroide **mais próximo**.
3. **Atualize** cada centroide para a **média** dos pontos atribuídos a ele.
4. Repita 2 e 3 até **nada mudar**.

¦¦¦python
while mudou:
    # 2: para cada ponto, o índice do centroide mais próximo
    # 3: nova média de cada grupo (se um grupo ficar vazio, mantenha o centroide)
¦¦¦

Cada volta nunca aumenta o **erro total** (a soma das distâncias ao quadrado de cada ponto ao seu centroide, a **inércia**). Como o erro só cai e há um número finito de atribuições, o algoritmo **termina**, mas pode parar num mínimo local: por isso se roda várias vezes com inícios diferentes.

## Quantos grupos? O "cotovelo"

A inércia sempre cai quando ¦k¦ cresce (com ¦k = n¦ vira 0). Desenhe a inércia contra ¦k¦: onde a queda deixa de ser grande, forma-se um **cotovelo**. É um bom palpite para ¦k¦.

## Cuidados

- Os atributos devem estar na **mesma escala** (normalizados), senão o de maior escala domina a distância.
- O k-means supõe grupos mais ou menos redondos, de tamanho parecido.
- Usos: segmentar clientes, comprimir cores de uma imagem (cada pixel vira o centroide), organizar documentos por assunto.
`,
      r`
There are not always labels. A store has thousands of customers and wants to **group similar ones**, without knowing in advance what the groups are. This is **unsupervised learning**, and the best-known algorithm is **k-means**.

## The algorithm

Choose ¦k¦ (the number of groups). Each group has a **centroid**, the point in the middle of it.

1. **Initialize** the ¦k¦ centroids (for example, with the first ¦k¦ points).
2. **Assign** each point to the **nearest** centroid.
3. **Update** each centroid to the **mean** of the points assigned to it.
4. Repeat 2 and 3 until **nothing changes**.

¦¦¦python
while changed:
    # 2: for each point, the index of the nearest centroid
    # 3: new mean of each group (if a group gets empty, keep the centroid)
¦¦¦

Each round never increases the **total error** (the sum of squared distances from each point to its centroid, the **inertia**). Since the error only falls and there is a finite number of assignments, the algorithm **terminates**, but it may stop at a local minimum: that is why it is run several times with different starts.

## How many groups? The "elbow"

Inertia always falls as ¦k¦ grows (with ¦k = n¦ it becomes 0). Plot inertia against ¦k¦: where the drop stops being large, an **elbow** forms. It is a good guess for ¦k¦.

## Cautions

- The features must be on the **same scale** (normalized), otherwise the one with the larger scale dominates the distance.
- K-means assumes groups that are more or less round and of similar size.
- Uses: segmenting customers, compressing the colors of an image (each pixel becomes its centroid), organizing documents by subject.
`,
    ],
  ),
  prog(
    "py-m-kmeans",
    ["k-means", "k-means"],
    80,
    [r`Leia ¦n k¦ e ¦n¦ linhas ¦x y¦ (reais). Os centroides iniciais são os **primeiros ¦k¦ pontos**. Repita até as atribuições não mudarem (no máximo 100 voltas): atribua cada ponto ao centroide de **menor distância ao quadrado** (empate: o de menor índice) e recalcule cada centroide como a média do seu grupo (grupo vazio: mantém o centroide). Mostre os ¦k¦ centroides, um por linha, ¦x y¦ com **3 casas decimais**, e depois ¦inercia=…¦ (soma das distâncias ao quadrado ao centroide, 3 casas).`, r`Read ¦n k¦ and ¦n¦ lines ¦x y¦ (reals). The initial centroids are the **first ¦k¦ points**. Repeat until the assignments stop changing (at most 100 rounds): assign each point to the centroid with the **smallest squared distance** (tie: the lowest index) and recompute each centroid as the mean of its group (empty group: keeps the centroid). Print the ¦k¦ centroids, one per line, ¦x y¦ with **3 decimal places**, and then ¦inercia=…¦ (sum of squared distances to the centroid, 3 places).`],
    ["Guarde a atribuição de cada ponto numa lista; pare quando uma volta não mudar nenhuma.", "Keep each point's assignment in a list; stop when a round changes none."],
    [r`n, k = map(int, input().split())
px: list[float] = []
py: list[float] = []
for _ in range(n):
    sa, sb = input().split()
    px.append(float(sa))
    py.append(float(sb))
cx = px[:k]
cy = py[:k]
grupo = [-1] * n
`, r`n, k = map(int, input().split())
px: list[float] = []
py: list[float] = []
for _ in range(n):
    sa, sb = input().split()
    px.append(float(sa))
    py.append(float(sb))
cx = px[:k]
cy = py[:k]
grupo = [-1] * n
`],
    ["6 2\n1 1\n9 9\n1 2\n2 1\n8 9\n9 8\n", "6 3\n0 0\n5 5\n10 0\n1 1\n6 6\n9 1\n", "4 1\n0 0\n2 0\n0 2\n2 2\n", "5 5\n1 1\n2 2\n3 3\n4 4\n5 5\n", "8 2\n1 1\n1.5 2\n3 4\n5 7\n3.5 5\n4.5 5\n3.5 4.5\n0 0.5\n"],
  ),
  prog(
    "py-m-cotovelo",
    ["O método do cotovelo", "The elbow method"],
    65,
    [r`Leia ¦n kmax¦ e ¦n¦ linhas ¦x y¦. Para cada ¦k¦ de ¦1¦ a ¦kmax¦, rode o k-means (centroides iniciais = os primeiros ¦k¦ pontos, como na atividade anterior, até estabilizar) e mostre uma linha ¦k=… inercia=…¦ (3 casas). Veja onde a queda deixa de ser grande: esse é o "cotovelo".\n\nSugestão: escreva uma função ¦kmeans(k)¦ que devolve a inércia.`, r`Read ¦n kmax¦ and ¦n¦ lines ¦x y¦. For each ¦k¦ from ¦1¦ to ¦kmax¦, run k-means (initial centroids = the first ¦k¦ points, as in the previous activity, until it stabilizes) and print a line ¦k=… inercia=…¦ (3 places). See where the drop stops being large: that is the "elbow".\n\nSuggestion: write a function ¦kmeans(k)¦ that returns the inertia.`],
    ["A função usa os pontos globais px e py e devolve a soma das distâncias ao quadrado.", "The function uses the global points px and py and returns the sum of squared distances."],
    [r`n, kmax = map(int, input().split())
px: list[float] = []
py: list[float] = []
for _ in range(n):
    sa, sb = input().split()
    px.append(float(sa))
    py.append(float(sb))


def kmeans(k):
    # devolva a inércia
    return 0.0
`, r`n, kmax = map(int, input().split())
px: list[float] = []
py: list[float] = []
for _ in range(n):
    sa, sb = input().split()
    px.append(float(sa))
    py.append(float(sb))


def kmeans(k):
    # return the inertia
    return 0.0
`],
    ["8 4\n1 1\n9 9\n5 1\n1 2\n8 9\n5 2\n2 1\n9 8\n", "6 3\n0 0\n1 1\n10 10\n11 11\n20 0\n21 1\n", "3 3\n0 0\n4 0\n8 0\n"],
  ),
  quiz("py-m-q-kmeans", ["Quiz: agrupamento", "Quiz: clustering"], [
    choice(["O k-means precisa de rótulos nos dados?", "Does k-means need labels in the data?"], [["Não: é aprendizado não supervisionado", "No: it is unsupervised learning"], ["Sim, sempre", "Yes, always"], ["Só no início", "Only at the start"], ["Só no fim", "Only at the end"]], 0, ["Ele descobre os grupos pelas distâncias.", "It discovers the groups from distances."]),
    choice(["Qual a ordem dos passos de cada volta do k-means?", "What is the order of the steps in each round of k-means?"], [["Atribuir cada ponto ao centroide mais próximo; depois recalcular os centroides como médias", "Assign each point to the nearest centroid; then recompute the centroids as means"], ["Calcular a média; depois ordenar", "Compute the mean; then sort"], ["Sortear k pontos novos", "Draw k new points"], ["Remover o ponto mais distante", "Remove the farthest point"]], 0, ["Atribuição e atualização se alternam até estabilizar.", "Assignment and update alternate until it stabilizes."]),
    choice(["Por que normalizar os atributos antes do k-means?", "Why normalize the features before k-means?"], [["Para um atributo de escala grande não dominar a distância", "So a large-scale feature does not dominate the distance"], ["Para ter mais pontos", "To have more points"], ["Para acelerar a leitura", "To speed up reading"], ["Não é necessário", "It is not necessary"]], 0, ["Renda em reais e idade em anos teriam pesos muito desiguais.", "Income in dollars and age in years would have very unequal weights."]),
    choice(["O que a inércia mede?", "What does inertia measure?"], [["A soma das distâncias ao quadrado de cada ponto ao seu centroide", "The sum of squared distances from each point to its centroid"], ["O número de grupos", "The number of groups"], ["O tempo de execução", "The running time"], ["A média dos pontos", "The mean of the points"]], 0, ["Quanto menor, mais compactos os grupos.", "The smaller, the more compact the groups."]),
    num(["Com k = n (um grupo por ponto), quanto vale a inércia?", "With k = n (one group per point), what is the inertia?"], 0, ["Cada ponto é o próprio centroide: distância 0.", "Each point is its own centroid: distance 0."]),
  ]),
]);

export const redes = mod("py-m-redes", ["Redes neurais", "Neural networks"], [
  lesson(
    "py-m-l-redes",
    ["Do neurônio à rede", "From the neuron to the network"],
    [
      r`
## O neurônio

Já o conhecemos da regressão logística: pesos, soma, função de ativação.

¦¦¦
saída = ativação(w₁·x₁ + w₂·x₂ + … + b)
¦¦¦

O **perceptron** (1958) é o mais simples: a ativação é um **degrau** (¦1¦ se a soma ≥ 0, senão ¦0¦). Aprende com uma regra direta: para cada exemplo errado, empurre os pesos na direção certa:

¦¦¦python
erro = y - previsao                  # -1, 0 ou 1
w1 += erro * x1
w2 += erro * x2
b  += erro
¦¦¦

Se os dados puderem ser separados por **uma reta**, o perceptron **converge** (acaba acertando tudo). AND e OR podem. Mas o **XOR** (verdadeiro quando as entradas **diferem**) não: nenhuma reta separa (0,0) e (1,1) de (0,1) e (1,0). Esse limite, mostrado em 1969, quase matou o campo por anos.

## A solução: camadas

Dois neurônios ocultos juntos, mais um neurônio de saída, resolvem o XOR: cada neurônio oculto traça **uma reta**, e a saída **combina** as duas. Uma rede de várias **camadas** com ativações não lineares pode aproximar praticamente qualquer função.

## Propagação para a frente

Calcule camada por camada: a saída de uma é a entrada da seguinte.

¦¦¦python
h1 = sigmoide(w[0][0] * x1 + w[0][1] * x2 + b[0])
h2 = sigmoide(w[1][0] * x1 + w[1][1] * x2 + b[1])
saida = sigmoide(v[0] * h1 + v[1] * h2 + c)
¦¦¦

## Retropropagação (backpropagation)

Como saber quanto cada peso contribuiu para o erro? Com a **regra da cadeia** do cálculo, levamos o erro **de trás para a frente**:

1. Erro na saída: ¦d_saida = (saida - y) · saida · (1 - saida)¦ (derivada da sigmoide: ¦s(1-s)¦).
2. Cada neurônio oculto recebe uma fatia proporcional ao peso que o liga à saída: ¦d_oculto = d_saida · v · h · (1 - h)¦.
3. Cada peso: ¦peso -= taxa · d_do_neurônio · entrada_do_peso¦.

Treinar = repetir isso para todos os exemplos, muitas épocas.

## O que cresce daqui

Mais camadas (**aprendizado profundo**), mais neurônios, ativações melhores (ReLU), otimizadores melhores (Adam), muito mais dados e GPUs para somar e multiplicar milhões de vezes por segundo. Mas o **núcleo é o que você escreve neste módulo**: propagar para a frente, calcular o erro, retropropagar, ajustar. Um LLM é uma rede enorme (arquitetura **Transformer**), treinada com este mesmo ciclo para **prever o próximo token**, que você viu no módulo de linguagem da trilha de IA.
`,
      r`
## The neuron

We already know it from logistic regression: weights, sum, activation function.

¦¦¦
output = activation(w₁·x₁ + w₂·x₂ + … + b)
¦¦¦

The **perceptron** (1958) is the simplest: the activation is a **step** (¦1¦ if the sum ≥ 0, else ¦0¦). It learns with a direct rule: for each wrong example, push the weights in the right direction:

¦¦¦python
error = y - prediction                # -1, 0 or 1
w1 += error * x1
w2 += error * x2
b  += error
¦¦¦

If the data can be separated by **one line**, the perceptron **converges** (it ends up getting everything right). AND and OR can. But **XOR** (true when the inputs **differ**) cannot: no line separates (0,0) and (1,1) from (0,1) and (1,0). That limit, shown in 1969, nearly killed the field for years.

## The solution: layers

Two hidden neurons together, plus an output neuron, solve XOR: each hidden neuron draws **one line**, and the output **combines** the two. A network of several **layers** with nonlinear activations can approximate practically any function.

## Forward propagation

Compute layer by layer: the output of one is the input of the next.

¦¦¦python
h1 = sigmoid(w[0][0] * x1 + w[0][1] * x2 + b[0])
h2 = sigmoid(w[1][0] * x1 + w[1][1] * x2 + b[1])
output = sigmoid(v[0] * h1 + v[1] * h2 + c)
¦¦¦

## Backpropagation

How do we know how much each weight contributed to the error? With the **chain rule** from calculus, we carry the error **from back to front**:

1. Error at the output: ¦d_out = (output - y) · output · (1 - output)¦ (sigmoid derivative: ¦s(1-s)¦).
2. Each hidden neuron gets a share proportional to the weight linking it to the output: ¦d_hidden = d_out · v · h · (1 - h)¦.
3. Each weight: ¦weight -= rate · neuron_d · weight_input¦.

Training = repeating this for all examples, for many epochs.

## What grows from here

More layers (**deep learning**), more neurons, better activations (ReLU), better optimizers (Adam), far more data and GPUs to add and multiply millions of times per second. But the **core is what you write in this module**: forward pass, compute the error, backpropagate, adjust. An LLM is a huge network (the **Transformer** architecture), trained with this same cycle to **predict the next token**, which you saw in the language module of the AI track.
`,
    ],
  ),
  prog(
    "py-m-perceptron",
    ["O perceptron", "The perceptron"],
    60,
    [r`Leia ¦n¦ e ¦n¦ linhas ¦x1 x2 y¦ (inteiros 0 ou 1). Treine um perceptron: ¦w1 = w2 = b = 0¦; a cada época, para cada exemplo **na ordem**, ¦previsao = 1¦ se ¦w1·x1 + w2·x2 + b >= 0¦, senão ¦0¦; ¦erro = y - previsao¦; atualize ¦w1 += erro·x1¦, ¦w2 += erro·x2¦, ¦b += erro¦. Pare quando uma época inteira não tiver erros (no máximo 100 épocas). Mostre ¦w1=… w2=… b=… epocas=…¦ (as épocas contam a última, sem erros), ou ¦nao convergiu¦.`, r`Read ¦n¦ and ¦n¦ lines ¦x1 x2 y¦ (integers 0 or 1). Train a perceptron: ¦w1 = w2 = b = 0¦; at each epoch, for each example **in order**, ¦prediction = 1¦ if ¦w1·x1 + w2·x2 + b >= 0¦, else ¦0¦; ¦error = y - prediction¦; update ¦w1 += error·x1¦, ¦w2 += error·x2¦, ¦b += error¦. Stop when a whole epoch has no errors (at most 100 epochs). Print ¦w1=… w2=… b=… epocas=…¦ (the epochs count the last one, with no errors), or ¦nao convergiu¦.`],
    ["Uma variável 'erros' por época; se ela fica 0, o treino acabou.", "A variable 'errors' per epoch; if it stays 0, training is over."],
    [r`n = int(input())
x1: list[int] = []
x2: list[int] = []
y: list[int] = []
for _ in range(n):
    sa, sb, sc = input().split()
    x1.append(int(sa))
    x2.append(int(sb))
    y.append(int(sc))
w1 = 0
w2 = 0
b = 0
`, r`n = int(input())
x1: list[int] = []
x2: list[int] = []
y: list[int] = []
for _ in range(n):
    sa, sb, sc = input().split()
    x1.append(int(sa))
    x2.append(int(sb))
    y.append(int(sc))
w1 = 0
w2 = 0
b = 0
`],
    ["4\n0 0 0\n0 1 0\n1 0 0\n1 1 1\n", "4\n0 0 0\n0 1 1\n1 0 1\n1 1 1\n", "4\n0 0 0\n0 1 1\n1 0 1\n1 1 0\n", "4\n0 0 1\n0 1 1\n1 0 0\n1 1 0\n"],
  ),
  prog(
    "py-m-xor",
    ["XOR com retropropagação", "XOR with backpropagation"],
    95,
    [r`Rede 2-2-1 com sigmoide em todos os neurônios. Pesos **iniciais fixos**: ocultos ¦w = [[0.5, -0.4], [0.3, 0.8]]¦ (linha ¦j¦ = pesos do neurônio oculto ¦j¦) e ¦b = [0.1, -0.2]¦; saída ¦v = [0.7, -0.6]¦ e ¦c = 0.05¦. Dados XOR, **nesta ordem**: ¦(0,0)→0¦, ¦(0,1)→1¦, ¦(1,0)→1¦, ¦(1,1)→0¦. Leia ¦taxa¦ e ¦epocas¦. A cada época, para cada exemplo, **atualize logo depois dele** (gradiente estocástico): calcule ¦h¦ e ¦saida¦; ¦d_saida = (saida - y)·saida·(1 - saida)¦; ¦d_h[j] = d_saida·v[j]·h[j]·(1 - h[j])¦ (com o ¦v¦ **antes** da atualização); então ¦v[j] -= taxa·d_saida·h[j]¦, ¦c -= taxa·d_saida¦, ¦w[j][i] -= taxa·d_h[j]·x[i]¦, ¦b[j] -= taxa·d_h[j]¦. No fim mostre as 4 saídas, uma por linha: ¦x1 x2 -> saida¦ com 3 casas.`, r`A 2-2-1 network with sigmoid on every neuron. **Fixed initial** weights: hidden ¦w = [[0.5, -0.4], [0.3, 0.8]]¦ (row ¦j¦ = weights of hidden neuron ¦j¦) and ¦b = [0.1, -0.2]¦; output ¦v = [0.7, -0.6]¦ and ¦c = 0.05¦. XOR data, **in this order**: ¦(0,0)→0¦, ¦(0,1)→1¦, ¦(1,0)→1¦, ¦(1,1)→0¦. Read ¦rate¦ and ¦epochs¦. At each epoch, for each example, **update right after it** (stochastic gradient): compute ¦h¦ and ¦output¦; ¦d_out = (output - y)·output·(1 - output)¦; ¦d_h[j] = d_out·v[j]·h[j]·(1 - h[j])¦ (with ¦v¦ **before** the update); then ¦v[j] -= rate·d_out·h[j]¦, ¦c -= rate·d_out¦, ¦w[j][i] -= rate·d_h[j]·x[i]¦, ¦b[j] -= rate·d_h[j]¦. At the end print the 4 outputs, one per line: ¦x1 x2 -> output¦ with 3 places.`],
    ["Uma função sigmoide(z) e uma função saida(x1, x2) que devolve h0, h1 e a saída ajudam a não repetir código.", "A sigmoid(z) function and an output(x1, x2) function that returns h0, h1 and the output help avoid repeating code."],
    [r`import math

taxa = float(input())
epocas = int(input())
w = [[0.5, -0.4], [0.3, 0.8]]
b = [0.1, -0.2]
v = [0.7, -0.6]
c = 0.05
xs = [[0, 0], [0, 1], [1, 0], [1, 1]]
ys = [0, 1, 1, 0]


def sigmoide(z):
    return 1 / (1 + math.exp(-z))
`, r`import math

taxa = float(input())
epocas = int(input())
w = [[0.5, -0.4], [0.3, 0.8]]
b = [0.1, -0.2]
v = [0.7, -0.6]
c = 0.05
xs = [[0, 0], [0, 1], [1, 0], [1, 1]]
ys = [0, 1, 1, 0]


def sigmoide(z):
    return 1 / (1 + math.exp(-z))
`],
    ["0.5\n10000\n", "1.0\n3000\n", "0.5\n0\n", "0.5\n100\n"],
    { ms: 15000 },
  ),
  prog(
    "py-m-formas",
    ["Reconhecendo formas 3×3", "Recognizing 3×3 shapes"],
    80,
    [r`Imagens de 3×3 pixels, cada uma como um texto de 9 dígitos ¦0¦/¦1¦ (linha por linha) e um rótulo (¦0¦ = letra I, ¦1¦ = letra L, por exemplo). Leia ¦n¦ e ¦n¦ linhas ¦pixels rotulo¦, depois ¦taxa¦, ¦epocas¦ e uma imagem de teste (9 dígitos). Treine **um neurônio sigmoide** com 9 entradas: pesos e ¦b¦ iniciam em ¦0.0¦; a cada época, para cada exemplo **em ordem**, ¦p = sigmoide(z)¦, ¦erro = p - rotulo¦ e **atualize logo**: ¦w[i] -= taxa·erro·x[i]¦ e ¦b -= taxa·erro¦. Mostre ¦p=… classe=…¦ para a imagem de teste (3 casas; classe ¦1¦ se ¦p >= 0.5¦).`, r`3×3-pixel images, each as a text of 9 digits ¦0¦/¦1¦ (row by row) and a label (¦0¦ = letter I, ¦1¦ = letter L, for example). Read ¦n¦ and ¦n¦ lines ¦pixels label¦, then ¦rate¦, ¦epochs¦ and a test image (9 digits). Train **one sigmoid neuron** with 9 inputs: weights and ¦b¦ start at ¦0.0¦; at each epoch, for each example **in order**, ¦p = sigmoid(z)¦, ¦error = p - label¦ and **update right away**: ¦w[i] -= rate·error·x[i]¦ and ¦b -= rate·error¦. Print ¦p=… classe=…¦ for the test image (3 places; class ¦1¦ if ¦p >= 0.5¦).`],
    ["Converta cada texto de 9 dígitos em 9 números com [int(ch) for ch in texto].", "Convert each 9-digit text into 9 numbers with [int(ch) for ch in text]."],
    [r`import math

n = int(input())
imgs: list[list[int]] = []
rot: list[int] = []
for _ in range(n):
    texto, r0 = input().split()
    imgs.append([int(ch) for ch in texto])
    rot.append(int(r0))
taxa = float(input())
epocas = int(input())
teste = [int(ch) for ch in input()]
w = [0.0] * 9
b = 0.0
`, r`import math

n = int(input())
imgs: list[list[int]] = []
rot: list[int] = []
for _ in range(n):
    texto, r0 = input().split()
    imgs.append([int(ch) for ch in texto])
    rot.append(int(r0))
taxa = float(input())
epocas = int(input())
teste = [int(ch) for ch in input()]
w = [0.0] * 9
b = 0.0
`],
    ["4\n010010010 0\n111010010 0\n010010011 0\n100100111 1\n0.5\n200\n100100111\n", "4\n010010010 0\n111010111 0\n100100111 1\n100100110 1\n0.5\n300\n010010010\n", "4\n010010010 0\n010010010 0\n100100111 1\n100100111 1\n0.3\n500\n100110111\n", "2\n111000000 0\n000000111 1\n1.0\n100\n111000000\n"],
  ),
  lesson(
    "py-m-l-fim",
    ["E agora? Do seu código aos modelos de verdade", "What now? From your code to real models"],
    [
      r`
Você escreveu, sem bibliotecas, as peças do aprendizado de máquina moderno:

| O que você fez | Onde aparece na prática |
|---|---|
| Média, variância, normalização | Pré-processamento de qualquer pipeline |
| Treino / teste, embaralhar com seed | Toda avaliação séria de modelos |
| Mínimos quadrados, MSE, R² | Regressão em estatística e ciência de dados |
| Descida do gradiente | O otimizador de **todo** modelo de aprendizado profundo |
| Regressão logística, sigmoide | Classificadores, e o neurônio de redes neurais |
| k-NN, k-means | Busca por similaridade, recomendação, segmentação |
| Naive Bayes, árvores | Filtros de spam, modelos tabulares (florestas, XGBoost) |
| Retropropagação | O cálculo do gradiente em redes com bilhões de pesos |

## O que as bibliotecas fazem por você

- **NumPy**: arrays e contas matriciais rápidas (os seus laços ¦for¦, vetorizados em C/Fortran).
- **scikit-learn**: tudo desta trilha, pronto e otimizado (¦LinearRegression¦, ¦KMeans¦, ¦DecisionTree¦…).
- **PyTorch / JAX**: **diferenciação automática** (você não escreve a retropropagação à mão!), GPUs e blocos prontos para redes profundas e Transformers.

Como você sabe o que acontece por baixo, vai usá-las **entendendo** o que o ¦.fit()¦ faz, saber **por que** um treino diverge (taxa alta?), por que o modelo "decorou" (overfitting?) e quando os dados enganam (vazamento entre treino e teste, atributos em escalas diferentes).

## Pontos de atenção que nenhuma biblioteca resolve

- **Dados ruins** produzem modelos ruins ("lixo entra, lixo sai"), e vieses nos dados viram vieses no modelo.
- **Avalie no que importa**: acurácia não basta (lembra do spam?). Escolha métricas que reflitam o custo real dos erros.
- **Explique e desconfie**: um modelo com ótimo R² nos dados que viu pode falhar no mundo real.

## Para onde ir

- Voltar à trilha de **IA** e combinar: usar A* ou minimax com uma **função de avaliação aprendida**.
- Estudar **Transformers** e atenção: o passo que falta entre o seu neurônio e um LLM.
- Praticar com conjuntos de dados reais (Kaggle, UCI) e as bibliotecas acima.

Parabéns por chegar até aqui!
`,
      r`
You wrote, without libraries, the pieces of modern machine learning:

| What you did | Where it shows up in practice |
|---|---|
| Mean, variance, normalization | Preprocessing in any pipeline |
| Train / test, shuffling with a seed | Every serious model evaluation |
| Least squares, MSE, R² | Regression in statistics and data science |
| Gradient descent | The optimizer of **every** deep learning model |
| Logistic regression, sigmoid | Classifiers, and the neuron of neural networks |
| k-NN, k-means | Similarity search, recommendation, segmentation |
| Naive Bayes, trees | Spam filters, tabular models (forests, XGBoost) |
| Backpropagation | Computing the gradient in networks with billions of weights |

## What libraries do for you

- **NumPy**: arrays and fast matrix math (your ¦for¦ loops, vectorized in C/Fortran).
- **scikit-learn**: everything in this track, ready and optimized (¦LinearRegression¦, ¦KMeans¦, ¦DecisionTree¦…).
- **PyTorch / JAX**: **automatic differentiation** (you do not write backpropagation by hand!), GPUs and ready-made blocks for deep networks and Transformers.

Since you know what happens underneath, you will use them **understanding** what ¦.fit()¦ does, knowing **why** a training run diverges (high rate?), why the model "memorized" (overfitting?) and when the data misleads (leakage between train and test, features on different scales).

## Points of attention no library solves

- **Bad data** produces bad models ("garbage in, garbage out"), and biases in the data become biases in the model.
- **Evaluate on what matters**: accuracy is not enough (remember spam?). Choose metrics that reflect the real cost of mistakes.
- **Explain and doubt**: a model with a great R² on the data it saw may fail in the real world.

## Where to go

- Go back to the **AI** track and combine: use A* or minimax with a **learned evaluation function**.
- Study **Transformers** and attention: the missing step between your neuron and an LLM.
- Practice with real datasets (Kaggle, UCI) and the libraries above.

Congratulations on getting this far!
`,
    ],
  ),
  quiz("py-m-q-redes", ["Quiz: redes neurais", "Quiz: neural networks"], [
    choice(["Por que um único perceptron não resolve o XOR?", "Why can a single perceptron not solve XOR?"], [["Nenhuma reta separa as duas classes do XOR", "No line separates the two XOR classes"], ["Faltam dados", "There is not enough data"], ["A taxa de aprendizado é pequena", "The learning rate is small"], ["O XOR é impossível para qualquer rede", "XOR is impossible for any network"]], 0, ["Com uma camada oculta, ele se resolve.", "With a hidden layer, it is solved."]),
    choice(["O que a retropropagação calcula?", "What does backpropagation compute?"], [["O gradiente da perda em relação a cada peso, de trás para a frente", "The gradient of the loss with respect to each weight, from back to front"], ["Os dados de teste", "The test data"], ["O número de camadas", "The number of layers"], ["A taxa de aprendizado", "The learning rate"]], 0, ["Usa a regra da cadeia do cálculo.", "It uses the chain rule from calculus."]),
    choice(["Qual a derivada da sigmoide s(z), usada na retropropagação?", "What is the derivative of the sigmoid s(z), used in backpropagation?"], ["s(1 - s)", "s", "1 - s", "s²"], 0, ["Por isso se guardam as saídas da propagação para a frente.", "That is why the forward-pass outputs are kept."]),
    choice(["O que um LLM tem em comum com o seu XOR de 2-2-1?", "What does an LLM have in common with your 2-2-1 XOR?"], [["É uma rede neural treinada por descida do gradiente com retropropagação", "It is a neural network trained by gradient descent with backpropagation"], ["Nada", "Nothing"], ["Usa os mesmos 9 pesos", "It uses the same 9 weights"], ["Só os dados", "Only the data"]], 0, ["Muda a escala (bilhões de pesos) e a arquitetura (Transformer), não o ciclo.", "The scale (billions of weights) and architecture (Transformer) change, not the cycle."]),
    num(["Uma rede 2-2-1 (com os vieses) tem quantos parâmetros? (2 ocultos × 2 entradas + 2 vieses + 2 pesos de saída + 1 viés)", "A 2-2-1 network (with biases) has how many parameters? (2 hidden × 2 inputs + 2 biases + 2 output weights + 1 bias)"], 9, ["4 + 2 + 2 + 1 = 9.", "4 + 2 + 2 + 1 = 9."]),
  ]),
]);

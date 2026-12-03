import { choice, lesson, mod, num, prog, quiz, r } from "../h";

export const dados = mod("py-m-dados", ["Dados: o combustível do aprendizado", "Data: the fuel of learning"], [
  lesson(
    "py-m-l-dados",
    ["O que é aprender com dados", "What learning from data is"],
    [
      r`
Num programa comum, **você** escreve as regras: "se a nota é maior que 6, aprova". No **aprendizado de máquina** (machine learning, ML), você dá **exemplos** e o programa **descobre as regras sozinho**: ele ajusta números até acertar bem os exemplos.

## As peças

- **Exemplo (amostra)**: uma linha dos dados. Uma casa: ¦área, quartos, preço¦.
- **Atributos (features)**: o que se sabe do exemplo (área, quartos), geralmente números.
- **Rótulo (label, alvo)**: o que se quer prever (o preço, ou "spam"/"não spam").
- **Modelo**: uma fórmula com **parâmetros** (números que ele ajusta) que transforma atributos em previsão.
- **Treino**: ajustar os parâmetros para errar menos nos exemplos.

## Tipos de problema

| Tipo | Rótulo | Exemplo |
|---|---|---|
| **Regressão** | um número | prever o preço de uma casa |
| **Classificação** | uma categoria | spam ou não spam |
| **Agrupamento** | não tem: descobre grupos | separar clientes parecidos |

Quando há rótulos, é aprendizado **supervisionado**; sem rótulos, **não supervisionado**.

## Treino e teste: não confie no que o modelo já viu

Um modelo pode "decorar" os exemplos de treino e errar tudo que for novo (**overfitting**, ou sobreajuste). Por isso **separamos** os dados: uma parte (por exemplo 80%) **treina**, outra (20%) fica **escondida** até o fim, só para **testar**. O erro no teste é a medida honesta.

Antes de separar, **embaralhe** (com uma ¦seed¦ fixa, para repetir): se os dados estão ordenados, o teste pode ficar só com um tipo de exemplo.

## Estatística básica

- **Média**: a soma dividida pela quantidade.
- **Variância**: a média dos quadrados dos desvios em relação à média. **Desvio padrão**: a raiz da variância (na mesma unidade dos dados).

## Normalizar

Atributos em escalas muito diferentes (área em m², quartos de 1 a 5) atrapalham o treino. Dois jeitos de colocá-los na mesma escala:

- **min-max**: ¦(x - min) / (max - min)¦, tudo entre 0 e 1;
- **z-score**: ¦(x - média) / desvio¦, média 0 e desvio 1.
`,
      r`
In an ordinary program, **you** write the rules: "if the grade is above 6, pass". In **machine learning** (ML), you give **examples** and the program **discovers the rules by itself**: it adjusts numbers until it gets the examples right.

## The pieces

- **Example (sample)**: one row of the data. A house: ¦area, bedrooms, price¦.
- **Attributes (features)**: what is known about the example (area, bedrooms), usually numbers.
- **Label (target)**: what you want to predict (the price, or "spam"/"not spam").
- **Model**: a formula with **parameters** (numbers it adjusts) that turns features into a prediction.
- **Training**: adjusting the parameters to make fewer mistakes on the examples.

## Kinds of problem

| Kind | Label | Example |
|---|---|---|
| **Regression** | a number | predicting a house's price |
| **Classification** | a category | spam or not spam |
| **Clustering** | none: finds groups | separating similar customers |

When there are labels, it is **supervised** learning; without labels, **unsupervised**.

## Train and test: do not trust what the model has already seen

A model can "memorize" the training examples and get everything new wrong (**overfitting**). That is why we **split** the data: one part (say 80%) **trains**, another (20%) stays **hidden** until the end, only to **test**. The error on the test is the honest measure.

Before splitting, **shuffle** (with a fixed ¦seed¦, to repeat): if the data is sorted, the test may end up with only one kind of example.

## Basic statistics

- **Mean**: the sum divided by the count.
- **Variance**: the mean of the squared deviations from the mean. **Standard deviation**: the square root of the variance (in the same unit as the data).

## Normalizing

Features on very different scales (area in m², bedrooms from 1 to 5) get in the way of training. Two ways to put them on the same scale:

- **min-max**: ¦(x - min) / (max - min)¦, everything between 0 and 1;
- **z-score**: ¦(x - mean) / deviation¦, mean 0 and deviation 1.
`,
    ],
  ),
  prog(
    "py-m-estatistica",
    ["Média, variância e desvio", "Mean, variance and deviation"],
    40,
    [r`Leia ¦n¦ e depois ¦n¦ números reais (na mesma linha). Mostre ¦media=… variancia=… desvio=…¦ com **4 casas decimais**. A variância é a **populacional**: a média de ¦(x - media)²¦ (divide por ¦n¦). O desvio é a raiz dela (¦math.sqrt¦).`, r`Read ¦n¦ and then ¦n¦ real numbers (on the same line). Print ¦media=… variancia=… desvio=…¦ with **4 decimal places**. The variance is the **population** one: the mean of ¦(x - mean)²¦ (divide by ¦n¦). The deviation is its square root (¦math.sqrt¦).`],
    ["Calcule a média primeiro; depois some (x - media) * (x - media).", "Compute the mean first; then add up (x - mean) * (x - mean)."],
    [r`import math

n = int(input())
xs = list(map(float, input().split()))
`, r`import math

n = int(input())
xs = list(map(float, input().split()))
`],
    ["5\n2 4 4 4 5\n", "1\n7\n", "4\n1.5 2.5 3.5 4.5\n", "6\n10 10 10 10 10 10\n", "3\n-1 0 1\n"],
  ),
  prog(
    "py-m-normalizar",
    ["Normalizando dados", "Normalizing data"],
    45,
    [r`Leia ¦n¦ e ¦n¦ números reais (na mesma linha). Mostre duas linhas, cada uma com os ¦n¦ valores com **3 casas decimais**, separados por espaço:\n\n1. a normalização **min-max** ¦(x - min) / (max - min)¦;\n2. o **z-score** ¦(x - media) / desvio¦ (desvio populacional).\n\nOs testes não têm todos os valores iguais.`, r`Read ¦n¦ and ¦n¦ real numbers (on the same line). Print two lines, each with the ¦n¦ values with **3 decimal places**, separated by spaces:\n\n1. the **min-max** normalization ¦(x - min) / (max - min)¦;\n2. the **z-score** ¦(x - mean) / deviation¦ (population deviation).\n\nThe tests never have all values equal.`],
    ["Use min(xs), max(xs) e, para o z-score, a média e o desvio como na atividade anterior.", "Use min(xs), max(xs) and, for the z-score, the mean and deviation as in the previous activity."],
    [r`import math

n = int(input())
xs = list(map(float, input().split()))
`, r`import math

n = int(input())
xs = list(map(float, input().split()))
`],
    ["5\n2 4 4 4 5\n", "3\n10 20 30\n", "4\n-5 0 5 10\n", "2\n1 3\n"],
  ),
  prog(
    "py-m-treino-teste",
    ["Dividindo treino e teste", "Splitting train and test"],
    50,
    [r`Leia ¦n¦, a fração de treino ¦f¦ (real) e ¦seed¦, um por linha. Faça a lista de índices ¦0..n-1¦, chame ¦random.seed(seed)¦ e ¦random.shuffle(indices)¦. Os primeiros ¦int(n * f)¦ vão para o **treino** e o resto para o **teste**. Mostre ¦treino: …¦ e ¦teste: …¦ (índices separados por espaço). O resultado é igual ao do Python de verdade.`, r`Read ¦n¦, the training fraction ¦f¦ (real) and ¦seed¦, one per line. Make the list of indices ¦0..n-1¦, call ¦random.seed(seed)¦ and ¦random.shuffle(indices)¦. The first ¦int(n * f)¦ go to **training** and the rest to **testing**. Print ¦treino: …¦ and ¦teste: …¦ (indices separated by spaces). The result matches real Python's.`],
    ["Fatias: indices[:k] e indices[k:].", "Slices: indices[:k] and indices[k:]."],
    [r`import random

n = int(input())
f = float(input())
seed = int(input())
`, r`import random

n = int(input())
f = float(input())
seed = int(input())
`],
    ["10\n0.8\n1\n", "10\n0.5\n42\n", "7\n0.7\n3\n", "20\n0.75\n2025\n", "1\n1.0\n0\n"],
  ),
  quiz("py-m-q-dados", ["Quiz: dados", "Quiz: data"], [
    choice(["Prever o preço de uma casa a partir da área é um problema de:", "Predicting a house's price from its area is a problem of:"], [["Regressão", "Regression"], ["Classificação", "Classification"], ["Agrupamento", "Clustering"], ["Busca", "Search"]], 0, ["O alvo é um número contínuo.", "The target is a continuous number."]),
    choice(["Por que não se mede a qualidade do modelo nos mesmos dados usados no treino?", "Why is the model's quality not measured on the same data used in training?"], [["Ele pode ter decorado os exemplos (overfitting) e errar o que é novo", "It may have memorized the examples (overfitting) and get new things wrong"], ["Porque os dados de treino acabam", "Because the training data runs out"], ["Porque o teste é mais rápido", "Because testing is faster"], ["Não há motivo", "There is no reason"]], 0, ["O erro no teste mostra se o modelo generaliza.", "The test error shows whether the model generalizes."]),
    choice(["Para que serve normalizar atributos?", "What is normalizing features for?"], [["Colocá-los em escalas parecidas para o treino funcionar melhor", "Putting them on similar scales so training works better"], ["Apagar os valores repetidos", "Deleting repeated values"], ["Ordenar os dados", "Sorting the data"], ["Ocultar dados", "Hiding data"]], 0, ["Escalas muito diferentes atrapalham a descida do gradiente.", "Very different scales get in the way of gradient descent."]),
    choice(["Em agrupamento (clustering), os exemplos têm rótulos?", "In clustering, do the examples have labels?"], [["Não: o algoritmo descobre os grupos", "No: the algorithm discovers the groups"], ["Sim, sempre", "Yes, always"], ["Só metade", "Only half"], ["Só no teste", "Only in the test"]], 0, ["É aprendizado não supervisionado.", "It is unsupervised learning."]),
    num(["A média de 2, 4, 4, 4, 5, 5, 7, 9 é 5. Quanto vale a variância populacional?", "The mean of 2, 4, 4, 4, 5, 5, 7, 9 is 5. What is the population variance?"], 4, ["Os desvios ao quadrado: 9, 1, 1, 1, 0, 0, 4, 16; a soma é 32 e 32 / 8 = 4.", "The squared deviations: 9, 1, 1, 1, 0, 0, 4, 16; the sum is 32 and 32 / 8 = 4."]),
  ]),
]);

export const regressao = mod("py-m-regressao", ["Regressão linear", "Linear regression"], [
  lesson(
    "py-m-l-regressao",
    ["Ajustando uma reta", "Fitting a line"],
    [
      r`
O modelo mais simples de ML: uma **reta**. Dada uma entrada ¦x¦ (a área), prever ¦ŷ = a·x + b¦ (o preço), em que ¦a¦ é a **inclinação** e ¦b¦ o **intercepto**. Os parâmetros ¦a¦ e ¦b¦ são o que o treino deve achar.

## Medindo o erro

Para cada exemplo, o **resíduo** é ¦y - ŷ¦ (o real menos o previsto). Elevamos ao quadrado (para que erros positivos e negativos não se cancelem e erros grandes pesem mais) e tiramos a média: o **erro quadrático médio (MSE)**:

¦¦¦
MSE = (1/n) · Σ (yᵢ - (a·xᵢ + b))²
¦¦¦

A **melhor reta** é a que **minimiza o MSE**. É o método dos **mínimos quadrados**.

## A solução exata

Para uma única variável, existe fórmula fechada:

¦¦¦
a = Σ (xᵢ - x̄)(yᵢ - ȳ) / Σ (xᵢ - x̄)²
b = ȳ - a · x̄
¦¦¦

em que ¦x̄¦ e ¦ȳ¦ são as médias. O numerador é a **covariância** (quanto ¦x¦ e ¦y¦ variam juntos) e o denominador, a variância de ¦x¦ (vezes ¦n¦).

## Quão bom é o ajuste? O R²

O **R²** compara o erro do modelo com o de um modelo "burro" que sempre prevê a média ¦ȳ¦:

¦¦¦
R² = 1 - Σ (yᵢ - ŷᵢ)² / Σ (yᵢ - ȳ)²
¦¦¦

R² = 1 é perfeito; R² = 0 é tão ruim quanto prever a média; pode até ser negativo (pior que a média).

## Correlação

O **coeficiente de correlação** de Pearson, entre -1 e 1, diz o quanto os dados se alinham numa reta: ¦r = cov(x, y) / (σₓ · σᵧ)¦. Atenção: correlação **não é causa**. Vendas de sorvete e afogamentos sobem juntos, pelo calor.
`,
      r`
The simplest ML model: a **line**. Given an input ¦x¦ (the area), predict ¦ŷ = a·x + b¦ (the price), where ¦a¦ is the **slope** and ¦b¦ the **intercept**. The parameters ¦a¦ and ¦b¦ are what training must find.

## Measuring the error

For each example, the **residual** is ¦y - ŷ¦ (the real minus the predicted). We square it (so positive and negative errors do not cancel and big errors weigh more) and take the mean: the **mean squared error (MSE)**:

¦¦¦
MSE = (1/n) · Σ (yᵢ - (a·xᵢ + b))²
¦¦¦

The **best line** is the one that **minimizes the MSE**. This is the **least squares** method.

## The exact solution

For a single variable, there is a closed formula:

¦¦¦
a = Σ (xᵢ - x̄)(yᵢ - ȳ) / Σ (xᵢ - x̄)²
b = ȳ - a · x̄
¦¦¦

where ¦x̄¦ and ¦ȳ¦ are the means. The numerator is the **covariance** (how much ¦x¦ and ¦y¦ vary together) and the denominator, the variance of ¦x¦ (times ¦n¦).

## How good is the fit? R²

**R²** compares the model's error with that of a "dumb" model that always predicts the mean ¦ȳ¦:

¦¦¦
R² = 1 - Σ (yᵢ - ŷᵢ)² / Σ (yᵢ - ȳ)²
¦¦¦

R² = 1 is perfect; R² = 0 is as bad as predicting the mean; it can even be negative (worse than the mean).

## Correlation

Pearson's **correlation coefficient**, between -1 and 1, says how much the data lines up on a line: ¦r = cov(x, y) / (σₓ · σᵧ)¦. Beware: correlation is **not causation**. Ice-cream sales and drownings rise together, because of the heat.
`,
    ],
  ),
  prog(
    "py-m-minimos",
    ["Mínimos quadrados", "Least squares"],
    55,
    [r`Leia ¦n¦, depois a linha com os ¦n¦ valores de ¦x¦ e a linha com os ¦n¦ de ¦y¦. Calcule a reta ¦ŷ = a·x + b¦ pelos mínimos quadrados e mostre ¦a=… b=…¦ com **4 casas decimais**. Os valores de ¦x¦ não são todos iguais.`, r`Read ¦n¦, then the line with the ¦n¦ values of ¦x¦ and the line with the ¦n¦ of ¦y¦. Compute the line ¦ŷ = a·x + b¦ by least squares and print ¦a=… b=…¦ with **4 decimal places**. The ¦x¦ values are never all equal.`],
    ["a = soma de (x - mx) * (y - my) dividida pela soma de (x - mx)².", "a = sum of (x - mx) * (y - my) divided by the sum of (x - mx)²."],
    [r`n = int(input())
xs = list(map(float, input().split()))
ys = list(map(float, input().split()))
`, r`n = int(input())
xs = list(map(float, input().split()))
ys = list(map(float, input().split()))
`],
    ["4\n1 2 3 4\n2 4 6 8\n", "5\n1 2 3 4 5\n2.2 4.1 6.2 7.9 10.1\n", "3\n0 1 2\n5 3 1\n", "6\n10 20 30 40 50 60\n15 25 38 41 58 62\n"],
  ),
  prog(
    "py-m-erro",
    ["Erro do modelo: MSE e R²", "Model error: MSE and R²"],
    55,
    [r`Leia ¦n¦, os ¦n¦ valores de ¦x¦, os ¦n¦ de ¦y¦ e, na linha seguinte, ¦a b¦ (os parâmetros de uma reta qualquer). Mostre ¦mse=… r2=…¦ com **4 casas decimais**: o erro quadrático médio da reta e o ¦R²¦ (¦1 - SQ_res / SQ_tot¦). Os valores de ¦y¦ não são todos iguais.`, r`Read ¦n¦, the ¦n¦ values of ¦x¦, the ¦n¦ of ¦y¦ and, on the next line, ¦a b¦ (the parameters of any line). Print ¦mse=… r2=…¦ with **4 decimal places**: the line's mean squared error and ¦R²¦ (¦1 - SS_res / SS_tot¦). The ¦y¦ values are never all equal.`],
    ["SQ_res = soma de (y - ŷ)²; SQ_tot = soma de (y - média de y)².", "SS_res = sum of (y - ŷ)²; SS_tot = sum of (y - mean of y)²."],
    [r`n = int(input())
xs = list(map(float, input().split()))
ys = list(map(float, input().split()))
a, b = map(float, input().split())
`, r`n = int(input())
xs = list(map(float, input().split()))
ys = list(map(float, input().split()))
a, b = map(float, input().split())
`],
    ["4\n1 2 3 4\n2 4 6 8\n2 0\n", "4\n1 2 3 4\n2 4 6 8\n1 1\n", "5\n1 2 3 4 5\n2.2 4.1 6.2 7.9 10.1\n2 0\n", "3\n0 1 2\n5 3 1\n0 3\n"],
  ),
  prog(
    "py-m-correlacao",
    ["Correlação", "Correlation"],
    50,
    [r`Leia ¦n¦ e as linhas de ¦x¦ e ¦y¦. Mostre o **coeficiente de correlação de Pearson** com **4 casas decimais**: ¦soma((x - mx)(y - my)) / sqrt(soma((x - mx)²) · soma((y - my)²))¦. Nenhuma das duas listas é constante.`, r`Read ¦n¦ and the lines of ¦x¦ and ¦y¦. Print **Pearson's correlation coefficient** with **4 decimal places**: ¦sum((x - mx)(y - my)) / sqrt(sum((x - mx)²) · sum((y - my)²))¦. Neither list is constant.`],
    ["Três somas: sxy, sxx e syy.", "Three sums: sxy, sxx and syy."],
    [r`import math

n = int(input())
xs = list(map(float, input().split()))
ys = list(map(float, input().split()))
`, r`import math

n = int(input())
xs = list(map(float, input().split()))
ys = list(map(float, input().split()))
`],
    ["4\n1 2 3 4\n2 4 6 8\n", "4\n1 2 3 4\n8 6 4 2\n", "5\n1 2 3 4 5\n2 1 4 3 5\n", "4\n1 2 3 4\n1 -1 1 -1\n"],
  ),
  quiz("py-m-q-regressao", ["Quiz: regressão linear", "Quiz: linear regression"], [
    choice(["Por que o erro é elevado ao quadrado no MSE?", "Why is the error squared in the MSE?"], [["Para erros positivos e negativos não se cancelarem, e erros grandes pesarem mais", "So positive and negative errors do not cancel, and big errors weigh more"], ["Para o número ficar maior", "To make the number bigger"], ["Porque o Python exige", "Because Python requires it"], ["Para evitar divisões", "To avoid divisions"]], 0, ["O MSE é uma medida sempre positiva e suave.", "The MSE is a measure that is always positive and smooth."]),
    choice(["R² = 0 significa que o modelo:", "R² = 0 means the model:"], [["É tão bom quanto prever sempre a média", "Is as good as always predicting the mean"], ["Acerta tudo", "Gets everything right"], ["Erra tudo", "Gets everything wrong"], ["Não tem parâmetros", "Has no parameters"]], 0, ["R² compara o seu erro com o do modelo \"sempre a média\".", "R² compares your error with that of the \"always the mean\" model."]),
    choice(["Uma correlação de -0,95 entre x e y indica:", "A correlation of -0.95 between x and y indicates:"], [["Forte relação linear em que y cai quando x sobe", "A strong linear relation in which y falls when x rises"], ["Quase nenhuma relação", "Almost no relation"], ["Que x causa y", "That x causes y"], ["Erro no cálculo", "A calculation error"]], 0, ["Perto de -1: relação linear forte e decrescente. Correlação não prova causa.", "Near -1: a strong, decreasing linear relation. Correlation does not prove causation."]),
    choice(["Quando a regressão linear NÃO é um bom modelo?", "When is linear regression NOT a good model?"], [["Quando a relação entre x e y é curva", "When the relation between x and y is curved"], ["Quando há mais de 3 exemplos", "When there are more than 3 examples"], ["Quando y é positivo", "When y is positive"], ["Nunca", "Never"]], 0, ["Uma reta não captura curvas; seriam necessários termos extras ou outro modelo.", "A line cannot capture curves; extra terms or another model would be needed."]),
    num(["Na reta y = 2x + 1, qual é a previsão para x = 5?", "On the line y = 2x + 1, what is the prediction for x = 5?"], 11, ["2 · 5 + 1 = 11.", "2 · 5 + 1 = 11."]),
  ]),
]);

export const gradiente = mod("py-m-gradiente", ["Descida do gradiente", "Gradient descent"], [
  lesson(
    "py-m-l-gradiente",
    ["Aprendendo em pequenos passos", "Learning in small steps"],
    [
      r`
Para a reta, existe fórmula exata. Para a maioria dos modelos (redes neurais!), não. O que se faz é **procurar** os parâmetros que minimizam o erro **em pequenos passos**: é a **descida do gradiente**, o motor de quase todo aprendizado profundo.

## A intuição

Imagine estar no meio de uma montanha, vendado, querendo chegar ao vale. Você sente a **inclinação** do chão sob os pés e dá um passo **para baixo**. Repete. O erro (a altura) é a **função de perda**; o chão, a **superfície do erro**.

## Passo a passo

Para uma função ¦f(x)¦, a **derivada** ¦f'(x)¦ diz a inclinação. Para ¦f(x) = (x - 3)²¦, ¦f'(x) = 2(x - 3)¦. A regra:

¦¦¦python
x = x - taxa * derivada(x)
¦¦¦

Se a inclinação é positiva (subindo para a direita), ¦x¦ diminui; se negativa, aumenta. A cada passo, ¦x¦ chega mais perto do mínimo em 3. A **taxa de aprendizado** (¦taxa¦, learning rate) é o tamanho do passo.

## A taxa de aprendizado importa

- **Pequena demais**: chega ao mínimo, mas muito devagar.
- **Boa**: converge rápido.
- **Grande demais**: pula de um lado ao outro do vale e **diverge**: o erro cresce a cada passo.

## Para o modelo ¦ŷ = a·x + b¦

A perda é o MSE e o **gradiente** tem uma derivada para cada parâmetro (derivadas parciais):

¦¦¦
∂MSE/∂a = (2/n) · Σ (ŷᵢ - yᵢ) · xᵢ
∂MSE/∂b = (2/n) · Σ (ŷᵢ - yᵢ)
¦¦¦

Cada **época** percorre os dados, calcula o gradiente e atualiza ¦a = a - taxa · ∂MSE/∂a¦ e ¦b = b - taxa · ∂MSE/∂b¦. Depois de muitas épocas, ¦a¦ e ¦b¦ chegam aos mesmos valores dos mínimos quadrados.

## Por que não usar sempre a fórmula

Porque ela só existe para modelos simples. A descida do gradiente funciona para **qualquer** modelo derivável, com milhões ou bilhões de parâmetros. Treinar um LLM é, no fundo, isto: calcular o gradiente da perda e dar um passo, trilhões de vezes.
`,
      r`
For the line, there is an exact formula. For most models (neural networks!), there is not. What you do is **search** for the parameters that minimize the error **in small steps**: this is **gradient descent**, the engine of almost all deep learning.

## The intuition

Imagine standing on the middle of a mountain, blindfolded, wanting to reach the valley. You feel the **slope** of the ground under your feet and take a step **downhill**. Repeat. The error (the height) is the **loss function**; the ground, the **error surface**.

## Step by step

For a function ¦f(x)¦, the **derivative** ¦f'(x)¦ gives the slope. For ¦f(x) = (x - 3)²¦, ¦f'(x) = 2(x - 3)¦. The rule:

¦¦¦python
x = x - rate * derivative(x)
¦¦¦

If the slope is positive (rising to the right), ¦x¦ decreases; if negative, it increases. At each step, ¦x¦ gets closer to the minimum at 3. The **learning rate** (¦rate¦) is the size of the step.

## The learning rate matters

- **Too small**: it reaches the minimum, but very slowly.
- **Good**: it converges fast.
- **Too big**: it jumps from one side of the valley to the other and **diverges**: the error grows at every step.

## For the model ¦ŷ = a·x + b¦

The loss is the MSE and the **gradient** has one derivative for each parameter (partial derivatives):

¦¦¦
∂MSE/∂a = (2/n) · Σ (ŷᵢ - yᵢ) · xᵢ
∂MSE/∂b = (2/n) · Σ (ŷᵢ - yᵢ)
¦¦¦

Each **epoch** goes through the data, computes the gradient and updates ¦a = a - rate · ∂MSE/∂a¦ and ¦b = b - rate · ∂MSE/∂b¦. After many epochs, ¦a¦ and ¦b¦ reach the same values as least squares.

## Why not always use the formula

Because it only exists for simple models. Gradient descent works for **any** differentiable model, with millions or billions of parameters. Training an LLM is, at heart, this: computing the gradient of the loss and taking a step, trillions of times.
`,
    ],
  ),
  prog(
    "py-m-gd1d",
    ["Descendo uma parábola", "Going down a parabola"],
    45,
    [r`Minimize ¦f(x) = (x - 3)² + 1¦ pela descida do gradiente. Leia ¦x0¦ (real), a ¦taxa¦ (real) e o número de ¦passos¦ (inteiro), um por linha. Repita ¦passos¦ vezes: ¦x = x - taxa * 2 * (x - 3)¦. Mostre ¦x=… f=…¦ com **4 casas decimais**.`, r`Minimize ¦f(x) = (x - 3)² + 1¦ by gradient descent. Read ¦x0¦ (real), the ¦rate¦ (real) and the number of ¦steps¦ (integer), one per line. Repeat ¦steps¦ times: ¦x = x - rate * 2 * (x - 3)¦. Print ¦x=… f=…¦ with **4 decimal places**.`],
    ["f(x) = (x - 3) * (x - 3) + 1.", "f(x) = (x - 3) * (x - 3) + 1."],
    [r`x = float(input())
taxa = float(input())
passos = int(input())
`, r`x = float(input())
taxa = float(input())
passos = int(input())
`],
    ["0\n0.1\n50\n", "10\n0.5\n1\n", "-5\n0.01\n100\n", "0\n0.9\n20\n", "3\n0.1\n10\n"],
  ),
  prog(
    "py-m-gd-linear",
    ["Aprendendo a reta", "Learning the line"],
    65,
    [r`Leia ¦n¦, as linhas de ¦x¦ e ¦y¦, depois ¦taxa¦ e o número de ¦epocas¦ (um por linha). Comece com ¦a = 0¦ e ¦b = 0¦. A cada época calcule o gradiente do MSE sobre **todos** os exemplos (com os ¦a¦ e ¦b¦ da época) e atualize os dois **juntos**. Mostre ¦a=… b=… mse=…¦ com **4 casas decimais** (o ¦mse¦ final, com os parâmetros finais).`, r`Read ¦n¦, the lines of ¦x¦ and ¦y¦, then ¦rate¦ and the number of ¦epochs¦ (one per line). Start with ¦a = 0¦ and ¦b = 0¦. At each epoch compute the MSE gradient over **all** examples (with the epoch's ¦a¦ and ¦b¦) and update both **together**. Print ¦a=… b=… mse=…¦ with **4 decimal places** (the final ¦mse¦, with the final parameters).`],
    ["ga = 2 / n * soma((a*x + b - y) * x); gb = 2 / n * soma(a*x + b - y); só depois atualize.", "ga = 2 / n * sum((a*x + b - y) * x); gb = 2 / n * sum(a*x + b - y); only then update."],
    [r`n = int(input())
xs = list(map(float, input().split()))
ys = list(map(float, input().split()))
taxa = float(input())
epocas = int(input())
a = 0.0
b = 0.0
`, r`n = int(input())
xs = list(map(float, input().split()))
ys = list(map(float, input().split()))
taxa = float(input())
epocas = int(input())
a = 0.0
b = 0.0
`],
    ["4\n1 2 3 4\n2 4 6 8\n0.05\n2000\n", "5\n1 2 3 4 5\n3 5 7 9 11\n0.02\n5000\n", "3\n0 1 2\n5 3 1\n0.1\n1000\n", "4\n1 2 3 4\n2 4 6 8\n0.01\n10\n"],
  ),
  prog(
    "py-m-taxas",
    ["Escolhendo a taxa de aprendizado", "Choosing the learning rate"],
    60,
    [r`Os dados são fixos: ¦x = [1, 2, 3, 4]¦ e ¦y = [2, 4, 6, 8]¦ (a reta ¦y = 2x¦). Leia o número ¦k¦ e depois ¦k¦ taxas de aprendizado (na mesma linha). Para **cada** taxa, treine ¦a¦ e ¦b¦ (começando em 0) por **30 épocas** da descida do gradiente do MSE e mostre uma linha: ¦taxa=… mse=…¦ (taxa e mse com 4 casas), ou ¦taxa=… diverge¦ se o mse final for maior que ¦1000000.0¦.`, r`The data is fixed: ¦x = [1, 2, 3, 4]¦ and ¦y = [2, 4, 6, 8]¦ (the line ¦y = 2x¦). Read the number ¦k¦ and then ¦k¦ learning rates (on the same line). For **each** rate, train ¦a¦ and ¦b¦ (starting at 0) for **30 epochs** of MSE gradient descent and print a line: ¦taxa=… mse=…¦ (rate and mse with 4 places), or ¦taxa=… diverge¦ if the final mse is greater than ¦1000000.0¦.`],
    ["Taxa pequena: ainda longe após 30 épocas. Taxa boa: perto de zero. Grande: o erro explode.", "Small rate: still far after 30 epochs. Good rate: near zero. Big: the error explodes."],
    [r`xs = [1.0, 2.0, 3.0, 4.0]
ys = [2.0, 4.0, 6.0, 8.0]
k = int(input())
taxas = list(map(float, input().split()))
`, r`xs = [1.0, 2.0, 3.0, 4.0]
ys = [2.0, 4.0, 6.0, 8.0]
k = int(input())
taxas = list(map(float, input().split()))
`],
    ["4\n0.0001 0.001 0.01 0.05\n", "3\n0.02 0.1 0.2\n", "2\n0.03 0.2\n"],
  ),
  quiz("py-m-q-gradiente", ["Quiz: descida do gradiente", "Quiz: gradient descent"], [
    choice(["O que o gradiente indica?", "What does the gradient indicate?"], [["A direção em que a perda mais cresce (por isso andamos no sentido contrário)", "The direction in which the loss grows the most (so we walk the opposite way)"], ["O valor mínimo da perda", "The minimum value of the loss"], ["O número de épocas", "The number of epochs"], ["A taxa de aprendizado", "The learning rate"]], 0, ["Subtraímos o gradiente para descer.", "We subtract the gradient to go down."]),
    choice(["Com uma taxa de aprendizado grande demais, o que costuma acontecer?", "With a learning rate that is too large, what usually happens?"], [["O erro oscila e cresce: o treino diverge", "The error oscillates and grows: training diverges"], ["Converge mais rápido sempre", "It always converges faster"], ["Nada", "Nothing"], ["O modelo decora os dados", "The model memorizes the data"]], 0, ["Os passos pulam por cima do vale.", "The steps jump over the valley."]),
    choice(["Por que usar descida do gradiente se há a fórmula dos mínimos quadrados?", "Why use gradient descent if there is the least-squares formula?"], [["Porque a maioria dos modelos não tem fórmula exata, e a descida funciona para todos os deriváveis", "Because most models have no exact formula, and descent works for all differentiable ones"], ["Porque é mais exata", "Because it is more exact"], ["Porque é mais curta", "Because it is shorter"], ["Não há motivo", "There is no reason"]], 0, ["É assim que se treinam redes neurais.", "This is how neural networks are trained."]),
    choice(["O que é uma época?", "What is an epoch?"], [["Uma passada completa pelos dados de treino", "One full pass through the training data"], ["Um exemplo dos dados", "One example from the data"], ["O valor do gradiente", "The value of the gradient"], ["O erro final", "The final error"]], 0, ["Treina-se por muitas épocas.", "Training goes on for many epochs."]),
    num(["Para f(x) = (x - 3)², com x = 5 e taxa 0,25, quanto vale x depois de um passo? (x - taxa · 2 · (x - 3))", "For f(x) = (x - 3)², with x = 5 and rate 0.25, what is x after one step? (x - rate · 2 · (x - 3))"], 4, ["5 - 0,25 · 2 · 2 = 5 - 1 = 4.", "5 - 0.25 · 2 · 2 = 5 - 1 = 4."]),
  ]),
]);

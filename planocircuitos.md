# Plano: modo Circuitos (análise de circuitos e Eletrônica 1 e 2 no ButureBlocks)

> **Estado: implementado na versão 0.6.0.** Entregue: motor MNA (DC, transitório BDF2, CA, BJT/MOSFET/JFET/diodo/amp. op./555/regulador), caderno digitado e à mão (rascunho: na 0.6.1 ele deixou de calcular por conta própria), caneta com pressão e borracha, bancada de arrastar e soltar (rotação, espelho, fios, copiar/colar, desfazer), formato `.cir`, 63 itens em três trilhas (Circuitos elétricos, Eletrônica 1, Eletrônica 2) com exercícios de analisar, projetar e consertar corrigidos pelo simulador, o mesmo XP das outras trilhas e 8 modelos prontos. Ficaram para depois: ruído, varredura de parâmetros, mais componentes (ponte H, comparador com histerese como peça) e exportar os cadernos junto com o progresso.


## O pedido

- Um **modo novo** para ensinar **análise de circuitos** e o conteúdo de **Eletrônica 1 e 2**.
- Exercícios de cálculo: "**calcule o V_D aqui**", "qual o I_C?", "qual o ganho?".
- Cada exercício tem **duas metades**:
  - à esquerda, um **caderno** para fazer as contas, **digitando** ou com **caneta digitalizadora**;
  - à direita, o **simulador**.
- No simulador, a pessoa também consegue **arrastar componentes e montar os próprios circuitos**, com tudo o que aparece em Eletrônica 1 e 2.

## Dá para fazer com o plano original?

**Sim**, porque o formato do circuito foi pensado em coordenadas de grade (ver "O formato `.cir`"). O editor de arrastar só **escreve esse mesmo texto**, e o simulador não precisa saber de onde ele veio. Mas três coisas mudam:

1. **O editor de arrastar sobe de fase.** Antes era o último extra; agora vem logo depois do motor e do caderno. Ele também serve para eu escrever o conteúdo das trilhas: desenho o circuito arrastando e o texto `.cir` sai pronto.
2. **O motor cresce para um "mini-SPICE"**: modelos de transistor (BJT, MOSFET, JFET), análise de **pequenos sinais**, capacitâncias internas (resposta em frequência, a base de Eletrônica 2), amp-op real, transformador, 555 e o controle de passo para osciladores e retificadores. Com o ngspice instalado na máquina e no CI, cada modelo é conferido contra ele.
3. **O caderno ganha uma camada de tinta** para a caneta, ao lado do texto digitado.

Resultado: o plano passa de três para **quatro releases** (ver "Fases").

## A ideia em uma frase

Um 4º modo no seletor (**C · Python · Assembly · Circuitos**). Nele, o editor vira um **caderno** (digitado, que calcula linha a linha, ou à mão, com caneta) e o terminal vira uma **bancada**: uma área de montagem com paleta de componentes, instrumentos e simulação. As respostas dos exercícios são calculadas pelo **próprio simulador**, nunca escritas à mão. É a mesma regra dos livros, que tiram as saídas esperadas do CPython.

## Decisões que precisam de você

| # | Decisão | Opções | Recomendação |
|---|---|---|---|
| 1 | **Onde fica** | (a) 4º modo no seletor; (b) área à parte, como a Biblioteca | **(a)**: tem trilhas, cor e arquivos próprios |
| 2 | **Simulador antes de responder** | (a) multímetro **travado** até responder; (b) medir custa XP; (c) livre | **(a)**: antes de responder, o circuito aparece com os valores dos componentes e sem medições. Depois de conferir, mede tudo e dá para mexer ("e se…?"). "Ver resposta" dá 0 XP. |
| 3 | **Valores sorteados** | (a) cada tentativa sorteia valores comerciais; (b) fixos | **(a)**, com o botão "Nova variação" |
| 4 | **Símbolos** | (a) ANSI (resistor em zigue-zague, como Sedra/Smith e Boylestad); (b) IEC/ABNT (retângulo) | **(a)** como padrão, com uma opção para trocar |
| 5 | **Vírgula decimal** | aceitar `0,7` além de `0.7` | **Sim**; nas funções, os argumentos se separam com `;` |
| 6 | **Caneta: só tinta ou também reconhecimento** | (a) **tinta**: escrever e desenhar à mão, que fica salvo, sem virar conta; (b) tinta + **converter a escrita em conta** | **(a) agora** e (b) como pesquisa no fim (ver "Caneta digitalizadora") |
| 7 | **Corrente "andando" nos fios** | pontinhos animados | **Não** (o app não tem animações): setas paradas com o valor. Se você quiser, abrimos uma exceção como a do virar de página. |
| 8 | **Eletrônica digital** (portas, flip-flops, contadores) | entra ou não | **Fica fora** por agora: não faz parte de Eletrônica 1 e 2, e o motor teria de virar misto (analógico + digital). O 555 entra com um modelo comportamental. |
| 9 | **Tiristores** (SCR, TRIAC, DIAC) | entram ou ficam para "Eletrônica de Potência" | Ficam **fora**: em geral são de outra disciplina |

## Como fica na tela

### Exercício de cálculo

```text
┌ E1 · 3.2 Polarização por divisor de tensão ─────────────────────────────────┐
│ Calcule I_C e V_CE (β = 100, V_BE = 0,7 V).                                 │
├──────── Caderno  [⌨ Digitar | ✎ Caneta] ─┬──────────── Bancada ─────────────┤
│ 1  Vth = 12 * 10k / (47k + 10k)  2,105   │        +12 V                     │
│ 2  Rth = 47k || 10k              8,246 k │    47k ┤      ├ 2,2k             │
│ 3  Ib = (Vth - 0,7)/(Rth + 101*1k)       │        ├──┤ Q1                   │
│                                  12,87 µ │    10k ┤      ├ 1k               │
│ 4  Ic = 100 * Ib                 1,287 m │        ⏚      ⏚                   │
│  ✎ (anotações à mão por cima)            │  🔒 Multímetro: responda primeiro│
├──────────────────────────────────────────┴──────────────────────────────────┤
│ I_C = [ 1,29m ] A   V_CE = [ 7,88 ] V      [Conferir]  [Nova variação]       │
└──────────────────────────────────────────────────────────────────────────────┘
```

Depois de **Conferir**:

- Cada campo fica ✓ ou ✗. Um ✗ ganha uma dica específica: unidade errada, fora da tolerância ou sinal trocado.
- O multímetro **liga**: a tensão aparece em cada nó, a corrente em setas com valor, e a grandeza perguntada fica destacada.
- Clicar num transistor mostra a **região** (ativa, corte, saturação; triodo/saturação no MOSFET) e os **parâmetros de pequenos sinais** (g_m, r_π, r_o).
- Dá para mudar valores e ver tudo recalcular ("e se β = 200?").

### Bancada livre (montar circuitos)

```text
┌ Paleta ─────────┬──────────────────── área de montagem (grade) ─────────────┬ Propriedades ─┐
│ 🔍 buscar        │                                                           │ R2            │
│ ▸ Básicos        │      ┌──/\/\/──┬────────┐                                 │ 2,2 kΩ  [E12▾]│
│   R  C  L  pot   │     (+)        │       ─┴─ C1                             │ tolerância 5% │
│   fonte, terra   │      │       ─/ Q1     ─┬─                                │ potência ¼ W  │
│ ▸ Diodos         │      ⏚         │        ⏚                                 │ girar  R      │
│ ▸ Transistores   │                                                           │ espelhar  M   │
│ ▸ Amp-op e CIs   │                                                           │               │
│ ▸ Instrumentos   │  [▶ DC] [〰 Transitório] [📈 AC/Bode]  ⏸  ⟲              │               │
└─────────────────┴──────────────────────────────────────────────────────────┴───────────────┘
```

- **Arrastar** da paleta para a grade (com encaixe). `R` gira, `M` espelha, `Del` apaga, `Ctrl+Z` e `Ctrl+Y` desfazem e refazem, `Ctrl+C` e `Ctrl+V` copiam e colam, e um retângulo seleciona vários.
- **Fios**: arrastar de um terminal até outro desenha o fio em "L", com junção (ponto) automática onde três fios se encontram. Um duplo clique no fio dá nome ao nó (`Vout`).
- **Valores**: duplo clique no componente edita o valor, com sugestões da série E12/E24 ("2,2k · 2,7k · 3,3k"). Para transistores e CIs, escolhe-se um **modelo pronto** (2N2222, BC548, BC558, 2N7000, IRF540, J201, 741, LM358, TL072, 1N4148, 1N4007, Zener 1N4733…) ou um "ideal" com parâmetros editáveis.
- **Simular**: `F9` faz o ponto de operação DC; os botões fazem o transitório e o AC/Bode. Os resultados aparecem nos instrumentos e no esquema.
- **Arquivos**: `.cir` (texto) abre em aba como qualquer arquivo; dá para exportar PNG/SVG do esquema e a netlist SPICE.
- O teclado funciona em tudo (acessibilidade): setas movem o componente selecionado, `Tab` passa de um ao outro.

### Layout

- `App.tsx`: no modo `circ`, o `.work` troca **editor + painel de baixo** por **duas colunas**, `Caderno | Bancada`, com o divisor redimensionável (`.rz`). Na bancada livre, dá para recolher o caderno e usar a tela toda.
- Cor do modo: **verde de placa de circuito** (`#1f9d55` no claro, `#30d158` no escuro), em `:root[data-mode="circ"]`.
- Ícone `CircuitBoard` (lucide); arquivo padrão `circuito.cir`.

## Componentes (Eletrônica 1 e 2)

| Grupo | Componentes | Disciplina |
|---|---|---|
| **Básicos** | resistor, potenciômetro, capacitor (polarizado ou não), indutor, **transformador** (indutores acoplados, com derivação central), chave, lâmpada, fusível, terra | Circuitos |
| **Fontes** | fonte DC, fonte de corrente, **gerador de funções** (seno, quadrada, triangular, pulso), fontes **dependentes** (VCVS, VCCS, CCVS, CCCS) | Circuitos, E1 |
| **Diodos** | retificador, sinal (1N4148), **Zener**, **LED** (cores), Schottky, ponte retificadora | E1 |
| **BJT** | NPN e PNP (Ebers-Moll/Gummel-Poon simplificado: β, V_A de Early, I_S, capacitâncias C_π e C_μ), **Darlington** | E1, E2 |
| **FET** | MOSFET canal N e P (enriquecimento; depleção opcional; nível 1: V_t, k_n, λ, C_gs, C_gd), **JFET** N e P | E1, E2 |
| **Amp-op** | ideal; **real** (ganho A₀, polo único/GBW, saturação nos trilhos, slew rate, offset, R_in, R_out), com modelos 741, LM358 e TL072 | E1, E2 |
| **CIs** | **regulador 78xx/79xx** e LM317 (comportamental), **555** (comportamental: comparadores + flip-flop), comparador | E2 |
| **Instrumentos** | **multímetro** (V, A, Ω), **osciloscópio de 2 canais**, **analisador de Bode**, ponta de prova de corrente, wattímetro | todas |

Circuitos clássicos prontos (em "Exemplos"):

- retificadores com filtro capacitivo;
- regulador Zener;
- polarizações do BJT (fixa, divisor, realimentação de coletor e de emissor);
- emissor, coletor e base comuns;
- fonte, dreno e porta comuns;
- Darlington e cascode;
- **par diferencial**, **espelho de corrente** e Widlar;
- amplificadores de potência **classe A, B (com distorção de cruzamento) e AB**;
- amp-op inversor, não inversor, somador, integrador e diferenciador;
- **Schmitt trigger**;
- filtros ativos **Sallen-Key**;
- osciladores **ponte de Wien**, deslocamento de fase, **Colpitts** e Hartley;
- 555 astável e monoestável;
- fonte regulada completa.

## O caderno de cálculos

### Digitado

Uma linguagem pequena de calculadora, num CodeMirror com destaque próprio. **Cada linha mostra o resultado à direita**, em notação de engenharia.

```text
Vs = 12
R1 = 2,2k                 # prefixos: p n u µ m k M G
Req = R1 || 3,3k          # paralelo
gm = 1,29m / VT           # VT = 25,85 m já vem definido
Av = -gm * (2,2k || 10k)
dB(Av)                    # 20·log10|Av|
Z = 100 + j*2*pi*60*0,5   # complexos para AC
mag(Z); ang(Z)            # módulo e ângulo em graus
V = 10∠30                 # forma polar
```

- Variáveis, `+ - * / ^`, `||`, funções (`sqrt exp ln log sin cos tan abs par mag ang re im conj dB`), constantes (`pi`, `e`, `VT`), graus com `°` e comentários com `#`.
- **Unidades** (opcional, numa fase posterior): `12 V / 2,2 kΩ` dá `5,45 mA`, e somar V com A dá erro.
- Erros em português, no estilo do app: "`R3` não existe. Você quis dizer `R2`?"
- Clicar num resultado preenche o campo de resposta em foco; também vale digitar `= Ic` no campo.

### Caneta digitalizadora

Um interruptor **⌨ Digitar | ✎ Caneta** no topo do caderno. As duas camadas ficam salvas juntas, e a tinta pode ficar **por cima** das linhas digitadas (para anotar) ou numa **folha própria** (quadriculada ou pautada, que rola para baixo).

- **Pointer Events**, que o WebView2 (Windows) e o WebKitGTK (Linux) entregam:
  - `pointerType === "pen"`;
  - **pressão** (`pressure`) muda a espessura do traço;
  - **inclinação** (`tiltX`/`tiltY`);
  - a **borracha** da caneta (`buttons & 32`) apaga;
  - `getCoalescedEvents()` deixa o traço liso mesmo rápido.
- **Rejeição da palma**: enquanto a caneta está perto ou desenhando, o toque da mão é ignorado. O dedo rola a folha e a caneta escreve.
- Ferramentas:
  - caneta (3 cores e 3 espessuras), marca-texto, borracha (de traço inteiro ou de área);
  - **laço** para selecionar, mover e apagar;
  - linha reta (segurar no fim do traço), desfazer e refazer, zoom.
- O traço é desenhado como um contorno suave com largura variável. O algoritmo é pequeno e escrito no app, sem dependência nova, e o desenho usa canvas com camadas para não travar.
- Os traços ficam salvos como **vetor** (pontos + pressão, compactados), por exercício e por arquivo `.cir`, e entram na exportação do progresso. Dá para exportar a folha como PNG.
- A caneta também **anota na bancada** (camada de tinta sobre o esquema: marcar malhas, sentidos de corrente, nós), separada do circuito.
- O mouse também desenha na camada de tinta, para quem não tem caneta.

**Converter a escrita em conta** (decisão 6b, fase de pesquisa no fim): selecionar com o laço → "Converter" → aparece o texto reconhecido (`I = (12 - 0,7) / 2,2k`) para **conferir e corrigir** antes de ir para o caderno digitado. Caminhos possíveis:

- (1) um modelo pequeno **offline** de reconhecimento de expressões matemáticas, rodando em WebAssembly, com o alfabeto restrito do caderno (dígitos, operadores, letras, prefixos, `∠`, `||`);
- (2) no Windows, o painel de escrita do próprio sistema já escreve em campos de texto.

Primeiro vale testar a precisão com a escrita real de algumas pessoas. Só entra se acertar bem; a tinta funciona sem isso.

## O simulador (motor)

Em **TypeScript**, sem ferramenta externa: funciona offline e dá o mesmo resultado no Windows e no Linux. Os circuitos de estudo têm poucas centenas de nós no máximo, então uma matriz densa com fatoração LU dá conta e responde na hora.

- **Análise nodal modificada (MNA)**: `G·x = b`.
- **Não linear** (diodos, transistores): Newton-Raphson com **limitação de tensão na junção** (como no SPICE), **gmin stepping** e **source stepping** quando não converge.
- **Ponto de operação DC.**
- **Transitório**: integração trapezoidal / Gear-2 com **controle de passo pelo erro** (preciso para osciladores, retificadores e o 555) e partida dos osciladores por um pequeno empurrão inicial.
- **AC de pequenos sinais**: lineariza cada componente no ponto de operação (g_m, r_π, r_o, capacitâncias) e resolve a MNA complexa numa varredura de frequência → **Bode**, ganho, impedâncias de entrada e de saída, frequências de corte e efeito Miller.
- **O modelo do enunciado é o do simulador**: se a questão diz "V_BE = 0,7 V, β = 100", o componente do exercício usa esse modelo simplificado. Na bancada livre, os modelos reais (2N2222 etc.) usam os parâmetros completos.
- Quando não converge, uma mensagem humana: "o circuito não tem um caminho DC para a terra no nó `Vout`"; "a fonte V2 está em curto".
- Arquivos: `src/circ/sim/` (`mna.ts`, `newton.ts`, `dc.ts`, `tran.ts`, `ac.ts`, `complex.ts`, `models/*.ts`).

## O formato `.cir`

O desenho **é** o circuito: os componentes ficam numa grade, e pontas no mesmo ponto estão ligadas. O esquema e a simulação nunca discordam, e o editor de arrastar só lê e escreve este texto.

```text
# Emissor comum
VCC  (0,8)-(0,0)   12
R1   (4,0)-(4,4)   47k
R2   (4,4)-(4,8)   10k
RC   (8,0)-(8,3)   2,2k
RE   (8,5)-(8,8)   1k
Q1   b=(4,4) c=(8,3) e=(8,5)  npn beta=100 vbe=0,7
W    (0,0)-(8,0)
W    (0,8)-(8,8)
GND  (0,8)
@Vout (8,3)
```

- O parser gera a netlist (os nós são os pontos ligados) e o SVG (`src/circ/schematic/`).
- Os textos de valor e nome são posicionados sozinhos (ajuste opcional: `label=above`).
- Exporta para a netlist do **SPICE**: é assim que os testes comparam com o ngspice, e a pessoa pode levar o circuito para outro simulador.

## Tipos de exercício

Ficam em `src/learn/types.ts`, ao lado de `lesson | program | quiz | lab`:

1. **`circuit`: calcule.** Uma ou mais perguntas (`V_D`, `I_C`, `A_v`, `f_c`, `R_in`, `τ`, `P`…), cada uma com unidade e tolerância (2% por padrão). Valores sorteados dentro da série comercial, passos opcionais com XP parcial e multímetro depois de responder.
2. **`design`: monte ou projete.** "Polarize o BJT com I_C = 2 mA ± 5% usando só resistores E12"; "faça um filtro passa-baixa com f_c = 1 kHz"; "regule 5 V a partir de 12 V". A pessoa **monta na bancada**, e o app simula e confere as **especificações** (medidas do circuito dela), mais restrições como "até 6 componentes" e "só valores comerciais". Para estas, não existe uma resposta única.
3. **`fix`: ache o defeito** (opcional). "Este amplificador não amplifica": um capacitor de desvio aberto, um transistor invertido. A pessoa mede com o multímetro e aponta o defeito.
4. Perguntas teóricas continuam no `quiz` que já existe (`choice`, `num`, `order`).

A resposta aceita é `0,7`, `0.7`, `700m`, `700 mV` ou `= Vd`. Unidade errada não é aceita e explica o porquê. XP: acertar de primeira dá XP cheio, "Ver resposta" dá 0 e os passos dão XP parcial.

## As trilhas

Em **português e inglês**, no esquema bilíngue da Biblioteca (`h.ts`: `[pt, en]` lado a lado).

1. **Circuitos elétricos (base)**
   - grandezas, unidades e prefixos (o caderno é apresentado aqui);
   - Ohm e potência;
   - série, paralelo e divisores;
   - Kirchhoff;
   - nodal e malhas;
   - fontes dependentes;
   - Thévenin, Norton e superposição;
   - RC/RL/RLC;
   - fasores, impedância, potência AC e ressonância.
2. **Eletrônica 1**
   - semicondutores e o diodo: modelos, **"calcule o V_D"**, reta de carga;
   - LED;
   - retificadores com transformador e filtro capacitivo (ondulação);
   - Zener regulador;
   - ceifadores, grampeadores e dobradores;
   - **BJT**: regiões, polarizações, reta de carga, estabilidade com β;
   - modelo de pequenos sinais (r_π, g_m, r_e, r_o);
   - emissor, coletor e base comuns;
   - **MOSFET** e **JFET**: curvas, polarização e amplificadores fonte, dreno e porta comuns;
   - amp-op ideal: inversor, não inversor, somador e subtrator.
3. **Eletrônica 2**
   - **resposta em frequência**: capacitores de acoplamento e de desvio, capacitâncias internas, Miller, f_L e f_H;
   - multiestágio, Darlington e cascode;
   - **espelhos de corrente** e **par diferencial** (CMRR);
   - **realimentação** (as quatro topologias, efeito no ganho e na banda);
   - **amp-op real**: offset, GBW, slew rate;
   - **filtros ativos**;
   - **osciladores** (Wien, deslocamento de fase, Colpitts, Hartley);
   - comparadores e **Schmitt trigger**;
   - **amplificadores de potência** (classe A, B, AB, eficiência);
   - **reguladores lineares** e a fonte completa;
   - **555**.

Cada módulo tem lições, um quiz, de 3 a 5 exercícios `circuit` e 1 exercício `design` (montar na bancada). Cada trilha fecha com um **projeto**, por exemplo uma fonte regulada de 5 V completa, ou um amplificador de áudio classe AB.

## Gamificação

- O mesmo XP, nível, estrelas, sequência e revisão (`tracksOf("circ")`). A revisão espaçada volta com **valores novos**.
- Conquistas: "Primeiro V_D", "Kirchhoff de cabeça", "Sem errar unidade", "Polarizei", "Primeiro oscilador", "Montei do zero" (um `design` sem dicas) e "Caderno à mão" (10 exercícios resolvidos com a caneta).

## O que muda no app (pontos de atenção)

- `CodeMode` (`src/lib/modes.ts`) ganha `"circ"`. O tipo aparece em 10 arquivos, e rodar, depurar, formatar, os templates e o terminal assumem "código". No modo `circ`:
  - `F9` = Conferir / Simular;
  - o depurador e o formatador ficam escondidos;
  - os templates são circuitos de exemplo.
- `loadMode()` aceita `"circ"`, então uma versão antiga volta para C sem quebrar. `.cir` abre no modo `circ`.
- Atalhos da bancada (`R`, `M`, `Del`…) só valem com o foco na bancada, para não brigar com os do editor (`keys.ts`, nos dois esquemas de teclas).
- O onboarding, o tour e o seletor no `MenuBar` ganham o 4º modo.
- A exportação do progresso inclui os cadernos (texto e tinta).

## Testes

1. **Motor contra a teoria**:
   - divisor, Wheatstone, nodal com fonte dependente;
   - diodo exponencial contra a função W de Lambert;
   - RC contra `1 − e^(−t/τ)`;
   - RLC na ressonância;
   - amp-op inversor;
   - BJT em polarização por divisor contra a conta à mão (o modelo simplificado);
   - ganho do emissor comum contra `−g_m·(R_C || r_o)`.
2. **Motor contra o ngspice**: cada circuito das trilhas e dos exemplos é exportado como netlist SPICE e os resultados são comparados (ponto de operação ±0,5%, Bode ±0,5 dB, transitório em pontos escolhidos). O ngspice já está instalado nesta máquina e entra no CI do Ubuntu com `apt-get install ngspice`. No Windows, o teste é pulado.
3. **Conteúdo**:
   - todo circuito passa no parser, tem terra e nenhum nó solto;
   - toda pergunta tem resposta;
   - **100 sorteios** por exercício resolvem com valores sensatos;
   - todo `design` tem uma solução de referência que cumpre as especificações (e um circuito errado que não cumpre);
   - PT e EN presentes.
4. **Caderno**: prefixos, vírgula decimal, `||`, complexos, mensagens; tinta: gravar, abrir e apagar traços, e compactação.
5. **Editor**: arrastar, girar, ligar fio, desfazer e refazer viram o texto `.cir` esperado (testes sobre o estado, sem tela).
6. **Interface**: capturas no Chromium sem janela, como na Biblioteca. A caneta precisa ser **testada à mão numa mesa digitalizadora** no Linux (Wayland) e no Windows.

## Fases

| Fase | Entrega | Release |
|---|---|---|
| 0 | Respostas às decisões; motor DC (linear + diodo) com os testes da teoria e do ngspice | — |
| 1 | Modo `circ` (cor, ícone, layout de duas metades); **caderno digitado**; formato `.cir` e esquema SVG | — |
| 2 | **Bancada de montar**: paleta, arrastar, fios, girar, propriedades, desfazer; multímetro; componentes básicos, fontes e diodos | — |
| 3 | Exercício `circuit` e `design`; **caneta** (tinta com pressão, borracha, palma, laço, anotar na bancada) | — |
| 4 | Trilha **Circuitos elétricos** (parte DC) + primeira parte de **Eletrônica 1** (diodos); docs, site e notas | **0.6.0** |
| 5 | Transitório + osciloscópio + gerador de funções; AC/Bode; **BJT, MOSFET e JFET** com pequenos sinais; o resto da trilha base e de **Eletrônica 1** | **0.7.0** |
| 6 | Capacitâncias internas, amp-op real, transformador, reguladores, 555; trilha **Eletrônica 2** completa e exemplos clássicos | **0.8.0** |
| 7 | Exercícios `fix`; unidades no caderno; **pesquisa do reconhecimento de escrita** (entra só se a precisão for boa) | **0.9.0** |

Em toda release: README, `stack.md`, `notas/vX.md` (PT, `---`, EN), site (bloco e FAQ do modo Circuitos), versão nos 5 arquivos, `npm run check`, tag, CI e Release verdes, e instalação local.

## Riscos

- **Escopo**: é o maior trabalho do app até aqui. O corte que protege o prazo: a 0.6.0 já é útil sozinha (montar circuitos DC com diodos, calcular à mão e com a caneta, e o "calcule o V_D"), e o resto chega aos poucos.
- **Convergência com transistores**: é o ponto difícil de qualquer simulador. Os remédios são os do SPICE (limitação de junção, gmin e source stepping), com o ngspice como juiz nos testes.
- **Caneta no Linux**: o WebKitGTK no Wayland (Hyprland) precisa entregar `pressure` e a borracha. Isso tem de ser **testado com uma mesa de verdade** logo na fase 3. Se a pressão não vier, a tinta funciona com espessura fixa.
- **Reconhecimento de escrita**: pode não ficar bom o bastante; por isso é opcional e fica no fim.
- **Desempenho da bancada**: o SVG fica leve até algumas centenas de componentes, que é muito mais que um circuito de aula. Re-simular só quando algo muda, e o transitório roda num Web Worker para a tela não travar.
- **Sinais e sentidos** (V_ab contra V_ba, sentido da corrente): cada pergunta desenha a seta ou os sinais + e − no esquema, e uma resposta com o sinal trocado ganha uma mensagem própria.

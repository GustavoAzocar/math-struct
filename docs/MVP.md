# MathStruct — 40 tarefas para concluir o MVP

O ponto de partida é a versão 0.1.0. O MVP terá uma área de cálculo contínua que cresce nos dois eixos e uma prévia de impressão que projeta a mesma memória em papel. A posição das definições determina o cálculo. Um ajuste de papel, zoom ou escala de impressão preserva os resultados.

As posições de 01 a 40 indicam a ordem sugerida para a comunidade. Os códigos MS-01 a MS-30 mantêm a identidade do roteiro original. MS-31 a MS-40 acrescentam dez entregas. Para escolher trabalho em paralelo, consulte as dependências indicadas em cada tarefa. P1 e P2 indicam prioridade de produto.

| Ordem | Etapa | Resultado |
|---|---|---|
| 01–08 | [Área livre e edição por regiões](#etapa-1) | Abrir arquivos antigos, calcular por posição e trabalhar além do A4. |
| 09–14 | [Escrita matemática, revisão e recuperação](#etapa-2) | Escrever pelo teclado, resolver ambiguidades e rastrear a origem de um erro. |
| 15–20 | [Impressão e PDF](#etapa-3) | Transformar a área de trabalho em uma memória paginada e conferível. |
| 21–28 | [Unidades, coleções e métodos numéricos](#etapa-4) | Representar grandezas, vetores, matrizes, somatórios, condições e solucionadores. |
| 29–35 | [Dados, gráficos e modelos de engenharia](#etapa-5) | Ligar tabelas, ensaios e verificações aos cálculos e ao relatório. |
| 36–40 | [Validação e distribuição](#etapa-6) | Conferir acessibilidade, precisão, formato aberto, pacotes desktop e Launcher. |

As referências de interação são a edição por regiões e as vistas do SMath Studio, a escrita matemática e o rascunho do Mathcad Prime. Os exemplos e a interface de implementação pertencem ao MathStruct. [Guia do SMath](https://docs.smath.com/pt/user-guide/) · [Primeiros passos](https://docs.smath.com/pt/getting-started/) · [Engineering Calculations with SMath. First Steps](https://smath.com/en-US/files/Download/HcMebr/Introduction-to-SMath-Studio.pdf) · [Vistas do Mathcad Prime](https://support.ptc.com/help/mathcad/r12.0/en/PTC_Mathcad_Help/to_customize_the_worksheet.html)

A revisão do *Mathcad 14.0 User’s Guide* detalha 31 tarefas deste MVP. O roteiro complementar reúne 37 entregas posteriores, com cálculo simbólico, EDOs, gráficos 3D e importação de um subconjunto dos arquivos Mathcad XML. A importação ampla de outros formatos, inclusive SMath, continua como evolução futura. [Cobertura dos 13 capítulos e tarefas 41–77](GUIA-MATHCAD-14.md)

<a name="etapa-1"></a>

## 01–08 · Área livre e edição por regiões

<a name="ms-31"></a>

### 01 · MS-31 · Migrar os documentos da v0.1 para coordenadas contínuas

**P1** · **Dependências** — Nenhuma. Esta é a primeira tarefa.

**Prompt de implementação**

Prepare o formato que permitirá editar uma memória maior que uma folha de papel. Hoje o arquivo v1 guarda regiões dentro de páginas A4 e os comandos de edição limitam as coordenadas ao corpo da página.

Introduza uma versão de arquivo que represente regiões em coordenadas lógicas do documento e guarde em separado as informações de impressão. Ao ler um v1, coloque as páginas em faixas verticais sucessivas. Preserve títulos, IDs, posições relativas, vínculos e a sequência de leitura. Adapte os fluxos atuais de abertura e salvamento para que os exemplos continuem utilizáveis durante a transição. Registre como reproduzir as quebras do documento antigo. O arquivo original só muda quando o usuário salva.

**Critérios de aceite**

1. Abra uma memória v1 de duas páginas, com uma definição na primeira e um vínculo na segunda. Confira o título de cada página, o destino do vínculo e os valores antes e depois da conversão.
2. Salve, reabra duas vezes e compare IDs e coordenadas. Uma região posicionada além de 2.000 px nos dois eixos mantém a posição. Uma versão futura gera uma mensagem clara e conserva o documento aberto.

**Código de partida** — `src/core/model.ts`, `src/core/file.ts`, `docs/FORMATO.md`

<a name="ms-34"></a>

### 02 · MS-34 · Preservar a ordem espacial de cálculo e o escopo das definições

**P1** · **Dependências** — [MS-31](#ms-31)

**Prompt de implementação**

Faça a memória contínua calcular na ordem em que as regiões são lidas. A posição de uma definição precisa explicar por que uma expressão usa determinado valor.

Centralize a ordenação pela coordenada vertical, depois pela horizontal e, em empate exato, pelo ID estável. Preserve o escopo capturado por funções na posição em que foram definidas. Use coordenadas do documento. O mesmo documento deve produzir os mesmos valores em qualquer zoom, rolagem, configuração de grade, papel ou área de impressão.

**Aplicação do guia** — Separe parâmetro formal, nome livre capturado e redefinição local. Um uso anterior à primeira definição deve apontar para o símbolo e para a região que o avaliou. A definição global explícita tem uma entrega própria em MS-42.

**Critérios de aceite**

1. Em uma linha, posicione `a := 2`, `b := a + 1` e `a := 10`, nessa ordem. Confira `b = 3`. Mova a redefinição para antes de `b` e confira `b = 11`. Desfaça e obtenha 3.
2. Defina `f(x) := a*x` quando `a` vale 2. Após redefinir `a` como 10, `f(3)` continua igual a 6. Zoom e troca de orientação mantêm resultados e diagnósticos. Cubra o empate exato em teste automatizado.
3. Com `a := 2` e `f(a) := a+1`, obtenha `f(8) = 9`. Avaliar um nome antes de defini-lo sinaliza erro apenas naquele uso. Mover sua definição acima resolve o diagnóstico.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 79–84 e 88–89 da edição impressa.

**Código de partida** — `src/core/model.ts`, `src/core/engine.ts`, `tests/worksheet.test.ts`

[First Steps, p. 17](https://smath.com/en-US/files/Download/HcMebr/Introduction-to-SMath-Studio.pdf#page=17)

<a name="ms-32"></a>

### 03 · MS-32 · Inserir e mover regiões em uma área livre que cresce nos dois eixos

**P1** · **Dependências** — [MS-31](#ms-31), [MS-34](#ms-34)

**Prompt de implementação**

Faça um documento novo abrir em Área livre. O usuário deve poder desenvolver a memória abaixo da última conta ou à direita de um gráfico, sem criar outra página.

Projete a área a partir do conteúdo e do espaço visível, com folga para continuar escrevendo. Converta o ponto do clique ou arraste em coordenadas do documento. Revise inserção, deslocamento e redimensionamento de equação, texto, figura, gráfico e vínculo. Mantenha grade opcional e crie apenas os elementos necessários para exibir a área.

**Aplicação do guia** — Mostre o ponto de inserção após um clique no espaço vazio e ofereça um modo de revelar os contornos das regiões, inclusive das vazias. Ao selecionar texto ou uma fórmula existente, respeite seu foco.

**Critérios de aceite**

1. Insira uma fórmula, um gráfico além da antiga margem direita e uma nota abaixo da antiga segunda página. Confira o ponto de inserção tanto ao começar a digitar em um espaço vazio quanto ao usar o comando Inserir.
2. Arraste uma equação e alargue o gráfico para além de uma largura A4. Salve, reabra e confira as posições, larguras e resultados. Novos blocos continuam acessíveis e a folha permanece utilizável quando vazia.
3. Ative os contornos, insira uma equação numa área distante e clique no intervalo entre duas regiões de texto. A próxima entrada começa no ponto indicado. Desligar os contornos preserva posição e impressão.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 9–15 e 63–67 da edição impressa.

**Código de partida** — `src/ui/Paper.tsx`, `src/ui/App.tsx`, `src/core/model.ts`

[Modos de visualização do SMath](https://smath.com/documentation/api/html/T_SMath_Manager_PageModelViewMode.htm)

<a name="ms-33"></a>

### 04 · MS-33 · Navegar em dois eixos e aplicar zoom no ponto de interesse

**P1** · **Dependências** — [MS-32](#ms-32)

**Prompt de implementação**

Permita percorrer uma memória larga ou longa sem perder a equação em que se está trabalhando.

Implemente rolagem horizontal e vertical, deslocamento com gesto de mão e zoom ancorado no ponteiro ou no foco do teclado. Disponibilize controles visíveis para 100%, enquadrar conteúdo e voltar à seleção. Diferencie navegação, arraste de região e seleção de texto. Zoom e deslocamento são estado da visualização.

**Critérios de aceite**

1. Com o ponteiro sobre um símbolo, aproxime e afaste em três níveis. O símbolo permanece sob o ponteiro, dentro da tolerância de arredondamento. Digitar ou clicar depois do zoom usa a posição correta.
2. Crie duas regiões distantes, enquadre ambas, volte à seleção e repita sem mouse. Confira que posição, cálculo, histórico de desfazer e paginação das regiões permanecem iguais.

**Código de partida** — `src/ui/Paper.tsx`, `src/ui/App.tsx`, `src/style.css`

[Modos de visualização do SMath](https://smath.com/documentation/api/html/T_SMath_Manager_PageModelViewMode.htm)

<a name="ms-35"></a>

### 05 · MS-35 · Selecionar várias regiões e movê-las em conjunto

**P1** · **Dependências** — [MS-32](#ms-32), [MS-33](#ms-33)

**Prompt de implementação**

Crie a seleção que permitirá reorganizar um conjunto de equações, notas e gráficos como se faz em uma folha de cálculo por regiões.

Implemente seleção por retângulo, adição ou remoção por clique com modificador, indicação clara da seleção e movimento em grupo por arraste ou setas. Trabalhe no sistema de coordenadas do documento. Agrupe um gesto inteiro em uma única alteração no histórico.

**Aplicação do guia** — Defina como o retângulo inclui uma região, permita selecionar todas e use o mesmo conjunto para arrastar, recortar ou excluir. Dê precedência à seleção interna enquanto o usuário edita texto ou matemática.

**Critérios de aceite**

1. Selecione três regiões de tipos diferentes, retire uma da seleção e mova as outras duas. Seus deslocamentos são idênticos e a região retirada permanece na posição inicial.
2. Repita a seleção com zoom e rolagem ativos. Esc limpa a seleção, desfazer restaura todas as posições e refazer repete o gesto. Selecionar texto dentro de um editor continua possível.
3. Selecione tudo fora do editor e desfaça uma exclusão de grupo. Dentro do editor de texto, o mesmo atalho seleciona o parágrafo ou conteúdo da região e mantém as outras regiões na folha.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 63–66 da edição impressa.

**Código de partida** — `src/ui/Paper.tsx`, `src/ui/App.tsx`, `src/ui/useDocument.ts`

<a name="ms-04"></a>

### 06 · MS-04 · Alinhar e distribuir regiões selecionadas

**P2** · **Dependências** — [MS-35](#ms-35)

**Prompt de implementação**

Ajude a montar memórias de duas colunas e alinhar definições com seus resultados. Use a seleção múltipla e as dimensões reais das regiões.

Ofereça alinhamento por bordas e centros e distribuição horizontal ou vertical com espaçamento uniforme. Indique quando o comando exige mais regiões. Trate um comando como uma edição única e recalcule a memória pela ordem espacial resultante.

**Aplicação do guia** — Inclua inserir e retirar espaço vertical na linha escolhida. Desloque as regiões abaixo por uma distância lógica comum e ofereça prévia quando a retirada puder criar sobreposição ou mudar a ordem de cálculo. Ofereça guias de alinhamento reposicionáveis e régua com unidade selecionável.

**Critérios de aceite**

1. Selecione três regiões de larguras diferentes, alinhe pela esquerda e confira uma coordenada x comum. Em uma segunda disposição, com os extremos afastados, distribua horizontalmente e confira espaços livres iguais entre as bordas, mantendo os extremos.
2. Execute em dois níveis de zoom. As coordenadas lógicas finais coincidem. Desfazer e refazer recuperam as posições de todo o conjunto e os resultados correspondentes.
3. Acrescente 30 unidades de espaço entre duas linhas de regiões e retire o mesmo espaço. A linha superior mantém suas coordenadas, a inferior retorna à posição inicial e cada gesto admite desfazer.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 64–67 da edição impressa.

**Código de partida** — `src/ui/Paper.tsx`, `src/ui/App.tsx`, `src/ui/useDocument.ts`

<a name="ms-06"></a>

### 07 · MS-06 · Copiar, duplicar e transferir seleções preservando vínculos

**P2** · **Dependências** — [MS-31](#ms-31), [MS-34](#ms-34), [MS-35](#ms-35)

**Prompt de implementação**

Permita reaproveitar um trecho da memória em outra posição ou documento. Uma cópia de equações e resumos deve continuar apontando para as origens esperadas.

Copie o conjunto com posições relativas e tipos preservados. Gere IDs novos e remapeie vínculos internos. Um vínculo para fora do conjunto mantém o destino ao colar na mesma memória. Ao colar em outra memória, sinalize a origem ausente e permita selecionar outra. Preserve também o caso de páginas antigas migradas.

**Aplicação do guia** — Diferencie cópia de regiões da cópia de conteúdo selecionado dentro da região. Ofereça texto linear legível a aplicativos externos e o formato estruturado entre memórias MathStruct.

**Critérios de aceite**

1. Duplique uma equação e seu vínculo, edite o valor da cópia e confira que apenas o vínculo copiado aponta para ela. A duplicação inteira pode ser desfeita em um passo.
2. Copie para outra faixa da memória e para outro documento. Verifique o tratamento dos vínculos externos, cole duas vezes sem repetir IDs e reabra o arquivo para conferir os destinos.
3. Copie apenas o numerador de uma fração para outra fórmula e para um editor de texto. Copiar depois a região inteira, com um vínculo selecionado junto, mantém a expressão editável e remapeia o vínculo.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 31–35, 63–65 e 113 da edição impressa.

**Código de partida** — `src/ui/App.tsx`, `src/ui/useDocument.ts`, `src/core/model.ts`, `src/core/file.ts`

<a name="ms-40"></a>

### 08 · MS-40 · Editar equações, textos e rótulos no ponto em que aparecem

**P1** · **Dependências** — [MS-32](#ms-32), [MS-33](#ms-33)

**Prompt de implementação**

Reduza as idas ao inspetor durante a escrita de uma memória. Aproveite o editor matemático da v0.1 e estenda a edição no local aos textos e rótulos.

Diferencie visualmente região selecionada e região em edição. Duplo clique ou Enter abre a região no local, inclusive sob zoom. Preserve o cursor, ofereça confirmação ou cancelamento previsíveis e devolva o foco à folha. O inspetor e a edição direta devem alterar o mesmo estado. Texto multilinha precisa de um gesto inequívoco para concluir.

**Aplicação do guia** — Distinga quebra de parágrafo, quebra manual de linha e quebra visual pela largura da região. Ao redimensionar, preserve posição de edição, conteúdo e estado de desfazer.

**Critérios de aceite**

1. Em uma folha vazia, escreva um título com acentos, uma explicação em duas linhas e uma fração no próprio local. Edite o rótulo do gráfico, confirme e reabra o arquivo.
2. Cancele uma alteração e desfaça outra já confirmada. O conteúdo anterior volta, os acentos são preservados e um duplo clique para editar nunca inicia um arraste.
3. Edite um texto com dois parágrafos e uma quebra manual. Estreite e alargue a região, reabra a memória e confira que as duas quebras inseridas continuam nos mesmos pontos.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 25–29 e 51–53 da edição impressa.

**Código de partida** — `src/ui/Paper.tsx`, `src/ui/MathView.tsx`, `src/ui/Inspector.tsx`, `src/ui/App.tsx`

[Primeiros passos no SMath](https://docs.smath.com/pt/getting-started/) · [First Steps, p. 12](https://smath.com/en-US/files/Download/HcMebr/Introduction-to-SMath-Studio.pdf#page=12)

<a name="etapa-2"></a>

## 09–14 · Escrita matemática, revisão e recuperação

<a name="ms-01"></a>

### 09 · MS-01 · Consolidar a gramática da escrita visual e da entrada linear

**P1** · **Dependências** — [MS-34](#ms-34), [MS-40](#ms-40)

**Prompt de implementação**

Garanta que escrever em notação matemática natural ou no campo linear produza a mesma expressão e o mesmo resultado ao reabrir o arquivo.

Use o MathLive já integrado para compor frações, radicais e expoentes com aparência de LaTeX. Documente precedência, associação de potências, sinal unário, multiplicação, nomes gregos, subscritos literais, definição e avaliação. Trate vírgula decimal e separação de argumentos conforme a convenção existente. Preserve a fonte editável quando a digitação estiver incompleta e informe operações ainda sem representação.

**Aplicação do guia** — Represente a definição com avaliação na mesma linha e preserve a distinção entre atribuição, pedido de valor e igualdade de comparação. Ofereça apresentação com ou sem sinal de multiplicação e conserve no arquivo a árvore correspondente.

**Critérios de aceite**

1. Publique pelo menos 40 expressões com a árvore ou o valor esperado. Inclua `(-2)^2`, `-(2^2)`, uma fração aninhada, `M_max`, um nome grego e argumentos com decimais.
2. Percorra edição visual, linear, gravação e reabertura para o conjunto. Compare o significado e as unidades, incluindo um caso incompleto que volte ao editor sem corromper o restante da folha.
3. Defina e exiba `L := 1 m + 25 cm` na mesma região. Obtenha 1,25 m e depois `2*L = 2,5 m`. Trocar a forma visual do produto e reabrir mantém a expressão válida.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 5, 25–34 e 82–85 da edição impressa.

**Código de partida** — `src/core/latex.ts`, `src/core/syntax.ts`, `src/core/engine.ts`, `src/ui/MathView.tsx`

[Subscritos literais no Mathcad Prime](https://support.ptc.com/help/mathcad/r12.0/en/PTC_Mathcad_Help/using_literal_subscripts_for_name_definitions.html)

<a name="ms-02"></a>

### 10 · MS-02 · Completar o fluxo de digitação matemática por teclado

**P1** · **Dependências** — [MS-01](#ms-01), [MS-40](#ms-40)

**Prompt de implementação**

Permita escrever uma sequência de definições e avaliações sem tirar as mãos do teclado, com frações, expoentes e índices visualmente legíveis.

Defina e exponha os atalhos para inserir região, definir com `:=`, avaliar, entrar e sair das partes de uma expressão, concluir e seguir para a próxima região. Preserve a navegação nativa do campo matemático enquanto houver uma posição interna a percorrer. Torne distinguíveis confirmar uma fórmula e criar a próxima.

**Aplicação do guia** — Implemente expansão sucessiva da seleção matemática a partir do cursor, percorrendo operando, grupo e expressão. Copiar, envolver em parênteses e substituir devem atuar sobre a parte sinalizada.

**Critérios de aceite**

1. Apenas com o teclado, digite `b := 200 mm`, `h := 300 mm`, `A := b*h` e faça duas avaliações sucessivas. Confira 60.000 mm² e sua conversão para 600 cm².
2. Percorra numerador, denominador, expoente e subscrito, saia da região e retorne à edição. Backspace dentro da fração edita a expressão e Esc devolve o foco ao documento. Cubra o fluxo no navegador.
3. Na fração `(a+b)/(c+d)`, comece em `d`, amplie para `c+d` e depois para a fração inteira. Volte à seleção do denominador, substitua-o por `k` e desfaça em um gesto.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 27–35 da edição impressa.

**Código de partida** — `src/ui/MathView.tsx`, `src/ui/Paper.tsx`, `src/ui/App.tsx`, `tests/e2e/editor.spec.ts`

[Atalhos do SMath](https://docs.smath.com/pt/keyboard-shortcuts/)

<a name="ms-08"></a>

### 11 · MS-08 · Distinguir variáveis, unidades e constantes na expressão

**P1** · **Dependências** — [MS-01](#ms-01), [MS-34](#ms-34)

**Prompt de implementação**

Dê ao autor controle sobre nomes ambíguos como `m`, `N` e `L`. A escolha precisa ser perceptível na escrita visual e sobreviver à troca para o modo linear.

Aproveite a forma existente `@m` para unidade explícita. Represente a função do símbolo na sintaxe, no editor, no inspetor e no arquivo. Explique a escolha por nome acessível ou outro indicador além da cor. Defina como a busca por um nome lida com constantes e com uma definição que ainda não entrou em escopo.

**Aplicação do guia** — Dê suporte a identificadores Unicode e subscritos literais. Registre a política de maiúsculas, minúsculas e nomes reservados. Fonte, tamanho, cor ou negrito são escolhas tipográficas independentes da identidade do símbolo.

**Critérios de aceite**

1. Defina `m := 3`. Em regiões posteriores, obtenha 6 com `2*m` e 6 m com `6*@m`. Alterne os editores e reabra a memória. Os significados e resultados permanecem distintos.
2. Inclua uma ambiguidade com `N` ou `L` e uma constante como `pi`. Ao consultar cada símbolo, o usuário identifica qual definição, unidade ou constante participa da expressão.
3. Defina `F := 2` e `f := 3`, calcule a soma e mude o estilo de um deles. O valor segue 5 e a consulta de cada nome aponta para sua definição.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 25–26, 35–38 e 79–81 da edição impressa.

**Código de partida** — `src/core/engine.ts`, `src/core/syntax.ts`, `src/core/latex.ts`, `src/ui/MathView.tsx`

[Unidades no SMath](https://docs.smath.com/pt/units/) · [Subscritos literais no Mathcad Prime](https://support.ptc.com/help/mathcad/r12.0/en/PTC_Mathcad_Help/using_literal_subscripts_for_name_definitions.html)

<a name="ms-03"></a>

### 12 · MS-03 · Sugerir símbolos, funções e unidades disponíveis no ponto de edição

**P2** · **Dependências** — [MS-02](#ms-02), [MS-08](#ms-08), [MS-34](#ms-34)

**Prompt de implementação**

Ofereça assistência contextual durante a escrita, seguindo a interação de assistência dinâmica do SMath. A lista deve ajudar quem já conhece parte do nome e quem precisa conferir a unidade.

Na posição atual, busque variáveis e funções acessíveis, constantes e unidades. Distinga as categorias, mostre descrição ou unidade quando disponível e substitua apenas o trecho digitado. Considere definições redefinidas e argumentos locais. Permita operar a lista pelo teclado.

**Aplicação do guia** — Para funções nativas, exiba assinatura, ordem dos argumentos, restrições de domínio ou unidade, exemplo executável e acesso à ajuda contextual offline. Preserve o texto digitado ao fechar a ajuda.

**Critérios de aceite**

1. Coloque duas definições do mesmo nome em alturas diferentes. Antes e depois da segunda, a sugestão aponta para a versão em escopo. Um símbolo definido apenas abaixo da expressão não aparece como variável disponível.
2. Digite o prefixo de uma unidade, selecione com setas e Enter e confira a expressão. Esc fecha a lista sem alterar o texto. Dentro de uma função, sugira também seus parâmetros.
3. Busque `sin` e abra sua ajuda pelo teclado. Insira o modelo, preencha com um ângulo válido e retorne ao mesmo ponto do editor. Uma busca sem correspondência mantém a expressão digitada.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 17–21 e 86–89 da edição impressa.

**Código de partida** — `src/ui/MathView.tsx`, `src/ui/Inspector.tsx`, `src/core/engine.ts`

[Assistência dinâmica do SMath](https://docs.smath.com/pt/dynamic-assistance/)

<a name="ms-23"></a>

### 13 · MS-23 · Rastrear definições inválidas e dependentes em toda a memória

**P1** · **Dependências** — [MS-34](#ms-34), [MS-08](#ms-08)

**Prompt de implementação**

Ajude quem revisa uma memória a encontrar a primeira causa de um erro e a entender quais resultados ficaram comprometidos, mesmo fora da área visível.

Registre dependências por ID da definição efetivamente utilizada, incluindo o ambiente capturado por funções. Diferencie causa inicial, dependência direta e indireta. No painel, leve a navegação até a região e mantenha a seleção identificável. Atualize a cadeia ao corrigir, excluir ou mover uma definição.

**Aplicação do guia** — Destaque o operador ou argumento de origem dentro da fórmula e registre a sequência de chamadas quando o erro vier de dentro de uma função. Ofereça percorrer a cadeia nos dois sentidos e retornar ao resultado investigado.

**Critérios de aceite**

1. Monte `a := 2 m`, `b := a + 1 s`, `f(x) := b*x` e `f(2)`. O painel leva à soma incompatível e mostra como o erro chega ao resultado por meio da função.
2. Troque `1 s` por `1 m` e confira `f(2) = 6 m`, sem aviso residual. Outra expressão independente continua válida. Teste também uma redefinição que tenha o mesmo nome e ID diferente.
3. Provoque um erro de domínio numa função chamada por outra. A partir do resultado, chegue ao argumento que falhou, retorne à chamada e confira a limpeza dos diagnósticos após a correção.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 98–102 da edição impressa.

**Código de partida** — `src/core/engine.ts`, `src/ui/Inspector.tsx`, `src/ui/App.tsx`, `tests/worksheet.test.ts`

<a name="ms-07"></a>

### 14 · MS-07 · Recuperar rascunhos grandes e revisões anteriores com IndexedDB

**P1** · **Dependências** — [MS-31](#ms-31)

**Prompt de implementação**

Proteja o trabalho local durante uma edição longa. A v0.1 mantém um rascunho no armazenamento local, que pode esgotar com folhas ilustradas.

Transfira rascunhos válidos para IndexedDB e mantenha ao menos duas revisões por documento, com data e tamanho. Conclua a gravação antes de descartar a revisão anterior. Na recuperação, apresente a escolha e preserve a distinção entre rascunho automático e arquivo salvo explicitamente. Trate quota indisponível e duas janelas abertas.

**Critérios de aceite**

1. Edite duas vezes uma memória com imagens, simule fechamento abrupto e reabra. É possível recuperar cada uma das duas revisões. Um rascunho válido da v0.1 também é recuperado.
2. Simule uma gravação interrompida e uma falha de quota. A última revisão válida e o arquivo salvo continuam abrindo, e o usuário consegue salvar uma cópia pelo fluxo normal.

**Código de partida** — `src/ui/useDocument.ts`, `src/core/file.ts`, `src/core/files.ts`

<a name="etapa-3"></a>

## 15–20 · Impressão e PDF

<a name="ms-36"></a>

### 15 · MS-36 · Alternar entre área livre, limites de impressão e páginas

**P1** · **Dependências** — [MS-31](#ms-31), [MS-32](#ms-32), [MS-33](#ms-33)

**Prompt de implementação**

Dê ao usuário três maneiras de ver o mesmo documento. Área livre é a vista inicial para novos arquivos. Limites sobrepõe as margens e quebras. Páginas mostra como o conteúdo ocupa o papel.

Crie uma descrição única do papel e das páginas projetadas para alimentar as vistas e a futura saída PDF. Ofereça A4, A3 e Carta, orientação retrato ou paisagem e margens configuráveis. Preserve as quebras trazidas de documentos v1. A troca de vista deve manter a referência visual da região ativa.

**Aplicação do guia** — Ofereça inserir, mover e remover quebras manuais na projeção de impressão, com indicação também na vista de limites. Conserve as coordenadas lógicas e o histórico de edição da memória.

**Critérios de aceite**

1. Coloque uma fórmula à esquerda e um gráfico além da largura de um A4. Alterne entre as três vistas. Coordenadas, vínculo, seleção e resultado continuam iguais.
2. Troque A4 retrato por A3 paisagem e ajuste as margens. Confira as novas guias nas duas vistas de impressão. Ao voltar à Área livre, continue digitando na mesma região.
3. Intercale uma quebra entre duas regiões, reposicione-a e remova-a. As páginas da prévia acompanham o gesto, as coordenadas e resultados continuam os mesmos e desfazer recompõe a quebra.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 67–69 e 74–75 da edição impressa.

**Código de partida** — `src/ui/App.tsx`, `src/ui/Paper.tsx`, `src/style.css`, `src/core/model.ts`

[Modos de visualização do SMath](https://smath.com/documentation/api/html/T_SMath_Manager_PageModelViewMode.htm) · [Área de rascunho e impressão no Mathcad Prime](https://support.ptc.com/help/mathcad/r12.0/en/PTC_Mathcad_Help/to_customize_the_worksheet.html)

<a name="ms-37"></a>

### 16 · MS-37 · Definir a área de impressão e exportar um documento contínuo em PDF

**P1** · **Dependências** — [MS-36](#ms-36)

**Prompt de implementação**

Permita emitir uma memória em papel a partir da área livre, inclusive quando o conteúdo ultrapassa a largura de uma página.

Ofereça imprimir todo o conteúdo ou uma área delimitada pelo usuário. Na prévia, mostre as páginas geradas na horizontal e na vertical, a escala e a ordem de leitura. Permita manter a escala ou ajustar à largura. Mostre quando algo será cortado ou excluído. Use o mesmo plano de páginas na prévia e na impressão do navegador e do desktop.

**Aplicação do guia** — Explicite a ordem de leitura das faixas de uma memória larga, a opção de uma única largura e a seleção de páginas para emissão. Mostre na prévia números e limites usados pelo PDF.

**Critérios de aceite**

1. Em um caso com conteúdo em duas larguras e duas alturas, escolha escala de 100%. As quatro páginas saem na ordem indicada, com o mesmo enquadramento da prévia, e nenhum bloco desaparece silenciosamente.
2. Selecione apenas uma coluna, exporte e depois volte a imprimir tudo. Confira A4 retrato e A3 paisagem, uma área vazia com indicação clara e texto selecionável no PDF.
3. Marque as quatro regiões de uma grade 2 × 2 com letras. Compare a sequência do PDF com a numeração da prévia. Ao escolher somente as páginas 2 e 3, saem precisamente as letras previstas.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 67–69 e 74–76 da edição impressa.

**Código de partida** — `src/ui/App.tsx`, `src/ui/Paper.tsx`, `src/style.css`, `tests/e2e/editor.spec.ts`

[Área de rascunho e impressão no Mathcad Prime](https://support.ptc.com/help/mathcad/r12.0/en/PTC_Mathcad_Help/to_customize_the_worksheet.html) · [Modos de visualização do SMath](https://smath.com/documentation/api/html/T_SMath_Manager_PageModelViewMode.htm)

<a name="ms-38"></a>

### 17 · MS-38 · Marcar regiões de rascunho que calculam fora do relatório

**P2** · **Dependências** — [MS-34](#ms-34), [MS-37](#ms-37)

**Prompt de implementação**

Permita manter testes e contas auxiliares ao lado da memória principal. No Mathcad Prime, o rascunho lateral participa do cálculo. No MathStruct, o autor deve poder marcar a região em qualquer posição.

Inclua uma propriedade persistente de rascunho, indicação visível e acessível na área livre e ação reversível para incluir a região no relatório. Regiões de rascunho continuam na ordem normal de cálculo. Faça a prévia distinguir a exclusão intencional de um corte por margem ou área de impressão.

**Aplicação do guia** — Registre no modelo a participação no relatório independentemente da execução. Um rascunho pode fornecer um valor e continuar navegável pelo painel de dependências. Ao inspecionar o resultado impresso, identifique a origem auxiliar.

**Critérios de aceite**

1. Marque `q := 12 kN/m` como rascunho. A região pública `F := q * 6 m` continua com 72 kN. O PDF mostra F e omite a definição auxiliar. Confira o mesmo valor após reabrir.
2. Coloque uma região normal à direita da antiga margem A4. Ela continua elegível para impressão. Remova a marca do rascunho, exporte de novo e confira ambas as regiões.
3. Abra a origem de um valor público calculado com duas regiões de rascunho. As duas ficam acessíveis no editor, e o resultado continua reproduzível depois de exportar e reabrir a memória.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 69–71 e 98–99 da edição impressa.

**Código de partida** — `src/core/model.ts`, `src/core/file.ts`, `src/ui/Paper.tsx`, `src/ui/Inspector.tsx`

[Área de rascunho e impressão no Mathcad Prime](https://support.ptc.com/help/mathcad/r12.0/en/PTC_Mathcad_Help/to_customize_the_worksheet.html)

<a name="ms-05"></a>

### 18 · MS-05 · Localizar sobreposições e cortes antes da impressão

**P1** · **Dependências** — [MS-35](#ms-35), [MS-37](#ms-37), [MS-38](#ms-38)

**Prompt de implementação**

Permita identificar regiões que se cobrem ou perdem conteúdo na saída, sem transformar a margem de impressão em limite de edição.

Compare os retângulos reais das regiões, considerando texto multilinha, imagens e substituições. Distinga sobreposição, corte no papel e exclusão intencional. Liste os IDs ou rótulos dos blocos envolvidos e ofereça navegação até eles. Deixe o autor decidir como resolver.

**Aplicação do guia** — Acrescente uma ação explícita para separar regiões que se sobrepõem, com prévia dos deslocamentos e opção de desfazer. Compare a ordem de cálculo antes e depois e mostre ao autor as definições afetadas.

**Critérios de aceite**

1. Em um documento de duas colunas, provoque uma sobreposição e um corte parcial da área de impressão. Cada aviso identifica a causa e leva à região correspondente. Apenas encostar bordas não gera conflito.
2. Corrija os dois casos, mude o zoom e gere o PDF. As duas colunas conservam suas posições relativas. Uma região de rascunho ou totalmente fora de uma seleção intencional aparece como exclusão prevista.
3. Provoque uma colisão entre título e equação. Aplique a separação, confira o espaço entre ambos e desfaça. Uma terceira região livre conserva a posição quando o deslocamento cabe no espaço disponível.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 66–68 da edição impressa.

**Código de partida** — `src/ui/Paper.tsx`, `src/ui/App.tsx`, `src/style.css`, `tests/e2e/editor.spec.ts`

<a name="ms-24"></a>

### 19 · MS-24 · Paginar expressões longas e substituições com legibilidade

**P2** · **Dependências** — [MS-01](#ms-01), [MS-05](#ms-05), [MS-37](#ms-37)

**Prompt de implementação**

Faça uma equação longa continuar legível quando a largura do relatório muda ou a região cai junto de uma quebra de página.

Defina pontos de quebra que respeitem operadores e grupos e mantenha expressão, substituição, resultado e unidade identificáveis. Mova o conjunto para a página seguinte quando couber inteiro. Se uma região indivisível exceder a área útil, sinalize na prévia e ofereça uma saída explícita, como mudar escala ou papel.

**Aplicação do guia** — Nas quebras, trate fração, sinal unário, nome com subscrito e valor com unidade como grupos tipográficos. Quando houver definição e avaliação na mesma linha, preserve sua associação visual.

**Critérios de aceite**

1. Gere uma equação com oito parcelas e substituição numérica junto ao rodapé. No PDF, todos os termos, o resultado e a unidade são legíveis e nenhum caractere invade cabeçalho ou rodapé.
2. Confira em A4 retrato e A3 paisagem, mantendo texto selecionável e valor numérico idêntico. Teste ainda uma expressão indivisível mais larga que o papel e verifique o aviso antes de imprimir.
3. Gere uma linha com variável grega, fração negativa e resultado em kN·m. Compare prévia e PDF após mudar a largura útil. A leitura mantém agrupamento, ordem e sinal.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 5, 74–76 e 93–95 da edição impressa.

**Código de partida** — `src/ui/Paper.tsx`, `src/ui/MathView.tsx`, `src/style.css`, `tests/e2e/editor.spec.ts`

<a name="ms-25"></a>

### 20 · MS-25 · Configurar cabeçalho, rodapé e padrão de impressão do escritório

**P2** · **Dependências** — [MS-24](#ms-24), [MS-37](#ms-37)

**Prompt de implementação**

Permita emitir uma memória identificada com os dados da obra e do autor, reutilizando o mesmo padrão nos documentos seguintes.

Ofereça campos para obra, autor, revisão, texto do rodapé e numeração atual/total. Mantenha os dados usados no relatório dentro do arquivo. Permita aplicar um padrão local a um novo documento e ajustar os dados de cada memória. Calcule a área útil com os espaços de cabeçalho e rodapé.

**Aplicação do guia** — Permita configurar primeira página diferente e campos de nome do arquivo e identificação gráfica opcional. Resolva os números e a extensão do relatório na emissão e conserve a imagem incorporada ao documento.

**Critérios de aceite**

1. Emita uma memória de três páginas com identificação e numeração 1/3 a 3/3. Abra o PDF, busque o nome da obra e confira que nenhuma equação toca o rodapé.
2. Aplique o padrão a um segundo documento e altere o autor. Ao reabrir a primeira memória em outro perfil, sua identificação e sua paginação são preservadas.
3. Use identificação gráfica só na primeira folha e numeração em todas. Gere três páginas offline, reabra em outro perfil e confira a primeira folha e a sequência 1/3 a 3/3.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 68–69 da edição impressa.

**Código de partida** — `src/core/model.ts`, `src/core/file.ts`, `src/ui/App.tsx`, `src/ui/Paper.tsx`, `src/style.css`

[Área de rascunho e impressão no Mathcad Prime](https://support.ptc.com/help/mathcad/r12.0/en/PTC_Mathcad_Help/to_customize_the_worksheet.html)

<a name="etapa-4"></a>

## 21–28 · Unidades, coleções e métodos numéricos

<a name="ms-09"></a>

### 21 · MS-09 · Definir e reutilizar unidades personalizadas por documento

**P2** · **Dependências** — [MS-03](#ms-03), [MS-08](#ms-08)

**Prompt de implementação**

Permita que uma equipe use uma unidade própria e envie a memória com sua definição para outro computador.

Inclua um cadastro no documento com símbolo, fator de escala e unidade de referência. Valide a dimensão, resolva referências entre unidades em ordem determinística e apresente conflitos, referências ausentes ou ciclos no cadastro. Use a unidade na entrada, na conversão do resultado e na assistência de símbolos. Isole os cadastros de documentos diferentes.

**Aplicação do guia** — Permita escolher a unidade de saída, inclusive composta, numa avaliação específica e verificar sua dimensão antes da conversão. Mostre na ajuda o fator de cada unidade definida no documento.

**Critérios de aceite**

1. Cadastre `uFrc = 2 kN`. Confira que `3 uFrc` resulta em 6 kN e que 10 kN podem ser apresentados como 5 uFrc. Feche e reabra o arquivo em um perfil limpo.
2. Tente cadastrar um símbolo reservado e duas unidades que se referem uma à outra. Identifique as definições conflitantes e mantenha utilizáveis as unidades válidas. Outra memória não recebe `uFrc` por efeito residual.
3. Exiba a mesma tensão em MPa e em N/mm² e obtenha o mesmo número. Ao pedir metros como saída, indique as dimensões envolvidas e preserve a definição válida para os demais cálculos.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 90–97 da edição impressa.

**Código de partida** — `src/core/engine.ts`, `src/core/syntax.ts`, `src/core/file.ts`, `src/ui/Inspector.tsx`

[Unidades no SMath](https://docs.smath.com/pt/units/)

<a name="ms-10"></a>

### 22 · MS-10 · Calcular temperaturas absolutas e diferenças de temperatura

**P1** · **Dependências** — [MS-08](#ms-08)

**Prompt de implementação**

Trate de forma explícita o deslocamento do zero nas escalas Celsius e Kelvin. Quem lê a memória precisa enxergar se um resultado expressa temperatura ou variação.

Modele os dois tipos de grandeza no motor e represente a diferença com notação própria, como `Δ°C`. Cubra conversão, diferença entre duas temperaturas absolutas e soma de uma variação a uma temperatura. Documente no editor as operações aceitas e exiba diagnóstico físico específico nas incompatíveis.

**Aplicação do guia** — Modele conversão afim com origem e fator, inclusive em Fahrenheit. Identifique no editor quando uma grandeza é uma diferença de temperatura e conserve a distinção na serialização.

**Critérios de aceite**

1. Confira `0 °C = 273,15 K`, a diferença entre 30 °C e 20 °C como 10 K de variação e o resultado de acrescentar essa variação a 20 °C como 30 °C.
2. Teste uma soma de duas temperaturas Celsius absolutas e uma operação com comprimento. A mensagem identifica o problema. Alterar a unidade de exibição ou reabrir a memória preserva a natureza da grandeza.
3. Avalie 32 °F como 0 °C e uma variação de 18 °F como variação de 10 °C. Grave, reabra e confira as duas conversões e os rótulos distintos.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 90–93 da edição impressa.

**Código de partida** — `src/core/engine.ts`, `src/core/latex.ts`, `src/ui/Inspector.tsx`, `tests/worksheet.test.ts`

[Unidades no SMath](https://docs.smath.com/pt/units/) · [First Steps, p. 23](https://smath.com/en-US/files/Download/HcMebr/Introduction-to-SMath-Studio.pdf#page=23)

<a name="ms-11"></a>

### 23 · MS-11 · Criar vetores, acessar elementos e calcular produto escalar

**P1** · **Dependências** — [MS-01](#ms-01), [MS-08](#ms-08)

**Prompt de implementação**

Permita registrar uma lista de grandezas, acessar um elemento e usá-la nas contas seguintes. Diferencie no editor o índice de acesso e o subscrito literal usado em nomes.

Defina uma sintaxe visual e linear equivalente, adote índice inicial 1 para as novas coleções do MathStruct e mostre essa convenção na ajuda contextual. Conserve unidades compatíveis nos elementos, valide comprimentos e reporte índice fora do intervalo. Reaproveite a representação na futura matriz e nas tabelas.

**Aplicação do guia** — Torne explícita a origem dos índices no documento. Novos arquivos e arquivos MathStruct sem o campo usam 1. Ofereça origem 0 por escolha do autor, persista a opção e reutilize-a em matrizes, tabelas e gráficos que expõem índices.

**Critérios de aceite**

1. Para um vetor `v` com componentes 2 mm, 4 mm e 6 mm, o primeiro elemento vale 2 mm. Seu produto escalar com um vetor adimensional de componentes 1, 2 e 3 vale 28 mm. Verifique índices 0 e 4 e vetores de comprimentos diferentes.
2. Na mesma folha, use uma variável com nome literal `v_1` e leia o elemento 1 de `v`. As duas construções continuam distintas ao alternar o editor, salvar e reabrir.
3. Em um documento de base 1, `v[0]` é inválido. Em uma cópia de base 0, `v[0]` e `v[2]` leem o primeiro e o terceiro itens. Reabra as duas cópias e confirme a convenção de cada uma.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 39–46 da edição impressa.

**Código de partida** — `src/core/model.ts`, `src/core/syntax.ts`, `src/core/engine.ts`, `src/ui/MathView.tsx`

[Matrizes no SMath](https://docs.smath.com/pt/matrices/) · [Subscritos literais no Mathcad Prime](https://support.ptc.com/help/mathcad/r12.0/en/PTC_Mathcad_Help/using_literal_subscripts_for_name_definitions.html)

<a name="ms-12"></a>

### 24 · MS-12 · Editar matrizes e calcular transposta e produto

**P1** · **Dependências** — [MS-11](#ms-11)

**Prompt de implementação**

Permita inserir uma matriz em uma região matemática, com edição por células e operações reutilizáveis pelo solucionador de sistemas.

No editor visual, permita navegar por linhas e colunas e redimensionar a matriz. Defina representação linear inequívoca, inclusive com vírgula decimal, e mantenha a convenção de índices dos vetores. Valide dimensões, unidades e células incompletas antes do produto. Preserve a matriz como dado editável no arquivo.

**Aplicação do guia** — Inclua inserção e exclusão de linha/coluna na posição selecionada e extração de uma linha ou coluna inteira com orientação identificável. Mostre cabeçalhos de índice conforme a origem do documento. Aceite atribuir um vetor de resultados a vários nomes em uma operação, verificando a forma antes de publicar as definições.

**Critérios de aceite**

1. Em uma matriz 3 × 3 com linhas (1,2,0), (0,1,0) e (0,0,3), a transposição leva o 2 para a posição (2,1). No quadrado da matriz, as posições (1,2) e (3,3) valem 4 e 9.
2. Tente multiplicar uma matriz 2 × 3 por outra 2 × 2 e confira as dimensões na mensagem. Uma célula vazia deve ser indicada no editor. Complete-a, salve, reabra e confira os resultados.
3. Na matriz com linhas (1,2,3) e (4,5,6), extraia a segunda coluna e obtenha (2,5). Insira uma coluna entre as duas primeiras, desfaça e confira valores, orientação e índices. Atribua os valores (2,5) a dois nomes de uma vez e verifique que uma incompatibilidade de forma preserva o estado anterior.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 39–46 da edição impressa.

**Código de partida** — `src/core/syntax.ts`, `src/core/engine.ts`, `src/ui/MathView.tsx`, `src/core/file.ts`

[Matrizes no SMath](https://docs.smath.com/pt/matrices/)

<a name="ms-13"></a>

### 25 · MS-13 · Calcular intervalos e somatórios com unidades

**P2** · **Dependências** — [MS-11](#ms-11)

**Prompt de implementação**

Permita escrever um somatório de parcelas na notação habitual de uma memória de engenharia, com limites, passo e índice local.

Implemente intervalos crescentes e decrescentes e somatórios sobre a representação já usada para vetores. Documente a inclusão dos extremos e o comportamento quando o passo não atinge o último valor. Proteja a interface de passo zero ou contagem excessiva e preserve a unidade das parcelas.

**Aplicação do guia** — Aceite declarar um intervalo pelos dois primeiros termos e pelo limite. Documente que o passo é a diferença entre os termos, mostre como materializar um vetor e delimite o escopo de cada índice em iterações aninhadas.

**Critérios de aceite**

1. Some cinco áreas de 10, 20, 30, 40 e 50 mm² com o operador Σ. Confira 150 mm² contra a soma explícita e repita percorrendo os índices ao contrário.
2. Com `i` já definido na folha, use `i` como índice local do somatório e confira seu valor original depois. Passo zero e soma de áreas com comprimento geram diagnósticos localizados.
3. A sequência iniciada por 5 e 3 até −2 produz 5, 3, 1, −1. Preencha uma matriz 2 × 3 com `i+j`, usando índices de base 1, e confira a última célula igual a 5.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 40–42 e 84–86 da edição impressa.

**Código de partida** — `src/core/syntax.ts`, `src/core/engine.ts`, `src/core/latex.ts`, `src/ui/MathView.tsx`

[Matrizes no SMath](https://docs.smath.com/pt/matrices/)

<a name="ms-14"></a>

### 26 · MS-14 · Escrever condições e funções por trechos

**P1** · **Dependências** — [MS-01](#ms-01), [MS-08](#ms-08)

**Prompt de implementação**

Permita representar uma lei bilinear ou uma escolha condicional com chave e condições legíveis, na mesma notação em que o autor revisará a memória.

Represente condição, expressão de cada ramo e caso contrário, com equivalente no editor linear. Avalie somente o ramo aplicável, trate comparações entre grandezas compatíveis e mostre qual ramo foi usado em uma avaliação. A mesma função deve poder alimentar um gráfico XY.

**Aplicação do guia** — Inclua predicados compostos e documente precedência, curtos-circuitos e inclusividade nos limites de cada trecho. Mantenha distinguíveis a comparação booleana e a atribuição.

**Critérios de aceite**

1. Crie uma função com `2*x` para `x ≤ 3` e 6 acima do limite. Confira os resultados para 2, 3 e 4, indique o ramo de cada ponto e desenhe o gráfico.
2. Monte um caso cujo ramo inativo dividiria por zero e confirme que a avaliação válida continua funcionando. Uma comparação entre tempo e comprimento indica a incompatibilidade. Reabra a memória e confira a notação.
3. Use `x ≠ 0` como primeira condição antes de testar `1/x > 0`. A função permanece definida em zero pelo ramo alternativo, e os resultados no limite e nos dois lados estão cobertos por testes.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 5–6 e 104–107 da edição impressa.

**Código de partida** — `src/core/engine.ts`, `src/core/syntax.ts`, `src/core/latex.ts`, `src/ui/MathView.tsx`

[Condições no SMath](https://docs.smath.com/pt/if-condition/)

<a name="ms-15"></a>

### 27 · MS-15 · Resolver uma raiz escalar em um intervalo

**P2** · **Dependências** — [MS-14](#ms-14)

**Prompt de implementação**

Ofereça uma operação numérica reproduzível para localizar uma raiz de uma função contínua definida na própria folha.

Aceite função, extremos, tolerância e limite de iterações. Use um método com intervalo e critério de parada explícito. Apresente estimativa, resíduo e estado de convergência. Mantenha as unidades do domínio e do resíduo quando existirem. Uma raiz exatamente em um dos extremos deve ser reconhecida.

**Aplicação do guia** — Apresente separadamente erro estimado na variável, resíduo da equação e tolerância configurada. Uma falha por falta de mudança de sinal deve explicar o requisito do método e mostrar os valores nos extremos.

**Critérios de aceite**

1. Para `f(x) := x² − 2` em [1, 2], obtenha 1,41421356 com erro absoluto e resíduo menores que 10⁻⁸ ao configurar tolerância suficiente. Confira também `f(x) := x − 2 m` em [1 m, 3 m].
2. Teste raiz no extremo, intervalo invertido, função sem mudança de sinal e limite de iterações esgotado. Diferencie os diagnósticos e evite devolver uma aproximação inconclusiva como resultado confirmado.
3. Teste `(x−2)²` em [1,3]. O diagnóstico informa os valores positivos nos extremos e o limite do método. Para `x−2` no mesmo intervalo, a saída apresenta raiz e resíduo com suas unidades.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 103–104 e 108 da edição impressa.

**Código de partida** — `src/core/engine.ts`, `src/core/syntax.ts`, `src/ui/Inspector.tsx`, `tests/worksheet.test.ts`

[Resolução de equações no SMath](https://docs.smath.com/pt/solving-equations/)

<a name="ms-16"></a>

### 28 · MS-16 · Resolver sistemas lineares e exibir o resíduo

**P2** · **Dependências** — [MS-12](#ms-12)

**Prompt de implementação**

Permita resolver `K·u = F` em uma região matemática e conferir a qualidade numérica da solução.

Receba matriz quadrada e vetor compatível. Use solução numérica com pivoteamento ou rotina equivalente e calcule o resíduo a partir de K, u e F originais. Documente a convenção dimensional do MVP, incluindo o caso de coeficientes com uma unidade comum e o vetor de termos independentes com outra.

**Aplicação do guia** — Diferencie matriz singular de sistema sensível a perturbações. Informe o indicador ou critério numérico escolhido e calcule um resíduo relativo escalonado, além do resíduo dimensional.

**Critérios de aceite**

1. Use K com linhas (2,−1,0), (−1,2,−1) e (0,−1,2) em kN/m e F = (0,0,4) kN. Confira u = (1,2,3) m e norma do resíduo inferior a 10⁻¹⁰ kN nesse caso.
2. Duplique uma linha para produzir singularidade e teste também vetor de tamanho incompatível e unidades inconsistentes. Identifique cada situação e invalide o resultado anterior quando a entrada deixar de ser resolvível.
3. Compare um sistema identidade com um sistema quase singular de linhas (1,1) e (1,1+10⁻¹²). Valide o diagnóstico de condicionamento e que o relatório identifica o método e o resíduo de cada caso.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 104–108 da edição impressa.

**Código de partida** — `src/core/engine.ts`, `src/core/syntax.ts`, `src/ui/MathView.tsx`, `tests/worksheet.test.ts`

[Matrizes no SMath](https://docs.smath.com/pt/matrices/) · [Resolução de equações no SMath](https://docs.smath.com/pt/solving-equations/)

<a name="etapa-5"></a>

## 29–35 · Dados, gráficos e modelos de engenharia

<a name="ms-39"></a>

### 29 · MS-39 · Criar tabelas editáveis que alimentam cálculos e gráficos

**P2** · **Dependências** — [MS-11](#ms-11), [MS-12](#ms-12)

**Prompt de implementação**

Transforme pontos medidos ou curvas tabuladas em dados editáveis da própria memória. A mesma tabela será usada pela interpolação, pelo CSV e pelas séries XY.

Crie a região tabela com cabeçalhos, identificadores estáveis de coluna, unidades e linhas numéricas. Permita editar por teclado, inserir ou remover linhas e referenciar uma coluna como vetor pelo motor. Mostre a posição de células incompletas e mantenha a ligação quando o título exibido mudar.

**Aplicação do guia** — Ofereça colar e copiar um retângulo tabulado, com prévia da área afetada, e distinguir tabela de entrada de tabela de resultado. Permita percorrer resultados grandes em uma janela sem truncar os dados copiáveis.

**Critérios de aceite**

1. Crie colunas de deslocamento em mm e força em kN com três pares (0,0), (2,10) e (4,20). Leia pela folha o segundo valor de força e obtenha 10 kN. Altere-o para 12 kN e confira o recálculo.
2. Renomeie o título da coluna, desfaça uma remoção de linha, salve e reabra. Os identificadores, unidades e referências sobrevivem. Uma célula inválida informa linha e coluna e não vira zero.
3. Cole um bloco tabulado 2 × 3, copie só as duas últimas colunas e confira a ordem das células em um editor externo. Cole um valor inválido e verifique a coordenada e a integridade da tabela.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 42 e 45–47 da edição impressa.

**Código de partida** — `src/core/model.ts`, `src/core/file.ts`, `src/core/engine.ts`, `src/ui/Paper.tsx`, `src/ui/Inspector.tsx`

<a name="ms-18"></a>

### 30 · MS-18 · Importar e exportar tabelas CSV com notação brasileira

**P2** · **Dependências** — [MS-39](#ms-39)

**Prompt de implementação**

Permita levar dados de ensaio de uma planilha para uma tabela do MathStruct e exportá-los de volta de forma previsível.

Ofereça prévia, escolha de delimitador e separador decimal, primeira linha como cabeçalho e associação de unidades por coluna. Trate campos entre aspas, caracteres acentuados, UTF-8 com ou sem BOM e finais de linha de Windows e Linux. Uma importação com erro deve conservar a tabela que já estava na memória.

**Aplicação do guia** — Permita exportar a seleção retangular de uma tabela de entrada ou de resultados preservando a ordem e as unidades informadas. Mostre o intervalo antes da gravação.

**Critérios de aceite**

1. Importe um CSV separado por ponto e vírgula, com vírgula decimal, cabeçalho com acento e valores em mm e kN. Exporte e importe de novo. Compare dimensões, números, unidades e textos de cabeçalho.
2. Inclua um delimitador dentro de um campo com aspas e um valor inválido na terceira linha de dados. A prévia mostra a célula afetada. Depois da correção, o mesmo caso funciona no navegador e no desktop.
3. Selecione as linhas 2 a 4 de cinco medições e duas colunas. Reimporte o CSV gerado e confira exatamente três linhas, dois cabeçalhos e os valores completos das células.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 42 e 46–47 da edição impressa.

**Código de partida** — `src/core/files.ts`, `src/core/file.ts`, `src/ui/App.tsx`, `src/ui/Inspector.tsx`

<a name="ms-17"></a>

### 31 · MS-17 · Interpolar uma curva tabulada com unidades

**P2** · **Dependências** — [MS-11](#ms-11), [MS-39](#ms-39)

**Prompt de implementação**

Permita consultar um valor intermediário entre pontos medidos e manter o resultado ligado à sua tabela de origem.

Implemente interpolação linear por trechos sobre duas colunas ou dois vetores. Valide pares, comprimento, abscissas estritamente crescentes e unidades. Fora do domínio, sinalize por padrão e documente a política adotada. Explicite os extremos e preserve a unidade da ordenada.

**Critérios de aceite**

1. Para deslocamentos 0, 2 e 4 mm e forças 0, 10 e 30 kN, obtenha 20 kN em 3 mm e 30 kN no extremo de 4 mm. Ao mudar o último valor para 34 kN, o valor intermediário passa a 22 kN.
2. Teste consulta fora do domínio, abscissas repetidas, vetores de comprimentos diferentes e consulta em segundos. A mensagem aponta a causa. Confira também uma consulta equivalente em centímetros.

**Código de partida** — `src/core/engine.ts`, `src/core/syntax.ts`, `src/ui/MathView.tsx`, `tests/worksheet.test.ts`

<a name="ms-20"></a>

### 32 · MS-20 · Traçar curvas com descontinuidades e orçamento de amostragem

**P1** · **Dependências** — [MS-14](#ms-14)

**Prompt de implementação**

Evite ligar por uma reta os dois lados de um polo. Na v0.1, o gráfico usa 81 pontos uniformemente espaçados e interrompe a linha quando encontra um ponto sem valor real.

Introduza amostragem adaptativa com critério documentado para refinamento, segmentação e limite de avaliações por série. Considere valores computados, domínio e escala. Interrompa segmentos sem suporte e mantenha curvas contínuas íngremes legíveis. Entregue os segmentos ao renderizador e à impressão.

**Critérios de aceite**

1. Trace `1/(x − 0,37)` em [0,1] usando pontos iniciais que não coincidam com o polo. Nenhum segmento pode atravessar x = 0,37. Confira também `sqrt(x)` em [−1,1].
2. Uma reta de inclinação 1.000 continua sendo um traço contínuo. Registre a contagem de avaliações no teste e confira o teto configurado, inclusive para uma função de variação rápida.

**Código de partida** — `src/core/engine.ts`, `src/ui/Graphics.tsx`, `tests/worksheet.test.ts`

[Séries e eixos no Mathcad Prime](https://support.ptc.com/help/mathcad/r12.0/en/PTC_Mathcad_Help/about_traces_and_axis_expressions.html)

<a name="ms-19"></a>

### 33 · MS-19 · Sobrepor funções e dados medidos em um gráfico XY

**P2** · **Dependências** — [MS-39](#ms-39), [MS-20](#ms-20)

**Prompt de implementação**

Permita comparar previsão e medição nos mesmos eixos. Evolua o gráfico de uma curva da v0.1 para uma coleção de séries identificadas.

Aceite séries vindas de expressão ou par de colunas. Dê a cada série nome, estilo de linha ou marcador e controle de visibilidade. Valide as unidades por eixo, permita conversão entre dimensões compatíveis e mantenha legenda, domínio, segmentação e estilos no arquivo e no relatório.

**Aplicação do guia** — Permita traçar um vetor sozinho por índice e dois vetores como pares ordenados. Mostre domínio, unidades e número de pares efetivamente usados e trate comprimentos diferentes de forma visível.

**Critérios de aceite**

1. Sobreponha duas funções e uma tabela de três pontos. Use mm em uma série e cm em outra, com kN nas ordenadas, e confira o alinhamento físico dos pontos. Alterar a tabela atualiza o gráfico.
2. Tente acrescentar tempo ao eixo de comprimento. A série recebe diagnóstico e as demais continuam legíveis. Imprima em preto e branco, confira a identificação das três séries e repita depois de reabrir.
3. Trace `[5,8,13]` contra seus índices de base 1 e confira os pontos (1,5), (2,8) e (3,13). Troque para um vetor de abscissas de comprimento 2 e confira o diagnóstico de tamanho.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 117–125 da edição impressa.

**Código de partida** — `src/core/model.ts`, `src/core/engine.ts`, `src/ui/Graphics.tsx`, `src/ui/Inspector.tsx`

[Séries e eixos no Mathcad Prime](https://support.ptc.com/help/mathcad/r12.0/en/PTC_Mathcad_Help/about_traces_and_axis_expressions.html)

<a name="ms-21"></a>

### 34 · MS-21 · Criar verificações com critério, relação e conclusão por escrito

**P2** · **Dependências** — [MS-08](#ms-08), [MS-14](#ms-14), [MS-23](#ms-23)

**Prompt de implementação**

Permita registrar uma verificação que um revisor possa reconstruir. Exiba os valores comparados, a desigualdade adotada e a conclusão no documento e no PDF.

Acrescente uma região que referencie expressões ou resultados anteriores, converta unidades compatíveis e calcule a relação quando o denominador for válido. Diferencie atendimento, não atendimento e impossibilidade de avaliar. A identificação deve funcionar em preto e branco e indicar as origens dos valores.

**Critérios de aceite**

1. Compare 80 kN com 100 kN sob o critério `S ≤ R`. Mostre 0,80 e «Atende». Mude S para 110 kN e obtenha 1,10 e «Não atende». No limite de igualdade, a conclusão respeita o operador.
2. Tente comparar kN e MPa, depois use resistência zero. Indique separadamente incompatibilidade e relação indefinida, sem conservar uma aprovação anterior. Confira a saída impressa e o destino dos vínculos.

**Código de partida** — `src/core/model.ts`, `src/core/engine.ts`, `src/ui/Paper.tsx`, `src/ui/Inspector.tsx`

<a name="ms-22"></a>

### 35 · MS-22 · Publicar modelos com hipóteses, referências e histórico de revisão

**P2** · **Dependências** — [MS-21](#ms-21), [MS-25](#ms-25)

**Prompt de implementação**

Facilite o uso e a revisão comunitária de modelos como Viga biapoiada e Oscilador amortecido. Quem abre uma cópia deve enxergar quais hipóteses produziram o resultado.

Inclua autor, revisão, histórico curto, hipóteses, referência com seção ou página quando aplicável e uma apresentação consultável e imprimível. Ao usar como modelo, crie uma memória independente com vínculos internos íntegros. Aproveite os exemplos existentes para mostrar onde mudar uma entrada, revisar o resultado e gerar a memória.

**Aplicação do guia** — Inclua modelos em branco com estilos e modelos preenchidos com cálculos. No fluxo Novo a partir de modelo, gere identidade própria para a memória e mantenha o modelo disponível na galeria offline. Inclua descrição, palavras-chave e preferências de visualização já disponíveis na versão que gerou o modelo.

**Critérios de aceite**

1. Duplique o modelo da viga, mude `L` de 6 m para 8 m com `q = 12 kN/m` e confirme a passagem de 54 para 96 kN·m. O arquivo de origem permanece com 54 kN·m e seus metadados originais.
2. Registre uma revisão na cópia, salve e reabra. Hipóteses, referência, autoria e histórico aparecem no documento e no PDF. O passo a passo do exemplo funciona em um perfil novo e offline após instalar.
3. Crie duas memórias do mesmo modelo, altere uma entrada na primeira e confira as outras duas identidades e os valores independentes. Um modelo de papel e estilos também funciona sem exemplos numéricos.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 17–19 e 61–63 da edição impressa.

**Código de partida** — `src/data/examples.ts`, `examples/`, `src/core/model.ts`, `src/core/file.ts`, `README.md`

[Primeiros passos no SMath](https://docs.smath.com/pt/getting-started/) · [First Steps, p. 5](https://smath.com/en-US/files/Download/HcMebr/Introduction-to-SMath-Studio.pdf#page=5)

<a name="etapa-6"></a>

## 36–40 · Validação e distribuição

<a name="ms-26"></a>

### 36 · MS-26 · Validar a edição por teclado e a leitura das fórmulas por voz

**P1** · **Dependências** — [MS-02](#ms-02), [MS-03](#ms-03), [MS-04](#ms-04), [MS-33](#ms-33), [MS-37](#ms-37), [MS-40](#ms-40)

**Prompt de implementação**

Permita que uma pessoa crie, revise, corrija e imprima uma memória usando teclado e leitor de tela. Verifique o fluxo completo em uma folha larga.

Defina ordem de foco e foco de retorno entre folha, editor, sugestões, inspetor e prévia. Forneça nomes e semântica matemática para expressão, resultado, unidade e erro. Ao saltar para um vínculo fora da tela, traga a região para o campo de visão. Registre navegador, leitor de tela e passos usados na verificação manual.

**Aplicação do guia** — Cubra identificadores gregos, a leitura de uma fração com expoente e a distinção falada entre definir, avaliar e comparar. A ajuda contextual deve voltar ao elemento que a abriu.

**Critérios de aceite**

1. Sem usar mouse, insira duas definições, avalie uma fórmula com unidade, provoque e corrija um erro, siga um vínculo, exclua e desfaça a exclusão. Confira o anúncio de expressão, valor, unidade e diagnóstico.
2. Em zoom ampliado, navegue até uma região distante e abra e feche a prévia de impressão. O foco fica visível, volta ao local lógico e não se prende no editor. Cubra o percurso por teclado em teste de interface e registre a leitura real.
3. Com leitor de tela, percorra uma definição com `α`, um expoente e uma fração. Confira ordem e operadores falados. Abra a ajuda a partir do símbolo e volte à mesma posição.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 4, 20–21 e 25–29 da edição impressa.

**Código de partida** — `src/ui/App.tsx`, `src/ui/Paper.tsx`, `src/ui/MathView.tsx`, `src/ui/Inspector.tsx`, `tests/e2e/editor.spec.ts`

[Atalhos do SMath](https://docs.smath.com/pt/keyboard-shortcuts/)

<a name="ms-27"></a>

### 37 · MS-27 · Estabelecer referências numéricas e medir o recálculo de 300 regiões

**P1** · **Dependências** — [MS-09](#ms-09), [MS-10](#ms-10), [MS-13](#ms-13), [MS-15](#ms-15), [MS-16](#ms-16), [MS-17](#ms-17), [MS-19](#ms-19), [MS-23](#ms-23)

**Prompt de implementação**

Dê à comunidade referências verificáveis para identificar mudanças de precisão e de tempo de resposta do motor.

Separe a precisão de exibição dos valores internos. Monte casos com resultado independente conhecido, unidades mistas, magnitudes extremas e funções encadeadas. Para desempenho, prepare um documento reproduzível de 300 regiões e meça carregamento, recálculo completo e edição de um parâmetro com dependentes. Registre ambiente, repetições e mediana para interpretar diferenças.

**Aplicação do guia** — Separe precisão exibida, tolerância de convergência e erro residual no conjunto de referência. Registre o valor interno comparado e as unidades junto de cada tolerância.

**Critérios de aceite**

1. Confirme o momento de 54 kN·m para `q = 12 kN/m` e `L = 600 cm`, o deslocamento inicial do oscilador do exemplo e pelo menos um sistema e uma raiz com resíduo conhecido. Indique tolerância absoluta ou relativa e sua justificativa.
2. Reduza a precisão visível de um intermediário e confirme o resultado final. Publique como repetir as medições antes e depois da alteração de parâmetro, com números, versão e tamanho do caso.
3. Mostre `1/3` com duas casas e use o valor numa expressão posterior. A triplicação dá 1 dentro da tolerância numérica declarada. Mudar a exibição mantém o mesmo resíduo do solucionador.

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 14, 93–99 e 108 da edição impressa.

**Código de partida** — `tests/worksheet.test.ts`, `src/core/engine.ts`, `src/data/examples.ts`, `.github/workflows/ci.yml`

<a name="ms-28"></a>

### 38 · MS-28 · Publicar o esquema do arquivo e verificar migração e interoperabilidade

**P1** · **Dependências** — [MS-06](#ms-06), [MS-07](#ms-07), [MS-09](#ms-09), [MS-12](#ms-12), [MS-18](#ms-18), [MS-19](#ms-19), [MS-21](#ms-21), [MS-22](#ms-22), [MS-37](#ms-37), [MS-38](#ms-38)

**Prompt de implementação**

Disponibilize um contrato de arquivo que um colaborador consiga ler e verificar fora do aplicativo. A migração da v0.1 já deve ter sido implementada na primeira entrega.

Publique esquema legível por máquinas e um conjunto pequeno de arquivos de referência v1 e atual. Cubra área livre, coordenadas distantes, impressão, unidades, tipos matemáticos, dados tabulados e vínculos. Documente campos obrigatórios e opcionais e como expressões incompletas são preservadas. Valide ida e volta pelo fluxo real do aplicativo e por um consumidor externo simples.

**Critérios de aceite**

1. Migre uma memória antiga de duas páginas e confira por ID posições relativas, referências, valores e quebras originais. Leia um arquivo atual externamente e reabra no MathStruct a mesma memória com uma alteração controlada.
2. Teste versão futura, IDs duplicados, número inválido, arquivo truncado e fórmula incompleta válida como rascunho. A rejeição conserva a memória que já estava aberta, e a mensagem informa o problema.

**Código de partida** — `docs/FORMATO.md`, `src/core/file.ts`, `examples/`, `tests/worksheet.test.ts`

<a name="ms-29"></a>

### 39 · MS-29 · Homologar instalação, uso offline e impressão em Windows e Linux

**P1** · **Dependências** — [MS-26](#ms-26), [MS-27](#ms-27), [MS-28](#ms-28)

**Prompt de implementação**

Valide os pacotes desktop reais do MathStruct antes da integração com o Launcher. Exercite o mesmo caminho que uma pessoa seguirá ao instalar e abrir um arquivo.

Use os artefatos NSIS por usuário e AppImage gerados para o mesmo commit em ambientes limpos. Registre distribuição e versão do sistema, identificador da compilação, versões dos pacotes, hashes SHA-256 e evidências da instalação. Abra exemplos, salve em caminho com espaços e acentos, teste o diálogo nativo de impressão e desinstale preservando os arquivos do usuário.

**Critérios de aceite**

1. Em cada sistema, use a aplicação offline após a instalação para criar, editar, salvar e reabrir uma memória. Confira a digitação de fórmula, a recuperação do rascunho e o gráfico além da antiga margem A4.
2. Gere um PDF a partir da prévia no desktop e confira formato, contagem de páginas e conteúdo. Registre também atualização sobre uma versão anterior e desinstalação. Disponibilize o roteiro e os resultados reproduzíveis das duas plataformas.

**Código de partida** — `src-tauri/tauri.conf.json`, `src-tauri/src/main.rs`, `.github/workflows/ci.yml`, `README.md`

<a name="ms-30"></a>

### 40 · MS-30 · Integrar a versão homologada ao Struct Launcher

**P1** · **Dependências** — [MS-29](#ms-29)

**Prompt de implementação**

Conecte o MathStruct ao ciclo de instalação e atualização do catálogo OpenStruct, usando os pacotes desktop que passaram pela homologação.

Siga o procedimento de releases do repositório launcher-struct. Reaproveite o identificador publicado `br.com.openstruct.mathstruct`, os metadados exigidos pelo catálogo, os artefatos NSIS/AppImage e o mecanismo de integridade e assinatura existente. Exercite primeiro o catálogo de teste e registre os passos necessários para promover a versão homologada ao catálogo oficial.

**Critérios de aceite**

1. Em Windows e Linux, encontre o MathStruct no catálogo de teste, instale, abra uma memória, atualize e reabra o mesmo arquivo com seus resultados. Confira nome, versão, plataforma e estado exibido pelo Launcher.
2. Valide que um artefato com hash divergente é recusado e que a instalação anterior continua utilizável. Após a homologação, publique pelo fluxo oficial e confira que o catálogo oferece a versão e os artefatos homologados.

**Código de partida** — `src-tauri/tauri.conf.json`, `.github/workflows/ci.yml`, `README.md`

[Publicação de releases do Struct Launcher](https://github.com/ricardocorsini/launcher-struct/blob/master/docs/RELEASES.md)

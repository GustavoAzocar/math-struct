# MathStruct e o guia do Mathcad 14

Esta revisão parte do *Mathcad 14.0 User’s Guide*, de fevereiro de 2007. Os 13 capítulos ocupam as páginas impressas 3 a 156. No PDF de 170 páginas, a página impressa 1 corresponde à quinta página do arquivo. O guia apresenta os fluxos principais e remete a detalhes adicionais na ajuda do produto. As referências abaixo usam a paginação impressa.

O [roteiro do MVP](MVP.md) tem 40 entregas. A revisão acrescenta casos de uso e critérios de aceite a 31 delas e organiza outras 37 nos itens 41–77. A ordem orienta a comunidade, e as dependências em cada prompt indicam quais trabalhos podem começar em paralelo. Os exemplos, a notação linear e as escolhas de interface são do MathStruct.

## Cobertura por capítulo

A coluna de partida registra o estado observado em [`96cfbb6`](https://github.com/ricardocorsini/math-struct/commit/96cfbb6987ef8a77434cc20f82422d20960d478a) e como o roteiro trata cada tema. Das tarefas 01–40, a migração MS-31 estava concluída na data da revisão. As demais referências nas tabelas indicam trabalho planejado.

| Capítulo e páginas | Ponto de partida e evolução | Tarefas do MVP | Extensões |
|---|---|---|---|
| 1. Visão geral e novidades (pp. 3–8) | A escrita com unidades e a avaliação escalar já funcionam. O guia também destaca comparação de revisões, cálculo explícito, Unicode, melhorias em EDOs e novas funções. | [MS-01](MVP.md#ms-01), [MS-24](MVP.md#ms-24), [MS-26](MVP.md#ms-26), [MS-29](MVP.md#ms-29), [MS-30](MVP.md#ms-30) | [MS-60](#ms-60), [MS-61](#ms-61), [MS-62](#ms-62), [MS-64](#ms-64), [MS-66](#ms-66), [MS-71](#ms-71), [MS-72](#ms-72), [MS-74](#ms-74), [MS-75](#ms-75), [MS-77](#ms-77) |
| 2. Primeira memória (pp. 9–16) | É possível editar, calcular, traçar uma função e imprimir em A4. O roteiro amplia a liberdade do canvas e oferece escolha de formato e domínio do gráfico. | [MS-32](MVP.md#ms-32), [MS-33](MVP.md#ms-33), [MS-40](MVP.md#ms-40), [MS-01](MVP.md#ms-01), [MS-02](MVP.md#ms-02), [MS-36](MVP.md#ms-36), [MS-37](MVP.md#ms-37) | [MS-41](#ms-41), [MS-62](#ms-62) |
| 3. Ajuda e recursos (pp. 17–24) | Já existem dois exemplos de engenharia. A ajuda por símbolo e erro, os cadernos com exemplos copiáveis, os favoritos e as anotações merecem fluxo próprio. | [MS-03](MVP.md#ms-03), [MS-22](MVP.md#ms-22), [MS-23](MVP.md#ms-23), [MS-26](MVP.md#ms-26) | [MS-48](#ms-48), [MS-50](#ms-50) |
| 4. Escrita e edição matemática (pp. 25–38) | MathLive já edita um subconjunto de notação. O roteiro detalha seleção de subexpressões, teclado, símbolos gregos, nomes e estilos matemáticos. | [MS-01](MVP.md#ms-01), [MS-02](MVP.md#ms-02), [MS-06](MVP.md#ms-06), [MS-08](MVP.md#ms-08), [MS-40](MVP.md#ms-40) | [MS-44](#ms-44), [MS-53](#ms-53) |
| 5. Intervalos, vetores e matrizes (pp. 39–50) | O motor da versão examinada trabalha com escalares. O MVP introduz coleções e índices. As extensões cobrem operações elemento a elemento, coleções aninhadas e imagens calculadas. | [MS-11](MVP.md#ms-11), [MS-12](MVP.md#ms-12), [MS-13](MVP.md#ms-13), [MS-39](MVP.md#ms-39), [MS-18](MVP.md#ms-18), [MS-19](MVP.md#ms-19) | [MS-54](#ms-54), [MS-64](#ms-64), [MS-67](#ms-67), [MS-74](#ms-74) |
| 6. Texto e matemática no texto (pp. 51–60) | As regiões atuais têm corpo ou título. O roteiro passa a prever estilos reutilizáveis, equações dentro da frase, busca matemática e revisão ortográfica. | [MS-40](MVP.md#ms-40), [MS-02](MVP.md#ms-02), [MS-26](MVP.md#ms-26) | [MS-44](#ms-44), [MS-45](#ms-45), [MS-46](#ms-46) |
| 7. Organização e distribuição da memória (pp. 61–78) | MS-31 já separou coordenadas e quebras no arquivo v2. A interface ainda apresenta páginas. O roteiro prevê folha livre, impressão de memórias largas, proteção editorial, referências, links e publicação. | [MS-31](MVP.md#ms-31), [MS-32](MVP.md#ms-32), [MS-35](MVP.md#ms-35), [MS-04](MVP.md#ms-04), [MS-05](MVP.md#ms-05), [MS-06](MVP.md#ms-06), [MS-22](MVP.md#ms-22), [MS-24](MVP.md#ms-24), [MS-25](MVP.md#ms-25), [MS-36](MVP.md#ms-36), [MS-37](MVP.md#ms-37), [MS-38](MVP.md#ms-38), [MS-28](MVP.md#ms-28) | [MS-44](#ms-44), [MS-47](#ms-47), [MS-48](#ms-48), [MS-49](#ms-49), [MS-50](#ms-50), [MS-51](#ms-51), [MS-76](#ms-76) |
| 8. Cálculo, resultados e erros (pp. 79–102) | Já há definições ordenadas pela posição, funções com escopo capturado, conversão de unidades e precisão por equação. Faltavam globais, controle de recálculo, formatos de resultado e funções de ordem superior. | [MS-34](MVP.md#ms-34), [MS-01](MVP.md#ms-01), [MS-08](MVP.md#ms-08), [MS-09](MVP.md#ms-09), [MS-10](MVP.md#ms-10), [MS-11](MVP.md#ms-11), [MS-13](MVP.md#ms-13), [MS-23](MVP.md#ms-23), [MS-27](MVP.md#ms-27) | [MS-41](#ms-41), [MS-42](#ms-42), [MS-43](#ms-43), [MS-52](#ms-52), [MS-53](#ms-53), [MS-55](#ms-55) |
| 9. Resolução numérica (pp. 103–108) | O MVP já planejava raiz em intervalo e sistema linear. Estimativa inicial, raízes complexas, restrições, mínimos resíduos e otimização passam a ter exemplos com soluções verificáveis. O guia também menciona equações diferenciais. | [MS-14](MVP.md#ms-14), [MS-15](MVP.md#ms-15), [MS-16](MVP.md#ms-16), [MS-27](MVP.md#ms-27) | [MS-56](#ms-56), [MS-57](#ms-57), [MS-58](#ms-58), [MS-59](#ms-59), [MS-60](#ms-60), [MS-61](#ms-61) |
| 10. Imagens, objetos e componentes (pp. 109–116) | Já se pode incorporar uma figura. O plano acrescenta imagens calculadas por matrizes, ajustes, dados de planilha vinculados e troca de entradas e saídas entre aplicativos. | [MS-12](MVP.md#ms-12), [MS-18](MVP.md#ms-18), [MS-28](MVP.md#ms-28), [MS-39](MVP.md#ms-39) | [MS-64](#ms-64), [MS-65](#ms-65), [MS-66](#ms-66) |
| 11. Gráficos 2D e animação (pp. 117–130) | A curva XY atual usa 81 amostras uniformes. A amostragem adaptativa e as séries do MVP dão base para gráficos polares e paramétricos, leitura de coordenadas, zoom dos eixos e animação por quadro. | [MS-17](MVP.md#ms-17), [MS-19](MVP.md#ms-19), [MS-20](MVP.md#ms-20), [MS-39](MVP.md#ms-39) | [MS-62](#ms-62), [MS-63](#ms-63), [MS-70](#ms-70) |
| 12. Gráficos 3D (pp. 131–142) | Superfícies, malhas, curvas de nível, curvas espaciais, dispersão, barras e campos vetoriais entram em entregas dependentes. A câmera, as sobreposições e a figura para impressão têm testes próprios. | [MS-12](MVP.md#ms-12), [MS-19](MVP.md#ms-19), [MS-20](MVP.md#ms-20), [MS-37](MVP.md#ms-37) | [MS-67](#ms-67), [MS-68](#ms-68), [MS-69](#ms-69) |
| 13. Cálculo simbólico (pp. 143–156) | O editor já apresenta expressões matemáticas. O roteiro acrescenta cálculo simbólico exato, transformação ao vivo ou estática, hipóteses, derivadas, integrais, limites, equações e matrizes simbólicas. | [MS-01](MVP.md#ms-01), [MS-12](MVP.md#ms-12), [MS-14](MVP.md#ms-14), [MS-34](MVP.md#ms-34) | [MS-71](#ms-71), [MS-72](#ms-72), [MS-73](#ms-73), [MS-74](#ms-74) |

## Decisões para o MathStruct

- **Folha e papel.** A edição usa coordenadas contínuas nos dois eixos. A4, A3, Carta, margens e quebras pertencem à projeção para impressão. Uma memória pode ocupar várias faixas horizontais e verticais.
- **Cálculo e publicação.** Uma região pode estar recolhida, bloqueada para edição, em rascunho ou com a avaliação desativada. Cada propriedade tem um efeito próprio e um teste que o torna observável. [MS-38](MVP.md#ms-38) · [MS-43](#ms-43) · [MS-47](#ms-47)
- **Compatibilidade matemática.** Novas coleções usam índice inicial 1. O autor pode selecionar 0 por documento e o importador deve respeitar a convenção da origem. Os estilos visuais são independentes da identidade dos nomes. A entrada linear mantém a convenção local de argumentos separados por ponto e vírgula. [MS-08](MVP.md#ms-08) · [MS-11](MVP.md#ms-11) · [MS-76](#ms-76)
- **Publicação e recursos legados.** O fluxo de e-books, páginas web, documentos de texto e envio por e-mail se traduz em cadernos locais, HTML com MathML, conteúdo copiável e compartilhamento pelo sistema. A integração histórica por OLE, Excel, MATLAB e Pro/ENGINEER orienta as entradas e saídas de componentes com contrato aberto. WebM e sequências de PNG atendem ao caso de animação em AVI. [MS-50](#ms-50) · [MS-51](#ms-51) · [MS-65](#ms-65) · [MS-66](#ms-66) · [MS-70](#ms-70)
- **Distribuição e formatos.** Tauri, NSIS, AppImage e Struct Launcher cobrem instalação e atualização no ecossistema. Arquivos XMCD/XMCDZ terão uma faixa de importação declarada por versão e por elemento, com relatório de perdas. O formato de trabalho continua sendo `.mathstruct`. [MS-28](MVP.md#ms-28) · [MS-29](MVP.md#ms-29) · [MS-30](MVP.md#ms-30) · [MS-76](#ms-76)

## Sequência de desenvolvimento após o MVP

| Ordem | Frente | Resultado |
|---|---|---|
| 41–51 | [Autoria, revisão e publicação](#autoria) | Trabalhar em memórias extensas e publicar cálculos que outras pessoas possam ler ou reutilizar. |
| 52–61 | [Cálculo com unidades e solucionadores](#calculo) | Ampliar os tipos matemáticos, os métodos numéricos e a modelagem de sistemas. |
| 62–70 | [Gráficos, dados e integração](#graficos) | Explorar curvas, campos e superfícies e trocar dados com ferramentas de engenharia. |
| 71–77 | [Cálculo simbólico, compatibilidade e comparação](#simbolico) | Manipular expressões exatas, importar memórias legadas e revisar alterações de resultados. |

P1, P2 e P3 indicam prioridade de produto dentro da etapa. Cada tarefa inclui o comportamento esperado, arquivos de partida, dependências e casos que a comunidade pode reproduzir.

<a name="autoria"></a>

## 41–51 · Autoria, revisão e publicação

<a name="ms-41"></a>

### 41 · MS-41 · Formatar resultados por documento e por região

**P1** · **Dependências** — [MS-01](MVP.md#ms-01), [MS-08](MVP.md#ms-08), [MS-27](MVP.md#ms-27)

**Prompt de implementação**

Implemente um formato padrão para apresentar números e uma substituição opcional por resultado. Ofereça casas decimais, algarismos significativos, notação científica e de engenharia, fração com limite de denominador, zeros finais e separador local. Na cópia, permita escolher valor exibido com unidade ou valor de cálculo com precisão integral. Inclua limiar de exibição como zero e frações mistas.

Faça o formatador receber o valor do motor sem modificá-lo. Apresente a unidade fora da mantissa, indique aproximações fracionárias, trate zero e números negativos e use a mesma representação no editor, na prévia e no PDF. Armazene somente a preferência de apresentação.

**Critérios de aceite**

1. Exiba `1/3` sucessivamente como 0,33, 3,33 × 10⁻¹ e 1/3. A equação dependente `3*(1/3)` continua igual a 1 na tolerância declarada e a cópia de precisão integral permite reproduzi-la.
2. Mostre 12.500 N como 12,5 × 10³ N em notação de engenharia. Mude o padrão, restaure uma região ao padrão e compare documento reaberto, texto copiado e PDF.

**Código de partida** — `src/core/engine.ts`, `src/ui/MathView.tsx`, `src/ui/Inspector.tsx`, `docs/FORMATO.md`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 14 e 93–98 da edição impressa.

<a name="ms-42"></a>

### 42 · MS-42 · Declarar variáveis e funções globais com escopo explícito

**P1** · **Dependências** — [MS-34](MVP.md#ms-34), [MS-23](MVP.md#ms-23)

**Prompt de implementação**

Acrescente um operador visível de definição global para variáveis e funções. Avalie as globais em ordem espacial num primeiro percurso, em escopo formado por constantes e globais anteriores. No percurso seguinte, aplique as definições ordinárias e as redefinições locais conforme MS-34. Marque cada origem no inspetor e explique os erros de referência antecipada ou circular.

Preserve as definições existentes ao abrir arquivos antigos. Integre edição visual, entrada linear, serialização, sugestões e rastreamento. Um nome local pode sombrear uma global a partir de sua posição. Especifique a regra para duas globais com o mesmo nome.

**Critérios de aceite**

1. Coloque uma avaliação de `g` no topo e uma global `g ≔ 4` no fim. O topo mostra 4. Insira no meio uma definição ordinária `g := 10` e confira os valores acima e abaixo.
2. Faça uma função global depender de uma global anterior. Mova a dependência para depois da função, forme um ciclo e confirme os diagnósticos com as regiões de origem. Desfaça e reabra o arquivo.

**Código de partida** — `src/core/model.ts`, `src/core/syntax.ts`, `src/core/engine.ts`, `src/ui/Inspector.tsx`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 82–85 e 88–89 da edição impressa.

<a name="ms-43"></a>

### 43 · MS-43 · Controlar recálculo, cancelamento e equações desativadas

**P1** · **Dependências** — [MS-34](MVP.md#ms-34), [MS-23](MVP.md#ms-23), [MS-38](MVP.md#ms-38), [MS-27](MVP.md#ms-27)

**Prompt de implementação**

Ofereça cálculo automático e manual, comandos para recalcular a região com seus antecedentes e a folha inteira, cancelamento de operações demoradas e uma marca persistente para desativar uma equação. Em modo manual, identifique os valores que ficaram desatualizados e permita consultá-los com esse estado visível. Disponibilize também recálculo da parte visível, incluindo os antecedentes fora da tela.

Impeça uma execução cancelada ou ultrapassada de publicar resultados parciais como atuais. Definições desativadas deixam de fornecer valor e os dependentes indicam a causa. Regiões de rascunho continuam participando normalmente. Indique valores desatualizados também durante a emissão de um relatório.

**Critérios de aceite**

1. Em modo manual, troque `a := 2` por `a := 3`. A região `b := 2*a` passa de 4 desatualizado a 6 depois de recalcular. Verifique os comandos de região e documento.
2. Interrompa um cálculo longo, altere a entrada e calcule de novo. Só o resultado novo aparece como atual. Desative e reative a definição, desfaça o gesto e confira o estado depois de salvar e reabrir.

**Código de partida** — `src/core/engine.ts`, `src/ui/useDocument.ts`, `src/ui/Inspector.tsx`, `tests/worksheet.test.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 98–102 da edição impressa.

<a name="ms-44"></a>

### 44 · MS-44 · Escrever texto formatado e definir estilos da memória

**P1** · **Dependências** — [MS-40](MVP.md#ms-40), [MS-24](MVP.md#ms-24), [MS-22](MVP.md#ms-22)

**Prompt de implementação**

Amplie a região de texto com parágrafos, títulos, ênfase, listas, recuo, tabulações e alinhamento. Permita criar, nomear e reutilizar estilos de parágrafo e estilos de matemática no documento. Especifique precedência entre estilo do documento e ajuste local. Converta automaticamente as regiões de texto simples existentes.

Use uma representação de conteúdo versionada com caracteres Unicode, navegação por teclado, copiar e colar e desfazer. O redimensionamento respeita quebras manuais. Estilos matemáticos alteram a apresentação, preservando a identidade de cada símbolo. Gere texto pesquisável e legível no PDF. Ofereça borda e fundo por região e estilo de fundo do documento, com contraste conferível na prévia.

**Critérios de aceite**

1. Transforme um texto antigo em título, dois parágrafos e lista. Altere o estilo de título e observe dois títulos atualizados, com a ênfase local preservada. Reabra a memória e compare a prévia.
2. Cole um parágrafo acentuado, use recuo e tabulação, mude a largura e desfaça. A ordem de leitura, os itens da lista e o significado de `M` em uma fórmula permanecem corretos.

**Código de partida** — `src/core/model.ts`, `src/core/file.ts`, `src/ui/Paper.tsx`, `src/style.css`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 35–38 e 51–57 da edição impressa.

<a name="ms-45"></a>

### 45 · MS-45 · Inserir fórmulas e resultados vivos dentro do texto

**P1** · **Dependências** — [MS-44](#ms-44), [MS-34](MVP.md#ms-34), [MS-41](#ms-41)

**Prompt de implementação**

Permita inserir na posição do cursor uma expressão matemática editável ou um resultado com unidade dentro de uma frase. Defina o ponto de avaliação pela região de texto e avalie inserções na ordem de leitura. Aceite definições inseridas no texto com as mesmas regras de uma região matemática. Em um parágrafo, uma definição alcança as inserções à sua direita e as regiões posteriores da folha.

Permita navegar entre caracteres e fórmulas, copiar o parágrafo e desfazer uma edição interna. Inclua diagnóstico junto da expressão problemática. Quebra de linha, serialização e PDF preservam texto, linha de base e significado da fórmula.

**Critérios de aceite**

1. Com `L := 2 m`, escreva «O dobro do vão é [2*L em cm]». Obtenha «400 cm», depois «600 cm» ao alterar L para 3 m. Salve, reabra e procure a frase no PDF.
2. Coloque duas fórmulas no mesmo parágrafo. Mova o parágrafo para antes da definição de apenas uma delas, confira o diagnóstico localizado e desfaça. A outra fórmula e o texto seguem editáveis.
3. Insira no mesmo parágrafo `k := 2` e depois `3*k`. Confira 6 na frase e em uma região abaixo. Troque a ordem das inserções e verifique o diagnóstico somente no uso antecipado.

**Código de partida** — `src/core/model.ts`, `src/core/engine.ts`, `src/ui/Paper.tsx`, `src/ui/MathView.tsx`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 57–58 e 82–83 da edição impressa.

<a name="ms-46"></a>

### 46 · MS-46 · Localizar e substituir texto e símbolos e revisar a ortografia

**P2** · **Dependências** — [MS-40](MVP.md#ms-40), [MS-08](MVP.md#ms-08), [MS-44](#ms-44), [MS-45](#ms-45)

**Prompt de implementação**

Crie busca na memória com escopo em texto, matemática ou ambos. Para símbolos, compare tokens completos e distinga subscritos literais, nomes maiores e unidades explícitas. Ofereça próximo/anterior, contagem e prévia de substituição individual ou em lote. Defina uma interface de busca que também possa percorrer áreas recolhidas quando MS-47 estiver disponível.

Integre revisão ortográfica de texto em português com idioma selecionável e dicionário local para termos técnicos. Informe a disponibilidade do dicionário no navegador e no desktop. Preserve fórmulas, unidades e históricos ao aceitar ou ignorar uma sugestão.

**Critérios de aceite**

1. Na folha com `A`, `A_s`, `@A` e o texto «Área A», substitua apenas o identificador `A`. Confira a prévia, a abrangência escolhida e a reversão do lote em um passo.
2. Encontre uma expressão dentro de um parágrafo com fórmula, navegue até a ocorrência e retorne ao contexto. Corrija «deslocamneto» no texto e adicione um termo técnico ao dicionário sem alterar fórmulas.

**Código de partida** — `src/ui/App.tsx`, `src/ui/Paper.tsx`, `src/core/syntax.ts`, `src/core/model.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 4–5 e 58–60 da edição impressa.

<a name="ms-47"></a>

### 47 · MS-47 · Agrupar, recolher e proteger áreas e modelos contra edição

**P1** · **Dependências** — [MS-35](MVP.md#ms-35), [MS-38](MVP.md#ms-38), [MS-44](#ms-44), [MS-46](#ms-46)

**Prompt de implementação**

Crie áreas nomeadas formadas por IDs de regiões, com expansão, recolhimento e bloqueio editorial independentes. Ofereça proteção da memória com campos de entrada explicitamente editáveis para quem usa um modelo. Mostre ao autor o que pode editar, inclusive quando a área está recolhida.

Mantenha posição lógica e participação no cálculo durante o recolhimento. Defina o comportamento de busca, impressão, duplicação, exclusão e desfazer. A busca localiza conteúdo recolhido e revela a ocorrência ao navegar. Documente o alcance da proteção editorial num formato aberto. Ofereça bloqueio simples e, opcionalmente, desbloqueio editorial por senha. Registre a natureza desse mecanismo e remova do relatório o conteúdo que o autor marcou como rascunho.

**Critérios de aceite**

1. Agrupe duas definições, recolha a área e confira que um resultado externo continua atualizado. Busque uma definição, expanda a área e verifique a posição e o foco.
2. Proteja um modelo com `L` editável e uma fórmula bloqueada. Altere L, tente editar, mover ou apagar a fórmula pelo teclado e pelo inspetor, salve e reabra. Desproteger restaura a edição usual.

**Código de partida** — `src/core/model.ts`, `src/core/file.ts`, `src/ui/Paper.tsx`, `src/ui/useDocument.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 5 e 69–71 da edição impressa.

<a name="ms-48"></a>

### 48 · MS-48 · Navegar por âncoras, arquivos e endereços externos

**P2** · **Dependências** — [MS-06](MVP.md#ms-06), [MS-35](MVP.md#ms-35), [MS-26](MVP.md#ms-26)

**Prompt de implementação**

Adicione âncoras nomeadas e links de navegação em textos e regiões. Aceite destinos no próprio documento, em outro arquivo relativo à memória salva e em endereços web. Inclua retorno ao ponto de origem. Mantenha o vínculo numérico existente como um tipo identificável, com finalidade própria.

Use IDs estáveis para os destinos locais, resolva caminhos relativos ao arquivo e trate seleção do arquivo no navegador e no desktop. Mostre destino e estado de link rompido e ofereça repará-lo. Peça abertura explícita ao sair da memória.

**Critérios de aceite**

1. Crie um sumário que leva a uma derivação, mova e renomeie a região e retorne ao sumário com o teclado. Duplique a seleção com a âncora e o link e confira o novo destino.
2. Mova uma pasta com duas memórias ligadas entre si. O destino relativo continua abrindo. Renomeie apenas o alvo, repare o vínculo, salve e reabra.

**Código de partida** — `src/core/model.ts`, `src/core/files.ts`, `src/ui/Paper.tsx`, `src/ui/App.tsx`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 71–74 da edição impressa.

<a name="ms-49"></a>

### 49 · MS-49 · Importar definições de outra memória na posição da referência

**P1** · **Dependências** — [MS-48](#ms-48), [MS-34](MVP.md#ms-34), [MS-23](MVP.md#ms-23)

**Prompt de implementação**

Implemente uma região de referência que disponibilize variáveis e funções de outro `.mathstruct` na posição em que foi inserida. Defina a política de nomes exportados, colisões, referências transitivas e precedência. Identifique no inspetor o arquivo, a região e a versão de conteúdo que forneceu cada símbolo.

Ofereça carregar ou atualizar o arquivo de forma explícita, localizar um destino movido e levar uma cópia reprodutível junto de uma memória destinada a terceiros. Identifique quando a cópia está desatualizada. Detecte ciclos pelo documento e preserve a edição de regiões independentes.

**Critérios de aceite**

1. Insira a biblioteca `carga.mathstruct` que define `q := 3 kN/m`. Um uso acima da referência acusa nome indisponível e, abaixo, `q*2 m` dá 6 kN. Atualize q para 4 e confira 8 kN após atualizar.
2. Exercite A referenciando B e B referenciando A, arquivo removido e cópia incorporada aberta offline em outro computador. Cada caso identifica origem e estado, sem travar o editor.

**Código de partida** — `src/core/engine.ts`, `src/core/files.ts`, `src/core/file.ts`, `src/ui/Inspector.tsx`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 71–72 e 82–84 da edição impressa.

<a name="ms-50"></a>

### 50 · MS-50 · Consultar ajuda offline, exemplos reutilizáveis e cadernos temáticos

**P2** · **Dependências** — [MS-03](MVP.md#ms-03), [MS-22](MVP.md#ms-22), [MS-48](#ms-48)

**Prompt de implementação**

Ofereça ajuda pesquisável por operador, função e mensagem de erro, com exemplos executáveis e cadernos temáticos navegáveis. Cada exemplo deve poder ser aberto como cópia ou ter somente um conjunto coerente de regiões inserido na folha, com vínculos internos preservados. Inclua favoritos, anotações locais e retorno à última seção.

Distribua a ajuda essencial junto ao aplicativo. Mostre versão do conteúdo, notas da versão e destinos existentes da comunidade OpenStruct para obter suporte ou contribuir. Use exercícios autorais, com entradas, resultado esperado e explicação revisável. Inclua tabelas de referência pesquisáveis e um índice com navegação entre capítulos do caderno.

**Critérios de aceite**

1. Sem rede, parta de um erro de unidade, abra a explicação contextual e insira um exemplo funcional. As definições incluídas e os vínculos resolvem para a cópia local.
2. Marque uma página, anote uma hipótese, feche e reabra. Favorito e anotação reaparecem. Abrir o mesmo caderno como cópia e editá-lo preserva o exemplo distribuído.

**Código de partida** — `src/data/examples.ts`, `src/ui/App.tsx`, `README.md`, `examples`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 7–8, 17–24 e 76 da edição impressa.

<a name="ms-51"></a>

### 51 · MS-51 · Exportar memória em HTML acessível e copiar equações como MathML

**P2** · **Dependências** — [MS-24](MVP.md#ms-24), [MS-37](MVP.md#ms-37), [MS-44](#ms-44), [MS-45](#ms-45), [MS-48](#ms-48)

**Prompt de implementação**

Crie uma saída HTML portátil, com fórmulas em MathML, texto selecionável, âncoras, tabelas e figuras com legendas. Ofereça fluxo contínuo de leitura e composição fiel à folha para publicação. Inclua copiar uma fórmula como MathML e copiar uma seleção formatada para colar num processador de texto.

Reutilize o plano de inclusão no relatório, os formatos de resultado e a ordem acessível. Gere recursos locais incorporados ou empacotados e uma saída estática legível offline. Links a arquivos ausentes e figuras sem descrição devem aparecer no resumo de exportação. Para distribuir o resultado, ofereça salvar o pacote e, nas plataformas que o suportam, entregá-lo à interface nativa de compartilhamento por ação do autor.

**Critérios de aceite**

1. Exporte uma folha com uma fração, texto com resultado, gráfico e rascunho. Offline, localize o texto, navegue pelas âncoras, leia a estrutura da fração e confira a omissão do rascunho.
2. Cole a fração num consumidor MathML e o parágrafo formatado num editor de documentos. Compare texto, unidade e agrupamento com a folha. Teste nomes de arquivo com acentos e a saída em fluxo.

**Código de partida** — `src/ui/MathView.tsx`, `src/ui/Paper.tsx`, `src/core/files.ts`, `src/style.css`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 74–78 da edição impressa.

<a name="calculo"></a>

## 52–61 · Cálculo com unidades e solucionadores

<a name="ms-52"></a>

### 52 · MS-52 · Escolher sistemas de unidades e escalas de apresentação

**P2** · **Dependências** — [MS-08](MVP.md#ms-08), [MS-09](MVP.md#ms-09), [MS-10](MVP.md#ms-10), [MS-41](#ms-41)

**Prompt de implementação**

Estenda o catálogo com perfis de apresentação SI, usual dos EUA, CGS e MKS, documentando unidades de base e convenções elétricas de cada perfil. Permita unidade explícita por avaliação, simplificação de unidades derivadas e visualização das dimensões fundamentais. Mantenha o valor físico e a verificação dimensional em todos os perfis.

Modele escalas não multiplicativas como conversões com domínio e inversa. Reaproveite o tratamento afim de temperatura e implemente decibéis para razão de potências com referência positiva declarada. Mostre no resultado qual convenção foi usada e como escolher uma saída incompatível gera um diagnóstico.

**Critérios de aceite**

1. Calcule a mesma força em duas cópias da folha com perfis diferentes. Force uma região a exibir N e converta 1 lbf segundo o fator de referência documentado. Após reabrir, as duas folhas representam a mesma força.
2. Mostre que uma potência dez vezes a referência corresponde a 10 dB e que 0 dB recupera a referência. Exercite zero, razão negativa e referência com dimensão incompatível.

**Código de partida** — `src/core/engine.ts`, `src/ui/Inspector.tsx`, `src/ui/MathView.tsx`, `docs/FORMATO.md`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 90–98 da edição impressa.

<a name="ms-53"></a>

### 53 · MS-53 · Calcular com números complexos e representar inteiros em outras bases

**P1** · **Dependências** — [MS-01](MVP.md#ms-01), [MS-08](MVP.md#ms-08), [MS-41](#ms-41)

**Prompt de implementação**

Acrescente um tipo numérico complexo ao caminho visual e linear. Ofereça escrita com unidade imaginária explícita, `i` ou `j` na apresentação, partes real e imaginária, conjugado, módulo, argumento e operações aritméticas. Defina a política de domínio para funções reais e a promoção explícita a complexo.

Implemente a exibição e leitura inequívoca de inteiros em base binária, octal, decimal e hexadecimal. Especifique como a escolha da apresentação interage com nomes de variáveis, precisão, pequenas partes residuais, unidades e serialização. A representação decimal continua sendo a opção inicial.

**Critérios de aceite**

1. Calcule `(3+4i)*(3−4i) = 25` e `abs(3+4i) = 5`. Troque a apresentação para j e confira o mesmo valor no arquivo reaberto. Teste a raiz complexa principal de −4.
2. Apresente 26 como 11010 em binário, 32 em octal e 1A em hexadecimal. Faça a ida e volta de um inteiro negativo com a convenção documentada e rejeite a conversão inteira silenciosa de 2,5.

**Código de partida** — `src/core/syntax.ts`, `src/core/engine.ts`, `src/ui/MathView.tsx`, `tests/worksheet.test.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 25–26, 35–36 e 93–95 da edição impressa.

<a name="ms-54"></a>

### 54 · MS-54 · Vetorizar expressões e navegar por coleções aninhadas

**P1** · **Dependências** — [MS-11](MVP.md#ms-11), [MS-12](MVP.md#ms-12), [MS-13](MVP.md#ms-13), [MS-39](MVP.md#ms-39)

**Prompt de implementação**

Crie notação explícita para aplicação elemento a elemento a vetores ou matrizes. Defina regras de forma, escalar combinado com coleção, unidades e erros por índice. Diferencie na escrita visual e linear o produto matricial, o produto escalar e o produto por elementos. Use a origem do documento ao exibir índices. Implemente soma por iteração e produto acumulado com índice local e mostre quando uma iteração gera uma tabela de valores.

Permita que uma célula contenha uma coleção, com identificação das dimensões e expansão de um nível por vez. Ofereça visualização matricial ou tabular e cópia de uma seleção. Documente quais operações aceitam estruturas irregulares e limite a materialização de coleções grandes.

**Critérios de aceite**

1. Para as matrizes com linhas (1,2),(3,4) e (5,6),(7,8), confira 5 e 32 na diagonal do produto por elementos e 19 e 50 no matricial. Teste divergência de forma.
2. Crie uma coleção com dois vetores de tamanhos 2 e 3, abra o segundo e copie seu último valor. Salve e reabra. Uma operação que exige forma retangular identifica a célula incompatível.

**Código de partida** — `src/core/engine.ts`, `src/core/syntax.ts`, `src/ui/MathView.tsx`, `src/ui/Inspector.tsx`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 39–50 da edição impressa.

<a name="ms-55"></a>

### 55 · MS-55 · Passar funções como argumentos e avaliar funções recursivas

**P2** · **Dependências** — [MS-34](MVP.md#ms-34), [MS-14](MVP.md#ms-14), [MS-23](MVP.md#ms-23)

**Prompt de implementação**

Permita passar uma função por nome como argumento e avaliar funções recursivas definidas na folha. Mostre assinatura, quantidade de parâmetros e tipos aceitos quando disponíveis. Reutilize o escopo lexical, o índice local e a avaliação seletiva dos ramos condicionais. Delimite as funções chamáveis pelo motor da folha.

Defina limite de chamadas e orçamento de operações, sinalize assinatura incompatível e mostre a cadeia de chamadas. A chamada recursiva deve usar sua própria definição, inclusive após uma redefinição posterior do nome público.

**Critérios de aceite**

1. Defina `dobro(x) := 2*x` e `aplicar(f; x) := f(x)`. Confira `aplicar(dobro; 3 m) = 6 m` e uma mensagem com a assinatura ao passar só um argumento.
2. Defina fatorial dos inteiros não negativos com caso base 0. Confira `0! = 1` e `5! = 120`. Uma função sem caso de parada informa o limite e deixa a região seguinte utilizável.

**Código de partida** — `src/core/syntax.ts`, `src/core/engine.ts`, `src/ui/Inspector.tsx`, `tests/worksheet.test.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 84–90 da edição impressa.

<a name="ms-56"></a>

### 56 · MS-56 · Calcular derivadas e integrais definidas numericamente

**P1** · **Dependências** — [MS-01](MVP.md#ms-01), [MS-09](MVP.md#ms-09), [MS-27](MVP.md#ms-27), [MS-43](#ms-43)

**Prompt de implementação**

Ofereça operadores visuais e lineares para derivada num ponto e integral definida. Esta entrega é o caminho numérico para a notação de cálculo do guia. Trate variável local, grandezas dimensionais, limites invertidos e expressão fora do domínio. Documente o método escolhido, tolerância, estimativa de erro e limite de avaliações.

Permita refinamento e cancelamento. Identifique os casos que o método suporta nas extremidades. Uma integral imprópria, singular ou com indício de divergência deve apresentar estado verificável de falha quando exceder o domínio suportado. Registre referências analíticas independentes nas regressões.

**Critérios de aceite**

1. Para `f(t) := (3 m/s²)*t²`, em 2 s confira derivada de 12 m/s e integral de 0 a 2 s igual a 8 m·s, dentro da tolerância do teste. Inverter os limites muda o sinal.
2. Compare dois refinamentos para uma função suave. Tente integrar `1/x` de −1 a 1, esgote um orçamento pequeno e cancele outro cálculo. Os estados distinguem falha de domínio, orçamento e cancelamento.

**Código de partida** — `src/core/syntax.ts`, `src/core/engine.ts`, `src/ui/MathView.tsx`, `tests/worksheet.test.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 5 e 149–152 da edição impressa.

<a name="ms-57"></a>

### 57 · MS-57 · Encontrar raízes por estimativa e todas as raízes de um polinômio

**P2** · **Dependências** — [MS-15](MVP.md#ms-15), [MS-53](#ms-53), [MS-11](MVP.md#ms-11)

**Prompt de implementação**

Preserve a busca por intervalo e acrescente busca local por estimativa inicial e raízes de polinômio a partir de um vetor de coeficientes. Documente a ordem dos coeficientes, domínio real ou complexo, normalização, multiplicidade, tolerâncias e limite de iterações. Exiba o método e o resíduo em cada saída.

Separe falha de convergência, polinômio identicamente nulo, coeficientes inválidos e raiz múltipla com sensibilidade numérica. Ofereça ajuda a partir do diagnóstico. Defina como devolver o conjunto completo com multiplicidades e comparar raízes próximas sem depender da ordem do algoritmo.

**Critérios de aceite**

1. Usando coeficientes em ordem crescente, resolva `x³−1`. Confira uma raiz real igual a 1 e o par conjugado com parte real −1/2, substituindo as três raízes no polinômio.
2. Encontre uma raiz de `cos(x)−x` perto de 0,739085 com estimativa inicial 1. Teste uma raiz dupla, coeficiente líder nulo e limite esgotado. Verifique quantidade, resíduo e diagnóstico.

**Código de partida** — `src/core/engine.ts`, `src/core/syntax.ts`, `src/ui/Inspector.tsx`, `tests/worksheet.test.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 103–104 da edição impressa.

<a name="ms-58"></a>

### 58 · MS-58 · Resolver blocos de equações e restrições não lineares

**P1** · **Dependências** — [MS-14](MVP.md#ms-14), [MS-16](MVP.md#ms-16), [MS-43](#ms-43), [MS-55](#ms-55)

**Prompt de implementação**

Crie uma região de solução com incógnitas, estimativas iniciais, igualdades e desigualdades, inclusive limites compostos. Diferencie igualdade de restrição, definição e pedido de avaliação. Retorne uma solução que satisfaça as restrições e permita reutilizar as componentes. Mostre a influência das estimativas quando houver vários ramos.

Avalie as restrições em escopo local, normalize unidades compatíveis e exponha separadamente tolerância de convergência e de satisfação das restrições. Mostre iterações, escala, condição de parada e violação por restrição. Permita parametrizar o bloco com variáveis externas e interromper uma execução. Permita definir uma matriz como incógnita de forma fixa e selecionar métodos lineares ou não lineares automaticamente, com substituição manual do método quando aplicável.

**Critérios de aceite**

1. Resolva `x²+y²=25` e `x−y=1` sob `x≥0` e `y≥0`. Confira (4,3) e os resíduos. Remova a restrição de sinal e use estimativas próximas de (−3,−4) para obter o outro ramo.
2. Teste `x≥2` e `x≤1` simultaneamente, além de uma igualdade com unidades incompatíveis. O bloco informa o motivo e conserva utilizáveis as fórmulas independentes.
3. Resolva `X + I = 3I` para X de ordem 2, confira `X=2I`, as dimensões e o método escolhido. A solução pode alimentar outra expressão matricial.

**Código de partida** — `src/core/engine.ts`, `src/core/model.ts`, `src/ui/Inspector.tsx`, `src/ui/MathView.tsx`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 104–108 da edição impressa.

<a name="ms-59"></a>

### 59 · MS-59 · Minimizar, maximizar e ajustar soluções por mínimos resíduos

**P2** · **Dependências** — [MS-58](#ms-58), [MS-27](MVP.md#ms-27)

**Prompt de implementação**

Estenda o bloco de solução com mínimo e máximo de uma função objetivo e ajuste aproximado pela soma de quadrados dos resíduos. Distinga solução viável, ótimo local e melhor aproximação encontrada. Defina pesos e escalas ao combinar resíduos, incluindo grandezas de dimensões diferentes.

Registre valores iniciais e finais, objetivo, resíduos por equação, restrições ativas, método e tolerâncias. Em um problema inviável, retorne explicitamente o estado alcançado. Mantenha os dados que permitem repetir o cálculo offline.

**Critérios de aceite**

1. Minimize `(x−3)²` sob `0≤x≤2` e confira `x=2`, objetivo 1. Maximize `−(x−1)²` sob os mesmos limites e confira x=1, objetivo 0.
2. Ajuste `x=1` e `x=3` com pesos iguais. A melhor aproximação é 2, com soma dos quadrados 2 e resíduos individuais de magnitudes 1. A interface identifica a incompatibilidade das igualdades exatas.

**Código de partida** — `src/core/engine.ts`, `src/ui/Inspector.tsx`, `src/ui/MathView.tsx`, `tests/worksheet.test.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 104–108 da edição impressa.

<a name="ms-60"></a>

### 60 · MS-60 · Integrar equações diferenciais ordinárias com condições iniciais

**P1** · **Dependências** — [MS-11](MVP.md#ms-11), [MS-43](#ms-43), [MS-55](#ms-55), [MS-56](#ms-56)

**Prompt de implementação**

Crie um bloco de problema de valor inicial para uma EDO ou sistema de primeira ordem. Aceite variável independente, intervalo, estado inicial e derivadas. Entregue uma solução consultável em pontos do intervalo e séries tabuláveis ou traçáveis. Especifique a discretização de saída separadamente dos passos internos.

Use integrador adaptativo para problemas não rígidos, com tolerância absoluta e relativa, limite de passos e cancelamento. Confira a dimensão de cada derivada e documente como obter um sistema de primeira ordem a partir de uma EDO de ordem superior.

**Critérios de aceite**

1. Resolva `y′=−y/(2 s)` de 0 a 2 s com `y(0)=10 mm`. Confira `y(2 s)=10/e mm`, dentro de 10⁻⁵ mm, e o mesmo valor na tabela e no gráfico.
2. Integre `u′=v`, `v′=−u` com estados adimensionais e parâmetro adimensional, desde (1,0) até π/2. Confira aproximadamente (0,−1). Teste condição faltante, consulta fora do intervalo e derivada com dimensão errada.

**Código de partida** — `src/core/engine.ts`, `src/core/model.ts`, `src/ui/Inspector.tsx`, `src/ui/Graphics.tsx`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 5, 103 e 108 da edição impressa.

<a name="ms-61"></a>

### 61 · MS-61 · Integrar sistemas rígidos e modelos em espaço de estados

**P2** · **Dependências** — [MS-60](#ms-60), [MS-12](MVP.md#ms-12), [MS-16](MVP.md#ms-16)

**Prompt de implementação**

Acrescente um método apropriado a EDOs rígidas, como BDF ou Radau, e escolha explícita ou automática entre ele e o integrador de MS-60. Em modo automático, registre o método realmente usado e o motivo de uma troca. Ofereça a forma matricial `x′=Ax+Bu`, `y=Cx+Du`, com dimensões e unidades verificadas por equação.

Controle rejeição de passos, tolerâncias por componente e limite de trabalho. Exponha uma tabela comparativa de passos, rejeições e erro frente a soluções conhecidas. Consulte ou exporte estados e saídas com os mesmos mecanismos da folha.

**Critérios de aceite**

1. Integre o sistema diagonal com autovalores −1 e −1000 e estados iniciais unitários em [0,1]. Compare as duas componentes à solução exponencial com tolerâncias absolutas declaradas e registre o método empregado.
2. Com `A=−1`, `B=C=1`, `D=0`, `u=1`, `x(0)=0` e tempo adimensional, confira `y(1)=1−e⁻¹`. Matrizes incompatíveis e orçamento de passos esgotado produzem diagnósticos próprios.

**Código de partida** — `src/core/engine.ts`, `src/ui/Inspector.tsx`, `src/ui/Graphics.tsx`, `tests/worksheet.test.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 5 e 103–108 da edição impressa.

<a name="graficos"></a>

## 62–70 · Gráficos, dados e integração

<a name="ms-62"></a>

### 62 · MS-62 · Traçar funções por seleção, curvas paramétricas e gráficos polares

**P1** · **Dependências** — [MS-19](MVP.md#ms-19), [MS-20](MVP.md#ms-20), [MS-13](MVP.md#ms-13)

**Prompt de implementação**

Permita selecionar uma expressão de uma variável e criar um gráfico XY com domínio inicial visível e editável. Para curvas paramétricas, aceite `x(t), y(t)` com um parâmetro local. Para polares, aceite raio e ângulo, incluindo funções e vetores, graus ou radianos e múltiplas séries.

Calcule o domínio do parâmetro separadamente dos limites dos eixos. Reutilize amostragem, unidades, legendas e tratamento de descontinuidades. Explicite a interpretação de raios negativos e feche uma curva somente quando a geometria o justificar.

**Critérios de aceite**

1. Selecione `x²` numa folha sem definição de x, crie o gráfico, ajuste o domínio para [−2,2] e confira as ordenadas iguais a 4 nos extremos. O parâmetro temporário permanece local ao gráfico.
2. Trace o círculo `x(t)=2 cos(t)`, `y(t)=2 sin(t)` e a curva polar `r(θ)=2`. Confira os quatro pontos cardeais usando graus e radianos, salve, reabra e imprima. No modo polar, confira que raio −2 e ângulo zero coincide com raio 2 e ângulo π.

**Código de partida** — `src/ui/Graphics.tsx`, `src/ui/Inspector.tsx`, `src/core/engine.ts`, `src/core/model.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 117–124 da edição impressa.

<a name="ms-63"></a>

### 63 · MS-63 · Configurar eixos e inspecionar coordenadas nas curvas 2D

**P1** · **Dependências** — [MS-62](#ms-62), [MS-19](MVP.md#ms-19)

**Prompt de implementação**

Implemente eixos lineares e logarítmicos, limites automáticos ou manuais, grades, marcas, títulos, unidades e linhas de referência. Inclua zoom por seleção, restaurar a vista e adotar a vista como limites do gráfico. A câmera do gráfico é independente do zoom da folha. Permita definir a precisão numérica dos rótulos dos eixos.

Ofereça leitura livre de coordenadas e cursor preso a uma série identificada. Mostre unidades e informe quando o valor é amostrado ou interpolado. Permita percorrer pontos com teclado e copiar o par. Em escala logarítmica, sinalize valores fora do domínio e quebras de traçado.

**Critérios de aceite**

1. Num gráfico com duas séries, fixe o cursor no ponto de dados (2 mm,10 kN), copie suas coordenadas e troque de série. O cursor livre consegue indicar uma posição entre pontos.
2. Exiba 1, 10 e 100 em eixo logarítmico e confirme espaçamento igual. Inclua zero e confira o aviso. Faça zoom, restaure, fixe novos limites e confirme estes últimos no arquivo e no PDF.

**Código de partida** — `src/ui/Graphics.tsx`, `src/ui/Inspector.tsx`, `src/core/model.ts`, `src/ui/Paper.tsx`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 125–128 da edição impressa.

<a name="ms-64"></a>

### 64 · MS-64 · Visualizar matrizes como imagens e editar figuras da memória

**P2** · **Dependências** — [MS-12](MVP.md#ms-12), [MS-32](MVP.md#ms-32), [MS-39](MVP.md#ms-39)

**Prompt de implementação**

Crie uma região de imagem calculada a partir de uma matriz de intensidades ou três matrizes de canais R, G e B. Defina orientação de linhas e colunas, faixa de intensidade, arredondamento e política para valores fora da faixa. Ao mudar uma célula, atualize o pixel correspondente.

Aproveite o suporte atual a imagens incorporadas. Ofereça colar do clipboard, legenda, texto alternativo, tamanho proporcional e recorte reversível. Preserve os dados originais. Dimensione o processamento por blocos ou limite explícito para imagens grandes e trate diferenças de formato entre canais. Inclua rotação, brilho e contraste, e uma opção explícita de otimização por JPEG com prévia de qualidade e tamanho. Para figura vinculada, mostre origem e estado da última leitura.

**Critérios de aceite**

1. Use uma matriz 2 × 2 de tons de cinza e três matrizes que produzam exatamente um pixel vermelho em posição conhecida. Altere o canal verde desse pixel e confira o amarelo e a orientação.
2. Cole uma figura, recorte, salve e reabra offline. Desfaça o recorte e confira a figura original. Canais de tamanhos diferentes geram diagnóstico nas entradas e impedem uma imagem enganosa.

**Código de partida** — `src/ui/Graphics.tsx`, `src/ui/Inspector.tsx`, `src/core/model.ts`, `src/core/files.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 48–49 e 109–113 da edição impressa.

<a name="ms-65"></a>

### 65 · MS-65 · Vincular dados de planilhas e arquivos com cópia offline

**P2** · **Dependências** — [MS-18](MVP.md#ms-18), [MS-39](MVP.md#ms-39), [MS-49](#ms-49)

**Prompt de implementação**

Acrescente uma fonte de dados por planilha `.xlsx` ou arquivo tabular local. Permita escolher aba, intervalo, cabeçalho e unidades. Ofereça importar uma cópia fixa ou manter a origem vinculada com atualização explícita. Identifique caminho relativo, intervalo, última leitura e estado da cópia usada no cálculo.

Use valores numéricos presentes no arquivo e identifique células de fórmula sem valor calculado disponível. Reaproveite a tabela do MathStruct e trate troca de aba, arquivo ausente, erros de célula e mudança de dimensão sem sobrescrever a última importação válida. Permita exportar a seleção para uma planilha.

**Critérios de aceite**

1. Vincule B2:C4 de uma aba «Ensaio» e use a segunda coluna num gráfico. Altere o arquivo e atualize. Verifique os três pares, unidades e recálculo. Uma cópia fixa dos mesmos dados continua independente.
2. Abra a memória sem o arquivo externo e confira o aviso e a cópia datada. Religue a outra pasta, teste uma célula sem valor disponível e confira os valores ao abrir a planilha exportada.

**Código de partida** — `src/core/files.ts`, `src/core/model.ts`, `src/ui/Inspector.tsx`, `src/ui/Paper.tsx`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 42, 47 e 111–115 da edição impressa.

<a name="ms-66"></a>

### 66 · MS-66 · Trocar dados com aplicativos OpenStruct por componentes declarativos

**P2** · **Dependências** — [MS-28](MVP.md#ms-28), [MS-49](#ms-49), [MS-65](#ms-65)

**Prompt de implementação**

Defina um contrato aberto e versionado para um componente com entradas e saídas nomeadas, escalares, vetores e matrizes, unidades e versão do produtor. Entregue um adaptador local de referência usando arquivos e um exemplo autoral de ida e volta, utilizável por outro aplicativo do ecossistema.

Mostre mapeamento de campos, ação explícita de atualizar, estado de origem e cópia dos últimos dados aceitos. Valide versões, formas e dimensões antes de publicar resultados. A memória contém a declaração e os dados portáveis. Documente como um produtor externo lê e escreve o contrato.

**Critérios de aceite**

1. Envie dois comprimentos de 2 e 3 m ao produtor de exemplo e reimporte a área de 6 m². Mude uma entrada e confirme que a saída atualizada substitui a anterior em uma única operação.
2. Teste saída ausente, versão incompatível e unidade incorreta. A memória aponta o campo, identifica a última cópia válida e abre offline em outro perfil.

**Código de partida** — `src/core/files.ts`, `src/core/engine.ts`, `src/ui/Inspector.tsx`, `docs/FORMATO.md`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 4–6 e 112–115 da edição impressa.

<a name="ms-67"></a>

### 67 · MS-67 · Traçar superfícies, malhas e curvas de nível

**P2** · **Dependências** — [MS-12](MVP.md#ms-12), [MS-20](MVP.md#ms-20), [MS-62](#ms-62)

**Prompt de implementação**

Introduza uma região gráfica que aceite `z=f(x; y)`, uma matriz de cotas ou três malhas coordenadas X, Y e Z para superfícies paramétricas. Permita definir domínio, resolução, unidades, malha de arame e níveis de contorno. Descreva a correspondência linha/coluna/eixo e reutilize a avaliação da folha. Aceite coordenadas cartesianas, cilíndricas e esféricas, com convenção angular e ordem das componentes divulgadas.

Calcule uma malha comum para superfície e curvas de nível, com limites de amostras e lacunas visíveis onde a função é indefinida. Ofereça a projeção de contorno como figura independente e uma representação imprimível e acessível com domínio e escala identificáveis.

**Critérios de aceite**

1. Para `z=x²+y²` em [−2,2]², confira z=0 no centro, z=2 em (1,1) e o contorno de nível 1 passando perto de (1,0) dentro da tolerância da malha.
2. Repita a superfície a partir de uma matriz e de malhas X,Y,Z. Troque a resolução, introduza um ponto indefinido e salve e reabra. O ponto permanece uma lacuna e as formas divergentes recebem diagnóstico.
3. Na conversão cilíndrica, confira que raio 2, azimute π/2 e altura 3 resultam em (0,2,3) dentro da tolerância. Verifique também um ponto sobre o eixo polar em coordenadas esféricas.

**Código de partida** — `src/ui/Graphics.tsx`, `src/ui/Inspector.tsx`, `src/core/engine.ts`, `src/core/model.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 131–138 e 141–142 da edição impressa.

<a name="ms-68"></a>

### 68 · MS-68 · Traçar curvas espaciais, pontos, barras e campos vetoriais

**P2** · **Dependências** — [MS-67](#ms-67), [MS-54](#ms-54)

**Prompt de implementação**

Estenda a região 3D para curvas paramétricas no espaço, nuvens de pontos, gráficos de barras sobre grade e campos vetoriais definidos por componentes. Aceite vetores X,Y,Z, funções de um parâmetro e componentes em uma malha. Inclua geradores de coordenadas por domínio e número de amostras, úteis para curvas e superfícies.

Documente orientação e escala das setas, origem das barras, unidades das coordenadas e política para ponto inválido. Em nuvens de pontos, cada amostra é independente. Em curvas, mantenha a ordem do parâmetro e explicite quebras. Limite o custo de renderização.

**Critérios de aceite**

1. Para a hélice `(cos(t),sin(t),t)` de 0 a 2π, confira os extremos e a ordem dos pontos. Com os mesmos dados no modo dispersão, o PDF exibe pontos individuais.
2. Exiba quatro barras de alturas conhecidas e o campo plano `F(x; y)=(−y,x)`. O vetor em (1,0) aponta para cima, com magnitude 1. Teste formas incompatíveis e a representação de um vetor nulo.

**Código de partida** — `src/ui/Graphics.tsx`, `src/ui/Inspector.tsx`, `src/core/engine.ts`, `src/core/model.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 133–140 da edição impressa.

<a name="ms-69"></a>

### 69 · MS-69 · Sobrepor séries e configurar câmera, cores e exportação em 3D

**P2** · **Dependências** — [MS-67](#ms-67), [MS-68](#ms-68), [MS-37](MVP.md#ms-37)

**Prompt de implementação**

Ofereça rotação, translação, zoom, enquadramento e vistas por teclado. Permita sobrepor superfícies, contornos, pontos e curvas compatíveis em um mesmo sistema de eixos. Inclua legenda, escala de cores, iluminação simples, eixos com unidades e anotações em coordenadas de dados. Permita girar continuamente e alternar representações compatíveis sobre os mesmos dados.

Separe domínio da função, limites físicos dos eixos e câmera. Persista a vista escolhida para o relatório. Forneça representação estática utilizável para impressão e para ambientes sem aceleração 3D, com identificação das séries e de seus intervalos.

**Critérios de aceite**

1. Sobreponha a superfície `z=x+y`, seu nível zero e dois pontos conhecidos. Gire a câmera, salve e confira, na reabertura e no PDF, as mesmas séries, a orientação e a legenda.
2. Exercite retorno à vista inicial, rotação por teclado e uma máquina com aceleração desabilitada. A figura exportada contém eixos, unidades e cores ou marcas distinguíveis em tons de cinza.

**Código de partida** — `src/ui/Graphics.tsx`, `src/ui/Inspector.tsx`, `src/ui/Paper.tsx`, `src/core/model.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 133 e 138–142 da edição impressa.

<a name="ms-70"></a>

### 70 · MS-70 · Animar uma seleção da folha por parâmetro e exportar quadros

**P3** · **Dependências** — [MS-43](#ms-43), [MS-62](#ms-62)

**Prompt de implementação**

Crie animação de uma área da memória com parâmetro de quadro local, início, fim, passo e quadros por segundo. Mostre a seleção, controle de reproduzir/pausar, avanço quadro a quadro e indicação do quadro atual. A avaliação deve partir dos mesmos dados de entrada a cada quadro.

Ofereça exportação portátil como sequência numerada de PNG e, quando o codificador estiver disponível, vídeo WebM. Verifique tamanho, teto de quadros e cancelamento. A edição e o desfazer da folha continuam coerentes após a reprodução. Inclua figuras 3D na seleção quando a vista estática de MS-69 estiver disponível.

**Critérios de aceite**

1. Anime um ponto com `x=k`, `y=k²` de k=0 a 4. Confira cinco quadros, o ponto (4,16) no último e ordem idêntica ao reabrir os PNG. Verifique FPS e dimensões declarados.
2. Pause, recue um quadro e cancele uma exportação longa. A definição ordinária de `k` e os resultados da memória continuam iguais aos valores anteriores à animação.

**Código de partida** — `src/core/engine.ts`, `src/ui/Graphics.tsx`, `src/ui/Paper.tsx`, `src/core/files.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 129–130 da edição impressa.

<a name="simbolico"></a>

## 71–77 · Cálculo simbólico, compatibilidade e comparação

<a name="ms-71"></a>

### 71 · MS-71 · Avaliar e transformar expressões com um motor simbólico offline

**P2** · **Dependências** — [MS-01](MVP.md#ms-01), [MS-34](MVP.md#ms-34), [MS-43](#ms-43), [MS-53](#ms-53)

**Prompt de implementação**

Implemente cálculo simbólico exato usando biblioteca aberta com licença compatível com o projeto. Integre a árvore matemática existente, um operador de avaliação simbólica ao vivo e uma ação sobre a subexpressão selecionada que insira uma cópia estática transformada. Torne visíveis a origem, os nomes livres, as substituições da folha e as hipóteses locais, como real ou positivo.

Inclua simplificar, expandir, fatorar, coletar, substituir, combinar, reescrever, extrair numerador e denominador e aproximar com precisão escolhida. Permita encadear operações com etapas visíveis e declarar uma incógnita formal onde exista uma definição numérica anterior. Especifique a política de tempo, cancelamento e expressão que o motor não consegue reduzir.

**Critérios de aceite**

1. Expanda `(a+b)²`, fatore `x²−1` e compare substituições em dois pontos. Sob a hipótese de x real, `sqrt(x²)` resulta em `abs(x)`. Sob x positivo, resulta em x. Exiba a hipótese utilizada.
2. Com `a := 2`, transforme `a*x` ao vivo e congele uma cópia. Ao redefinir a entrada original como 3, só a região viva acompanha a alteração. Teste também variável formal livre e cancelamento.

**Código de partida** — `src/core/syntax.ts`, `src/core/engine.ts`, `src/ui/MathView.tsx`, `docs/FORMATO.md`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 5–6 e 143–150 da edição impressa.

<a name="ms-72"></a>

### 72 · MS-72 · Derivar, integrar e calcular limites, gradientes e jacobianas simbolicamente

**P2** · **Dependências** — [MS-71](#ms-71), [MS-56](#ms-56), [MS-12](MVP.md#ms-12)

**Prompt de implementação**

Acrescente operadores de derivada de ordem n, derivada parcial, integral definida ou indefinida e limite bilateral ou lateral. Implemente gradiente de escalar e jacobiana de função vetorial com ordem de variáveis registrada. Use a mesma representação matemática do editor e os domínios e hipóteses do cálculo simbólico.

Mostre constantes de integração na apresentação geral das primitivas e condições ou falta de existência nos limites. Respeite variáveis mudas e documente quando a saída é uma integral ou derivada formal ainda por reduzir. Permita usar o resultado simbólico numa avaliação numérica posterior.

**Critérios de aceite**

1. Para `f=x²*y`, confira gradiente `(2xy,x²)` na ordem (x,y). Para `(x*y,x+y)`, confira jacobiana com linhas `(y,x)` e `(1,1)`. Verifique por substituição em um ponto.
2. Integre `2x` entre 0 e 3 e obtenha 9. Derive a primitiva indefinida para recuperar `2x`. Calcule limites laterais de `abs(x)/x` em zero e indique que o bilateral não existe.

**Código de partida** — `src/core/syntax.ts`, `src/core/engine.ts`, `src/ui/MathView.tsx`, `tests/worksheet.test.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 5 e 149–152 da edição impressa.

<a name="ms-73"></a>

### 73 · MS-73 · Calcular séries e transformadas com parâmetros e condições explícitos

**P3** · **Dependências** — [MS-71](#ms-71), [MS-72](#ms-72)

**Prompt de implementação**

Adicione expansão de Taylor com variável, centro e ordem explícitos, transformada de Laplace e sua inversa para o domínio documentado. Inclua aproximação por fração contínua e consulta das propriedades inteiro, racional ou primo onde o motor consegue decidir. Exponha suposições e resultados indeterminados.

Reaproveite o encadeamento de operações simbólicas. Indique termo de resto ou ordem de truncamento e condições de convergência da transformada. Publique exemplos originais com transformação direta e verificação por operação inversa ou avaliação numérica.

**Critérios de aceite**

1. Expanda `exp(x)` em torno de 0 até grau 3. Confira os coeficientes 1, 1, 1/2 e 1/6 e a ordem do resto. Expanda em torno de 1 e verifique o valor no novo centro.
2. Para `a>0`, obtenha `1/(s+a)` da transformada unilateral de `exp(−a*t)` e identifique a condição `Re(s)>−a`. Faça a volta para `t≥0`. Reconstrua 7/5 a partir de sua fração contínua e teste primalidade de 17.

**Código de partida** — `src/core/syntax.ts`, `src/core/engine.ts`, `src/ui/MathView.tsx`, `tests/worksheet.test.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 5 e 145–150 da edição impressa.

<a name="ms-74"></a>

### 74 · MS-74 · Resolver equações, sistemas e operações matriciais de forma exata

**P2** · **Dependências** — [MS-71](#ms-71), [MS-54](#ms-54), [MS-58](#ms-58)

**Prompt de implementação**

Entregue solução simbólica para equações e sistemas suportados, com escolha das incógnitas e domínio real ou complexo. Exponha raízes múltiplas, parâmetros livres, condições, conjuntos vazios e famílias infinitas. Verifique as soluções na expressão original para excluir raízes introduzidas por uma transformação.

Aceite matrizes de expressões e ofereça transposta, determinante, inversa condicional e aplicação simbólica elemento a elemento. Permita consultar o resultado exato no editor e convertê-lo explicitamente em aproximação. Registre os limites do motor e exiba uma saída formal quando o caso exceder o suporte. Reaproveite a escrita de restrições de MS-58 para a solução exata de um bloco.

**Critérios de aceite**

1. Resolva `x²=a²` para x com a real e verifique por substituição. Compare `x²+1=0` nos domínios real e complexo e resolva `x+y=3`, `x−y=1` para obter (2,1).
2. Para a matriz diagonal `(a,1)`, obtenha determinante a e inversa diagonal `(1/a,1)` sob `a≠0`. Aplique uma função simbólica a cada elemento de um vetor e verifique o formato resultante.

**Código de partida** — `src/core/engine.ts`, `src/core/syntax.ts`, `src/ui/MathView.tsx`, `tests/worksheet.test.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 5–6 e 152–155 da edição impressa.

<a name="ms-75"></a>

### 75 · MS-75 · Disponibilizar funções especiais com referências numéricas independentes

**P3** · **Dependências** — [MS-03](MVP.md#ms-03), [MS-27](MVP.md#ms-27), [MS-53](#ms-53), [MS-56](#ms-56)

**Prompt de implementação**

Amplie o catálogo com funções de Airy Ai e Bi, derivadas e variantes escaladas destacadas no guia. Inclua a família de Bessel começando por J e Y de ordem inteira. Documente normalização, domínio real e suporte complexo efetivo, convenção das versões escaladas e limites de precisão de cada implementação.

Selecione uma biblioteca compatível ou documente os métodos numéricos usados. Inclua na ajuda assinaturas, exemplos e fontes independentes de valores de referência. Trate argumento dimensional, singularidade, valores muito grandes e resultado não representável.

**Critérios de aceite**

1. Compare Ai(0) ≈ 0,3550280539, Bi(0) ≈ 0,6149266274, J₀(0)=1 e as derivadas de Airy com referências de precisão superior. Declare o erro absoluto e relativo aceitos para cada faixa.
2. Inclua testes de zero, argumento negativo e regime positivo grande. Verifique a versão escalada numa faixa em que a forma direta perde precisão ou excede a representação. O usuário consegue identificar a função escolhida na ajuda.

**Código de partida** — `src/core/engine.ts`, `src/core/syntax.ts`, `src/ui/Inspector.tsx`, `tests/worksheet.test.ts`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 5 e 86–89 da edição impressa.

<a name="ms-76"></a>

### 76 · MS-76 · Importar o subconjunto documentado de memórias Mathcad XML

**P3** · **Dependências** — [MS-01](MVP.md#ms-01), [MS-11](MVP.md#ms-11), [MS-28](MVP.md#ms-28), [MS-34](MVP.md#ms-34)

**Prompt de implementação**

Crie um importador de leitura para um subconjunto público e testado de XMCD e, quando o contêiner for reconhecido, XMCDZ. Faça um inventário das versões e elementos realmente interpretados a partir de arquivos de teste de uso permitido. Comece com texto simples, variáveis, avaliação aritmética, unidades e posição das regiões. O guia descreve a finalidade do formato. Derive o mapeamento de amostras verificáveis.

Mostre uma prévia com regiões convertidas, valores reaproveitáveis e conteúdo incompatível, mantendo um marcador no local de cada perda. Considere a origem dos índices e a diferença de escopo. Trate objetos incorporados como conteúdo inerte e abra a conversão em uma nova memória. Identifique o formato binário MCD e oriente a solicitar uma exportação em XMCD no aplicativo de origem.

**Critérios de aceite**

1. Importe uma amostra autoral com texto, `L := 2 m`, avaliação em cm e um elemento desconhecido. Compare posição, 200 cm e relatório de perdas. Salve como `.mathstruct` e reabra.
2. Teste arquivo comprimido reconhecido, XML truncado, arquivo binário legado e operador sem mapeamento. Identifique versão e motivo e confira por hash que a origem permaneceu intacta.

**Código de partida** — `src/core/file.ts`, `src/core/files.ts`, `src/core/model.ts`, `docs/FORMATO.md`, `tests/fixtures`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 61–63 e 74–78 da edição impressa.

<a name="ms-77"></a>

### 77 · MS-77 · Comparar visualmente revisões e resultados de duas memórias

**P2** · **Dependências** — [MS-07](MVP.md#ms-07), [MS-22](MVP.md#ms-22), [MS-23](MVP.md#ms-23), [MS-27](MVP.md#ms-27), [MS-41](#ms-41)

**Prompt de implementação**

Implemente comparação lado a lado de duas revisões recuperadas ou de dois arquivos escolhidos. Use IDs estáveis para distinguir região movida de região alterada, e sinalize correspondências ambíguas entre documentos independentes. Mostre inclusões, exclusões, mudanças de texto, fórmulas, unidades e resultados por símbolo e por região.

Separe mudanças de conteúdo, posição, apresentação, tolerância de cálculo e valor numérico. Registre versão do motor e a origem dos valores sempre que comparar execuções. Quando a revisão anterior não tiver guardado um resultado, informe quais resultados foram recalculados na versão atual. Ofereça navegação por teclado e indicações com texto além da cor.

**Critérios de aceite**

1. Compare duas revisões de uma folha com uma região movida, uma excluída, uma nova e uma entrada que passou de 2 a 3 m. O comparador mostra cada mudança e identifica a diferença no resultado dependente.
2. Mude apenas as casas decimais e confirme que o valor físico confere. Mude em seguida uma tolerância e identifique configuração e resultados afetados. Abra as duas origens após a comparação e confira que continuam íntegras.

**Código de partida** — `src/core/model.ts`, `src/core/engine.ts`, `src/ui/Inspector.tsx`, `src/ui/App.tsx`

**Referência** — *Mathcad 14.0 User’s Guide* (2007), pp. 4 e 93–101 da edição impressa.

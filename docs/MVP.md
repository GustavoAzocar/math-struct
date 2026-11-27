# MathStruct — 30 tarefas para concluir o MVP

Ponto de partida: versão 0.1.0. Cada linha inclui uma entrega que pode ser verificada por um colaborador. Os códigos MS são estáveis para uso no projeto OpenStruct, seção MathStruct, quando as tarefas forem registradas no Todoist.

| ID | Prioridade | Entrega | Critério de aceite |
|---|---|---|---|
| MS-01 | P1 | Consolidar a gramática de escrita visual e linear | Uma coleção pública de pelo menos 40 expressões atravessa edição visual, entrada linear, arquivo e reabertura com identidade semântica. Cobrir frações aninhadas, potências negativas, letras gregas e nomes com subscrito. |
| MS-02 | P1 | Completar a digitação matemática por teclado | Em uma folha vazia, produzir três definições e duas avaliações consecutivas sem usar o mouse. Testar navegação dentro e fora de frações, expoentes e subscritos. |
| MS-03 | P2 | Oferecer assistência de símbolos e unidades | Ao escrever parte de um nome, sugerir definições acessíveis naquele ponto, com descrição e unidade. Enter insere a escolha e Esc fecha a lista. |
| MS-04 | P2 | Alinhar e distribuir várias regiões | Selecionar pelo menos três regiões, alinhar por uma borda, distribuir o espaçamento e desfazer toda a operação em um passo. |
| MS-05 | P1 | Detectar sobreposições e estouro das margens | Sinalizar conflito antes de imprimir e indicar todas as regiões envolvidas. Uma folha de duas colunas deve manter o mesmo posicionamento no PDF. |
| MS-06 | P2 | Copiar, duplicar e transferir regiões entre páginas | Uma seleção com equação e resumo pode ser copiada entre páginas. A cópia recebe IDs novos e preserva os vínculos internos da seleção. |
| MS-07 | P1 | Recuperar rascunhos grandes e versões anteriores | Salvar rascunhos em IndexedDB, recuperar o documento após fechamento abrupto e oferecer a escolha entre duas revisões com data e tamanho. |
| MS-08 | P1 | Distinguir visualmente variáveis, unidades e constantes | Permitir que o usuário escolha a interpretação de símbolos ambíguos como m, N e L. Preservar a escolha nas duas formas de edição e no arquivo. |
| MS-09 | P2 | Permitir unidades personalizadas por documento | Registrar uma unidade como múltiplo de outra, usá-la em entrada e resultado e reabrir a folha. Detectar conflitos e definições circulares. |
| MS-10 | P1 | Tratar temperatura absoluta e diferenças de temperatura | Verificar 0 °C = 273,15 K e uma variação de 10 °C = 10 K. Adotar diagnósticos distintos para operações fisicamente incompatíveis. |
| MS-11 | P1 | Implementar vetores e índices | Criar vetor, selecionar elemento e calcular produto escalar. Documentar a origem dos índices e provar que um índice e um subscrito literal são independentes. |
| MS-12 | P1 | Implementar matrizes e operações básicas | Editar uma matriz 3 × 3, calcular transposta e produto e diagnosticar dimensões incompatíveis. Preservar a matriz no arquivo. |
| MS-13 | P2 | Incluir intervalos e somatórios | Em uma folha de fibras, calcular a soma de cinco áreas com unidades e conferir o total com a soma escrita termo a termo. |
| MS-14 | P1 | Implementar condições e funções por trechos | Desenhar uma função bilinear, testar os dois ramos e o ponto de transição e mostrar qual condição governou uma avaliação. |
| MS-15 | P2 | Resolver uma raiz escalar com intervalo | Encontrar uma raiz de referência com tolerância declarada, imprimir o resíduo e diagnosticar um intervalo sem mudança de sinal. |
| MS-16 | P2 | Resolver sistemas lineares | Resolver um sistema 3 × 3 com solução conhecida e informar singularidade e resíduo. Declarar a convenção para unidades de incógnitas e equações. |
| MS-17 | P2 | Interpolar uma tabela | Obter o valor intermediário de uma curva tabulada por interpolação linear. Documentar extremos, abscissas repetidas e política de extrapolação. |
| MS-18 | P2 | Importar e exportar dados tabulados em CSV | Ler e gravar campos com vírgula decimal, separador selecionável, cabeçalho e unidades. Exibir a linha e a coluna de um valor inválido. |
| MS-19 | P2 | Sobrepor séries em um gráfico XY | Exibir duas funções e uma série tabulada no mesmo gráfico com legenda, unidades compatíveis e estilos que continuem distintos em impressão monocromática. |
| MS-20 | P1 | Aprimorar o traçado de curvas com descontinuidades | Usar amostragem adaptativa com limite de trabalho. A curva de 1/(x−0,37) deve interromper o traço junto ao polo mesmo quando nenhum ponto inicial coincidir com ele. |
| MS-21 | P2 | Criar blocos de verificação com conclusão explícita | Um bloco compara solicitação e resistência com unidades compatíveis, exibe a relação, o critério e o resultado em texto, inclusive em preto e branco. |
| MS-22 | P2 | Incluir referências e histórico em modelos compartilhados | Registrar autor, revisão, hipóteses e documento técnico de referência. Exibir esses dados na memória e preservá-los ao duplicar o modelo. |
| MS-23 | P1 | Revisar dependências e erros no documento inteiro | Um painel leva à primeira definição inválida, lista dependentes afetados e distingue referências diretas de indiretas, inclusive dentro de funções. |
| MS-24 | P2 | Melhorar a paginação de expressões extensas | Quebrar com legibilidade uma equação com substituição longa. Cabeçalhos, rodapés e números de página devem permanecer fora da área da expressão. |
| MS-25 | P2 | Configurar o padrão de impressão de um escritório | Personalizar identificação da obra, autor e rodapé. Conferir um PDF de três páginas, com números de página e texto selecionável. |
| MS-26 | P1 | Validar a navegação por teclado e leitor de tela | Inserir, editar, revisar e excluir regiões usando teclado. Um leitor de tela deve anunciar nome, expressão, resultado, unidade e diagnóstico. |
| MS-27 | P1 | Estabelecer referências de precisão e desempenho | Publicar casos com unidades mistas, arredondamento extremo e funções encadeadas. Medir recálculo de 300 regiões antes e depois de atualizar um parâmetro. |
| MS-28 | P1 | Testar migração e interoperabilidade do arquivo | Publicar esquema legível por máquinas e arquivos de referência. Verificar ida e volta, migração de um documento antigo e mensagem acionável para versão futura. |
| MS-29 | P1 | Homologar a primeira distribuição desktop | Instalar, salvar, fechar, reabrir, imprimir e desinstalar em Windows e Linux limpos. Registrar versão, hashes dos pacotes e resultados de uso offline. |
| MS-30 | P1 | Integrar a versão homologada ao Launcher | Em catálogo de teste, instalar e atualizar o MathStruct com os mecanismos de assinatura do OpenStruct. Confirmar que os documentos persistem e publicar no catálogo oficial após homologação. |

O marco desta lista é uma memória revisável, com unidades, vetores, matrizes, gráficos e distribuição desktop homologada. Álgebra simbólica geral, EDOs, visualização 3D e importação ampla de formatos Mathcad e SMath são frentes posteriores.

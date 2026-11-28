# Escrita matemática no MathStruct

Na folha, dê dois cliques em uma equação. **Notação matemática** permite editar o numerador, o denominador, o radicando e o expoente nas suas posições. **Entrada linear** permite digitar a fórmula em uma linha. Os dois modos usam a mesma gramática.

## Escrever uma sequência pelo teclado

Na área livre ou na vista em páginas, **Alt+Enter** insere uma equação. Digite `b := 200 mm` e pressione **Shift+Enter** para confirmar e abrir outra equação na mesma coluna. Continue com `h := 300 mm`, `A := b*h` e `A =`. Na última região, **Enter** confirma e devolve o foco à folha. Com a região em foco, **Alt+U** abre a unidade de saída. Use `mm^2` para ver 60.000 mm² ou `cm^2` para ver 600 cm².

| Teclas | Ação |
|---|---|
| Enter sobre uma região / Esc durante a edição | Retomar a edição / cancelar as alterações e voltar à região. |
| Alt+M | Alternar entre a entrada linear e a notação matemática. A próxima equação aberta com Shift+Enter usa o mesmo modo. |
| Setas / Tab / Shift+Tab | Na notação matemática, percorrer as partes da expressão e avançar ou voltar entre campos disponíveis. |
| Alt+↑ / Alt+↓ | Ampliar a seleção matemática ou voltar ao passo anterior. Em `(a+b)/(c+d)`, com o cursor após `d`, três ampliações selecionam `d`, `c+d` e a fração inteira. |
| Ctrl/⌘+C / Alt+P | Copiar a parte selecionada / envolvê-la em parênteses. |
| Digitar sobre a seleção / Ctrl/⌘+Z | Substituir a parte selecionada / desfazer a edição na fórmula. |

## Definir, avaliar e comparar

| Escrita | Efeito na folha |
|---|---|
| `L := 1 m + 25 cm` | Define `L` e mostra **1,25 m** na mesma região. |
| `2*L =` | Pede o valor da expressão e mostra **2,5 m**. Expressões isoladas também são calculadas. |
| `n := 4 =` | Define `n` e pede explicitamente que o resultado apareça, inclusive em uma definição literal. |
| `L == 125 cm` | Compara as duas grandezas. O resultado é **1** para verdadeiro e **0** para falso. |
| `L = 1 m =` | O primeiro sinal compara os operandos e o último pede o valor. O resultado é **0**. A definição de `L` continua valendo 1,25 m. |

Use `:=` para atribuir e `==` ou um `=` entre operandos para comparar. A notação visual apresenta a comparação com `=`. A igualdade usa a comparação numérica de math.js e requer dimensões compatíveis. [Operadores booleanos no Mathcad](https://support.ptc.com/help/mathcad/r12.0/en/PTC_Mathcad_Help/about_boolean_operators.html)

## Agrupamento, nomes e unidades

| Escrita | Interpretação |
|---|---|
| `(-2)^2` e `-(2^2)` | A potência tem prioridade sobre o sinal unário. Os resultados são **4** e **−4**. |
| `2^3^2` e `(2^3)^2` | Potências se associam à direita. Os resultados são **512** e **64**. |
| `48/4/3` e `1/(2/(3+1))` | Divisões explícitas seguidas se associam à esquerda. O segundo exemplo forma uma fração aninhada. |
| `2 + 3*4` | Produtos e divisões explícitos precedem somas e subtrações. A igualdade tem a menor precedência. |
| `2*x`, `2 x`, `2(x+1)` | São produtos. `qL` é um nome único. `f(x)` é uma chamada de função. |
| `a/(b*c)` e `(a/b)*c` | Use parênteses para escolher o denominador quando combinar divisão e justaposição. A multiplicação implícita segue a precedência de math.js. |
| `α` e `alpha`, `ω_d` e `omega_d` | Cada par identifica o mesmo nome. Maiúsculas e minúsculas distinguem nomes. |
| `M_max`, `M_2` e `N_sd_max` | O subscrito literal compõe o nome da variável. Aceita letras, dígitos e sublinhados. |
| `f(x;y) := x+y`, `f(1,25;2.5)` | Separe argumentos com ponto e vírgula. Use vírgula ou ponto decimal. `1,25` e `1.25` têm o mesmo valor. |
| `3 m` e `m * @m` | Um sufixo de unidade após um número representa uma grandeza. `@m` designa explicitamente metro mesmo quando existe uma variável chamada `m`. |
| `sqrt(9/16)`, `abs(-5)`, `1,25e-9` | A raiz quadrada aparece como radical. A entrada aceita notação científica e conserva os algarismos da constante ao alternar entre os modos. |

O inspetor permite escolher **Multiplicação na folha → Com ponto** ou **Sem sinal** por equação. Na impressão vale a mesma escolha. O editor usa o ponto entre fatores para tornar a expressão editável inequívoca. A escolha de apresentação e a precisão do resultado preservam a árvore e o valor usado nas contas seguintes.

## Retomar uma expressão incompleta

Ao aplicar uma fórmula incompleta ou uma construção ainda sem representação, o editor indica o problema e oferece **Guardar rascunho**. Use essa ação e salve a memória. Ao reabrir, um duplo clique recupera a entrada linear original ou a estrutura do MathLive, inclusive o espaço vazio de uma fração. Complete a expressão e pressione **Enter** para recalcular. As regiões independentes continuam disponíveis durante a correção.

O conjunto de referência publica expressões em ordem de leitura, com o valor e a unidade esperados ou a árvore para definições de função. Os testes percorrem edição visual e linear, gravação e reabertura. [Expressões de referência](../examples/gramatica.json)

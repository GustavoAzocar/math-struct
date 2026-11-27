# Documento .mathstruct, versão 1

O arquivo é JSON UTF-8. Seu conteúdo inclui os dados, expressões e posições necessários para recalcular a folha localmente. Resultados e gráficos são reconstruídos na abertura.

| Campo | Significado |
|---|---|
| `format` | Valor fixo `openstruct.mathstruct` |
| `version` | Inteiro `1`. O leitor sinaliza versões desconhecidas. |
| `title` | Nome do documento, usado no arquivo sugerido e no rodapé |
| `pages` | Lista em ordem de avaliação e impressão |
| `page.id`, `page.name`, `page.blocks` | Identidade da página, título impresso e suas regiões |
| `block.id`, `kind`, `label` | Identidade estável no documento, tipo e descrição |
| `x`, `y`, `w` | Posição horizontal e vertical e largura em pixels lógicos, relativas ao corpo da folha |

A folha lógica tem 794 × 1123 px. A área de regiões tem 682 × 902 px. O zoom altera a visualização. A ordem usa `y`, depois `x` e, se os dois coincidirem, o identificador. O arredondamento de exibição é em algarismos significativos.

| Região | Campos próprios |
|---|---|
| `equation` | `source`, `unit`, `precision` e `substitution` |
| `text` | `text` e `style`, com `body` ou `heading` |
| `plot` | `expression`, `variable`, `start`, `end`, `xUnit` e `yUnit` |
| `image` | `height` e `src`. Aceita PNG, JPEG e WebP em URL de dados e os croquis internos `sketch:beam` e `sketch:oscillator` |
| `summary` | `target` identifica a equação que fornece o resultado em qualquer página |

A expressão `source` é a origem editável e autoritativa. Ao salvar uma equação com sintaxe reconhecida, o escritor também fornece `syntax` para consumidores externos. Esse objeto traz `name`, `parameters` e `expression`. Os nós da expressão representam número (`n`), nome (`symbol`), unidade explícita (`unit`), operação (`op` e `args`) ou chamada (`call` e `args`). Regiões em edição podem conter expressões incompletas. O leitor reconstrói a árvore a partir de `source` e apresenta o diagnóstico correspondente.

### Exemplo mínimo

```json
{
  "format": "openstruct.mathstruct",
  "version": 1,
  "title": "Ensaio",
  "pages": [{
    "id": "p1",
    "name": "Comprimento",
    "blocks": [{
      "id": "vao", "kind": "equation", "label": "Vão livre",
      "x": 0, "y": 0, "w": 300, "source": "L := 600 cm",
      "unit": "m", "precision": 4, "substitution": false
    }]
  }]
}
```

As referências de um resumo usam `id` e acompanham o deslocamento da equação. Caso a origem seja excluída ou se torne inválida, o vínculo indica o problema. A validação rejeita identificadores duplicados, tipos desconhecidos, coordenadas inválidas e imagens remotas. O limite por documento é 16 MiB, 60 páginas e 650 regiões.

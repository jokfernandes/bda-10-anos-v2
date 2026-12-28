---
name: design-bda10
description: Use antes de criar ou mudar qualquer página, componente ou estilo do site BDA 10 Anos. Faz ler o DESIGN.md, usar os tokens, renderizar, fotografar, revisar e corrigir.
---
# Design da BDA 10 Anos

Site em HTML, CSS e JavaScript puros, sem build. Repositório: `jokfernandes/bda-10-anos-v2`.

## Antes de escrever código

1. Leia `DESIGN.md` inteiro e `css/tokens.css`. Sem isso, não mude nada visual.
2. Diga em uma linha o que muda em cada faixa: compacto (até 599), médio (600 a 839), expandido (840 a 1199) e grande (1200 ou mais).
3. Procure um componente que já resolva: `carta`, `medida`, `segmentos`, `btn`, `fama-lista`, `folha`. Só crie outro se nenhum servir.

## Ao escrever

- Todo valor de fonte, cor, espaço, canto, sombra e tamanho vem de `css/tokens.css`. Falta um? Crie o token lá e explique no `DESIGN.md`.
- `@media` só com 599.98, 600, 839.98, 840, 1199.98 e 1200.
- Ouro é só conquista. Brasa (`.n10`) é só novidade da edição de 10 anos.
- Topo, barra do celular e rodapé se repetem nos três HTMLs: mudou um, mude os três.
- Não altere estatística por conta própria: mostre a lista antes.

## Ciclo de revisão

Repita até sair limpo:

1. `node ferramentas/tokens.mjs`. Se acusar, rode com `--corrigir` e confira o resultado na tela.
2. `node testes/validar.mjs`.
3. `python3 ferramentas/revisar.py --rapido` durante o trabalho. Use `--tela nome` para uma tela só.
4. Abra as fotos em `revisao/` no celular, no tablet e no computador. Olhe de verdade, não confie só no relatório.
5. Corrija o que achou, sem esperar pedido, e volte ao passo 1.

Antes de publicar, rode `python3 ferramentas/revisar.py` completo (cerca de 6 minutos: 6 larguras, 2 temas).

Se faltar o navegador: `pip install playwright && playwright install chromium`. A variável `CHROME` aponta para um Chrome já instalado.

## O que procurar nas fotos

- Hierarquia: o que chama primeiro é o mais importante?
- Bloco gigante ou espremido no tablet. É a faixa que mais escapa.
- Espaço: itens parentes perto, seções longe.
- Quebra de linha feia em nome, botão, número ou aba.
- Copa e raízes encostando no vizinho.
- Tema claro com o mesmo cuidado do escuro.

## O que a medição acusa e como corrigir

| Aviso | Correção usual |
|---|---|
| transborda, fora da tela | `minmax(0, 1fr)`, `min-width: 0`, refluir a faixa |
| texto cortado, rótulo quebrado | Menos colunas ou menos respiro. Nunca fonte abaixo de 14 |
| texto sobre texto, desenho sobre texto | Dar altura própria ao desenho em vez de posição solta |
| alvo pequeno | `min-height: var(--alvo)` |
| quase alinhado | Mesma grade ou mesmo token nos dois lados |
| opção escondida | Menos respiro no compacto |

Aviso falso se corrige em `ferramentas/medir.js`, com o motivo no comentário. Não silencie um aviso verdadeiro.

## Entrega

Diga em uma linha o resultado da validação e da revisão, o que foi corrigido no caminho e o que mudou em cada faixa. Publique só com zero problema medido e as fotos conferidas.

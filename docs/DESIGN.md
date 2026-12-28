# Design da BDA 10 Anos

## A ideia

O emblema dos 10 anos é um X com copa de folhas e raízes. O letreiro dos MCs tem pontas no topo e losangos no meio das letras. O site usa essas três coisas e quase nada além:

- **Ponta**: todo retrato tem o topo em ponta (`--ponta`). É a assinatura do site.
- **Losango**: marca conquistas e estados no lugar de pílulas e ícones.
- **Copa e raiz**: verde em cima e cobre embaixo, só na abertura e no cartão do campeão.

## Cor

| Papel | Escuro | Claro | Regra |
|---|---|---|---|
| Fundo | `#08130d` | `#f6f9f4` | |
| Texto | `#f1ede3` | `#12241a` | O osso do letreiro oficial |
| Ação (`--accent`) | `#b7e0ac` | `#1d5b38` | Botão principal, item ativo, link |
| Cobre | `#f0a869` | `#c8641f` | O segundo lado de uma comparação |
| Ouro | `#dcb64a` | `#b88a14` | **Só conquista**: campeão, MVP, primeiro lugar |

Moldura do retrato: ouro para lendários e campeões, prata e cobre para a Seletiva de Rua, azul para estreantes. Nenhuma cor solta fora dos tokens de `base.css` (as fileiras da tier list são a exceção, porque são dados do jogo).

## Tipografia

- **Smooch Sans** (800 e 900) em títulos, nomes e números. Condensada, com cantos retos parecidos com os do letreiro.
- **Familjen Grotesk** no resto. Mínimo de 14 px, campos com 16 px.
- As duas ficam no projeto, sem Google Fonts. Só a primeira letra maiúscula.

## O que veio do Taskhub

Tokens de tempo e curva, barra flutuante no celular com o item ativo em pílula, diálogos em folha, gradiente com granulado só no destaque, tema claro e escuro sem piscar, fontes no projeto e estado salvo no aparelho.

## O que não entra

Rótulo em caixa alta acima de título, texto em degradê, pílula em texto parado, cartões iguais em grade, brilho pulsando sem parar, emoji como ícone, contador animado, fade em cada seção, travessão decorativo.

## Movimento

Tudo responde a um toque ou a uma troca de dado. A exceção é a entrada da abertura, uma vez. Só `transform` e `opacity`. Mola só em recompensa: ficha de um lendário e campeão. `prefers-reduced-motion` desliga tudo e a apresentação começa pausada.

## Acessibilidade

- WCAG 2.2 AA conferida com axe nas três páginas, nos dois temas, no computador e no celular.
- Tudo que arrasta também funciona com toque simples e com teclado.
- `/` ou Ctrl/Cmd+K abre a busca. Setas navegam nas listas, fichas, duelos e apresentação. Esc fecha.
- Alvos de 44 px ou mais. Foco sempre visível e devolvido ao fechar um diálogo.
- O radar é decorativo; os mesmos números estão na tabela ao lado.

## Regras de dado que aparecem no design

- Pódio do trio: melhor no centro, segundo à esquerda, terceiro à direita.
- 0 de 0 aparece como "sem disputa", nunca como 0%.
- As estatísticas dizem até qual edição vão.

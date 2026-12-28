# Design da BDA 10 Anos

## A ideia

O emblema dos 10 anos é uma árvore: copa de folhas, tronco em X e raízes. O site usa essa árvore como sistema de conquista. **A arte de cada MC é o tronco e aparece inteira; o emblema cresce em volta dela conforme o que a pessoa ganhou.**

| Nível | Moldura | Enfeite |
|---|---|---|
| Sem marca | Linha fina, cantos com o corte diagonal das letras | Nenhum |
| Estreante | Azul | Selo |
| Seletiva de Rua | Prata e cobre com brilho | Selo |
| Lendário (título de aniversário ou MVP) | Ouro com brilho | Copa, aura, reflexo que segue o mouse |
| Campeão da BDA 10 Anos | Ouro com brilho | Copa, aura, reflexo e **raízes** |

`assets/marca/copa.svg` e `raiz.svg` foram vetorizados do próprio emblema. Na abertura elas usam as cores originais, folha e brasa; no resto do site, ouro. O losango das letras marca conquistas e selos.

## A carta

- Fechada: arte, selo, nome e uma faixa que diz o que acontece ("Ver números e vídeo" ou "Abrir ficha") com seta.
- Aberta: números, aproveitamento e vídeo no próprio lugar. "Abrir os três" mantém o trio seguinte aberto também.
- Lendário abre com queda pesada, tremor, clarão e faíscas. Os outros abrem com queda simples.
- A ficha completa continua existindo, com link próprio.
- Trios e lista dos 48 são duas vistas da mesma seção, para não repetir os MCs em sequência.

## Ambientação

Mata das artes oficiais na abertura, halo verde no alto e cobre embaixo, granulado, vaga-lumes em losango e a luz do palco, que vem da arte do trio selecionado, desfocada. Tudo para fora da tela e com movimento reduzido.

## Cor

| Papel | Escuro | Claro | Regra |
|---|---|---|---|
| Fundo | `#08130d` | `#f6f9f4` | |
| Texto | `#f1ede3` | `#12241a` | O osso do letreiro oficial |
| Ação (`--accent`) | `#b7e0ac` | `#1d5b38` | Botão principal, item ativo, link |
| Cobre | `#f0a869` | `#c8641f` | O segundo lado de uma comparação |
| Ouro | `#dcb64a` | `#b88a14` | **Só conquista**: campeão, MVP, primeiro lugar |

Nenhuma cor solta fora dos tokens de `base.css` (as fileiras da tier list são a exceção, porque são dados do jogo).

## Tipografia

- **Smooch Sans** (800 e 900) em títulos, nomes e números. Condensada, com cantos retos parecidos com os do letreiro.
- **Familjen Grotesk** no resto. Mínimo de 14 px, campos com 16 px.
- As duas ficam no projeto, sem Google Fonts. Só a primeira letra maiúscula.

## O que veio do Taskhub

Tokens de tempo e curva, barra flutuante no celular com o item ativo em pílula, diálogos em folha, gradiente com granulado só no destaque, tema claro e escuro sem piscar, fontes no projeto e estado salvo no aparelho.

## O que não entra

Rótulo em caixa alta acima de título, texto em degradê, pílula em texto parado, brilho em quem não tem conquista, emoji como ícone, contador animado, fade em cada seção, travessão decorativo.

## Movimento

- Resposta a toque: abrir carta, trocar de trio, escolher vencedor.
- Laço contínuo só em três lugares, a pedido do João: ouro e aura dos lendários, abertura e vaga-lumes. Eles usam `transform` e `opacity` e pausam fora da tela.
- Exceção registrada: a carta anima a altura (`grid-template-rows`) para empurrar o conteúdo sem salto.
- `prefers-reduced-motion` desliga tudo, inclusive inclinação, faíscas e prévia de vídeo.

## Acessibilidade

- WCAG 2.2 AA conferida com axe nas três páginas, nos dois temas, no computador e no celular.
- Tudo que arrasta também funciona com toque simples e com teclado.
- `/` ou Ctrl/Cmd+K abre a busca. Setas navegam nas listas, fichas, duelos e apresentação. Esc fecha.
- Alvos de 44 px ou mais. Foco sempre visível e devolvido ao fechar um diálogo.
- O radar é decorativo; os mesmos números estão na tabela ao lado.

## Regras de dado que aparecem no design

- Pódio do trio: melhor no centro, segundo à esquerda, terceiro à direita.
- O que é novo da BDA 10 Anos leva um selo em brasa (`.n10`, "+1") ao lado do total já somado, sempre com a legenda por perto. Ouro continua só para conquista.
- Hall da Fama: abas, líder e lista na mesma grade; painéis com topo e base iguais; números, selos e setas em colunas fixas.
- 0 de 0 aparece como "sem disputa", nunca como 0%.
- As estatísticas dizem até qual edição vão.

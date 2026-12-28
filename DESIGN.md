---
nome: BDA 10 Anos
base: Material 3 (estrutura), com identidade própria
tokens: css/tokens.css
skill: .claude/skills/design-bda10/SKILL.md
---
# Design da BDA 10 Anos

Leia antes de criar ou mudar qualquer página. Os valores moram em `css/tokens.css`; este arquivo explica quando usar cada um.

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

## Base escolhida: Material 3

Comparação feita em 28/12/2026 nas páginas oficiais:

| Guia | O que resolve melhor | Encaixe aqui |
|---|---|---|
| Apple HIG | Apps nas plataformas da Apple | Parcial: o site é web e o público usa vários sistemas |
| **Material 3** | Conteúdo que se adapta do celular ao computador | **Base**: público pelo celular, muita imagem, tokens que viram variáveis de CSS sem framework |
| Fluent 2 | Produtos de trabalho da Microsoft | Fraco: densidade e tom de ferramenta de escritório |
| IBM Carbon | Painéis e tabelas densas | Parcial: bom para números, frio para um evento |

Do Material 3 vêm espaço, faixas de largura, cantos, altura por tom e tamanho de toque. De cada um dos outros entra uma regra:

- **Apple:** mostrar aos poucos (a carta fechada abre os números) e decidir o layout pelo espaço, não pelo aparelho.
- **Carbon:** espaço mostra parentesco. Itens do mesmo grupo ficam perto; seções, longe. Linha divisória só em lista e tabela.
- **Fluent:** ao mudar de faixa, escolher entre reposicionar, redimensionar, refluir, mostrar ou trocar de formato. Nunca só encolher.

**Não vêm do Material:** Roboto, cores dinâmicas, ondas de toque e formatos prontos de componente. Fontes, cores, chanfro, copa e raízes são da marca.

## Espaço e grade

Escala: 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 72 (`--s2` a `--s72`).

| Onde | Token |
|---|---|
| Ícone e texto, selo e número | `--s4` a `--s8` |
| Dentro de uma peça | `--s12` a `--s20` |
| Entre peças do mesmo grupo | `--s16` a `--s24` |
| Entre blocos da seção | `--s32` a `--s48` |
| Entre seções | `--s-secao` (72; 56 até 839 px) |
| Lugar da copa e das raízes | `--copa-vao`, `--raiz-vao` |

| Faixa | Largura | Layout |
|---|---|---|
| Compacto | até 599 | Uma coluna, barra embaixo, destaque primeiro |
| Médio | 600 a 839 | Destaque na linha inteira e o resto em duas colunas |
| Expandido | 840 a 1199 | Menu no topo, pódio em três colunas, abas em 4 x 2 |
| Grande | 1200 ou mais | Conteúdo com até 1240 px, abas em uma linha |

CSS não aceita variável em `@media`. Use só 599.98, 600, 839.98, 840, 1199.98 e 1200.

## Cantos, altura e tamanhos

| Token | Valor | Uso |
|---|---|---|
| `--r-xs` | 4 | Barras de progresso |
| `--r-s` | 8 | Vaga da chave |
| `--r-m` | 12 | Abas, campos |
| `--r-g` | 16 | Vídeo, fileira da tier list |
| `--r-xg` | 28 | Cartões e diálogos |
| `--r-xxg` | 32 | Destaque do campeão |
| `--r-total` | redondo | Botões e barra |

- Arte de MC não usa raio: usa o chanfro `--k`.
- Altura por tom: `--bg`, `--surface`, `--elev`. Sombra só no que flutua (`--sombra-flutua`, `--sombra-arrasta`).
- Alvo: `--alvo` vale 44 px com mouse e 48 px com toque. Botão: `--botao`, 48 px.

## Cor

| Papel | Escuro | Claro | Regra |
|---|---|---|---|
| Fundo | `#08130d` | `#f6f9f4` | |
| Texto | `#f1ede3` | `#12241a` | O osso do letreiro oficial |
| Ação (`--accent`) | `#b7e0ac` | `#1d5b38` | Botão principal, item ativo, link |
| Cobre | `#f0a869` | `#c8641f` | O segundo lado de uma comparação |
| Ouro | `#dcb64a` | `#b88a14` | **Só conquista**: campeão, MVP, primeiro lugar |

Nenhuma cor solta fora de `css/tokens.css` (as fileiras da tier list são a exceção, porque são dados do jogo).

## Tipografia

- **Smooch Sans** (800 e 900) em títulos, nomes e números. **Familjen Grotesk** no resto. As duas ficam no projeto.
- Texto tem três tamanhos: `--f-p` 14 (rótulo e apoio), `--f-m` 16 (corpo), `--f-g` 18 (abertura). Nada abaixo de 14.
- Display fixo para peças: `--d-18` a `--d-64`. Fluido para títulos: `--d-menor`, `--d-nome`, `--d-secao`, `--d-titulo`, `--d-valor`, `--d-campeao`.
- Só a primeira letra maiúscula. Botão e número não quebram linha.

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
- Alvos de 44 px com mouse e 48 px com toque. Foco sempre visível e devolvido ao fechar um diálogo.
- O radar é decorativo; os mesmos números estão na tabela ao lado.

## Regras de dado que aparecem no design

- Pódio do trio: melhor no centro, segundo à esquerda, terceiro à direita.
- O que é novo da BDA 10 Anos leva um selo em brasa (`.n10`, "+1") ao lado do total já somado, sempre com a legenda por perto. Ouro continua só para conquista.
- Hall da Fama: abas, líder e lista na mesma grade; painéis com topo e base iguais; números, selos e setas em colunas fixas.
- Ranking por porcentagem exige amostra: 6 batalhas, 12 rounds de trio ou 5 individuais. O texto da aba diz o mínimo.
- 0 de 0 aparece como "sem disputa", nunca como 0%.

## Fluxo obrigatório

1. Leia este arquivo e veja se o token já existe.
2. Mude o código.
3. `node ferramentas/tokens.mjs` acusa valor solto. `--corrigir` troca pelo token mais próximo.
4. `node testes/validar.mjs` confere dados e chave.
5. `python3 ferramentas/revisar.py` abre o site em 6 larguras e 2 temas, fotografa e mede. `--rapido` durante o trabalho, completo antes de publicar.
6. **Olhe as fotos** em `revisao/index.html`: celular, tablet e computador. A medição não julga hierarquia.
7. Achou problema, corrija e volte ao passo 3. Só publique com zero medido e nada estranho à vista.

O GitHub repete os passos 3 a 5 a cada envio e guarda as fotos na aba Actions.

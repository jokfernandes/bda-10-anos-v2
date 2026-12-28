# BDA 10 Anos

Site fã-feito sobre a Batalha da Aldeia 10 Anos: fichas, estatísticas e vídeos dos 48 MCs, a chave oficial do evento, comparador, tier list e modo batalha. HTML, CSS e JavaScript puros, sem framework e sem etapa de build.

Esta é a segunda versão. A primeira continua em [bda-10-anos](https://github.com/jokfernandes/bda-10-anos).

## Publicar

Settings > Pages > Deploy from a branch > `main` e `/ (root)`. O site abre em `https://jokfernandes.github.io/bda-10-anos-v2/`.

Se o endereço mudar, troque `bda-10-anos-v2` nas tags `canonical` e `og:` das três páginas.

## Onde fica cada coisa

| Arquivo | O que tem |
|---|---|
| `js/dados.js` | Os 16 trios e 48 MCs, um MC por linha. É aqui que as estatísticas mudam |
| `js/evento.js` | Resultado oficial de 29/08/2026: chave, placares, campeão e MVP |
| `js/comum.js` | Busca, ficha do MC, tema e utilitários das três páginas |
| `js/inicio.js` | Trios, elenco, Hall da Fama, comparador e apresentação |
| `js/tierlist.js`, `js/batalha.js` | Os jogos |
| `js/imagem.js` | Imagens para compartilhar (canvas) e arrastar com toque |
| `css/tokens.css` | Fontes, cores, espaços, cantos, sombras, tamanhos e tempos. Mude aqui e o site inteiro muda |
| `css/base.css` | Os componentes comuns das três páginas |
| `DESIGN.md` | As regras de design. Leia antes de mexer em qualquer página |
| `ferramentas/` | Auditor de tokens e revisão visual com fotos |
| `docs/pos-evento.md` | Como a BDA 10 Anos entra nas estatísticas e o que ainda falta |

Topo, barra do celular e rodapé se repetem nas três páginas HTML: ao mudar um, mude nos três.

## Atualizar um MC

1. Edite a linha dele em `js/dados.js`. Estreante usa `null` nos rounds, nunca `0`.
2. Rode `node testes/validar.mjs`.
3. Envie para a `main`. Se a foto for nova, o fluxo **Otimizar fotos** baixa do R2 e gera as versões leves. Para trocar uma foto que já existe, rode o fluxo pela aba Actions com a opção de refazer todas.

## Mudar o visual

1. Leia `DESIGN.md`.
2. `node ferramentas/tokens.mjs` (com `--corrigir` ele troca valores soltos por tokens).
3. `pip install playwright && playwright install chromium`, só na primeira vez.
4. `python3 ferramentas/revisar.py` e abra `revisao/index.html`.

O GitHub faz a mesma revisão a cada envio: aba Actions > **Revisão visual** > arquivo `fotos`.

## Links diretos

- `index.html#mc-neo` abre a ficha do MC
- `index.html#trio-8` abre o trio
- `index.html#mcs` abre a lista dos 48
- `index.html#comparar=neo,kant` ou `#comparar=8,16` abre a comparação
- `batalha.html#oficial` abre a chave oficial
- `index.html?data=2026-08-20` mostra a abertura como era antes do evento, e `?data=2026-08-29` como no dia

## Créditos

Projeto pessoal e não oficial, sem fins comerciais. Os direitos do evento, da marca e da identidade visual pertencem à Batalha da Aldeia. Fontes Smooch Sans e Familjen Grotesk sob a licença OFL (em `assets/fontes`).

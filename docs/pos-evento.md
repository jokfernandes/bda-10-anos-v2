# Estatísticas depois da BDA 10 Anos

Nada desta lista foi aplicado em `js/dados.js`. É a conta do que a edição de 29/08/2026 muda, para o João revisar antes.

Dá para calcular pela chave oficial: participações, títulos, vices, finais e batalhas de trio. **Rounds de trio e individuais não entram**, porque a chave só traz o placar da batalha, sem separar quem rimou cada round. Esses números precisam vir da planilha ou do CSV oficial.

Outros pontos para decidir:

- Os 10 estreantes passam a ter histórico. Eles saem de `null` e a marca "Estreante" pode continuar como registro da edição.
- `campeaoAtual` está em Japa e Bask, campeões da edição de 9 anos. No site aparece como "Campeão BDA 9 Anos".
- Jotapê foi MVP de novo. O campo `mvpLabel` só guarda um rótulo ("MVP BDA 7 Anos"); o de 10 anos vem de `js/evento.js`.
- `maiorCampeaoAniversarios` está só em Neo. Com três títulos cada, Jotapê e Apollo empatam com ele.

| MC | Participações | Títulos | Vices | Finais | Batalhas de trio (ganhas/disputadas) |
|---|---|---|---|---|---|
| Sid | 2 → **3** | 0 | 0 | 0 | 1/3 → **2/5** |
| Gomes | 4 → **5** | 0 | 0 | 0 | 0/4 → **1/6** |
| Tito | 0 → **1** | 0 | 0 | 0 | 0/0 → **1/2** |
| Zap | 0 → **1** | 0 | 0 | 0 | 0/0 → **0/1** |
| Ajota | 3 → **4** | 0 | 0 | 0 | 2/5 → **2/6** |
| Menor | 2 → **3** | 0 | 0 | 0 | 1/3 → **1/4** |
| Devilzinha | 3 → **4** | 0 | 1 | 1 | 3/6 → **3/7** |
| Naia | 0 → **1** | 0 | 0 | 0 | 0/0 → **0/1** |
| Sofia | 0 → **1** | 0 | 0 | 0 | 0/0 → **0/1** |
| Thiago | 7 → **8** | 0 | 4 | 4 | 11/18 → **11/19** |
| Dudu | 4 → **5** | 2 | 1 | 3 | 10/12 → **10/13** |
| Jaya | 4 → **5** | 0 | 1 | 1 | 3/7 → **3/8** |
| MT | 1 → **2** | 0 | 0 | 0 | 0/1 → **2/4** |
| Grafiteh | 2 → **3** | 0 | 0 | 0 | 2/4 → **4/7** |
| Vitu | 2 → **3** | 0 | 0 | 0 | 2/4 → **4/7** |
| Jhony | 7 → **8** | 0 | 0 | 0 | 2/9 → **2/10** |
| Torvi | 0 → **1** | 0 | 0 | 0 | 0/0 → **0/1** |
| Malagueta | 0 → **1** | 0 | 0 | 0 | 0/0 → **0/1** |
| WM | 4 → **5** | 0 | 0 | 0 | 2/6 → **2/7** |
| Valle | 1 → **2** | 0 | 0 | 0 | 1/2 → **1/3** |
| Acuca | 0 → **1** | 0 | 0 | 0 | 0/0 → **0/1** |
| Neo | 5 → **6** | 3 | 0 | 3 | 9/11 → **11/14** |
| Japa | 3 → **4** | 1 | 0 | 1 | 4/6 → **6/9** |
| Levinsk | 6 → **7** | 0 | 0 | 0 | 2/8 → **4/11** |
| Kaemy | 1 → **2** | 0 | 0 | 0 | 1/2 → **1/3** |
| Winnit | 5 → **6** | 0 | 0 | 0 | 0/5 → **0/6** |
| Vinicius ZN | 2 → **3** | 0 | 0 | 0 | 0/2 → **0/3** |
| Jotapê | 4 → **5** | 2 → **3** | 2 | 4 → **5** | 10/12 → **14/16** |
| Apollo | 7 → **8** | 2 → **3** | 0 | 2 → **3** | 9/14 → **13/18** |
| Negrote | 1 → **2** | 0 → **1** | 0 | 0 → **1** | 0/1 → **4/5** |
| Baueb | 0 → **1** | 0 | 0 | 0 | 0/0 → **0/1** |
| Luh do Click | 0 → **1** | 0 | 0 | 0 | 0/0 → **0/1** |
| Mano Ayron | 0 → **1** | 0 | 0 | 0 | 0/0 → **0/1** |
| Araps | 1 → **2** | 1 | 0 | 1 | 3/3 → **4/5** |
| Ravena | 1 → **2** | 0 | 0 | 0 | 0/1 → **1/3** |
| WL BXD | 1 → **2** | 0 | 0 | 0 | 0/1 → **1/3** |
| Bask | 5 → **6** | 1 | 1 | 2 | 9/13 → **10/15** |
| Xamuel | 4 → **5** | 0 | 0 | 0 | 3/7 → **4/9** |
| Brennuz | 2 → **3** | 0 | 0 | 0 | 2/4 → **3/6** |
| Cesar | 2 → **3** | 2 | 0 → **1** | 2 → **3** | 7/7 → **10/11** |
| Big Mike | 7 → **8** | 2 | 1 → **2** | 3 → **4** | 11/16 → **14/20** |
| Barreto | 3 → **4** | 0 | 2 → **3** | 2 → **3** | 5/8 → **8/12** |
| Prado | 4 → **5** | 1 | 0 | 1 | 4/7 → **4/8** |
| Salvador | 1 → **2** | 1 | 0 | 1 | 3/3 → **3/4** |
| Magrão | 4 → **5** | 0 | 0 | 0 | 3/6 → **3/7** |
| Kant | 7 → **8** | 2 | 2 | 4 | 11/16 → **12/18** |
| Tavin | 4 → **5** | 1 | 1 | 2 | 6/9 → **7/11** |
| Tubarão | 3 → **4** | 0 | 0 | 0 | 1/4 → **2/6** |

Fontes da chave: SpaceMoney e figzeira (chave inteira, placares iguais) e RAP DAB (oitavas).

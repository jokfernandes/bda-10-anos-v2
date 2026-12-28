/* Resultado oficial da BDA 10 Anos (29/08/2026, Vale do Anhangabaú).
   Separado de dados.js de propósito: aqui é o que aconteceu no evento, lá são as estatísticas da planilha.
   Os números são a posição do trio em DATA (0 = Primeiro Trio). Formato: [trio A, trio B, rounds A, rounds B].
   Conferido em SpaceMoney e figzeira (chave inteira) e RAP DAB (oitavas). */
const EVENTO = {
  data: '2026-08-29',
  local: 'Vale do Anhangabaú, São Paulo',
  campeao: 9,
  vice: 13,
  mvp: 'jotape',
  chave: {
    oitavas: [[4, 3, 3, 0], [12, 10, 3, 2], [13, 1, 3, 1], [15, 8, 3, 1], [9, 2, 3, 0], [11, 6, 3, 0], [0, 14, 3, 2], [7, 5, 3, 0]],
    quartas: [[4, 12, 3, 2], [13, 15, 3, 1], [9, 11, 3, 0], [7, 0, 3, 2]],
    semi: [[13, 4, 3, 0], [9, 7, 3, 0]],
    final: [[9, 13, 3, 2]]
  }
};
const FASES = [['oitavas', 'Oitavas'], ['quartas', 'Quartas'], ['semi', 'Semifinal'], ['final', 'Final']];

/* Soma a BDA 10 Anos nas estatísticas da planilha e guarda em m.d10 quanto de cada número é novo.
   dados.js continua igual à planilha (até a edição de 9 anos), então dá para comparar os dois a qualquer hora.
   Rounds não entram: a chave traz o placar da batalha, não quem rimou cada round.
   QUANDO A PLANILHA JÁ INCLUIR A EDIÇÃO DE 10 ANOS, mude somarNoSite para false. O selo continua, sem somar de novo. */
EVENTO.somarNoSite = true;
function somarEvento(dados, ev) {
  const b = dados.map(() => [0, 0]);
  Object.values(ev.chave).flat().forEach(([v, p]) => { b[v][0]++; b[v][1]++; b[p][1]++; });
  dados.forEach((t, i) => t.mcs.forEach((m) => {
    if (m.d10) return;
    const d = { participacoesAniv: 1, titulosAniv: +(i === ev.campeao), vicesAniv: +(i === ev.vice), finaisAniv: +(i === ev.campeao || i === ev.vice), batalhasTrioGanhos: b[i][0], batalhasTrioDisp: b[i][1] };
    if (ev.somarNoSite) {
      Object.keys(d).forEach((k) => { m[k] = (m[k] || 0) + d[k]; });
      m.aproveitBatalhasTrio = m.batalhasTrioGanhos / m.batalhasTrioDisp;
    }
    m.d10 = d;
  }));
  return dados;
}

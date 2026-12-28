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
  },
  /* Rounds individuais, na mesma ordem da chave: [quem venceu, quem perdeu]. Lista do João, 27/12/2026.
     Os dois rounds de trio de cada batalha saem da conta: placar menos os x1. */
  x1: {
    oitavas: [
      [['mt', 'thiago']],
      [['brennuz', 'luh-do-click'], ['baueb', 'xamuel'], ['mano-ayron', 'bask']],
      [['barreto', 'ajota'], ['menor', 'cesar']],
      [['vinicius-zn', 'tavin'], ['tubarao', 'winnit']],
      [['jotape', 'devilzinha']],
      [['araps', 'valle']],
      [['salvador', 'gomes'], ['sid', 'prado'], ['tito', 'magrao']],
      [['japa', 'jhony']]
    ],
    quartas: [
      [['grafiteh', 'brennuz'], ['vitu', 'bask'], ['mt', 'xamuel']],
      [['barreto', 'tavin'], ['big-mike', 'tubarao']],
      [['jotape', 'wl-bxd']],
      [['tito', 'neo'], ['japa', 'sid'], ['levinsk', 'gomes']]
    ],
    semi: [[['barreto', 'vitu']], [['apollo', 'neo']]],
    final: [[['jotape', 'cesar'], ['barreto', 'apollo'], ['big-mike', 'negrote']]]
  }
};
const FASES = [['oitavas', 'Oitavas'], ['quartas', 'Quartas'], ['semi', 'Semifinal'], ['final', 'Final']];

/* Soma a BDA 10 Anos nas estatísticas da planilha e guarda em m.d10 quanto de cada número é novo.
   dados.js continua igual à planilha (até a edição de 9 anos), então dá para comparar os dois a qualquer hora.
   Round de trio conta para os três do trio; round individual, só para quem rimou.
   QUANDO A PLANILHA JÁ INCLUIR A EDIÇÃO DE 10 ANOS, mude somarNoSite para false. O selo continua, sem somar de novo. */
EVENTO.somarNoSite = true;
function somarEvento(dados, ev) {
  const b = dados.map(() => [0, 0]), r = dados.map(() => [0, 0]), ind = {};
  const conta = (s, venceu) => { ind[s] = ind[s] || [0, 0]; ind[s][0] += venceu; ind[s][1]++; };
  Object.entries(ev.chave).forEach(([f, jogos]) => jogos.forEach(([v, p, rv, rp], k) => {
    b[v][0]++; b[v][1]++; b[p][1]++;
    const x1 = ev.x1[f][k], doVencedor = x1.filter(([g]) => dados[v].mcs.some((m) => m.slug === g)).length;
    r[v][0] += rv - doVencedor; r[p][0] += rp - (x1.length - doVencedor);
    [v, p].forEach((t) => { r[t][1] += rv + rp - x1.length; });
    x1.forEach(([g, q]) => { conta(g, 1); conta(q, 0); });
  }));
  dados.forEach((t, i) => t.mcs.forEach((m) => {
    if (m.d10) return;
    const d = { participacoesAniv: 1, titulosAniv: +(i === ev.campeao), vicesAniv: +(i === ev.vice), finaisAniv: +(i === ev.campeao || i === ev.vice), batalhasTrioGanhos: b[i][0], batalhasTrioDisp: b[i][1],
      roundsTrioGanhos: r[i][0], roundsTrioDisp: r[i][1], roundsIndGanhos: (ind[m.slug] || [0])[0], roundsIndDisp: (ind[m.slug] || [0, 0])[1] };
    if (ev.somarNoSite) {
      Object.keys(d).forEach((k) => { m[k] = (m[k] || 0) + d[k]; });
      m.aproveitBatalhasTrio = m.batalhasTrioGanhos / m.batalhasTrioDisp;
      m.aproveitTrio = m.roundsTrioGanhos / m.roundsTrioDisp;
      m.aproveitInd = m.roundsIndDisp ? m.roundsIndGanhos / m.roundsIndDisp : null;
    }
    m.d10 = d;
  }));
  return dados;
}

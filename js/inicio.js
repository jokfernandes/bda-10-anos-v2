/* Página inicial: abertura, trios, elenco, Hall da Fama, comparador e apresentação. */
'use strict';

/* ---------- Abertura: antes, no dia e depois do evento ----------
   Para ver os outros estados: index.html?data=2026-08-20 ou ?data=2026-08-29 */
(function abertura() {
  $('#ab-imagem').innerHTML = retrato(DATA[EVENTO.campeao], { alt: 'Arte oficial do trio Apollo, Jotapê e Negrote', grande: true, ansioso: true });
  const sim = new URLSearchParams(location.search).get('data');
  const agora = sim ? new Date(sim + 'T12:00:00') : new Date();
  const [a, m, d] = EVENTO.data.split('-').map(Number);
  const ini = new Date(a, m - 1, d), fim = new Date(a, m - 1, d + 1);
  if (agora >= fim || isNaN(agora)) return; /* o HTML já traz o estado final */
  const dias = Math.ceil((ini - agora) / 864e5), hoje = agora >= ini;
  $('#ab-titulo').textContent = hoje ? 'É hoje: 16 trios disputam o título dos 10 anos' : '16 trios, 48 MCs e um título em jogo';
  $('#ab-texto').textContent = `${hoje ? 'A partir de agora' : dias === 1 ? 'Falta 1 dia' : `Faltam ${dias} dias`}, no Vale do Anhangabaú. Conheça os MCs, compare os números e monte a chave do seu jeito.`;
  $('#ab-chave').textContent = 'Montar a chave'; $('#ab-chave').href = 'batalha.html#chave';
  $('#ab-imagem').innerHTML = '<img class="emblema" src="assets/marca/emblema.webp" width="480" height="580" alt="Emblema da BDA 10 Anos: um X com copa de folhas e raízes">';
})();

/* ---------- Trios ---------- */
const Trios = (() => {
  const abas = $('#trios-lista'), palco = $('#palco');
  let atual = 0;
  abas.innerHTML = DATA.map((t, i) => `<button type="button" role="tab" id="aba-${i}" aria-controls="palco" data-i="${i}"><span class="num">${i + 1}</span><img src="${esc(foto(t))}" alt="" loading="lazy" width="960" height="769"><span>${esc(nomesTrio(t))}</span>${i === EVENTO.campeao ? '<i class="losango m-ouro" aria-hidden="true"></i><b class="so-leitor">, campeão</b>' : ''}</button>`).join('');
  setasEmGrupo(abas, 'button');
  abas.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) mostrar(+b.dataset.i, true); });

  function radar(ms) {
    const eixos = [['Batalhas', (m) => m.aproveitBatalhasTrio || 0], ['Rounds de trio', (m) => m.aproveitTrio || 0], ['Individuais', (m) => m.aproveitInd || 0], ['Participações', (m) => m.participacoesAniv || 0], ['Títulos', (m) => m.titulosAniv || 0]];
    const max = eixos.map(([, f], i) => i < 3 ? 1 : Math.max(1, ...ms.map(f)));
    const p = (i, r) => { const a = Math.PI * 2 * i / 5 - Math.PI / 2; return [(150 + Math.cos(a) * 100 * r).toFixed(1), (128 + Math.sin(a) * 100 * r).toFixed(1)]; };
    const pol = (f) => eixos.map((_, i) => p(i, f(i)).join()).join(' ');
    const anc = ['middle', 'start', 'middle', 'middle', 'end'];
    return `<svg class="radar-svg" viewBox="-36 0 372 250" aria-hidden="true">${[.25, .5, .75, 1].map((r) => `<polygon points="${pol(() => r)}" fill="none" stroke="var(--borda)"/>`).join('')}
      ${eixos.map(([n], i) => { const [x, y] = p(i, 1), [lx, ly] = p(i, 1.13); return `<line x1="150" y1="128" x2="${x}" y2="${y}" stroke="var(--borda)"/><text x="${lx}" y="${+ly + (i === 2 || i === 3 ? 8 : 3)}" text-anchor="${anc[i]}">${n}</text>`; }).join('')}
      ${ms.map((m, k) => `<polygon class="serie-${k + 1}" points="${pol((i) => eixos[i][1](m) / max[i])}" fill="var(--c)" fill-opacity=".13" stroke="var(--c)" stroke-width="2.5" stroke-linejoin="round"/>`).join('')}</svg>`;
  }
  function placar(ms) {
    const linhas = [['Participações', (m) => m.participacoesAniv || 0], ['Títulos', (m) => m.titulosAniv || 0], ['Vices', (m) => m.vicesAniv || 0], ['Batalhas de trio', (m) => m.batalhasTrioDisp || 0],
      ['Aproveitamento em batalhas', (m) => taxa(m.batalhasTrioGanhos, m.batalhasTrioDisp), pct], ['Aproveitamento em rounds de trio', (m) => taxa(m.roundsTrioGanhos, m.roundsTrioDisp), pct], ['Aproveitamento individual', (m) => taxa(m.roundsIndGanhos, m.roundsIndDisp), pct]];
    return `<table class="placar num"><caption class="so-leitor">Números de cada MC do trio em edições de aniversário</caption><thead><tr><th scope="col"><span class="so-leitor">Número</span></th>${ms.map((m, k) => `<th scope="col" class="serie-${k + 1}">${esc(m.nome)}<i></i></th>`).join('')}</tr></thead><tbody>${linhas.map(([n, f, fmt = String]) => {
      const v = ms.map(f), mx = Math.max(...v.map((x) => x || 0));
      return `<tr><th scope="row">${n}</th>${v.map((x) => `<td class="${mx && x === mx ? 'melhor' : ''}">${fmt(x)}</td>`).join('')}</tr>`;
    }).join('')}</tbody></table>`;
  }
  function mostrar(i, porAcao) {
    atual = i;
    const t = DATA[i], ms = podio(t.mcs), c = campanha(i);
    const b = somaTrio(t, 'batalhasTrioGanhos', 'batalhasTrioDisp'), r = somaTrio(t, 'roundsTrioGanhos', 'roundsTrioDisp'), n = somaTrio(t, 'roundsIndGanhos', 'roundsIndDisp');
    const vs = [taxa(...r), taxa(...n)].filter((v) => v != null), media = vs.length ? vs.reduce((x, y) => x + y, 0) / vs.length : 0;
    const selo = media >= .65 ? 'Trio dominante' : media >= .45 ? 'Trio em ascensão' : '';
    const aberto = $('details', palco) && $('details', palco).open;
    $$('button', abas).forEach((x, k) => { x.setAttribute('aria-selected', k === i); x.tabIndex = k === i ? 0 : -1; });
    palco.setAttribute('aria-labelledby', 'aba-' + i);
    palco.innerHTML = `<div class="palco-topo"><div><h3>${esc(nomesTrio(t))}</h3><p class="${c.campeao ? 'campeao' : ''}"><b>${c.titulo}.</b> ${esc(c.texto)}</p></div>
        <div class="palco-passo"><button class="icone" type="button" data-p="-1" aria-label="Trio anterior">${I.ant}</button><button class="icone" type="button" data-p="1" aria-label="Próximo trio">${I.prox}</button></div></div>
      <div class="podio">${ms.map((m) => `<a class="mc" href="#mc-${m.slug}">${retrato(m, { ansioso: porAcao })}<span class="mc-texto"><strong>${esc(m.nome)}</strong><span class="uf">${UF[m.estado]}</span>${marcas(m, 2)}</span></a>`).join('')}</div>
      ${b[1] ? `<div class="palco-medidas">${medida('Batalhas de trio', ...b, 'somadas')}${medida('Rounds de trio', ...r, 'somados')}${medida('Rounds individuais', ...n, 'somados')}</div>${selo ? `<p class="selo"><i class="losango" aria-hidden="true"></i>${selo}</p>` : ''}
      <details class="radar" ${aberto ? 'open' : ''}><summary>Radar e placar do trio</summary><div class="radar-grade">${radar(ms)}${placar(ms)}</div></details>`
      : '<p class="palco-medidas nota" style="display:block">Os três estrearam na edição de 10 anos, então ainda não há histórico de batalhas para somar.</p>'}`;
    if (porAcao) {
      palco.classList.remove('troca'); void palco.offsetWidth; palco.classList.add('troca');
      const aba = $('#aba-' + i); if (matchMedia('(max-width: 960px)').matches) abas.scrollTo({ left: aba.offsetLeft - 24, behavior: calmo() ? 'auto' : 'smooth' });
      history.replaceState(null, '', '#trio-' + (i + 1));
    }
  }
  palco.addEventListener('click', (e) => { const p = e.target.closest('[data-p]'); if (!p) return; mostrar((atual + +p.dataset.p + 16) % 16, true); $(`[data-p="${p.dataset.p}"]`, palco).focus(); });
  mostrar(EVENTO.campeao);
  abas.scrollLeft = $('#aba-' + EVENTO.campeao).offsetLeft - 24;
  return { mostrar, get atual() { return atual; } };
})();

/* ---------- Os 48 MCs ---------- */
(function elenco() {
  const grade = $('#elenco-grade'), uf = $('#f-uf'), ordem = $('#f-ordem'), tags = $('#elenco-tags'), mais = $('#elenco-mais');
  const T = { ouro: (m) => lendario(m) || m.iTrio === EVENTO.campeao, estreia: (m) => m.estreante, rua: (m) => m.seletivaRua };
  const O = { trio: [null], nome: [null], titulos: [(m) => m.titulosAniv || 0, (v) => plural(v, 'título', 'títulos')], participacoes: [(m) => m.participacoesAniv || 0, (v) => plural(v, 'participação', 'participações')], batalhas: [(m) => taxa(m.batalhasTrioGanhos, m.batalhasTrioDisp), (v) => v == null ? 'sem disputa' : pct(v) + ' das batalhas'], semanal: [(m) => (m.cardStats || {}).campeaoBDA || 0, (v) => plural(v, 'título semanal', 'títulos semanais')] };
  uf.insertAdjacentHTML('beforeend', [...new Set(MCS.map((m) => m.estado))].sort((a, b) => UF[a].localeCompare(UF[b])).map((s) => `<option value="${s}">${UF[s]} (${MCS.filter((m) => m.estado === s).length})</option>`).join(''));
  let tag = '', tudo = false;
  function pintar() {
    const [f, fmt] = O[ordem.value];
    let l = MCS.filter((m) => (!tag || T[tag](m)) && (!uf.value || m.estado === uf.value));
    if (ordem.value === 'nome') l.sort((a, b) => a.nome.localeCompare(b.nome)); else if (f) l.sort((a, b) => (f(b) ?? -1) - (f(a) ?? -1));
    const corte = !tudo && !tag && !uf.value && l.length > 18, n = l.length;
    if (corte) l = l.slice(0, 18);
    grade.innerHTML = l.map((m) => `<li><a class="mc" href="#mc-${m.slug}">${retrato(m)}<strong>${esc(m.nome)}</strong><span class="uf">${f ? fmt(f(m)) : UF[m.estado]}</span>${f ? '' : marcas(m, 1)}</a></li>`).join('') || '<li class="vazio" style="grid-column:1/-1">Nenhum MC com esses filtros.<br><button type="button" class="btn" id="elenco-limpa">Limpar filtros</button></li>';
    mais.parentNode.hidden = !corte;
    $('#elenco-status').textContent = plural(n, 'MC encontrado', 'MCs encontrados');
    $$('button', tags).forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === tag));
  }
  tags.onclick = (e) => { const b = e.target.closest('button'); if (b) { tag = tag === b.dataset.t ? '' : b.dataset.t; pintar(); } };
  uf.onchange = ordem.onchange = pintar;
  grade.addEventListener('click', (e) => { if (e.target.id === 'elenco-limpa') { tag = ''; uf.value = ''; pintar(); uf.focus(); } });
  mais.onclick = () => { tudo = true; pintar(); $$('a', grade)[18].focus(); };
  pintar();
})();

/* ---------- Hall da Fama: oito rankings, mesmos critérios de desempate de sempre ---------- */
(function fama() {
  const z = (v) => v || 0, rounds = (m) => z(m.roundsTrioDisp) + z(m.roundsIndDisp);
  const por = (...fs) => (a, b) => { for (const f of fs) { const d = z(f(b)) - z(f(a)); if (d) return d; } return 0; };
  const frac = (g, d) => (m) => `<small class="num">${m[g]} de ${m[d]}</small>`;
  const R = [
    ['Mais títulos', 'Títulos em edições de aniversário.', (m) => m.titulosAniv != null, por((m) => m.titulosAniv, (m) => m.participacoesAniv, rounds), (m) => m.titulosAniv],
    ['Mais participações', 'Edições de aniversário disputadas.', (m) => m.participacoesAniv != null, por((m) => m.participacoesAniv, (m) => m.titulosAniv, rounds), (m) => m.participacoesAniv],
    ['Mais finais', 'Finais de aniversário, com título ou sem.', (m) => m.finaisAniv > 0, por((m) => m.finaisAniv, (m) => m.titulosAniv, (m) => m.vicesAniv), (m) => m.finaisAniv],
    ['Mais vices', 'Finais de aniversário sem o título.', (m) => m.vicesAniv > 0, por((m) => m.vicesAniv, (m) => m.finaisAniv, (m) => m.titulosAniv), (m) => m.vicesAniv],
    ['Mais batalhas de trio', 'Batalhas de trio disputadas em aniversários.', (m) => m.batalhasTrioDisp != null, por((m) => m.batalhasTrioDisp, (m) => m.batalhasTrioGanhos, (m) => m.aproveitBatalhasTrio), (m) => m.batalhasTrioDisp, (m) => `<small>${plural(m.batalhasTrioGanhos, 'vitória', 'vitórias')}</small>`],
    ['Aproveitamento em batalhas', 'Batalhas de trio vencidas sobre disputadas.', (m) => m.batalhasTrioDisp > 0, por((m) => m.aproveitBatalhasTrio, (m) => m.batalhasTrioDisp, (m) => m.batalhasTrioGanhos), (m) => pct(m.aproveitBatalhasTrio), frac('batalhasTrioGanhos', 'batalhasTrioDisp')],
    ['Aproveitamento em rounds de trio', 'Rounds de trio vencidos sobre disputados.', (m) => m.roundsTrioDisp > 0, por((m) => m.aproveitTrio, (m) => m.roundsTrioDisp, (m) => m.roundsTrioGanhos), (m) => pct(m.aproveitTrio), frac('roundsTrioGanhos', 'roundsTrioDisp')],
    ['Aproveitamento individual', 'Rounds individuais vencidos sobre disputados.', (m) => m.roundsIndDisp > 0, por((m) => m.aproveitInd, (m) => m.roundsIndDisp, (m) => m.roundsIndGanhos), (m) => pct(m.aproveitInd), frac('roundsIndGanhos', 'roundsIndDisp')]
  ];
  const abas = $('#fama-abas'), corpo = $('#fama-corpo');
  abas.innerHTML = R.map(([n], i) => `<button type="button" role="tab" id="fama-${i}" aria-controls="fama-corpo">${n}</button>`).join('');
  setasEmGrupo(abas, 'button');
  function mostrar(i, acao) {
    const [, sub, filtro, ord, val, extra = () => ''] = R[i], [p, ...resto] = MCS.filter(filtro).sort(ord).slice(0, 10);
    $$('button', abas).forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    corpo.setAttribute('aria-labelledby', 'fama-' + i);
    corpo.innerHTML = `<p class="fama-topo">${sub} Números até a edição de 9 anos.</p>
      <div class="primeiro"><a class="mc" href="#mc-${p.slug}">${retrato(p, { ansioso: acao, grande: true })}<span class="primeiro-linha"><span><strong>${esc(p.nome)}</strong><span class="uf">${UF[p.estado]}</span></span><span style="text-align:right"><span class="valor">${val(p)}</span>${extra(p)}</span></span></a></div>
      <ol class="fama-lista" start="2">${resto.map((m, k) => `<li><a href="#mc-${m.slug}"><span class="pos num">${k + 2}</span>${retrato(m)}<strong>${esc(m.nome)}</strong><span class="v">${val(m)}${extra(m)}</span></a></li>`).join('')}</ol>`;
    if (acao && matchMedia('(max-width: 960px)').matches) { const b = $('#fama-' + i); abas.scrollTo({ left: b.offsetLeft - 24, behavior: calmo() ? 'auto' : 'smooth' }); }
  }
  abas.onclick = (e) => { const b = e.target.closest('button'); if (b) mostrar(+b.id.slice(5), true); };
  mostrar(0);
})();

/* ---------- Comparar ---------- */
const Comparar = (() => {
  const cx = $('#cara'), modos = $('#comparar-modo');
  let modo = 'mc', par = [null, null], girando = false;
  const chave = (x) => x.mcs ? String(DATA.indexOf(x) + 1) : x.slug;
  const nome = (x) => x.mcs ? nomesTrio(x) : x.nome;
  const cs = (k) => (m) => (m.cardStats || {})[k];
  const soma = (t, f) => t.mcs.reduce((a, m) => a + (f(m) || 0), 0);
  function linhas(A, B) {
    const L = [['Participações', (m) => m.participacoesAniv], ['Títulos de aniversário', (m) => m.titulosAniv], ['Finais', (m) => m.finaisAniv], ['Batalhas de trio vencidas', (m) => m.batalhasTrioGanhos], ['Aproveitamento em batalhas', 'batalhasTrioGanhos', 'batalhasTrioDisp'], ['Rounds de trio vencidos', (m) => m.roundsTrioGanhos], ['Aproveitamento em rounds de trio', 'roundsTrioGanhos', 'roundsTrioDisp'], ['Rounds individuais vencidos', (m) => m.roundsIndGanhos], ['Aproveitamento individual', 'roundsIndGanhos', 'roundsIndDisp'], ['Participações na semanal', cs('participacoesGerais')], ['Títulos na semanal', cs('campeaoBDA')]];
    return L.map(([n, f, d]) => {
      const v = [A, B].map((x) => d ? (x.mcs ? taxa(...somaTrio(x, f, d)) : taxa(x[f], x[d])) : x.mcs ? soma(x, f) : f(x) || 0);
      const mx = d ? 1 : Math.max(1, ...v), t = (x) => d ? pct(x) : x;
      return `<div class="duelo"><b class="${v[0] >= v[1] && v[0] ? 'vence' : ''}">${t(v[0])}</b><span>${n}</span><b class="${v[1] >= v[0] && v[1] ? 'vence' : ''}">${t(v[1])}</b><div aria-hidden="true"><i style="--v:${(v[0] || 0) / mx}"></i><i style="--v:${(v[1] || 0) / mx}"></i></div></div>`;
    }).join('');
  }
  const lado = (x, i) => x ? `<div class="lado ${'ab'[i]} ${x.mcs ? 'trio-lado' : ''}">${x.mcs ? retrato(x, { ansioso: true }) : `<a class="mc" href="#mc-${x.slug}" aria-label="Abrir ficha de ${esc(x.nome)}">${retrato(x, { ansioso: true })}</a>`}<strong>${esc(nome(x))}</strong><button type="button" class="btn escolhe" data-lado="${i}">Trocar</button></div>`
    : `<button type="button" class="lado-vazio" data-lado="${i}">Escolher ${i ? 'o segundo' : 'o primeiro'} ${modo === 'mc' ? 'MC' : 'trio'}</button>`;
  function pintar(semLink) {
    const [A, B] = par;
    cx.innerHTML = lado(A, 0) + (A && B ? `<div class="duelos num">${linhas(A, B)}</div>` : `<p class="cara-dica">Os números aparecem aqui quando os dois lados estiverem escolhidos.</p>`) + lado(B, 1);
    $$('button', modos).forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === modo));
    $('#comparar-link').hidden = !(A && B);
    if (!semLink && A && B) history.replaceState(null, '', `#comparar=${chave(A)},${chave(B)}`);
  }
  cx.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lado]'); if (!b || girando) return;
    const i = +b.dataset.lado;
    Busca.abrir({ modo, pergunta: modo === 'mc' ? 'Nome do MC ou estado' : 'Nome de alguém do trio', aoEscolher(x) { if (par[1 - i] === x) par[1 - i] = par[i]; par[i] = x; pintar(); const f = $(`[data-lado="${i}"]`, cx); setTimeout(() => f.focus()); } });
  });
  modos.onclick = (e) => { const b = e.target.closest('button'); if (b && b.dataset.m !== modo && !girando) { modo = b.dataset.m; par = [null, null]; pintar(); } };
  $('#comparar-link').onclick = () => copiar(location.href);
  $('#comparar-sorte').onclick = () => {
    if (girando) return;
    const base = modo === 'mc' ? MCS : DATA, fim = embaralhar(base).slice(0, 2);
    if (calmo()) { par = fim; pintar(); return; }
    girando = true; let n = 0;
    const gira = () => { n++; const acabou = n > 9; par = acabou ? fim : embaralhar(base).slice(0, 2); pintar(!acabou); if (acabou) { girando = false; avisar(`Sorteado: ${nome(fim[0])} contra ${nome(fim[1])}`); } else setTimeout(gira, 60 + n * n * 3); };
    gira();
  };
  par = ['jotape', 'cesar'].map(mcPorSlug); pintar(true); /* começa com um duelo da final */
  return { abrir(txt) {
    const [a, b] = txt.split(','), acha = (s) => !s ? null : /^\d+$/.test(s) ? DATA[s - 1] : mcPorSlug(s);
    const A = acha(a), B = acha(b); if (!A) return;
    modo = A.mcs ? 'trio' : 'mc'; par = [A, B && !!B.mcs === !!A.mcs && B !== A ? B : null]; pintar(true);
  } };
})();

/* ---------- Endereços: #trio-8, #comparar=neo,kant ---------- */
function rota() {
  const h = decodeURIComponent(location.hash.slice(1));
  let alvo = null;
  if (/^trio-\d+$/.test(h) && DATA[h.slice(5) - 1]) { Trios.mostrar(h.slice(5) - 1); alvo = 'trios'; }
  else if (h.startsWith('comparar=')) { Comparar.abrir(h.slice(9)); alvo = 'comparar'; }
  if (alvo) requestAnimationFrame(() => document.getElementById(alvo).scrollIntoView());
  if (h.startsWith('mc-')) rotaMC();
}
addEventListener('hashchange', rota); rota();
/* a ficha usa links index.html#...; aqui dentro eles não precisam recarregar a página */
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="index.html#"]'); if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); const h = a.getAttribute('href').slice(10); setTimeout(() => { if (location.hash === h) rota(); else location.hash = h; }); } });

/* menu acompanha a seção que está na tela */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) $$('.topo nav a, .barra a').forEach((a) => a.getAttribute('href') === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }), { rootMargin: '-45% 0px -50%' });
  $$('#inicio, #trios, #mcs, #fama, #comparar, #jogar').forEach((s) => io.observe(s));
}

/* ---------- Apresentação em tela cheia ---------- */
(function apresentacao() {
  const d = $('#apresenta'), cx = $('.apresenta-palco', d), barra = $('.trilho i', d), pausa = $('[data-pausa]', d);
  let i = 0, vez = 0, tempo = 0, parado = false, raf = 0, antes = 0;
  const cel = () => matchMedia('(max-width: 640px)').matches, dura = () => cel() ? 4500 : 10000;
  function pintar() {
    const ms = podio(DATA[i].mcs);
    $('h2', d).textContent = nomesTrio(DATA[i]);
    $('[data-conta]', d).textContent = `Trio ${i + 1} de 16`;
    cx.innerHTML = ms.map((m, k) => `<div class="apresenta-mc ${k === vez ? 'vez' : ''}">${retrato(m, { grande: true, ansioso: true })}<strong>${esc(m.nome)}</strong><p>${UF[m.estado]}. ${m.iTrio === EVENTO.campeao ? 'Campeão BDA 10 Anos' : m.estreante ? 'Estreante' : `${plural(m.participacoesAniv, 'participação', 'participações')}, ${plural(m.titulosAniv, 'título', 'títulos')}`}</p></div>`).join('');
    tempo = 0;
  }
  function anda(n) { if (cel()) { vez += n; if (vez > 2) { vez = 0; i++; } if (vez < 0) { vez = 2; i--; } } else i += n; i = (i + 16) % 16; pintar(); }
  function quadro(t) { if (!d.open) return; if (!parado) { tempo += Math.min(100, t - antes); if (tempo >= dura()) anda(1); } antes = t; barra.style.setProperty('--v', Math.min(1, tempo / dura())); raf = requestAnimationFrame(quadro); }
  function pausar(v) { parado = v; pausa.textContent = v ? 'Continuar' : 'Pausar'; }
  $$('[data-apresentar]').forEach((b) => b.onclick = () => {
    i = Trios.atual; vez = 0; pausar(calmo()); pintar(); abrirDialogo(d);
    if (d.requestFullscreen) d.requestFullscreen().catch(() => {});
    antes = performance.now(); raf = requestAnimationFrame(quadro);
  });
  d.addEventListener('close', () => { cancelAnimationFrame(raf); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && d.open) d.close(); });
  d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) anda(+b.dataset.p); else if ('pausa' in b.dataset) pausar(!parado); else d.close(); });
  d.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') anda(1); if (e.key === 'ArrowLeft') anda(-1); if (e.key === ' ' && e.target.nodeName !== 'BUTTON') { e.preventDefault(); pausar(!parado); } });
})();

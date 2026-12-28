/* Batalha: duelos em sequência, chave dos 16 trios para montar e chave oficial. */
'use strict';
const nomeDe = (x) => x.mcs ? nomesTrio(x) : x.nome;

/* ---------- Abas: #duelos, #chave, #oficial ---------- */
(function abas() {
  const bs = $$('#abas button');
  function abrir(n, foco) {
    if (!bs.some((b) => b.dataset.a === n)) n = 'duelos';
    bs.forEach((b) => { const on = b.dataset.a === n; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && foco) b.focus(); $('#' + b.getAttribute('aria-controls')).hidden = !on; });
    document.body.classList.toggle('em-jogo', n === 'duelos' && !$('#d-arena').hidden);
  }
  $('#abas').onclick = (e) => { const b = e.target.closest('button'); if (b) { history.replaceState(null, '', '#' + b.dataset.a); abrir(b.dataset.a); } };
  setasEmGrupo($('#abas'), 'button');
  const rota = () => { const h = location.hash.slice(1); if (!h.startsWith('mc-')) abrir(h); };
  addEventListener('hashchange', rota); rota();
})();

/* ---------- Duelos ---------- */
(function duelos() {
  const leque = (l) => `<span class="leque">${l.map((x) => retrato(x, { ansioso: true })).join('')}</span>`;
  $('#d-escolhas').innerHTML = `<button type="button" data-m="mc">${leque(['kant', 'neo', 'jotape', 'cesar'].map(mcPorSlug))}<div><strong>Batalha dos 48 MCs</strong><span>47 confrontos, do sorteio ao título.</span></div></button>
    <button type="button" data-m="trio">${leque([13, 9, 7].map((i) => DATA[i]))}<div><strong>Batalha dos 16 trios</strong><span>15 confrontos, para uma partida rápida.</span></div></button>`;
  const telas = { inicio: $('#d-inicio'), arena: $('#d-arena'), fim: $('#d-fim') };
  const mostra = (n) => Object.entries(telas).forEach(([k, el]) => { el.hidden = k !== n; if (k === 'arena') document.body.classList.toggle('em-jogo', k === n); });
  let modo = 'mc', j = null, historico = [], travado = false;
  const base = () => modo === 'mc' ? MCS : DATA;
  const de = (i) => base()[i];
  /* Com 48 MCs, 32 abrem a primeira fase e 16 entram direto na segunda, cada um contra um vencedor. */
  function comecar() {
    const ids = embaralhar(base().map((_, i) => i));
    let p2 = 1; while (p2 * 2 <= ids.length) p2 *= 2;
    const n = (ids.length - p2) * 2, abre = n ? ids.slice(0, n) : ids, espera = n ? ids.slice(n) : [];
    j = { modo, fase: abre, espera, vencedores: [], k: 0, feitos: 0, total: ids.length - 1, fora: [], venceu: {} };
    historico = []; mostra('arena'); pintar(); $('#d-arena h2').focus({ preventScroll: true }); scrollTo({ top: 0 });
  }
  const nomeFase = () => { const n = j.fase.length + j.espera.length; return j.espera.length ? 'Primeira fase' : ({ 2: 'Final', 4: 'Semifinal', 8: 'Quartas de final', 16: 'Oitavas de final', 32: 'Segunda fase' }[n] || 'Primeira fase'); };
  function pintar() {
    const [a, b] = [j.fase[j.k * 2], j.fase[j.k * 2 + 1]], jogos = j.fase.length / 2;
    $('#d-arena h2').textContent = nomeFase();
    $('#d-conta').textContent = jogos > 1 ? `Confronto ${j.k + 1} de ${jogos}` : 'Quem fica com o título?';
    $('#d-barra').style.setProperty('--v', j.feitos / j.total);
    $('#d-volta').disabled = !historico.length;
    $('#d-lados').innerHTML = [a, b].map((i, s) => `<button type="button" class="lutador ${modo === 'trio' ? 'de-trio' : ''}" data-s="${s}">${retrato(de(i), { ansioso: true, grande: true })}<strong>${esc(nomeDe(de(i)))}</strong><span>${modo === 'mc' ? UF[de(i).estado] : esc(de(i).trio)}</span></button>`).join('<span class="contra" aria-hidden="true">x</span>');
    const vivos = base().length - j.fora.length;
    $('#d-vivos').textContent = `${vivos} de ${base().length} na disputa`;
    $('#d-grade').innerHTML = base().map((x, i) => `<li class="${j.fora.includes(i) ? 'fora' : ''} ${i === a || i === b ? 'agora' : ''}" title="${esc(nomeDe(x))}">${retrato(x)}<span class="so-leitor">${esc(nomeDe(x))}${j.fora.includes(i) ? ', fora' : ''}</span></li>`).join('');
    /* deixa as próximas fotos prontas */
    [2, 3].forEach((n) => { const i = j.fase[j.k * 2 + n]; if (i != null) new Image().src = foto(de(i), true); });
  }
  function escolher(s) {
    if (travado || !j || telas.arena.hidden) return;
    const els = $$('.lutador', telas.arena), g = j.fase[j.k * 2 + s], p = j.fase[j.k * 2 + 1 - s];
    travado = true; els[s].classList.add('venceu'); els[1 - s].classList.add('perdeu');
    const teclado = document.activeElement === els[s];
    setTimeout(() => {
      historico.push(JSON.stringify(j));
      j.fora.push(p); (j.venceu[g] = j.venceu[g] || []).push(p); j.vencedores.push(g); j.k++; j.feitos++;
      if (j.k * 2 >= j.fase.length) {
        const v = j.vencedores;
        if (j.espera.length) { const e = embaralhar(j.espera); j.fase = embaralhar(v).flatMap((x, i) => [x, e[i]]); j.espera = []; } else j.fase = v;
        j.vencedores = []; j.k = 0;
      }
      travado = false;
      if (j.fase.length === 1) return coroar(j.fase[0]);
      pintar(); if (teclado) $$('.lutador', telas.arena)[s].focus({ preventScroll: true });
      $('#d-status').textContent = `${nomeDe(de(g))} passou. ${nomeDe(de(j.fase[j.k * 2]))} contra ${nomeDe(de(j.fase[j.k * 2 + 1]))}.`;
    }, calmo() ? 0 : 380);
  }
  function coroar(i) {
    const x = de(i), v = (j.venceu[i] || []).map(de);
    telas.fim.innerHTML = `<div class="coroa ${modo === 'trio' ? 'de-trio' : ''}">${arvore(x, { grande: true, ansioso: true, classe: 'ouro', nivel: 'lenda' })}<div><p>Seu campeão</p><h2 tabindex="-1">${esc(nomeDe(x))}</h2>
      <p>Passou por ${plural(v.length, 'adversário', 'adversários')} até o título:</p><ol class="caminho">${v.map((o) => `<li>${retrato(o)}<span>${esc(nomeDe(o))}</span></li>`).join('')}</ol>
      <div class="acoes"><button type="button" class="btn principal" data-f="imagem">${I.baixar}Salvar imagem</button><button type="button" class="btn" data-f="novo">Jogar de novo</button><button type="button" class="btn liso" data-f="volta">${I.volta}Desfazer a final</button></div></div></div>`;
    mostra('fim'); $('h2', telas.fim).focus({ preventScroll: true }); scrollTo({ top: 0, behavior: calmo() ? 'auto' : 'smooth' });
    telas.fim.onclick = (e) => { const b = e.target.closest('[data-f]'); if (!b) return; if (b.dataset.f === 'imagem') Imagem.com(b, () => Imagem.campeao(x, v)); if (b.dataset.f === 'novo') mostra('inicio'); if (b.dataset.f === 'volta') { voltar(); mostra('arena'); } };
  }
  function voltar() { if (historico.length && !travado) { j = JSON.parse(historico.pop()); pintar(); } }
  $('#d-lados').onclick = (e) => { const b = e.target.closest('.lutador'); if (b) escolher(+b.dataset.s); };
  $('#d-volta').onclick = voltar;
  $('#d-sair').onclick = () => { mostra('inicio'); $('#d-inicio button').focus(); };
  telas.inicio.onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) { modo = b.dataset.m; comecar(); } };
  document.addEventListener('keydown', (e) => { if ($('dialog[open]') || telas.arena.hidden || $('#p-duelos').hidden || e.target.closest('#abas, input')) return; if (e.key === 'ArrowLeft') { e.preventDefault(); escolher(0); } if (e.key === 'ArrowRight') { e.preventDefault(); escolher(1); } });
})();

/* ---------- Desenho de uma chave de 16 trios ----------
   estado: { oitavas: [{ t: [a, b], v: 0|1|null, r: [3, 0] }], quartas, semi, final } */
function htmlChave(est, { livre = false, rodada = 'oitavas' } = {}) {
  const vaga = (f, i, s) => {
    const m = est[f][i], id = m.t[s], nome = FASES.find((x) => x[0] === f)[1];
    if (id == null) return livre && f === 'oitavas' ? `<button type="button" class="vaga vazia" data-vaga="${i},${s}">Colocar trio</button>` : `<span class="vaga vazia">${livre ? 'A definir' : ''}</span>`;
    const t = DATA[id], cl = `vaga ${m.v === s ? 'venceu' : m.v != null ? 'perdeu' : ''}`;
    const miolo = `<img src="${esc(foto(t))}" alt="" loading="lazy" data-iniciais="${t.mcs.map((k) => k.nome[0]).join('')}"><span>${esc(nomesTrio(t))}</span>${m.r ? `<b class="num">${m.r[s]}</b>` : ''}`;
    return livre ? `<button type="button" class="${cl}" data-f="${f}" data-i="${i}" data-s="${s}" aria-pressed="${m.v === s}" aria-label="${esc(nomesTrio(t))}, ${nome}${m.t[1 - s] == null ? '. Tirar da vaga' : m.v === s ? ', venceu' : '. Marcar como vencedor'}">${miolo}</button>`
      : `<a class="${cl}" href="index.html#trio-${id + 1}">${miolo}${m.v === s ? '<span class="so-leitor">, venceu</span>' : ''}</a>`;
  };
  const jogo = (f, i) => `<div class="jogo-c">${vaga(f, i, 0)}${vaga(f, i, 1)}</div>`;
  const col = (f, de, ate, cl) => { let h = ''; if (f === 'semi') h = jogo(f, de); else for (let i = de; i < ate; i += 2) h += `<div class="par">${jogo(f, i)}${jogo(f, i + 1)}</div>`; return `<div class="col ${cl}" data-fase="${f}">${h}</div>`; };
  const F = est.final[0], camp = F.v != null ? DATA[F.t[F.v]] : null;
  const centro = `<div class="col centro" data-fase="final">${camp ? `<div class="chave-campeao">${retrato(camp, { classe: 'ouro', ansioso: true, grande: true })}<p>Campeão</p><strong>${esc(nomesTrio(camp))}</strong></div>` : ''}<div class="final-c">${jogo('final', 0)}</div></div>`;
  return `<div class="segmentos rodadas" role="group" aria-label="Fase">${FASES.map(([k, n]) => `<button type="button" data-r="${k}" aria-pressed="${k === rodada}">${n}</button>`).join('')}</div>
    <div class="chave" data-rodada="${rodada}">${col('oitavas', 0, 4, 'e')}${col('quartas', 0, 2, 'e')}${col('semi', 0, 1, 'e')}${centro}${col('semi', 1, 2, 'd')}${col('quartas', 2, 4, 'd')}${col('oitavas', 4, 8, 'd')}</div>`;
}
function trocaRodada(el) { el.addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (!b) return; $('.chave', el).dataset.rodada = b.dataset.r; $$('[data-r]', el).forEach((x) => x.setAttribute('aria-pressed', x === b)); }); }

/* ---------- Chave oficial ---------- */
(function oficial() {
  const est = Object.fromEntries(FASES.map(([f]) => [f, EVENTO.chave[f].map(([a, b, ra, rb]) => ({ t: [a, b], v: 0, r: [ra, rb] }))]));
  /* na chave desenhada, cada vencedor precisa cair na vaga da linha de onde veio */
  [['quartas', 'oitavas'], ['semi', 'quartas'], ['final', 'semi']].forEach(([f, ant]) => est[f].forEach((m, i) => { const deCima = est[ant][i * 2].t[est[ant][i * 2].v]; if (m.t[0] !== deCima) { m.t.reverse(); m.r.reverse(); m.v = 1; } }));
  const el = $('#oficial-chave'); el.innerHTML = htmlChave(est, { rodada: 'final' }); trocaRodada(el);
  $('#oficial-imagem').onclick = (e) => Imagem.com(e.currentTarget, () => Imagem.chave(est, 'Chave oficial da BDA 10 Anos'));
})();

/* ---------- Monte a sua chave ---------- */
(function minhaChave() {
  const el = $('#minha-chave'), banco = $('#c-banco'), CH = ['oitavas', 'quartas', 'semi', 'final'];
  const vazio = () => Object.fromEntries(CH.map((f, i) => [f, Array.from({ length: 8 >> i }, () => ({ t: [null, null], v: null }))]));
  const valido = (g) => { try { return CH.every((f, i) => g[f].length === 8 >> i && g[f].every((m) => m.t.length === 2 && m.t.every((x) => x === null || (Number.isInteger(x) && DATA[x])))); } catch (e) { return false; } };
  let est = guarda.ler('chave'), rodada = 'oitavas', escolhido = null, antes = null;
  if (!valido(est)) est = vazio();
  const livres = () => { const u = new Set(est.oitavas.flatMap((m) => m.t)); return DATA.map((_, i) => i).filter((i) => !u.has(i)); };
  const lembrar = () => { antes = JSON.stringify(est); };
  function pintar() {
    guarda.por('chave', est);
    el.innerHTML = htmlChave(est, { livre: true, rodada });
    const l = livres();
    banco.parentNode.hidden = !l.length;
    banco.innerHTML = l.map((i) => `<li><button type="button" class="ficha-trio" data-t="${i}" aria-pressed="${i === escolhido}"><img src="${esc(foto(DATA[i]))}" alt="" loading="lazy" data-iniciais="${DATA[i].mcs.map((k) => k.nome[0]).join('')}"><span>${esc(nomesTrio(DATA[i]))}</span></button></li>`).join('');
    el.classList.toggle('esperando', escolhido != null);
    $('#c-volta').disabled = !antes;
    $('#c-imagem').disabled = l.length === 16;
  }
  /* mudar um resultado limpa só o caminho que dependia dele */
  function limparAdiante(f, i) {
    const k = CH.indexOf(f); if (k === 3) return;
    const m = est[CH[k + 1]][i >> 1], s = i & 1;
    if (m.t[s] != null) { m.t[s] = null; if (m.v != null) { m.v = null; limparAdiante(CH[k + 1], i >> 1); } }
  }
  function vencer(f, i, s) {
    const m = est[f][i];
    if (m.t[1 - s] == null) { if (f === 'oitavas') { lembrar(); m.t[s] = null; } return pintar(); }
    lembrar();
    if (m.v !== s) { limparAdiante(f, i); m.v = s; const k = CH.indexOf(f); if (k < 3) est[CH[k + 1]][i >> 1].t[i & 1] = m.t[s]; }
    else { limparAdiante(f, i); m.v = null; }
    const k = CH.indexOf(f);
    if (k < 3 && est[f].every((x) => x.v != null) && est[CH[k + 1]].every((x) => x.v == null)) rodada = CH[k + 1];
    pintar();
    if (f === 'final' && m.v != null) avisar(`${nomesTrio(DATA[m.t[m.v]])}: campeão da sua chave`);
  }
  function por(t, i, s) { lembrar(); est.oitavas[i].t[s] = t; escolhido = null; pintar(); }
  trocaRodada(el); el.addEventListener('click', (e) => { const r = e.target.closest('[data-r]'); if (r) rodada = r.dataset.r; });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.vaga'); if (!b || b.nodeName !== 'BUTTON') return;
    if (b.dataset.vaga) {
      const [i, s] = b.dataset.vaga.split(',').map(Number);
      if (escolhido != null) por(escolhido, i, s);
      else Busca.abrir({ modo: 'trio', pergunta: 'Qual trio entra nesta vaga?', aoEscolher(t) { const n = DATA.indexOf(t); if (!livres().includes(n)) { avisar('Esse trio já está na chave'); return; } por(n, i, s); } });
      return;
    }
    const { f, i, s } = b.dataset; vencer(f, +i, +s); const n = $(`[data-f="${f}"][data-i="${i}"][data-s="${s}"]`, el); if (n) n.focus({ preventScroll: true });
  });
  banco.onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; escolhido = escolhido === +b.dataset.t ? null : +b.dataset.t; pintar(); const n = $(`[data-t="${b.dataset.t}"]`, banco); if (n) n.focus({ preventScroll: true }); };
  arrastar({ origem: '.ficha-trio', zona: '[data-vaga]', aoSoltar(o, z) { const [i, s] = z.dataset.vaga.split(',').map(Number); por(+o.dataset.t, i, s); } });
  $('#c-sortear').onclick = () => { lembrar(); est = vazio(); const o = embaralhar(DATA.map((_, i) => i)); est.oitavas.forEach((m, i) => { m.t = [o[i * 2], o[i * 2 + 1]]; }); rodada = 'oitavas'; escolhido = null; pintar(); avisar('Chave sorteada. Toque em quem vence.'); };
  $('#c-oficial').onclick = () => { lembrar(); est = vazio(); est.oitavas.forEach((m, i) => { m.t = EVENTO.chave.oitavas[i].slice(0, 2); }); rodada = 'oitavas'; escolhido = null; pintar(); avisar('Oitavas oficiais prontas. Agora o resultado é seu.'); };
  $('#c-zerar').onclick = () => { lembrar(); est = vazio(); rodada = 'oitavas'; escolhido = null; pintar(); };
  $('#c-volta').onclick = () => { if (antes) { est = JSON.parse(antes); antes = null; pintar(); } };
  $('#c-imagem').onclick = (e) => Imagem.com(e.currentTarget, () => Imagem.chave(est, 'Minha chave da BDA 10 Anos'));
  pintar();
})();

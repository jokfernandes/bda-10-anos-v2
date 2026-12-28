/* Tier list: arrastar, ou tocar no MC e depois na fileira. Salva sozinha neste aparelho. */
'use strict';
(function () {
  const PADRAO = [['S', '#e3bf56', '#241a00'], ['A', '#f0a869', '#2a1303'], ['B', '#d98d55', '#241003'], ['C', '#b7e0ac', '#0c2413'], ['D', '#79ab78', '#06180b']];
  const EXTRA = [['#c9d3c8', '#14231a'], ['#93a89a', '#0b170f'], ['#d8c39a', '#2a1e08'], ['#a9b8d0', '#101a2a'], ['#c7a7a0', '#2a120e']];
  const quadro = $('#quadro'), banco = $('#banco'), colocar = $('#colocar');
  let modo = guarda.ler('tier-modo') === 'trio' ? 'trio' : 'mc', fileiras, livres, escolhido = null, antes = null;
  const id = (x) => x.mcs ? String(DATA.indexOf(x) + 1) : x.slug;
  const achar = (k) => modo === 'trio' ? DATA[k - 1] : mcPorSlug(k);
  const nome = (x) => x.mcs ? nomesTrio(x) : x.nome;
  const todos = () => (modo === 'trio' ? DATA : MCS).map(id);
  const novo = () => { fileiras = PADRAO.map(([n, c, t]) => ({ nome: n, cor: c, tinta: t, itens: [] })); livres = todos(); };
  function abrir() {
    novo(); const g = guarda.ler('tier-' + modo);
    if (g && Array.isArray(g.fileiras) && g.fileiras.length) {
      const ok = new Set(todos()), visto = new Set();
      const cor = (c) => /^#[0-9a-f]{6}$/i.test(c);
      fileiras = g.fileiras.slice(0, 10).map((f, i) => ({ nome: String(f.nome).slice(0, 24), cor: cor(f.cor) ? f.cor : EXTRA[i % 5][0], tinta: cor(f.tinta) ? f.tinta : '#101010', itens: (f.itens || []).filter((k) => ok.has(k) && !visto.has(k) && visto.add(k)) }));
      livres = todos().filter((k) => !visto.has(k));
    }
    escolhido = null; pintar();
  }
  const salvar = () => guarda.por('tier-' + modo, { fileiras });
  const lembrar = () => { antes = JSON.stringify([fileiras, livres]); $('#desfazer').disabled = false; };
  const peca = (k) => { const x = achar(k); return `<li><button type="button" class="peca ${modo === 'trio' ? 'de-trio' : ''}" data-k="${k}" aria-pressed="${k === escolhido}">${retrato(x)}<span>${esc(nome(x))}</span></button></li>`; };
  function pintar() {
    $$('#modo button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === modo));
    quadro.innerHTML = fileiras.map((f, i) => `<section class="fileira" style="--f:${f.cor};--ft:${f.tinta}" data-z="${i}" aria-label="Fileira ${esc(f.nome)}">
      <div class="fileira-nome"><textarea rows="1" maxlength="24" data-nome="${i}" aria-label="Nome da fileira ${i + 1}" class="${f.nome.length > 3 ? 'longo' : ''}">${esc(f.nome)}</textarea></div>
      <ul>${f.itens.map(peca).join('')}</ul>
      <button type="button" class="icone" data-tira="${i}" aria-label="Remover fileira ${esc(f.nome)}">${I.x}</button></section>`).join('');
    banco.innerHTML = livres.map(peca).join('');
    $('#banco-fim').hidden = livres.length > 0;
    $('#banco-conta').textContent = livres.length ? `Faltam ${livres.length}` : '';
    $('#mais-fileira').hidden = fileiras.length >= 10;
    pintarColocar();
  }
  function pintarColocar() {
    colocar.hidden = !escolhido; document.body.classList.toggle('colocando', !!escolhido); if (!escolhido) return;
    const onde = fileiras.findIndex((f) => f.itens.includes(escolhido));
    colocar.innerHTML = `<p><b>${esc(nome(achar(escolhido)))}</b> vai para</p><div>${fileiras.map((f, i) => `<button type="button" data-vai="${i}" style="--f:${f.cor};--ft:${f.tinta}" ${i === onde ? 'disabled' : ''}>${esc(f.nome || i + 1)}</button>`).join('')}${onde >= 0 ? '<button type="button" class="solto" data-vai="-1">Tirar</button>' : ''}</div><button type="button" class="icone" data-larga aria-label="Cancelar">${I.x}</button>`;
  }
  function mover(k, z, pos) {
    lembrar();
    [livres, ...fileiras.map((f) => f.itens)].forEach((l) => { const i = l.indexOf(k); if (i >= 0) l.splice(i, 1); });
    const l = z < 0 ? livres : fileiras[z].itens; l.splice(pos ?? l.length, 0, k);
    salvar();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) { escolhido = escolhido === b.dataset.k ? null : b.dataset.k; $$('.peca').forEach((p) => p.setAttribute('aria-pressed', p.dataset.k === escolhido)); pintarColocar(); if (escolhido && e.detail === 0) $('button:not(:disabled)', colocar).focus(); }
    else if (b.dataset.vai) {
      const k = escolhido, i = livres.indexOf(k), z = +b.dataset.vai; mover(k, z);
      /* do banco, já deixa o próximo escolhido: dá para classificar os 48 sem sair do lugar */
      escolhido = i >= 0 && livres.length ? livres[Math.min(i, livres.length - 1)] : null; pintar();
      avisar(z < 0 ? `${nome(achar(k))} voltou para o banco` : `${nome(achar(k))} em ${fileiras[z].nome}`);
      if (e.detail === 0) { const p = escolhido ? $(`[data-vai="${z}"]`, colocar) : $(`[data-k="${k}"]`); if (p) p.focus(); }
    } else if ('larga' in b.dataset) { const k = escolhido; escolhido = null; pintar(); const p = $(`[data-k="${k}"]`); if (p) p.focus({ preventScroll: true }); }
    else if (b.dataset.tira) { lembrar(); const [f] = fileiras.splice(+b.dataset.tira, 1); livres.push(...f.itens); salvar(); pintar(); avisar(`Fileira ${f.nome} removida. Dá para desfazer.`); }
  });
  quadro.addEventListener('input', (e) => { const i = e.target.dataset.nome; if (i == null) return; fileiras[i].nome = e.target.value.replace(/\n/g, ' '); e.target.classList.toggle('longo', e.target.value.length > 3); salvar(); });
  quadro.addEventListener('keydown', (e) => { if (e.target.dataset.nome != null && e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
  arrastar({
    origem: '.peca', zona: '[data-z]',
    aoSoltar(el, zona, x, y) {
      const ps = $$('.peca', zona).filter((p) => p !== el);
      let pos = ps.findIndex((p) => { const r = p.getBoundingClientRect(); return y < r.top || (y <= r.bottom && x < r.left + r.width / 2); });
      if (pos < 0) pos = ps.length;
      mover(el.dataset.k, +zona.dataset.z, pos); escolhido = null; pintar();
    }
  });
  $('#modo').onclick = (e) => { const b = e.target.closest('button'); if (!b || b.dataset.m === modo) return; modo = b.dataset.m; guarda.por('tier-modo', modo); antes = null; $('#desfazer').disabled = true; abrir(); };
  $('#mais-fileira').onclick = () => { lembrar(); const [c, t] = EXTRA[Math.max(0, fileiras.length - 5) % 5]; fileiras.push({ nome: 'E', cor: c, tinta: t, itens: [] }); salvar(); pintar(); const n = $$('[data-nome]').pop(); n.focus(); n.select(); };
  $('#desfazer').onclick = () => { if (!antes) return; [fileiras, livres] = JSON.parse(antes); antes = null; $('#desfazer').disabled = true; escolhido = null; salvar(); pintar(); };
  $('#zerar').onclick = () => { lembrar(); novo(); escolhido = null; salvar(); pintar(); avisar('Tier list zerada. Dá para desfazer.'); };
  $('#salvar').onclick = (e) => {
    if (!fileiras.some((f) => f.itens.length)) { avisar('Coloque pelo menos um nome em uma fileira'); return; }
    Imagem.com(e.currentTarget, () => Imagem.tier(fileiras.map((f) => ({ ...f, itens: f.itens.map(achar) })), modo));
  };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && escolhido) { const k = escolhido; escolhido = null; pintar(); const p = $(`[data-k="${k}"]`); if (p) p.focus({ preventScroll: true }); } });
  abrir();
})();

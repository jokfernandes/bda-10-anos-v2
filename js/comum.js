/* Parte comum às três páginas: utilitários, tema, busca, ficha do MC e avisos. */
'use strict';

/* true: usa as fotos leves de assets/fotos, geradas pelo fluxo "Otimizar fotos".
   Se faltar alguma (MC recém-adicionado), a página busca a original no R2 sozinha. */
const FOTOS_LOCAIS = true;

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const guarda = {
  ler(k) { try { return JSON.parse(localStorage.getItem('bda10:' + k)); } catch (e) { return null; } },
  por(k, v) { try { localStorage.setItem('bda10:' + k, JSON.stringify(v)); } catch (e) {} },
  tirar(k) { try { localStorage.removeItem('bda10:' + k); } catch (e) {} }
};
function embaralhar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const I = {
  busca: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20.5 20.5l-4.4-4.4"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ant: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  prox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  baixo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  elo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.6l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3A4.5 4.5 0 0 0 11 19.4l1-1"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  baixar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg>',
  volta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  sorte: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 4h4v4M4 20L20 4M20 16v4h-4M14.5 14.5L20 20M4 4l5.5 5.5"/></svg>'
};

const UF = { AM: 'Amazonas', BA: 'Bahia', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', PE: 'Pernambuco', PR: 'Paraná', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', SC: 'Santa Catarina', SP: 'São Paulo' };
somarEvento(DATA, EVENTO);
const MCS = DATA.flatMap((t, i) => t.mcs.map((m) => Object.assign(m, { iTrio: i })));
const MAIS_TITULOS = Math.max(...MCS.map((m) => m.titulosAniv));
const mcPorSlug = (s) => MCS.find((m) => m.slug === s);
const lista = (n) => n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1];

/* Ordem de pódio: melhor no centro, segundo à esquerda, terceiro à direita. */
function podio(mcs) {
  const v = (x) => x == null ? -1 : x;
  const r = [...mcs].sort((a, b) => v(b.titulosAniv) - v(a.titulosAniv) || v(b.aproveitTrio) - v(a.aproveitTrio) || v(b.participacoesAniv) - v(a.participacoesAniv) || ((b.roundsTrioDisp || 0) + (b.roundsIndDisp || 0)) - ((a.roundsTrioDisp || 0) + (a.roundsIndDisp || 0)));
  return r.length === 3 ? [r[1], r[0], r[2]] : r;
}
const nomesTrio = (t) => lista(t.mcs.map((m) => m.nome));

/* ---------- Fotos ---------- */
function foto(item, grande) {
  if (!FOTOS_LOCAIS) return item.mcs ? item.fotoTrioUrl : item.fotoUrl;
  const base = item.mcs ? 'trio-' + (DATA.indexOf(item) + 1) : item.slug;
  return `assets/fotos/${base}${grande ? '' : '-p'}.webp`;
}
const lendario = (m) => !!(m.mvpLabel || m.campeaoAtual || m.legendaryHighlight || m.campeao);
const classeMoldura = (m) => m.mcs ? 'trio' + (DATA.indexOf(m) === EVENTO.campeao ? ' ouro' : '') : lendario(m) || m.iTrio === EVENTO.campeao ? 'ouro' : m.seletivaRua ? 'rua' : m.estreante ? 'estreia' : '';
function retrato(item, { alt = '', grande = false, ansioso = false, classe = '' } = {}) {
  const nome = item.mcs ? item.mcs.map((m) => m.nome[0]).join('') : item.nome.slice(0, 2);
  return `<span class="retrato ${classeMoldura(item)} ${classe}"><img src="${esc(foto(item, grande))}" alt="${esc(alt)}" width="960" height="769" decoding="async" ${ansioso ? '' : 'loading="lazy"'} data-iniciais="${esc(nome)}" data-r2="${esc(item.mcs ? item.fotoTrioUrl : item.fotoUrl)}"></span>`;
}
document.addEventListener('error', (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.dataset.iniciais) return;
  const r2 = img.dataset.r2; delete img.dataset.r2;
  if (r2 && img.getAttribute('src') !== r2) { img.src = r2; return; }
  const s = document.createElement('span');
  s.className = 'iniciais'; s.textContent = img.dataset.iniciais;
  if (img.alt) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', img.alt); } else s.setAttribute('aria-hidden', 'true');
  img.replaceWith(s);
}, true);

/* ---------- Estatísticas ---------- */
/* Sem disputa não existe aproveitamento: 0 de 0 aparece como "sem disputa", não como 0%. */
const taxa = (g, d) => d ? g / d : null;
const pct = (v) => v == null ? '–' : Math.round(v * 100) + '%';
function somaTrio(t, g, d) {
  const ms = t.mcs.filter((m) => m[d] != null && m[g] != null);
  return ms.length ? [ms.reduce((a, m) => a + m[g], 0), ms.reduce((a, m) => a + m[d], 0)] : [null, null];
}
/* Selo do que é novo: "+1" em brasa. Quem usa leitor de tela ouve "mais 1 na BDA 10 Anos". */
const selo10 = (n, txt = '') => n ? `<span class="n10" title="Aconteceu na BDA 10 Anos"><span aria-hidden="true">+${n}${txt}</span><span class="so-leitor">, sendo mais ${n}${txt} na BDA 10 Anos</span></span>` : '';
const legenda10 = () => `<p class="legenda10"><span class="n10" aria-hidden="true">+1</span><span>Aconteceu na BDA 10 Anos e já está somado.</span></p>`;
const quatro = (m) => `<dl class="grade-num num">${[['Participações', 'participacoesAniv'], ['Títulos', 'titulosAniv'], ['Vices', 'vicesAniv'], ['Finais', 'finaisAniv']].map(([n, k]) => `<div><dt>${n}</dt><dd>${m[k]}${selo10(m.d10[k])}</dd></div>`).join('')}</dl>`;
/* batalhas: "+4 vitórias em 4", ou "+1 batalha" para quem não venceu nenhuma */
const seloVit = (g, d, um) => g ? selo10(g, `${g === 1 ? ' vitória' : ' vitórias'} em ${d}`) : selo10(d, ` ${um}${d === 1 ? '' : 's'}`);
const seloBatalhas = (g, d) => seloVit(g, d, 'batalha'), seloRounds = (g, d) => seloVit(g, d, 'round');
function medida(rotulo, g, d, unidade, selo = '') {
  const v = taxa(g, d);
  return `<div class="medida"><span class="medida-nome">${rotulo}${selo}</span><span>${v == null ? `<small>${d == null ? 'sem registro' : 'sem disputa'}</small>` : `<b>${pct(v)}</b><small class="num">${g} de ${d} ${unidade}</small>`}</span><div class="trilho" aria-hidden="true"><i style="--v:${v || 0}"></i></div></div>`;
}
function marcasDe(m) {
  const o = [];
  if (m.iTrio === EVENTO.campeao) o.push(['ouro', 'Campeão BDA 10 Anos']);
  if (m.slug === EVENTO.mvp) o.push(['ouro', 'MVP BDA 10 Anos']);
  /* "campeaoAtual" na planilha é quem venceu a edição anterior ao evento */
  if (m.campeaoAtual) o.push(['ouro', 'Campeão BDA 9 Anos']);
  if (m.mvpLabel) o.push(['ouro', m.mvpLabel]);
  if (m.campeao && !m.campeaoAtual) o.push(['ouro', m.titulosAniv > 1 ? `${m.titulosAniv} títulos de aniversário` : 'Campeão de aniversário']);
  if (m.seletivaRua) o.push(['rua', 'Seletiva de Rua']);
  if (m.estreante) o.push(['estreia', 'Estreante']);
  return o;
}
const marcas = (m, max = 9, de = 0) => { const o = marcasDe(m).slice(de, max); return o.length ? `<ul class="marcas">${o.map(([c, t]) => `<li class="m-${c}"><i class="losango" aria-hidden="true"></i>${esc(t)}</li>`).join('')}</ul>` : ''; };

/* Nível da moldura. "dez" = venceu a BDA 10 Anos (copa e raiz); "lenda" = título de aniversário ou MVP (copa). */
const nivel = (x) => x.mcs ? (DATA.indexOf(x) === EVENTO.campeao ? 'lenda dez' : '') : x.iTrio === EVENTO.campeao ? 'lenda dez' : lendario(x) ? 'lenda' : '';
function arvore(x, op = {}) {
  const n = op.nivel ?? nivel(x);
  return `<span class="arvore ${n}">${n ? '<i class="copa brilha"></i>' : ''}${retrato(x, op)}${n.includes('dez') ? '<i class="raiz brilha"></i>' : ''}</span>`;
}

/* ---------- Vídeo: capa, prévia muda ao passar o mouse e player no clique ---------- */
const blocoVideo = (m) => m.videoUrl || m.videoId ? `<button class="video" type="button" data-video="${m.slug}" aria-label="Assistir ao round de destaque de ${esc(m.nome)}">${m.videoId ? `<img src="https://i.ytimg.com/vi/${m.videoId}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">` : ''}<span>${I.play}Round de destaque</span></button>` : '';
function tocarVideo(btn) {
  const m = mcPorSlug(btn.dataset.video), cx = document.createElement('div'); cx.className = 'video';
  $$('.video video').forEach((v) => v.pause());
  if (m.videoUrl) {
    cx.innerHTML = `<video controls playsinline autoplay src="${esc(m.videoUrl)}" aria-label="Round de ${esc(m.nome)}"></video>`;
    $('video', cx).onerror = () => { cx.outerHTML = `<p class="nota">O vídeo não carregou.${m.videoId ? ` <a class="link" href="https://www.youtube.com/watch?v=${m.videoId}" target="_blank" rel="noopener">Assistir no YouTube</a>` : ' Tente de novo em alguns minutos.'}</p>`; };
  } else cx.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${m.videoId}?autoplay=1&start=${m.videoStart || 0}" allow="autoplay; fullscreen" title="Round de ${esc(m.nome)}"></iframe>`;
  btn.replaceWith(cx); const v = $('video', cx); if (v) v.focus();
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-video]'); if (b) tocarVideo(b); });
if (matchMedia('(hover: hover)').matches && !calmo()) {
  let espera;
  const tirar = (b) => { clearTimeout(espera); const v = $('.previa', b); if (v) { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } };
  document.addEventListener('mouseover', (e) => {
    const b = e.target.closest('[data-video]'); if (!b || b.contains(e.relatedTarget)) return;
    const m = mcPorSlug(b.dataset.video); if (!m.videoUrl) return;
    clearTimeout(espera); espera = setTimeout(() => { const v = document.createElement('video'); v.className = 'previa'; v.muted = v.loop = v.playsInline = true; v.src = m.videoUrl; v.onerror = () => v.remove(); $('span', b).before(v); v.play().catch(() => {}); }, 250);
  });
  document.addEventListener('mouseout', (e) => { const b = e.target.closest('[data-video]'); if (b && !b.contains(e.relatedTarget)) tirar(b); });
}

/* ---------- Ambientação ---------- */
$$('.vagalumes').forEach((el) => {
  const r = (a, b) => (a + Math.random() * (b - a)).toFixed(1), n = innerWidth < 700 ? 12 : 24;
  el.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--x:${r(0, 100)}%;--w:${r(3, 7)}px;--dx:${r(-50, 50)}px;--d:${r(11, 22)}s;--a:-${r(0, 22)}s;--cor:var(--${i % 2 ? 'cobre' : 'accent-text'})"></i>`).join('');
});
/* nada anima fora da tela */
const vigia = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('fora-da-tela', !e.isIntersecting)), { rootMargin: '80px' }) : null;
if (vigia) $$('main > section').forEach((s) => vigia.observe(s));

/* Como o trio foi nos 10 anos, lido da chave oficial. */
function campanha(i) {
  if (i === EVENTO.campeao) return { titulo: 'Campeão da BDA 10 Anos', texto: `Venceu ${nomesTrio(DATA[EVENTO.vice])} por 3 a 2 na final.`, campeao: true };
  for (const [f, nome] of FASES) for (const [a, b, ra, rb] of EVENTO.chave[f]) {
    if (b === i) return { titulo: f === 'final' ? 'Vice da BDA 10 Anos' : `Parou ${f === 'semi' ? 'na semifinal' : 'nas ' + nome.toLowerCase()}`, texto: `Perdeu por ${ra} a ${rb} para ${nomesTrio(DATA[a])}.` };
  }
  return null;
}

/* ---------- Aviso ---------- */
let avisoT;
function avisar(txt) {
  const el = $('#aviso'); el.textContent = txt; el.classList.add('on');
  clearTimeout(avisoT); avisoT = setTimeout(() => el.classList.remove('on'), 3200);
}
async function copiar(url) {
  try { await navigator.clipboard.writeText(url); avisar('Link copiado'); }
  catch (e) { avisar('O navegador bloqueou a cópia. Copie o endereço da barra.'); }
}

/* ---------- Diálogo: clicar fora fecha, foco volta para onde estava ---------- */
function abrirDialogo(d) {
  if (d.open) return;
  const antes = document.activeElement;
  d.showModal(); document.documentElement.style.overflow = 'hidden';
  d.addEventListener('close', () => { if (!$('dialog[open]')) document.documentElement.style.overflow = ''; if (antes && antes.isConnected) antes.focus({ preventScroll: true }); }, { once: true });
}
document.addEventListener('click', (e) => { if (e.target.nodeName === 'DIALOG' && e.target.matches('.folha, .busca')) e.target.close(); });

/* ---------- Busca (também serve para escolher quem comparar) ---------- */
const Busca = (() => {
  const TAGS = [['campeao', 'Campeões', (m) => m.campeao || m.iTrio === EVENTO.campeao], ['mvp', 'MVPs', (m) => m.mvpLabel || m.slug === EVENTO.mvp], ['estreante', 'Estreantes', (m) => m.estreante], ['rua', 'Seletiva de Rua', (m) => m.seletivaRua]];
  let d, inp, ul, fil, ativo = 0, achados = [], tag = '', modo = 'mc', aoEscolher = null;
  function montar() {
    d = document.createElement('dialog'); d.className = 'busca'; d.setAttribute('aria-label', 'Buscar');
    d.innerHTML = `<div class="busca-topo">${I.busca}<input type="text" role="combobox" aria-expanded="true" aria-controls="busca-lista" aria-autocomplete="list" autocomplete="off" spellcheck="false" enterkeyhint="go"><button class="icone" type="button" aria-label="Fechar busca">${I.x}</button></div><div class="busca-filtros" role="group" aria-label="Filtrar"></div><ul class="busca-lista" id="busca-lista" role="listbox" aria-label="Resultados"></ul><p class="so-leitor" role="status"></p>`;
    document.body.append(d);
    inp = $('input', d); ul = $('.busca-lista', d); fil = $('.busca-filtros', d);
    $('.icone', d).onclick = () => d.close();
    fil.innerHTML = TAGS.map(([k, n]) => `<button type="button" class="filtro" data-tag="${k}" aria-pressed="false">${n}</button>`).join('');
    fil.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; tag = tag === b.dataset.tag ? '' : b.dataset.tag; pintar(); };
    inp.oninput = () => { ativo = 0; pintar(); };
    inp.onkeydown = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (achados.length) { ativo = (ativo + (e.key === 'ArrowDown' ? 1 : -1) + achados.length) % achados.length; marcar(true); } }
      if (e.key === 'Enter') { e.preventDefault(); if (achados[ativo]) escolher(achados[ativo]); }
    };
    ul.onclick = (e) => { const li = e.target.closest('[role="option"]'); if (li) escolher(achados[+li.dataset.i]); if (e.target.closest('[data-limpar]')) { inp.value = ''; tag = ''; pintar(); inp.focus(); } };
  }
  function pintar() {
    const q = semAcento(inp.value.trim());
    $$('button', fil).forEach((b) => b.setAttribute('aria-pressed', b.dataset.tag === tag));
    if (modo === 'trio') achados = DATA.filter((t) => !q || semAcento(t.trio + ' ' + t.mcs.map((m) => m.nome).join(' ')).includes(q));
    else {
      const f = TAGS.find((t) => t[0] === tag);
      achados = MCS.filter((m) => (!f || f[2](m)) && (!q || semAcento(m.nome).includes(q) || semAcento(UF[m.estado] || '').startsWith(q) || m.estado.toLowerCase() === q))
        .sort((a, b) => q ? semAcento(b.nome).startsWith(q) - semAcento(a.nome).startsWith(q) : 0);
    }
    ul.innerHTML = achados.length ? achados.map((x, i) => `<li role="option" class="mini" id="op-${i}" data-i="${i}" aria-selected="false">${retrato(x)}<div><b>${esc(x.mcs ? nomesTrio(x) : x.nome)}</b><span>${x.mcs ? esc(x.trio) : UF[x.estado]}</span></div><span>${x.mcs ? '' : esc((marcasDe(x)[0] || ['', ''])[1])}</span></li>`).join('')
      : '<li class="vazio" role="presentation">Nenhum nome bate com essa busca.<br><button type="button" class="btn" data-limpar>Limpar busca</button></li>';
    $('[role="status"]', d).textContent = plural(achados.length, 'resultado', 'resultados');
    marcar();
  }
  function marcar(rolar) {
    $$('[role="option"]', ul).forEach((li, i) => li.setAttribute('aria-selected', i === ativo));
    const li = $(`#op-${ativo}`, ul);
    if (li) { inp.setAttribute('aria-activedescendant', li.id); if (rolar) li.scrollIntoView({ block: 'nearest' }); } else inp.removeAttribute('aria-activedescendant');
  }
  function escolher(x) { const f = aoEscolher; d.close(); if (f) f(x); else Ficha.ir(x.slug); }
  return {
    abrir(op = {}) {
      if (!d) montar();
      modo = op.modo || 'mc'; aoEscolher = op.aoEscolher || null; tag = ''; ativo = 0; inp.value = '';
      inp.placeholder = op.pergunta || 'Nome do MC ou estado'; inp.setAttribute('aria-label', inp.placeholder);
      fil.hidden = modo === 'trio'; pintar(); ul.scrollTop = 0; abrirDialogo(d); inp.focus();
    }
  };
})();

/* ---------- Ficha do MC: abre por link (index.html#mc-neo) ---------- */
const Ficha = (() => {
  let d, atual;
  function html(m) {
    const cs = m.cardStats || {}, t = DATA[m.iTrio];
    const conq = [...(m.titulosUnicos || []).map((x) => x.replace(/^(\d+)x\s/, '$1 ')), cs.campeaoEstadual && plural(cs.campeaoEstadual, 'título estadual', 'títulos estaduais'), cs.campeaoNacional && plural(cs.campeaoNacional, 'título nacional', 'títulos nacionais'), m.titulosAniv === MAIS_TITULOS && `Maior campeão de aniversários, com ${m.titulosAniv} títulos`].filter(Boolean);
    return `<div class="ficha-barra"><p>${esc(t.trio)}</p><div>
        <button class="icone" type="button" data-vai="-1" aria-label="MC anterior">${I.ant}</button><button class="icone" type="button" data-vai="1" aria-label="Próximo MC">${I.prox}</button>
        <button class="icone" type="button" data-copia aria-label="Copiar link desta ficha">${I.elo}</button><button class="icone" type="button" data-fecha aria-label="Fechar ficha">${I.x}</button></div></div>
      <div class="ficha-corpo"><div class="ficha-lado">${arvore(m, { alt: `Arte oficial de ${m.nome}`, grande: true, ansioso: true })}${blocoVideo(m)}
        <a class="btn" href="index.html#comparar=${m.slug}" data-link>Comparar ${esc(m.nome)}</a>
        <a class="btn" href="index.html#trio-${m.iTrio + 1}" data-link>Ver o trio</a></div>
      <div><h2 id="ficha-nome" tabindex="-1">${esc(m.nome)}</h2><p class="estado">${UF[m.estado]}</p>${marcas(m)}
        ${quatro(m)}
        <div style="margin-top:14px">${legenda10()}</div>
        <h3>Aproveitamento</h3><div class="medidas">${medida('Batalhas de trio', m.batalhasTrioGanhos, m.batalhasTrioDisp, 'batalhas', seloBatalhas(m.d10.batalhasTrioGanhos, m.d10.batalhasTrioDisp))}${medida('Rounds de trio', m.roundsTrioGanhos, m.roundsTrioDisp, 'rounds', seloRounds(m.d10.roundsTrioGanhos, m.d10.roundsTrioDisp))}${medida('Rounds individuais', m.roundsIndGanhos, m.roundsIndDisp, 'rounds', seloRounds(m.d10.roundsIndGanhos, m.d10.roundsIndDisp))}</div>
        <h3>Na Aldeia semanal</h3><p>${plural(cs.participacoesGerais || 0, 'participação', 'participações')} e ${cs.campeaoBDA ? plural(cs.campeaoBDA, 'título', 'títulos') : 'nenhum título ainda'}.</p>
        ${conq.length ? `<h3>Outras conquistas</h3><ul class="conquistas">${conq.map((c) => `<li><i class="losango" aria-hidden="true"></i>${esc(c)}</li>`).join('')}</ul>` : ''}
      </div></div>`;
  }
  function montar() {
    d = document.createElement('dialog'); d.className = 'folha ficha'; d.setAttribute('aria-labelledby', 'ficha-nome');
    document.body.append(d);
    d.addEventListener('click', (e) => {
      const b = e.target.closest('button, a'); if (!b) return;
      if (b.dataset.vai) passo(+b.dataset.vai);
      else if ('fecha' in b.dataset) d.close();
      else if ('copia' in b.dataset) copiar(location.href);
      else if ('link' in b.dataset) { indo = true; d.close(); }
    });
    d.addEventListener('keydown', (e) => { if (e.target.nodeName === 'VIDEO') return; if (e.key === 'ArrowRight') passo(1); if (e.key === 'ArrowLeft') passo(-1); });
    d.addEventListener('close', () => { d.innerHTML = ''; if (!indo && location.hash.startsWith('#mc-')) history.replaceState(null, '', location.pathname + location.search); indo = false; });
  }
  let indo = false;
  function passo(n) {
    const foco = document.activeElement && document.activeElement.dataset.vai;
    const m = MCS[(MCS.indexOf(atual) + n + MCS.length) % MCS.length];
    history.replaceState(null, '', '#mc-' + m.slug); abrir(m.slug);
    if (foco) $(`[data-vai="${foco}"]`, d).focus();
  }
  function abrir(slug) {
    const m = mcPorSlug(slug); if (!m) return;
    if (!d) montar();
    atual = m; d.innerHTML = html(m); abrirDialogo(d); d.scrollTop = 0; $('h2', d).focus({ preventScroll: true });
  }
  return { abrir, fechar() { if (d && d.open) d.close(); }, ir(slug) { if (location.hash === '#mc-' + slug) abrir(slug); else location.hash = 'mc-' + slug; } };
})();
function rotaMC() { const h = decodeURIComponent(location.hash.slice(1)); if (h.startsWith('mc-')) Ficha.abrir(h.slice(3)); else Ficha.fechar(); }
addEventListener('hashchange', rotaMC);

/* ---------- Topo ---------- */
$$('[data-busca]').forEach((b) => b.addEventListener('click', () => Busca.abrir()));
$('[data-tema]').addEventListener('click', () => {
  const claro = document.documentElement.dataset.theme !== 'light';
  if (claro) document.documentElement.dataset.theme = 'light'; else delete document.documentElement.dataset.theme;
  try { localStorage.setItem('bda10:tema', claro ? 'light' : 'dark'); } catch (e) {}
  rotuloTema();
});
function rotuloTema() { $('[data-tema]').setAttribute('aria-label', document.documentElement.dataset.theme === 'light' ? 'Usar tema escuro' : 'Usar tema claro'); }
rotuloTema();
document.addEventListener('keydown', (e) => {
  const digitando = e.target.closest && e.target.closest('input, textarea, select, [contenteditable]');
  if ((e.key === '/' && !digitando && !$('dialog[open]')) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey) && !$('dialog[open]'))) { e.preventDefault(); Busca.abrir(); }
});
{ const topo = $('.topo'); const f = () => topo.classList.toggle('rolou', scrollY > 8); addEventListener('scroll', f, { passive: true }); f(); }

/* ---------- Seleção em grupo: setas andam, como em qualquer lista de abas ---------- */
function setasEmGrupo(grupo, sel) {
  grupo.addEventListener('keydown', (e) => {
    const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!n && e.key !== 'Home' && e.key !== 'End') return;
    const bs = $$(sel, grupo), i = bs.indexOf(e.target.closest(sel)); if (i < 0) return;
    e.preventDefault();
    const alvo = e.key === 'Home' ? 0 : e.key === 'End' ? bs.length - 1 : (i + n + bs.length) % bs.length;
    bs[alvo].focus(); bs[alvo].click();
  });
}

/* Gera as imagens para compartilhar desenhando direto em canvas, sem html2canvas. */
'use strict';
const Imagem = (() => {
  const C = { bg: '#08130d', sup: '#14261b', linha: 'rgba(203,230,208,.28)', txt: '#f1ede3', txt2: '#b4c3b6', ouro: '#dcb64a', verde: '#b7e0ac' };
  const D = '"Smooch Sans"', T = '"Familjen Grotesk"';
  let falhas = 0;
  const cache = new Map();
  function carregar(url) {
    if (cache.has(url)) return cache.get(url);
    const externo = /^https?:/.test(url);
    const p = new Promise((ok) => {
      const im = new Image();
      if (externo) im.crossOrigin = 'anonymous';
      im.onload = () => ok(im); im.onerror = () => { cache.delete(url); ok(null); };
      /* endereço próprio para a cópia com CORS não esbarrar na que já está no cache da página */
      im.src = externo ? url + (url.includes('?') ? '&' : '?') + 'imagem=1' : url;
    });
    cache.set(url, p); return p;
  }
  const carregarFotos = async (itens) => { falhas = 0; const m = new Map(); await Promise.all([...new Set(itens)].map(async (x) => { const im = await carregar(foto(x, true)); if (!im) falhas++; m.set(x, im); })); return m; };
  function tela(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.fillStyle = '#0b1c13'; x.fillRect(0, 0, w, h);
    const g = (cx, cy, r, cor) => { const k = x.createRadialGradient(cx, cy, 0, cx, cy, r); k.addColorStop(0, cor); k.addColorStop(1, cor.replace(/[\d.]+\)$/, '0)')); x.fillStyle = k; x.fillRect(0, 0, w, h); };
    g(0, 0, w * .6, 'rgba(63,143,91,.55)'); g(w, h, w * .6, 'rgba(177,83,31,.6)');
    x.textBaseline = 'alphabetic';
    return [c, x];
  }
  function ponta(x, l, t, w, h) { const k = Math.min(w, h) * .05; x.beginPath(); [[k, 0], [w - k, 0], [w, k], [w, h - k], [w - k, h], [k, h], [0, h - k], [0, k]].forEach(([a, b], i) => i ? x.lineTo(l + a, t + b) : x.moveTo(l + a, t + b)); x.closePath(); }
  /* copa do emblema em ouro, crescendo da borda de cima */
  async function copa(x, cx, base, w) { const im = await carregar('assets/marca/copa.svg'); if (!im) return; const h = w * 142 / 440, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; const o = g.createLinearGradient(0, 0, w, h); ['#fff3c4', '#d4af37', '#8a6a12', '#e6c860'].forEach((k, i) => o.addColorStop(i / 3, k)); g.fillStyle = o; g.fillRect(0, 0, w, h); x.drawImage(c, cx - w / 2, base - h + 2); }
  function retratoEm(x, im, item, l, t, w, h, cor = C.linha, b = 2) {
    x.fillStyle = cor; ponta(x, l, t, w, h); x.fill();
    x.save(); ponta(x, l + b, t + b * 1.2, w - 2 * b, h - 2.2 * b); x.clip(); x.fillStyle = C.sup; x.fillRect(l, t, w, h);
    if (im) { const e = Math.max(w / im.width, h / im.height), iw = im.width * e, ih = im.height * e; x.drawImage(im, l + (w - iw) / 2, t + (h - ih) * .3, iw, ih); }
    else { x.fillStyle = C.txt2; x.textAlign = 'center'; x.font = `800 ${Math.round(w * .3)}px ${D}`; x.fillText(item.mcs ? item.mcs.map((m) => m.nome[0]).join('') : item.nome.slice(0, 2), l + w / 2, t + h * .62); }
    x.restore();
  }
  /* reduz a fonte até caber */
  function texto(x, s, l, t, max, tam, peso = 800, fam = D) { do { x.font = `${peso} ${tam}px ${fam}`; tam--; } while (x.measureText(s).width > max && tam > 9); x.fillText(s, l, t); }
  async function topo(x, titulo, l, t, max) {
    const em = await carregar('assets/marca/emblema.webp'); if (em) x.drawImage(em, l, t, 84, 101.5);
    x.textAlign = 'left'; x.fillStyle = C.txt; texto(x, titulo, l + 108, t + 72, max - 108, 78, 900);
  }
  function rodape(x, w, h, m) { x.textAlign = 'left'; x.fillStyle = C.txt2; x.font = `500 24px ${T}`; x.fillText('Feito em ' + (location.host || 'BDA 10 Anos') + location.pathname.replace(/[^/]*$/, ''), m, h - m + 8); }
  async function entregar(c, nome) {
    const blob = await new Promise((ok, no) => { try { c.toBlob((b) => b ? ok(b) : no(new Error('vazio')), 'image/png'); } catch (e) { no(e); } });
    const f = new File([blob], nome, { type: 'image/png' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f] }); return 'Imagem pronta'; } catch (e) { if (e.name === 'AbortError') return ''; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return falhas ? `Imagem salva, mas ${plural(falhas, 'foto não carregou', 'fotos não carregaram')}` : 'Imagem salva';
  }
  const pronto = async () => { try { await Promise.all([document.fonts.load(`800 40px ${D}`), document.fonts.load(`900 40px ${D}`), document.fonts.load(`500 20px ${T}`)]); } catch (e) {} };

  async function tier(fileiras, modo) {
    await pronto();
    const fs = await carregarFotos(fileiras.flatMap((f) => f.itens));
    const W = 1600, M = 56, rot = 190, trio = modo === 'trio', iw = trio ? 196 : 128, ih = 160, gap = 10, cols = Math.floor((W - 2 * M - rot - 16) / (iw + gap));
    const alt = (f) => Math.max(1, Math.ceil(f.itens.length / cols)) * (ih + 40 + gap) + 14;
    const H = 220 + fileiras.reduce((a, f) => a + alt(f) + 10, 0) + 80;
    const [c, x] = tela(W, H); await topo(x, trio ? 'Minha tier list dos trios' : 'Minha tier list dos MCs', M, 48, W - 2 * M);
    let y = 200;
    for (const f of fileiras) {
      const h = alt(f);
      x.fillStyle = 'rgba(8,19,13,.62)'; x.fillRect(M, y, W - 2 * M, h); x.fillStyle = f.cor; x.fillRect(M, y, rot, h);
      x.fillStyle = f.tinta; x.textAlign = 'center'; texto(x, f.nome, M + rot / 2, y + h / 2 + 24, rot - 24, f.nome.length < 3 ? 84 : 44, 900);
      f.itens.forEach((it, i) => {
        const l = M + rot + 16 + (i % cols) * (iw + gap), t = y + 12 + Math.floor(i / cols) * (ih + 40 + gap);
        retratoEm(x, fs.get(it), it, l, t, iw, ih);
        x.fillStyle = C.txt; x.textAlign = 'center'; texto(x, it.mcs ? nomesTrio(it) : it.nome, l + iw / 2, t + ih + 28, iw, 26);
      });
      y += h + 10;
    }
    rodape(x, W, H, M); return entregar(c, 'tier-list-bda-10.png');
  }

  async function chave(estado, titulo) {
    await pronto();
    const fs = await carregarFotos(DATA);
    const W = 2200, H = 1300, M = 56, cw = 236, ch = 66, passo = (W - 2 * M - cw) / 6;
    const [c, x] = tela(W, H); await topo(x, titulo, M, 40, W - 2 * M);
    const y0 = 200, area = H - y0 - 110;
    const pos = (f, i) => { const n = [4, 2, 1][f], esq = i < n, k = esq ? i : i - n; return [M + (esq ? f : 6 - f) * passo, y0 + area * (k + .5) / n]; };
    const vaga = (id, l, t, w, venceu, perdeu, r) => {
      x.globalAlpha = perdeu ? .5 : 1; x.fillStyle = C.sup; x.fillRect(l, t, w, ch); x.strokeStyle = venceu ? C.verde : C.linha; x.lineWidth = venceu ? 3 : 1.5; x.strokeRect(l, t, w, ch);
      if (id != null) { const im = fs.get(DATA[id]); if (im) { x.save(); x.beginPath(); x.rect(l + 2, t + 2, 56, ch - 4); x.clip(); x.drawImage(im, l - 12, t - 2, 92, 74); x.restore(); } x.fillStyle = C.txt; x.textAlign = 'left'; const [n1, n2, n3] = DATA[id].mcs.map((m) => m.nome), mx = w - (r != null ? 104 : 78); texto(x, `${n1}, ${n2}`, l + 68, t + 29, mx, 27); texto(x, `e ${n3}`, l + 68, t + 55, mx, 27); if (r != null) { x.textAlign = 'right'; x.font = `800 28px ${D}`; x.fillText(r, l + w - 12, t + 43); } }
      x.globalAlpha = 1;
    };
    const jogo = (m, l, y, w = cw) => m && [0, 1].forEach((s) => vaga(m.t[s], l, y - ch - 3 + s * (ch + 6), w, m.v != null && m.v === s, m.v != null && m.v !== s, m.r ? m.r[s] : null));
    ['oitavas', 'quartas', 'semi'].forEach((f, k) => estado[f].forEach((m, i) => {
      const [l, y] = pos(k, i), esq = i < estado[f].length / 2;
      const [nl, ny] = k < 2 ? pos(k + 1, Math.floor(i / 2)) : [M + 3 * passo, y0 + area / 2];
      x.strokeStyle = C.linha; x.lineWidth = 2; const de = esq ? l + cw : l, ate = esq ? nl : nl + cw, meio = (de + ate) / 2;
      x.beginPath(); x.moveTo(de, y); x.lineTo(meio, y); x.lineTo(meio, ny); x.lineTo(ate, ny); x.stroke();
      jogo(m, l, y);
    }));
    const F = estado.final[0], cy = y0 + area / 2; jogo(F, M + 3 * passo, cy);
    if (F.v != null) { const t = DATA[F.t[F.v]], w = 380, h = 304, l = W / 2 - w / 2; retratoEm(x, fs.get(t), t, l, cy - ch - 60 - h, w, h, C.ouro, 5); x.textAlign = 'center'; x.fillStyle = C.ouro; texto(x, 'Campeão', W / 2, cy + ch + 74, 400, 44); x.fillStyle = C.txt; texto(x, nomesTrio(t), W / 2, cy + ch + 130, 520, 56, 900); }
    rodape(x, W, H, M); return entregar(c, 'chave-bda-10.png');
  }

  async function campeao(item, vencidos) {
    await pronto();
    const fs = await carregarFotos([item, ...vencidos]);
    const W = 1080, H = 1350, M = 64, [c, x] = tela(W, H), nome = item.mcs ? nomesTrio(item) : item.nome, w = 900, h = 721;
    const T0 = 214; await copa(x, W / 2, T0, 460); retratoEm(x, fs.get(item), item, (W - w) / 2, T0, w, h, C.ouro, 8);
    x.textAlign = 'center'; x.fillStyle = C.txt; texto(x, nome, W / 2, T0 + h + 104, W - 2 * M, 118, 900);
    x.fillStyle = C.txt2; x.font = `500 32px ${T}`; x.fillText(`Meu campeão, com ${plural(vencidos.length, 'vitória', 'vitórias')}`, W / 2, T0 + h + 150);
    const n = Math.min(6, vencidos.length), iw = 124; vencidos.slice(-n).forEach((v, i) => { const l = W / 2 - (n * (iw + 14) - 14) / 2 + i * (iw + 14), t = T0 + h + 178; retratoEm(x, fs.get(v), v, l, t, iw, 130); });
    rodape(x, W, H, 48); return entregar(c, 'meu-campeao-bda-10.png');
  }
  /* cuida do botão: estado ocupado, aviso no fim e erro com saída */
  async function com(btn, f) {
    btn.disabled = true; btn.setAttribute('aria-busy', 'true'); avisar('Montando a imagem');
    try { const m = await f(); if (m) avisar(m); } catch (e) { avisar('A imagem não foi gerada. Recarregue a página e tente de novo.'); }
    btn.disabled = false; btn.removeAttribute('aria-busy');
  }
  return { tier, chave, campeao, com };
})();

/* ---------- Arrastar com mouse, caneta ou dedo ----------
   No toque, segurar um instante começa o arraste; deslizar continua rolando a página. Toque curto vira clique. */
function arrastar({ origem, zona, aoSoltar, aoMover }) {
  let a = null, evitar = 0;
  const limpar = () => { if (!a) return; clearTimeout(a.t); if (a.fantasma) a.fantasma.remove(); a.el.classList.remove('arrastando'); $$('.sobre').forEach((z) => z.classList.remove('sobre')); a = null; };
  const comecar = () => {
    const r = a.el.getBoundingClientRect(), f = a.el.cloneNode(true);
    f.className += ' fantasma'; f.removeAttribute('id'); f.style.width = r.width + 'px'; f.style.height = r.height + 'px'; f.setAttribute('aria-hidden', 'true');
    a.dx = a.x - r.left; a.dy = a.y - r.top; document.body.append(f); a.fantasma = f; a.el.classList.add('arrastando'); mover();
    if (a.toque && navigator.vibrate) navigator.vibrate(12);
  };
  const mover = () => {
    a.fantasma.style.transform = `translate(${a.x - a.dx}px, ${a.y - a.dy}px)`;
    const z = sob(); $$('.sobre').forEach((k) => k !== z && k.classList.remove('sobre')); if (z) z.classList.add('sobre');
    if (aoMover) aoMover(a.y);
    if (a.y < 90) scrollBy(0, -14); else if (a.y > innerHeight - 90) scrollBy(0, 14);
  };
  const sob = () => { const e = document.elementFromPoint(a.x, a.y); return e && e.closest(zona); };
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest(origem); if (!el || e.button || a) return;
    a = { el, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: e.pointerId, toque: e.pointerType === 'touch' };
    if (a.toque) a.t = setTimeout(() => a && comecar(), 220);
  });
  addEventListener('pointermove', (e) => {
    if (!a || e.pointerId !== a.id) return; a.x = e.clientX; a.y = e.clientY;
    if (a.fantasma) return mover();
    if (Math.hypot(a.x - a.x0, a.y - a.y0) > 7) { if (a.toque) limpar(); else comecar(); }
  });
  addEventListener('pointerup', (e) => {
    if (!a || e.pointerId !== a.id) return;
    if (a.fantasma) { a.fantasma.style.display = 'none'; const z = sob(), k = a; evitar = Date.now(); limpar(); if (z) aoSoltar(k.el, z, k.x, k.y); } else limpar();
  });
  addEventListener('pointercancel', limpar); addEventListener('blur', limpar);
  document.addEventListener('touchmove', (e) => { if (a && a.fantasma) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', (e) => { if (e.target.closest(origem) && a) e.preventDefault(); });
  document.addEventListener('dragstart', (e) => { if (e.target.closest(origem)) e.preventDefault(); });
  document.addEventListener('click', (e) => { if (Date.now() - evitar < 80) { e.preventDefault(); e.stopPropagation(); } }, true);
}

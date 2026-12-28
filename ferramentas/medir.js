/* Roda dentro da página, pelo revisar.py. Devolve a lista de problemas visuais que dá para medir. */
() => {
  const L = document.documentElement.clientWidth, achados = [], visto = new Set();
  const nome = (e) => { const c = [...e.classList].slice(0, 2).join('.'), p = e.closest('[id]'); return (p && p !== e ? '#' + p.id + ' ' : '') + e.tagName.toLowerCase() + (e.id ? '#' + e.id : c ? '.' + c : ''); };
  const diz = (tipo, e, m) => { const k = tipo + nome(e) + m.replace(/[\d.]+/g, ''); if (!visto.has(k)) { visto.add(k); achados.push({ tipo, onde: nome(e), m }); } };
  const dlg = [...document.querySelectorAll('dialog[open]')].pop(), raiz = dlg || document.body;
  const soLeitor = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).clipPath === 'inset(50%)') return true; };
  const oculto = (e) => soLeitor(e) || e.closest('[hidden],[inert],.so-leitor,.pular,#aviso,.vagalumes,.faiscas,.fantasma') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const estilo = new Map(), css = (e) => estilo.get(e) || (estilo.set(e, getComputedStyle(e)), estilo.get(e));
  const rola = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll/.test(css(p).overflowX)) return p; };
  const fixo = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) if (/fixed|sticky/.test(css(p).position)) return p; };
  if (document.documentElement.scrollWidth > L) diz('transborda', document.body, `a página passa ${document.documentElement.scrollWidth - L}px da tela`);

  /* textos: tamanho, corte e sobreposição */
  const textos = [], it = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  while (it.nextNode()) {
    const n = it.currentNode, e = n.parentElement; if (!n.data.trim() || !e || /SCRIPT|STYLE|TEXTAREA|OPTION/.test(e.tagName) || oculto(e)) continue;
    const r = document.createRange(); r.selectNodeContents(n); const q = r.getBoundingClientRect(); if (q.width < 2 || q.height < 2) continue;
    const s = css(e), px = parseFloat(s.fontSize), svg = e.closest('svg'), real = svg ? px * (e.getScreenCTM()?.a || 1) : px;
    if (real < 12.5 || (!svg && real < 14)) diz('texto pequeno', e, `${real.toFixed(1)}px em "${n.data.trim().slice(0, 24)}"`);
    if (!rola(e) && (q.right > L + 1 || q.left < -1)) diz('fora da tela', e, `"${n.data.trim().slice(0, 24)}"`);
    for (let p = e; p && p !== raiz; p = p.parentElement) {
      const o = css(p); if (/auto|scroll/.test(o.overflowX + o.overflowY)) break;
      if (o.overflowX === 'hidden' || o.overflowX === 'clip') { const b = p.getBoundingClientRect(); if (b.height > 1 && o.textOverflow !== 'ellipsis' && (q.right > b.right + 2 || q.left < b.left - 2 || (o.overflowY !== 'visible' && (q.bottom > b.bottom + q.height * .3 || q.top < b.top - q.height * .3)))) diz('texto cortado', e, `"${n.data.trim().slice(0, 24)}"`); break; }
    }
    if (!svg) { const alto = Math.min(q.height, px * (Math.round(q.height / (parseFloat(s.lineHeight) || px)) || 1)), meio = (q.top + q.bottom) / 2; textos.push({ e, n, t: n.data.trim(), l: q.left, r: q.right, a: meio - alto * .36, b: meio + alto * .36, f: fixo(e), rl: rola(e) }); }
  }
  for (let i = 0; i < textos.length; i++) for (let j = i + 1; j < textos.length; j++) {
    const x = textos[i], y = textos[j]; if (x.f !== y.f || x.rl !== y.rl || x.e.contains(y.e) || y.e.contains(x.e)) continue;
    if (Math.min(x.r, y.r) - Math.max(x.l, y.l) > 3 && Math.min(x.b, y.b) - Math.max(x.a, y.a) > 3) diz('texto sobre texto', x.e, `"${x.t.slice(0, 20)}" e "${y.t.slice(0, 20)}"`);
  }
  /* desenho decorativo por cima de texto do mesmo cartão */
  raiz.querySelectorAll('svg[aria-hidden]:not(button svg):not(.btn svg)').forEach((v) => { if (oculto(v) || css(v).position !== 'absolute') return; const b = v.getBoundingClientRect(); textos.forEach((x) => { if (v.parentElement.contains(x.e) && Math.min(x.r, b.right) - Math.max(x.l, b.left) > 6 && Math.min(x.b, b.bottom) - Math.max(x.a, b.top) > 6) diz('desenho sobre texto', x.e, `"${x.t.slice(0, 24)}"`); }); });

  /* alvos de toque */
  const min = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--alvo')) || 44;
  raiz.querySelectorAll('button, a[href], select, input, summary, [role=option]').forEach((e) => {
    if (oculto(e)) return; const b = e.getBoundingClientRect(); if (!b.width || (css(e).display === 'inline' && e.closest('p'))) return;
    if (b.height < min - .5 || b.width < Math.min(min, 44) - .5) diz('alvo pequeno', e, `${b.width.toFixed()}x${b.height.toFixed()}, mínimo ${min}`);
  });
  /* rótulo de botão ou número quebrado em linhas demais */
  textos.forEach((x) => { const b = x.e.closest('[role=tab], .btn, .segmentos button, td, dd'); if (!b) return; const r = document.createRange(); r.selectNodeContents(x.n); const n = [...r.getClientRects()].reduce((a, q) => a.length && Math.abs(a[a.length - 1] - q.top) < 6 ? a : [...a, q.top], []).length, max = b.matches('[role=tab]') ? 3 : 1; if (n > max) diz('rótulo quebrado', b, `${n} linhas em "${x.t.slice(0, 24)}"`); });
  /* quase alinhado: irmãos na mesma linha com 1 a 5 px de diferença no topo, ou na mesma coluna na esquerda */
  raiz.querySelectorAll('*').forEach((p) => {
    const d = css(p).display; if (!/grid|flex/.test(d) || p.children.length < 2 || p.closest('svg') || oculto(p) || /center|baseline|end/.test(css(p).alignItems)) return;
    const f = [...p.children].filter((c) => !oculto(c) && !/absolute|fixed/.test(css(c).position)).map((c) => [c, c.getBoundingClientRect()]).filter(([, b]) => b.width > 24 && b.height > 24);
    for (let i = 1; i < f.length; i++) { const [c, b] = f[i], a = f[i - 1][1], dt = Math.abs(b.top - a.top), dl = Math.abs(b.left - a.left); if (b.left >= a.right - 1 && dt > .9 && dt < 6) diz('quase alinhado', c, `topo difere ${dt.toFixed(1)}px do vizinho`); if (b.top >= a.bottom - 1 && dl > .9 && dl < 6) diz('quase alinhado', c, `esquerda difere ${dl.toFixed(1)}px`); }
  });
  raiz.querySelectorAll('.segmentos').forEach((s) => { if (!oculto(s) && s.scrollWidth > s.clientWidth + 1) diz('opção escondida', s, `faltam ${s.scrollWidth - s.clientWidth}px para mostrar todas`); });
  /* imagens */
  raiz.querySelectorAll('img').forEach((i) => { if (oculto(i)) return; if (i.complete && !i.naturalWidth) { diz('imagem quebrada', i, i.src.slice(-30)); return; } if (!i.naturalWidth) return; const b = i.getBoundingClientRect(); if (css(i).objectFit === 'fill' && b.width > 8 && Math.abs(b.width / b.height - i.naturalWidth / i.naturalHeight) > .06) diz('imagem deformada', i, `${b.width.toFixed()}x${b.height.toFixed()}`); });
  return achados;
}

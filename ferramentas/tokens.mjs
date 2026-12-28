// Auditor de tokens, sem dependências.
//   node ferramentas/tokens.mjs             lista o que está fora do sistema (sai com erro se houver)
//   node ferramentas/tokens.mjs --corrigir  troca cada valor solto pelo token mais próximo
// Uma linha com o comentário "livre: motivo" fica de fora: use só para medida que depende de um desenho.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url)), corrigir = process.argv.includes('--corrigir');
const tokens = readFileSync(raiz + 'css/tokens.css', 'utf8');
const escala = (re) => [...tokens.matchAll(re)].map((m) => [m[1], +m[2]]);
const E = {
  espaco: escala(/(--s\d+): (\d+)px/g), texto: escala(/(--f-\w+): (\d+)px/g), display: escala(/(--d-\d+): (\d+)px/g),
  canto: escala(/(--r-(?!total)\w+): (\d+)px/g)
};
const FAIXAS = ['599.98', '600', '839.98', '840', '1199.98', '1200'];
const definidos = new Set([...tokens.matchAll(/(--[\w-]+):/g)].map((m) => m[1]));
const perto = (tab, v, sobe) => tab.reduce((a, b) => { const x = Math.abs(a[1] - v), y = Math.abs(b[1] - v); return y < x || (y === x && sobe) ? b : a; })[0];
let achados = 0, feitos = 0;
for (const f of ['base.css', 'inicio.css', 'jogos.css']) {
  const css = readFileSync(raiz + 'css/' + f, 'utf8'), locais = new Set([...css.matchAll(/(--[\w-]+):/g)].map((m) => m[1]));
  const saida = css.split('\n').map((linha, i) => {
    if (linha.includes('livre:') || linha.trimStart().startsWith('/*')) return linha;
    const erro = (m) => { achados++; if (!corrigir) console.log(`${f}:${i + 1}  ${m}`); };
    const troca = (de, para, m) => { erro(m); feitos++; return para; };
    for (const [, v] of (linha.match(/@media[^{]*/)?.[0] || '').matchAll(/width: ([\d.]+)px/g)) if (!FAIXAS.includes(v)) erro(`faixa ${v}px não existe; use ${FAIXAS.join(', ')}`);
    if (/#[0-9a-f]{3,8}\b(?![^"(]*\.svg)/i.test(linha.replace(/url\([^)]*\)/g, '').replace(/#000 |#000,|\(#000/g, '')) && !/^\s*[#.][\w-]+[^{]*\{[^#]*\}\s*$/.test(linha)) {
      const cor = linha.match(/:[^;{}]*?(#[0-9a-f]{3,8})\b/i); if (cor && !/mask/.test(linha)) erro(`cor solta ${cor[1]}`);
    }
    for (const [, v] of linha.matchAll(/var\((--[\w-]+)/g)) if (!definidos.has(v) && !locais.has(v) && !/^--(v|x|w|d|a|dx|cor|f|ft|fx|fy|fw|gx|gy|luz|n)$/.test(v)) erro(`token ${v} não existe`);
    return linha.replace(/(?<![\w-])(gap|row-gap|padding(?:-[a-z]+)*|margin(?:-[a-z]+)*|font-size|font|border-radius): ([^;}]+)/g, (tudo, p, v) => {
      const novo = v.replace(/(?<![\w.-])(\d+(?:\.\d+)?)px/g, (px, n, pos) => {
        n = +n;
        if (p === 'font-size' || p === 'font') {
          if (v[pos - 1] === '/') return px;
          const tab = p === 'font' && /display/.test(v) ? E.display : n > 18 ? E.display : E.texto;
          return troca(px, `var(${perto(tab, n, true)})`, `${p}: ${v}`);
        }
        if (p === 'border-radius') return troca(px, `var(${perto(E.canto, n, true)})`, `${p}: ${v}`);
        return n < 4 ? px : troca(px, `var(${perto(E.espaco, n, !/gap/.test(p))})`, `${p}: ${v}`);
      });
      return `${p}: ${novo}`;
    });
  }).join('\n');
  if (corrigir && saida !== css) writeFileSync(raiz + 'css/' + f, saida);
}
console.log(corrigir ? `${feitos} valor(es) trocado(s) por token.` : achados ? `${achados} valor(es) fora do sistema. Rode com --corrigir e confira na tela.` : 'Tokens: tudo dentro do sistema.');
process.exit(!corrigir && achados ? 1 : 0);

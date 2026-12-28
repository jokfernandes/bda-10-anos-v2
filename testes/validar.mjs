// Validação sem dependências: node testes/validar.mjs
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url));
const ler = (f) => readFileSync(raiz + f, 'utf8');
let erros = 0;
const ok = (c, m) => { if (!c) { erros++; console.error('ERRO: ' + m); } };

for (const f of readdirSync(raiz + 'js')) { try { execFileSync(process.execPath, ['--check', raiz + 'js/' + f]); } catch { ok(false, 'sintaxe em js/' + f); } }

const cx = vm.createContext({});
vm.runInContext(ler('js/dados.js') + ler('js/evento.js') + ';globalThis.D = DATA; globalThis.E = EVENTO;', cx);
const { D, E } = cx, mcs = D.flatMap((t) => t.mcs);
ok(D.length === 16, `esperava 16 trios, achei ${D.length}`);
ok(mcs.length === 48, `esperava 48 MCs, achei ${mcs.length}`);
ok(D.every((t) => t.mcs.length === 3), 'todo trio precisa de 3 MCs');
ok(new Set(mcs.map((m) => m.slug)).size === 48, 'slug repetido');
ok(mcs.filter((m) => m.estreante).length === 10, 'esperava 10 estreantes');
for (const m of mcs) {
  for (const k of ['nome', 'slug', 'estado', 'fotoUrl', 'videoUrl']) ok(m[k], `${m.nome} sem ${k}`);
  if (m.estreante) ok(m.aproveitTrio === null, `${m.nome}: estreante usa null, nunca 0`);
  else ok(m.finaisAniv === m.titulosAniv + m.vicesAniv, `${m.nome}: finais diferente de títulos + vices`);
  for (const [g, d, a] of [['batalhasTrioGanhos', 'batalhasTrioDisp', 'aproveitBatalhasTrio'], ['roundsTrioGanhos', 'roundsTrioDisp', 'aproveitTrio'], ['roundsIndGanhos', 'roundsIndDisp', 'aproveitInd']])
    if (m[d]) ok(m[g] <= m[d] && Math.abs(m[g] / m[d] - m[a]) < 0.011, `${m.nome}: ${a} não bate com ${g}/${d}`);
}
// a chave oficial precisa ser coerente: quem vence uma fase aparece na seguinte
const F = ['oitavas', 'quartas', 'semi', 'final'];
ok(new Set(E.chave.oitavas.flatMap((j) => j.slice(0, 2))).size === 16, 'as oitavas precisam ter os 16 trios');
F.slice(1).forEach((f, i) => E.chave[f].forEach((j, k) => { const v = [0, 1].map((s) => E.chave[F[i]][k * 2 + s][0]); ok(v.includes(j[0]) && v.includes(j[1]), `${f} ${k + 1} não bate com a fase anterior`); }));
ok(E.chave.final[0][0] === E.campeao && E.chave.final[0][1] === E.vice, 'campeão ou vice não bate com a final');

// soma da BDA 10 Anos: sai da chave, não mexe em dados.js e não soma duas vezes
const S = vm.runInContext('somarEvento(somarEvento(JSON.parse(JSON.stringify(DATA)), EVENTO), EVENTO)', cx), novos = S.flatMap((t) => t.mcs), total = (k) => novos.reduce((a, m) => a + m.d10[k], 0);
ok(total('participacoesAniv') === 48 && total('titulosAniv') === 3 && total('vicesAniv') === 3 && total('finaisAniv') === 6, 'soma da BDA 10 Anos com total errado');
ok(total('batalhasTrioGanhos') === 45 && total('batalhasTrioDisp') === 90, '15 batalhas dão 45 vitórias e 90 participações individuais');
ok(total('roundsTrioGanhos') === 90 && total('roundsTrioDisp') === 180, '15 batalhas dão 30 rounds de trio, 3 MCs de cada lado');
ok(total('roundsIndGanhos') === 28 && total('roundsIndDisp') === 56, 'a chave tem 28 rounds individuais');
for (const f of F) E.chave[f].forEach(([v, p, rv, rp], k) => {
  const x = E.x1[f][k], tem = (t, s) => D[t].mcs.some((m) => m.slug === s), gv = x.filter(([g]) => tem(v, g)).length;
  ok(x.every(([g, q]) => (tem(v, g) && tem(p, q)) || (tem(p, g) && tem(v, q))), `${f} ${k + 1}: x1 com MC de fora da batalha`);
  ok(x.length === rv + rp - 2 && rv - gv >= 0 && rp - (x.length - gv) >= 0, `${f} ${k + 1}: x1 não fecham com o placar`);
});
novos.forEach((m) => { for (const [g, d, a] of [['roundsTrioGanhos', 'roundsTrioDisp', 'aproveitTrio'], ['roundsIndGanhos', 'roundsIndDisp', 'aproveitInd']]) if (m[d]) ok(m[g] <= m[d] && Math.abs(m[g] / m[d] - m[a]) < 0.011, `${m.nome}: ${a} errado depois da soma`); });
novos.forEach((m, i) => { if (E.somarNoSite) ok(m.titulosAniv === (mcs[i].titulosAniv || 0) + m.d10.titulosAniv, m.nome + ': título somado errado'); ok(m.finaisAniv === m.titulosAniv + m.vicesAniv, m.nome + ': finais não fecham depois da soma'); });

for (const p of ['index.html', 'tierlist.html', 'batalha.html']) {
  const h = ler(p), ids = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  ok(new Set(ids).size === ids.length, p + ': id repetido');
  for (const [, u] of h.matchAll(/(?:src|href)="((?:css|js|assets)\/[^"]+)"/g)) ok(existsSync(raiz + u), `${p}: falta ${u}`);
}
console.log(erros ? `${erros} erro(s)` : 'Tudo certo: 16 trios, 48 MCs, chave oficial coerente, arquivos no lugar.');
process.exit(erros ? 1 : 0);

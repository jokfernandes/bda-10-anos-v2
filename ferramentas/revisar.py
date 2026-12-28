#!/usr/bin/env python3
"""Revisão visual da BDA 10 Anos: abre o site de verdade, fotografa e mede.

  pip install playwright && playwright install chromium
  python3 ferramentas/revisar.py                  tudo: 6 larguras, 2 temas, todas as telas
  python3 ferramentas/revisar.py --rapido         celular, tablet e computador no escuro
  python3 ferramentas/revisar.py --tela fama      só as telas com esse nome

Saída em revisao/: um PNG por tela e tamanho, index.html com tudo lado a lado e relatorio.md.
Sai com erro se houver problema medido. Medir não substitui olhar: abra as imagens.
"""
import argparse, functools, http.server, os, pathlib, shutil, sys, threading
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SAIDA = RAIZ / 'revisao'
TAMANHOS = {'celular-320': (320, 640), 'celular': (390, 844), 'medio-600': (600, 960), 'tablet': (820, 1180), 'tablet-deitado': (1024, 768), 'computador': (1440, 900)}
FOTOGRAFA = {'celular', 'tablet', 'tablet-deitado', 'computador'}
def clica(*s): return lambda g: [(g.locator(x).first.click(), g.wait_for_timeout(250)) for x in s]
TELAS = {
    'inicio': ('index.html', None, None),
    'trios-abertos': ('index.html#trio-14', clica('[data-todos]'), '#palco'),
    'radar': ('index.html#trio-10', clica('.radar summary'), '#palco'),
    'elenco': ('index.html#mcs', None, None),
    **{f'fama-{i + 1}': ('index.html', clica(f'#fama-{i}'), '#fama') for i in range(8)},
    'comparar-trios': ('index.html#comparar=10,14', None, '#comparar'),
    'ficha': ('index.html#mc-barreto', None, None),
    'busca': ('index.html', clica('[data-busca]'), None),
    'batalha': ('batalha.html', None, None),
    'arena': ('batalha.html', clica('[data-m=mc]'), None),
    'arena-trios': ('batalha.html', clica('[data-m=trio]'), None),
    'chave': ('batalha.html#chave', clica('#c-sortear'), None),
    'chave-oficial': ('batalha.html#oficial', None, None),
    'tierlist': ('tierlist.html', None, None),
    'tierlist-colocando': ('tierlist.html', clica('[data-k=sid]'), None),
}

def servidor():
    class Mudo(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Mudo, directory=str(RAIZ)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{s.server_port}/'

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--rapido', action='store_true'); ap.add_argument('--tela', default=''); op = ap.parse_args()
    shutil.rmtree(SAIDA, ignore_errors=True); SAIDA.mkdir()
    url, medir, linhas, fotos = servidor(), (RAIZ / 'ferramentas/medir.js').read_text(), {}, []
    tamanhos = {k: v for k, v in TAMANHOS.items() if not op.rapido or k in ('celular', 'tablet', 'computador')}
    with sync_playwright() as p:
        chrome = os.environ.get('CHROME') or next((c for c in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(c)), None)
        nav = p.chromium.launch(executable_path=chrome, args=['--no-sandbox'])
        for tema in (['dark'] if op.rapido else ['dark', 'light']):
            for tam, (w, h) in tamanhos.items():
                toque = w < 1024
                cx = nav.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce', has_touch=toque, is_mobile=toque)
                cx.add_init_script(f"localStorage.setItem('bda10:tema','{tema}')")
                # vídeo e miniatura vêm de fora: a revisão não depende deles
                cx.route(lambda u: not u.startswith(url), lambda r: r.abort())
                for tela, (alvo, acao, foco) in TELAS.items():
                    if op.tela not in tela: continue
                    g, erros = cx.new_page(), []
                    g.on('pageerror', lambda e: erros.append(str(e)))
                    g.goto(url + alvo, wait_until='load'); g.wait_for_timeout(350)
                    try:
                        if acao: acao(g)
                    except Exception as e: erros.append('ação falhou: ' + str(e).split('\n')[0])
                    g.evaluate("async () => { document.documentElement.style.scrollBehavior = 'auto'; for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } scrollTo(0, 0); const fotos = [...document.images].filter((i) => i.src.startsWith(location.origin)); fotos.forEach((i) => { i.loading = 'eager'; }); await document.fonts.ready; await Promise.race([new Promise((r) => setTimeout(r, 5000)), Promise.all(fotos.map((i) => i.decode().catch(() => {})))]); }")
                    g.wait_for_timeout(250)
                    for a in g.evaluate(medir) + [{'tipo': 'erro de script', 'onde': tela, 'm': e} for e in erros]:
                        linhas.setdefault((a['tipo'], a['onde'], a['m']), set()).add(f'{tela} {tam} {tema}')
                    if tam in FOTOGRAFA:
                        arq = f'{tela}-{tam}-{tema}.png'
                        # recorte de seção: some com o que é fixo, para não cobrir a foto
                        if foco: g.add_style_tag(content='.topo,.barra,.pular{visibility:hidden!important}')
                        if foco: g.locator(foco).first.screenshot(path=str(SAIDA / arq))
                        else: g.screenshot(path=str(SAIDA / arq), full_page=not g.locator('dialog[open]').count())
                        fotos.append((tela, tam, tema, arq))
                    g.close()
                cx.close()
        nav.close()
    md = ['# Revisão visual', '', f'{len(fotos)} imagens. {len(linhas)} problema(s) medido(s).', '']
    md += [f'- **{t}** `{o}`: {m} ({len(v)}x, ex.: {sorted(v)[0]})' for (t, o, m), v in sorted(linhas.items())]
    (SAIDA / 'relatorio.md').write_text('\n'.join(md) + '\n')
    grupos = {}
    for tela, tam, tema, arq in fotos: grupos.setdefault((tela, tema), []).append((tam, arq))
    corpo = ''.join(f'<h2>{t} ({m})</h2><div>' + ''.join(f'<figure><figcaption>{n}</figcaption><a href="{a}"><img loading="lazy" src="{a}"></a></figure>' for n, a in v) + '</div>' for (t, m), v in grupos.items())
    (SAIDA / 'index.html').write_text('<!doctype html><meta charset="utf-8"><title>Revisão visual</title><style>body{font:16px system-ui;margin:24px;background:#222;color:#eee}div{display:flex;gap:16px;overflow:auto;align-items:start}figure{margin:0}img{height:560px;display:block}</style>' + corpo)
    print('\n'.join(md[2:]))
    sys.exit(1 if linhas else 0)

if __name__ == '__main__': main()

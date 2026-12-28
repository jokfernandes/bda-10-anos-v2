"""Baixa as fotos do R2 e gera versões WebP leves em assets/fotos.

Uso: pip install pillow && python ferramentas/fotos.py [--todas]
Para cada MC: slug.webp (até 960 px) e slug-p.webp (até 480 px). Para cada trio: trio-N.webp e trio-N-p.webp.
"""
import io, re, sys, urllib.request
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "assets" / "fotos"
DESTINO.mkdir(parents=True, exist_ok=True)
dados = (RAIZ / "js" / "dados.js").read_text(encoding="utf-8")
itens = [(m.group(1), m.group(2)) for m in re.finditer(r'"slug": "([^"]+)".*?"fotoUrl": "([^"]+)"', dados)]
itens += [(f"trio-{i}", u) for i, u in enumerate(re.findall(r'"fotoTrioUrl": "([^"]+)"', dados), 1)]
falhas = []
for nome, url in itens:
    if (DESTINO / f"{nome}-p.webp").exists() and "--todas" not in sys.argv:
        continue
    try:
        pedido = urllib.request.Request(url, headers={"User-Agent": "bda10-fotos"})
        img = Image.open(io.BytesIO(urllib.request.urlopen(pedido, timeout=60).read())).convert("RGB")
        for sufixo, lado, q in (("", 960, 82), ("-p", 480, 78)):
            c = img.copy()
            c.thumbnail((lado, lado), Image.LANCZOS)
            c.save(DESTINO / f"{nome}{sufixo}.webp", quality=q, method=6)
        print("ok", nome, img.size)
    except Exception as e:
        falhas.append(nome)
        print("FALHOU", nome, url, e)
print(f"{len(itens) - len(falhas)} de {len(itens)} prontas")
sys.exit(1 if falhas else 0)

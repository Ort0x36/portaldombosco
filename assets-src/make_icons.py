"""Gera os ícones do app (PWA) a partir do monograma DB: ../icons/icon-192.png, icon-512.png, maskable-512.png
e ../apple-touch-icon.png (180). Fundo marinho cheio, sem transparência. Uso: python3 assets-src/make_icons.py"""
import json, pathlib, subprocess
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent; OUT = HERE.parent / "icons"; OUT.mkdir(exist_ok=True)
js = "const DB=require(%s);const C=DB.C;process.stdout.write(JSON.stringify(DB.mono('',{dA:C.tealL,dB:'#9BE6E3'})))" % json.dumps(str(HERE / "marca.js"))
MONO = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
def html(px, frac):  # frac: largura do monograma em relação ao ícone (maskable: zona segura de 80% do diâmetro)
    w = round(px * frac); h = round(w * 92 / 132)
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{{margin:0}}body{{width:{px}px;height:{px}px;background:#0B1F49;display:grid;place-items:center;overflow:hidden}}
    .m{{width:{w}px;height:{h}px;transform:translateX({round(px*0.02)}px)}}.m svg{{width:100%;height:100%;overflow:visible}}</style></head><body><div class="m">{MONO}</div></body></html>"""
ALVOS = [("icons/icon-192.png", 192, .66), ("icons/icon-512.png", 512, .66), ("icons/maskable-512.png", 512, .50), ("apple-touch-icon.png", 180, .62)]
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, px, frac in ALVOS:
        pg = b.new_page(viewport={"width": px, "height": px}); pg.set_content(html(px, frac)); pg.wait_for_timeout(150)
        pg.screenshot(path=str(HERE.parent / nome), omit_background=False); pg.close()
    b.close()
for nome, px, _ in ALVOS: print(nome, (HERE.parent / nome).stat().st_size // 1024, "KB")

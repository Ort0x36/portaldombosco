"""Gera ../og-image.jpg (1200x630), a prévia do link no WhatsApp. Uso: python3 assets-src/make_og.py
Monograma grande, nome do portal, frase que diz o que é e um celular desenhado com a tela da portaria.
JPEG abaixo de 300 KB."""
import json, pathlib, subprocess
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent; FONTS = (HERE.parent / "fonts").as_uri()
js = "const DB=require(%s);process.stdout.write(JSON.stringify({m:DB.mono('width=\"190\" height=\"133\"'),r:DB.ico('relogio','width=\"44\" height=\"44\"'),e:DB.ico('escudo','width=\"44\" height=\"44\"'),c:DB.ico('calendario','width=\"44\" height=\"44\"')}))" % json.dumps(str(HERE / "marca.js"))
M = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
HTML = f"""<!DOCTYPE html><html><head><meta charset="utf-8">
<style>
@font-face{{font-family:"Barlow Condensed";font-weight:700;src:url({FONTS}/barlow-condensed-700.woff2)}}
@font-face{{font-family:Figtree;font-weight:400 700;src:url({FONTS}/figtree.woff2)}}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;background:#0B1F49;color:#fff;font-family:Figtree;position:relative}}
.arco{{position:absolute;right:-180px;top:-160px;width:760px;height:760px;border-radius:50%;background:#12306B}}
.arco2{{position:absolute;right:120px;bottom:-260px;width:420px;height:420px;border-radius:50%;background:#0E5C78}}
.tx{{position:absolute;left:72px;top:70px;width:600px}}
.tx svg{{display:block;margin-bottom:26px}}
h1{{font:700 92px/0.92 "Barlow Condensed";letter-spacing:.5px}}
h1 span{{color:#FF891C}}
.eq{{font:700 30px/1 Figtree;color:#5CC9C6;letter-spacing:.06em;margin-top:12px}}
p{{font-size:28px;line-height:1.35;color:#E4EEF6;margin-top:26px;width:560px}}
.chip{{display:inline-block;margin-top:28px;background:#FFB21C;color:#0B1F49;font-weight:700;font-size:22px;border-radius:12px;padding:9px 16px}}
.cel{{position:absolute;right:96px;top:58px;width:330px;height:600px;border-radius:44px;background:#F4F8FB;border:12px solid #14223A;padding:26px 18px;display:grid;gap:14px;align-content:start}}
.cel .t{{font:700 34px/1 "Barlow Condensed";color:#12306B}}
.cel .s{{font-size:17px;color:#4A5873;margin-top:-6px}}
.card{{background:#fff;border:1px solid #D3DEEA;border-radius:18px;padding:14px;display:flex;gap:12px;align-items:center;color:#14223A}}
.card b{{display:block;font-size:19px}} .card small{{display:block;font-size:15px;color:#4A5873}}
.av{{width:46px;height:46px;border-radius:50%;background:#FFE9D2;color:#8A3D00;font-weight:700;font-size:18px;display:grid;place-items:center;flex:none}}
.ok{{background:#11696A;color:#fff;border-radius:14px;padding:14px;font-weight:700;font-size:19px;text-align:center}}
</style></head><body><div class="arco"></div><div class="arco2"></div>
<div class="tx">{M['m']}<h1>Portal <span>Dom Bosco</span></h1><div class="eq">EQUIPE · VILA MATILDE</div>
<p>A rotina da escola num lugar só: portaria, matrículas, ocorrências e pedidos das famílias.</p><span class="chip">Prévia com dados fictícios</span></div>
<div class="cel"><div class="t">Portaria</div><div class="s">Quem está chegando ou saindo?</div>
<div class="card"><span class="av">PR</span><div><b>Atraso às 07:42</b><small>Mensagem pronta para a mãe</small></div></div>
<div class="card">{M['e']}<div><b>Saída antecipada</b><small>Autorizado e documento conferidos</small></div></div>
<div class="card">{M['c']}<div><b>Visita pedida pelo site</b><small>Já está no funil da secretaria</small></div></div>
<div class="ok">Registrar atraso</div></div>
</body></html>"""
tmp = HERE / "og-image.html"; tmp.write_text(HTML, encoding="utf-8")
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1200, "height": 630})
    pg.goto(tmp.as_uri()); pg.wait_for_load_state("networkidle"); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(500)
    pg.screenshot(path=str(HERE.parent / "og-image.jpg"), type="jpeg", quality=86); b.close()
tmp.unlink()
kb = (HERE.parent / "og-image.jpg").stat().st_size // 1024
print("og-image.jpg", kb, "KB", "(ATENÇÃO: acima de 300 KB)" if kb > 300 else "")

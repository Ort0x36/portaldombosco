"""Gera ../index.html, favicon.svg, robots.txt e sitemap.xml a partir de index.src.html.
Uso: python3 assets-src/build.py   (rodar dentro de sistema/site)
Junta num arquivo só: app.css + marca.js (desenhos da marca da landing) + dados.js (dados fictícios) + app1..4.js (portal).
Os desenhos fixos da página (monograma, fachada, ícones da entrada) saem do marca.js pelo node, na hora do build.
O _ferramentas/publicar.py troca SITE sozinho pelo domínio real da Vercel."""
import json, pathlib, re, subprocess
HERE = pathlib.Path(__file__).resolve().parent; SITE_DIR = HERE.parent
SITE = "https://portaldombosco.vercel.app/"
OG_VER = 1
PREVIEW = True   # noindex enquanto for prévia

# desenhos da marca, gerados pelo marca.js (mesmo arquivo da landing, sem rebrand)
js = """const DB=require(%s);const o={mono:DB.mono('class="mono"'),intro:DB.mono(''),escola:DB.escola('class="esc"'),ico:{}};
for(const k of Object.keys(DB.ICO))o.ico[k]=DB.ico(k,'');process.stdout.write(JSON.stringify(o));""" % json.dumps(str(HERE / "marca.js"))
M = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
def pref(s, p):  # ids únicos: os gradientes gerados aqui não podem colidir com os que o portal gera no navegador
    return re.sub(r'(id="|url\(#)db', r"\g<1>" + p, s)

I = {
 "MONO": pref(M["mono"], "dbh"),
 "MONO_INTRO": pref(M["intro"], "dbi"),
 "ESCOLA": pref(M["escola"], "dbe"),
 "ESCOLA2": pref(M["escola"], "dbf"),
 "CSS": (HERE / "app.css").read_text(encoding="utf-8"),
 "JS": "\n".join((HERE / f).read_text(encoding="utf-8") for f in ["marca.js", "dados-escola.js", "dados-equipe.js", "app1.js", "app2.js", "app3.js", "app4.js"]),
}
t = (HERE / "index.src.html").read_text(encoding="utf-8")
t = t.replace("{{SITE}}", SITE).replace("{{OG_VER}}", str(OG_VER)).replace("{{ROBOTS}}", '<meta name="robots" content="noindex">' if PREVIEW else "")
t = re.sub(r"\{\{ico:(\w+)\}\}", lambda m: M["ico"][m.group(1)], t)
for k in ["MONO", "MONO_INTRO", "ESCOLA2", "ESCOLA", "CSS"]:
    t = t.replace("{{%s}}" % k, I[k])
assert "{{" not in t.replace("{{JS}}", ""), "marcador sem valor: " + t[t.index("{{"):t.index("{{") + 30]
t = t.replace("{{JS}}", I["JS"])  # por último: o JS pode ter chaves duplas no meio do código
(SITE_DIR / "index.html").write_text(t, encoding="utf-8")
fav = M["intro"].replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1).replace(' aria-hidden="true"', "")
(SITE_DIR / "favicon.svg").write_text(fav, encoding="utf-8")
(SITE_DIR / "robots.txt").write_text(("User-agent: *\nDisallow: /\n" if PREVIEW else "User-agent: *\nAllow: /\n") + f"Sitemap: {SITE}sitemap.xml\n", encoding="utf-8")
(SITE_DIR / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{SITE}</loc></url></urlset>\n', encoding="utf-8")
print("index.html", (SITE_DIR / "index.html").stat().st_size // 1024, "KB")

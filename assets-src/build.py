"""Gera ../index.html, favicon.svg, robots.txt e sitemap.xml a partir de index.src.html.
Uso: python3 assets-src/build.py   (rodar dentro de sistema/site)
Junta num arquivo só: app.css + marca.js (desenhos da marca da landing) + dados.js (dados fictícios) + app1..4.js (portal).
Os desenhos fixos da página (monograma, fachada, ícones da entrada) saem do marca.js pelo node, na hora do build.
O _ferramentas/publicar.py troca SITE sozinho pelo domínio real da Vercel."""
import hashlib, json, pathlib, re, subprocess
HERE = pathlib.Path(__file__).resolve().parent; SITE_DIR = HERE.parent
SITE = "https://portaldombosco.vercel.app/"
OG_VER = 1
PREVIEW = True   # noindex enquanto for prévia
LOGIN_ESTILO = 1  # tela de login: 1 = "Dividida com a marca" (escolhida pelo Wendel); 3 = "Cartão central com o monograma". Molde e CSS em assets-src/login/

# desenhos da marca, gerados pelo marca.js (mesmo arquivo da landing, sem rebrand)
js = """const DB=require(%s);const C=DB.C;const o={mono:DB.mono('class="mono"'),intro:DB.mono(''),escola:DB.escola('class="esc"'),pn:DB.mono('',{dA:C.tealL,dB:'#9BE6E3'}),agua:DB.mono('class="lg-agua"',{dA:'#fff',dB:'#fff',bA:'#fff',bB:'#fff',check:'#fff'}),m3:DB.mono(''),ico:{}};
for(const k of Object.keys(DB.ICO))o.ico[k]=DB.ico(k,'');process.stdout.write(JSON.stringify(o));""" % json.dumps(str(HERE / "marca.js"))
M = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
def pref(s, p):  # ids únicos: os gradientes gerados aqui não podem colidir com os que o portal gera no navegador
    return re.sub(r'(id="|url\(#)db', r"\g<1>" + p, s)

# ---------- modo claro, escuro e sistema (estudo: sistema/cores-claro-escuro.md) ----------
SETA = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 8l5 5 5-5' fill='none' stroke='%23{}' stroke-width='2.2' stroke-linecap='round'/%3E%3C/svg%3E\")"
FIXOS = {"--lado": "264px", "--r": "16px", "--f-tt": '"Barlow Condensed",system-ui,sans-serif', "--f-tx": "Figtree,system-ui,sans-serif",
         "--marinhoD": "#0B1F49", "--petroleo": "#0E5C78", "--teal": "#239394", "--tealL": "#5CC9C6", "--laranja": "#FF891C", "--amarelo": "#FFB21C", "--on-cta": "#1A1206", "--teal-btn": "#11696A"}
CLARO = {"--gelo": "#F4F8FB", "--surface": "#FFFFFF", "--nuvem": "#E4EEF6", "--linha": "#D3DEEA", "--tinta": "#14223A", "--suave": "#4A5873",
         "--marinho": "#12306B", "--on-brand": "#FFFFFF", "--navy": "#12306B", "--laranjaD": "#B04F00", "--tealD": "#11696A", "--campo": "#B9C7D8", "--foco": "#B04F00",
         "--seta": SETA.format("12306B"), "--sh": "0 1px 2px rgba(11,31,73,.06),0 8px 24px -14px rgba(11,31,73,.22)", "--ico-traco": "#0B1F49",
         "--ok-f": "#E2F3F1", "--ok-t": "#0C5859", "--al-f": "#FFF0DC", "--al-t": "#8A3D00", "--pe-f": "#FDE8E8", "--pe-t": "#A31919", "--in-f": "#E4EEF6", "--in-t": "#12306B", "--ne-f": "#EEF1F5", "--ne-t": "#3B475C",
         "--pe2-f": "#FFF4F3", "--pe2-b": "#D92D20", "--pe2-t": "#7A1010", "--al2-f": "#FFF8EE", "--al2-t": "#6B3000", "--ok2-f": "#F0FAF8", "--ok2-t": "#0A4A4B",
         "--msg-f": "#F3F7F2", "--msg-b": "#CFE3D3", "--msg-t": "#0B5A2F",
         "--av0f": "#DDF1F0", "--av0t": "#0C5859", "--av1f": "#FFE9D2", "--av1t": "#8A3D00", "--av2f": "#E2E9F7", "--av2t": "#12306B", "--av3f": "#FFF3D1", "--av3t": "#6B4A00", "--av4f": "#EDE6F7", "--av4t": "#4B2D7F",
         "--e0f": "#E4EEF6", "--e0t": "#12306B", "--e1f": "#DCEFF3", "--e1t": "#0B4E5F", "--e2f": "#D3ECE9", "--e2t": "#0C5859", "--e3f": "#FFF0DC", "--e3t": "#8A3D00", "--e4f": "#FFE6C7", "--e4t": "#7A3300", "--e5f": "#E6F4EC", "--e5t": "#14532D", "--e6f": "#11696A", "--e6t": "#FFFFFF"}
ESCURO = {"--gelo": "#0C1526", "--surface": "#131F35", "--nuvem": "#1B2A45", "--linha": "#2C3D5C", "--tinta": "#E8EEF7", "--suave": "#A9B6CB",
          "--marinho": "#8DB4F5", "--on-brand": "#0C1526", "--navy": "#16315F", "--laranjaD": "#FFA24D", "--tealD": "#5CC9C6", "--campo": "#3D5279", "--foco": "#FFB21C",
          "--seta": SETA.format("8DB4F5"), "--sh": "0 0 0 transparent", "--ico-traco": "#DDE6F3",
          "--ok-f": "#12352F", "--ok-t": "#5BD49A", "--al-f": "#2A2312", "--al-t": "#FFB21C", "--pe-f": "#2E1A1C", "--pe-t": "#FF8A80", "--in-f": "#1B2A45", "--in-t": "#8DB4F5", "--ne-f": "#1B2A45", "--ne-t": "#C9D3E2",
          "--pe2-f": "#2E1A1C", "--pe2-b": "#FF8A80", "--pe2-t": "#FFC9C3", "--al2-f": "#2A2312", "--al2-t": "#FFD9A0", "--ok2-f": "#12352F", "--ok2-t": "#B8F0D8",
          "--msg-f": "#10261C", "--msg-b": "#24543A", "--msg-t": "#5BD49A",
          "--av0f": "#12352F", "--av0t": "#7FE0D2", "--av1f": "#3A2412", "--av1t": "#FFB877", "--av2f": "#1E2E52", "--av2t": "#A9C5F7", "--av3f": "#332A10", "--av3t": "#FFD36B", "--av4f": "#2B2142", "--av4t": "#C9B5F0",
          "--e0f": "#1B2A45", "--e0t": "#A9C5F7", "--e1f": "#15323C", "--e1t": "#8FDDEB", "--e2f": "#12352F", "--e2t": "#7FE0D2", "--e3f": "#3A2412", "--e3t": "#FFB877", "--e4f": "#40280E", "--e4t": "#FFC98F", "--e5f": "#143522", "--e5t": "#86E0A8", "--e6f": "#5CC9C6", "--e6t": "#0C1526"}
# Design system comum (sistema/ux/ds, cópia em assets-src/ds): ele declara os tokens com os nomes novos (--bg, --brand, --warn-t...).
# Os nomes antigos deste portal viram apelidos dos novos, para nada quebrar enquanto cada módulo migra para as classes ds-.
APELIDOS = {"--gelo": "--bg", "--nuvem": "--surface-2", "--linha": "--line", "--tinta": "--text", "--suave": "--muted", "--marinho": "--brand",
            "--laranjaD": "--accent-txt", "--tealD": "--teal-txt", "--laranja": "--cta", "--marinhoD": "--deep", "--foco": "--focus", "--campo": "--field-line",
            "--al-t": "--warn-t", "--al-f": "--warn-f", "--pe-t": "--danger-t", "--pe-f": "--danger-f", "--in-t": "--info-t", "--in-f": "--info-f"}
DO_DS = ["--surface", "--on-brand", "--on-cta", "--ok-t", "--ok-f", "--ne-t", "--ne-f", "--sh", "--f-tt", "--f-tx"]
for d_ in (FIXOS, CLARO, ESCURO):
    for k in list(d_):
        if k in APELIDOS or k in DO_DS: del d_[k]
FIXOS.update({k: "var(%s)" % v for k, v in APELIDOS.items()})
def bloco(d): return ";".join(k + ":" + v for k, v in d.items())
TEMA = (":root{" + bloco(FIXOS) + ";" + bloco(CLARO) + ";color-scheme:light}\n"
        '@media (prefers-color-scheme:dark){:root:not([data-tema="claro"]){' + bloco(ESCURO) + ";color-scheme:dark}}\n"
        ':root[data-tema="escuro"]{' + bloco(ESCURO) + ";color-scheme:dark}\n")

# ---------- login (mesmo molde do Portal do Aluno e da Família; sistema/login-opcoes/LOGIN-OPCAO-1.md) ----------
LG = HERE / "login"
def molde():
    m = (LG / f"login-{LOGIN_ESTILO}.html").read_text(encoding="utf-8")
    m = m.replace("{{MONO_PN}}", pref(M["pn"], "lps")).replace("{{MONO_AGUA}}", pref(M["agua"], "las")).replace("{{MONO_3}}", pref(M["m3"], "l3s")).replace("{{GL}}", "lg-gl-s")
    m = m.replace("{{H1_ID}}", ' id="t-entrada"').replace("{{SAUD_ID}}", ' id="saud"')
    return m.replace("<!--CONTEUDO-->", (LG / "conteudo-equipe.html").read_text(encoding="utf-8"))
LOGIN_CSS = (LG / "login-base.css").read_text(encoding="utf-8") + "\n" + (LG / f"login-{LOGIN_ESTILO}.css").read_text(encoding="utf-8")

I = {
 "LOGIN": molde(),
 "MONO": pref(M["mono"], "dbh"),
 "MONO_INTRO": pref(M["intro"], "dbi"),
 "ESCOLA": pref(M["escola"], "dbe"),
 "ESCOLA2": pref(M["escola"], "dbf"),
 "CSS": TEMA + (HERE / "ds" / "ds.css").read_text(encoding="utf-8") + "\n" + (HERE / "app.css").read_text(encoding="utf-8") + "\n" + LOGIN_CSS,
 # modelos de planilha da implantação (site/modelos/*.csv) entram no JS para a conferência funcionar sem rede
 "JS": "var MODELOS_CSV = " + json.dumps({f.name: f.read_text(encoding="utf-8").lstrip("\ufeff") for f in sorted((SITE_DIR / "modelos").glob("*.csv"))}, ensure_ascii=False) + ";\n" +
       "\n".join((HERE / f).read_text(encoding="utf-8") for f in ["decisoes.js", "marca.js", "ds/ds.js", "dados-escola.js", "dados-equipe.js", "app1.js", "app2.js", "app3.js", "app4.js", "app5.js", "app6.js", "app7.js", "app9.js", "app8.js"]),
}
t = (HERE / "index.src.html").read_text(encoding="utf-8")
t = t.replace("{{SITE}}", SITE).replace("{{OG_VER}}", str(OG_VER)).replace("{{ROBOTS}}", '<meta name="robots" content="noindex">' if PREVIEW else "")
t = re.sub(r"\{\{ico:(\w+)\}\}", lambda m: M["ico"][m.group(1)], t)
for k in ["LOGIN", "MONO", "MONO_INTRO", "ESCOLA2", "ESCOLA", "CSS"]:
    t = t.replace("{{%s}}" % k, I[k])
assert "{{" not in t.replace("{{JS}}", ""), "marcador sem valor: " + t[t.index("{{"):t.index("{{") + 30]
t = t.replace("{{JS}}", I["JS"])  # por último: o JS pode ter chaves duplas no meio do código
(SITE_DIR / "index.html").write_text(t, encoding="utf-8")
fav = M["intro"].replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1).replace(' aria-hidden="true"', "")
(SITE_DIR / "favicon.svg").write_text(fav, encoding="utf-8")
(SITE_DIR / "robots.txt").write_text(("User-agent: *\nDisallow: /\n" if PREVIEW else "User-agent: *\nAllow: /\n") + f"Sitemap: {SITE}sitemap.xml\n", encoding="utf-8")
(SITE_DIR / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{SITE}</loc></url></urlset>\n', encoding="utf-8")
# ---------- PWA: manifest, service worker (versão = hash do index.html) e página offline (igual ao Portal da Família, sistema/login-opcoes/PWA.md) ----------
MANIFEST = {
    "name": "Dom Bosco Equipe", "short_name": "Dom Bosco Equipe", "lang": "pt-BR", "dir": "ltr",
    "description": "Portal da Equipe do Colégio Dom Bosco Vila Matilde (prévia com dados fictícios).",
    "start_url": "./?origem=app", "scope": "./", "id": "./", "display": "standalone", "orientation": "any",
    "background_color": "#0B1F49", "theme_color": "#0B1F49",
    "icons": [
        {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
    ]
}
(SITE_DIR / "manifest.webmanifest").write_text(json.dumps(MANIFEST, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
versao = hashlib.sha1((SITE_DIR / "index.html").read_bytes()).hexdigest()[:10]
(SITE_DIR / "sw.js").write_text((HERE / "sw.src.js").read_text(encoding="utf-8").replace("{{VERSAO}}", versao), encoding="utf-8")
(SITE_DIR / "offline.html").write_text((HERE / "offline.src.html").read_text(encoding="utf-8").replace("{{MONO}}", pref(M["pn"], "lo")), encoding="utf-8")
print("sw.js versão", versao)
print("index.html", (SITE_DIR / "index.html").stat().st_size // 1024, "KB")

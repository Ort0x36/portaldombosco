"""Teste do design system comum (sistema/ux/ds/demo.html): foco, teclado, máscaras, erro ao lado do campo, um clique,
envio honesto, toast com desfazer, camada e confirmar (Esc, foco preso, foco de volta), contraste claro e escuro, 390 e 1440.
Uso: python3 -u ds_teste.py [URL_DA_PASTA_SISTEMA] [PASTA_PRINTS]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
U=(sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8830/")+"ux/ds/demo.html"
OUT=pathlib.Path(sys.argv[2] if len(sys.argv)>2 else "/tmp/claude-1000/-home-ortiz-projetos-sentiero/4ac743ad-0e3c-465c-9d03-eab5e45fcb79/scratchpad/portal/ds-prints"); OUT.mkdir(parents=True,exist_ok=True)
CONTR=open("/tmp/claude-1000/-home-ortiz-projetos-sentiero/4ac743ad-0e3c-465c-9d03-eab5e45fcb79/scratchpad/portal/escuro.py").read().split('MED="""')[1].split('"""')[0].replace("\\\\","\\")
R=[]; ERR=[]
def ok(c,m): R.append(("  OK   " if c else "  FALHOU ")+m); print(R[-1],flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=["--lang=pt-BR"])
    for w,h,mob in [(390,844,True),(1440,900,False)]:
        for tema in ["claro","escuro"]:
            c=b.new_context(viewport={"width":w,"height":h},is_mobile=mob,has_touch=mob,locale="pt-BR",color_scheme="dark" if tema=="escuro" else "light")
            pg=c.new_page(); pg.on("pageerror",lambda e:ERR.append(str(e)[:200])); pg.on("console",lambda m: m.type=="error" and ERR.append(m.text[:200]))
            pg.goto(U+"?tema="+tema); pg.wait_for_timeout(500)
            r=pg.evaluate(CONTR); tag=f"{w} {tema}"
            ok(not r["contraste"],f"{tag}: contraste de todo texto ({r['contraste'][:3]})")
            ok(pg.evaluate("[...document.querySelectorAll('.ds-status')].every(s=>s.querySelector('svg')&&s.textContent.trim())"),f"{tag}: todo status com ícone e texto")
            gp=pg.evaluate("(()=>{const g=document.querySelector('#grp .ds-grupo'),cs=getComputedStyle(g);return [cs.display,cs.flexWrap,cs.rowGap,cs.columnGap]})()")
            ok(gp==["flex","wrap","8px","8px"],f"{tag}: grupo de etiquetas com 8 px de espaço na linha e na coluna ({gp})")
            ok(pg.evaluate("[...document.querySelectorAll('.ds-nivel,.ds-ictx')].every(e=>e.querySelector('.ds-sr').textContent.trim().length>3)"),f"{tag}: nível e ícone com texto para leitor de tela")
            sr=pg.evaluate("(()=>{const b=document.getElementById('bt-sair'),cs=getComputedStyle(b);return [cs.color,cs.backgroundColor,!!b.querySelector('svg'),b.getBoundingClientRect().height]})()")
            ok(sr[1] in ("rgba(0, 0, 0, 0)","transparent") and sr[0] in ("rgb(179, 38, 30)","rgb(255, 138, 128)") and sr[2] and sr[3]>=44,f"{tag}: botão Sair vermelho de contorno, sem fundo, com ícone e 44 px ({sr})")
            pg.screenshot(path=str(OUT/f"ds-demo-{'cel' if mob else 'desk'}-{tema}.png"),full_page=True)
            if tema=="escuro": c.close(); continue
            # alvos
            peq=pg.evaluate("[...document.querySelectorAll('.ds-bt,.ds-bt-texto,.ds-voltar,.ds-trilha a,.ds-abas>*,.ds-opcoes label span,.ds-camada-x')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<44).map(e=>e.textContent.trim().slice(0,20))")
            ok(not peq,f"{tag}: alvos de 44 px ou mais ({peq[:4]})")
            ok(pg.evaluate("document.querySelectorAll('.ds-trilha [aria-current=page]').length==1"),f"{tag}: trilha marca a tela atual")
            if mob: ok(pg.evaluate("getComputedStyle(document.querySelector('.ds-trilha li.ds-pen')).display!='none' && getComputedStyle(document.querySelector('.ds-trilha li:last-child')).display=='none'"),f"{tag}: no celular a trilha mostra só o penúltimo item")
            # máscaras
            pg.fill("#f-cpf",""); pg.type("#f-cpf","34812956005"); ok(pg.input_value("#f-cpf")=="348.129.560-05","máscara de CPF")
            pg.click("#f-tel"); ok(pg.evaluate("document.getElementById('f-cpf').getAttribute('aria-invalid')")=="false","CPF válido não acusa erro ao sair do campo")
            y0=pg.evaluate("document.querySelector('#f [type=submit]').getBoundingClientRect().top+scrollY")
            pg.fill("#f-cpf",""); pg.type("#f-cpf","12345678900"); pg.click("#f-tel")
            y1=pg.evaluate("document.querySelector('#f [type=submit]').getBoundingClientRect().top+scrollY")
            ok(abs(y1-y0)<1,f"erro do CPF ao sair do campo não empurra o botão ({y0:.0f} e {y1:.0f})")
            ok(pg.evaluate("document.getElementById('f-cpf').getAttribute('aria-invalid')")=="true" and "dígitos não batem" in pg.inner_text("#f-cpf-er"),"CPF com dígito errado acusa ao sair do campo")
            pg.type("#f-tel","11912345678"); ok(pg.input_value("#f-tel")=="(11) 91234-5678","máscara de telefone")
            pg.type("#f-u","maria.silva@x"); ok(pg.input_value("#f-u")=="maria.silva@x","e-mail fica como e-mail")
            pg.fill("#f-u",""); pg.type("#f-u","34812956005"); ok(pg.input_value("#f-u")=="348.129.560-05","e-mail ou CPF: só números vira CPF")
            pg.type("#f-cod","12a34567"); ok(pg.input_value("#f-cod")=="123456","código: só 6 números")
            pg.fill("#f-s","segredo1"); pg.click("[data-ds-olho=f-s]"); ok(pg.get_attribute("#f-s","type")=="text" and pg.get_attribute("[data-ds-olho=f-s]","aria-pressed")=="true","mostrar a senha")
            # erro ao lado do campo
            pg.fill("#f-cpf",""); pg.fill("#f-tel",""); pg.click("#f [type=submit]"); pg.wait_for_timeout(200)
            d=pg.evaluate("(()=>{const i=document.getElementById('f-cpf').getBoundingClientRect(),e=document.getElementById('f-cpf-er').getBoundingClientRect();return e.top-i.bottom})()")
            ok(0<=d<40,f"erro aparece logo abaixo do campo ({d:.0f} px)")
            ok(pg.evaluate("document.activeElement.id")=="f-cpf" and pg.locator(".ds-resumo-erros").count()==1 and "2 campos" in pg.inner_text(".ds-resumo-erros"),"foco no primeiro campo com erro e resumo dos 2 erros")
            ok(pg.get_attribute("#f-cpf","aria-describedby").find("f-cpf-er")>-1,"erro ligado ao campo por aria-describedby")
            pg.type("#f-cpf","2"); ok(pg.get_attribute("#f-cpf","aria-invalid")=="false","digitar limpa o erro daquele campo")
            ok(not pg.is_disabled("#f [type=submit]"),"botão volta a funcionar depois do erro")
            # um clique
            pg.fill("#f-cpf","348.129.560-05"); pg.fill("#f-tel","(11) 91234-5678")
            pg.evaluate("(()=>{const b=document.querySelector('#f [type=submit]');b.click();b.click();b.click()})()"); pg.wait_for_timeout(300)
            ok(pg.inner_text("#env-n")=="1","três cliques rápidos no enviar geram um envio")
            pg.evaluate("(()=>{const b=document.getElementById('bt-vou');b.click();b.click()})()"); pg.wait_for_timeout(100)
            ok(pg.inner_text("#vou-n")=="1","dois toques rápidos em Vou contam um")
            # envio honesto
            pg.click("#bt-enviar"); pg.wait_for_timeout(60)
            ok(pg.is_disabled("#bt-enviar") and "Enviando o código" in pg.inner_text("#bt-enviar") and pg.get_attribute("#bt-enviar","aria-busy")=="true","envio honesto: botão desabilitado com o texto do que acontece")
            pg.wait_for_timeout(500); ok(not pg.is_disabled("#bt-enviar") and "Prévia" in pg.inner_text("#toast"),"em até 400 ms volta e o toast diz que é prévia")
            # toast com desfazer
            pg.click("#bt-toast"); pg.wait_for_timeout(200); pg.click("#toast [data-ds-desfazer]"); ok(pg.inner_text("#desf")=="sim","toast com Desfazer")
            # camada: gaveta
            pg.click("#bt-gav"); pg.wait_for_timeout(200)
            ok(pg.locator(".ds-camada[role=dialog][aria-modal=true]").count()==1 and pg.evaluate("document.documentElement.classList.contains('ds-travado')"),"gaveta abre como diálogo e trava a rolagem")
            for _ in range(6): pg.keyboard.press("Tab")
            ok(pg.evaluate("!!document.activeElement.closest('.ds-camada')"),"Tab não sai da camada (foco preso)")
            pg.keyboard.press("Escape"); pg.wait_for_timeout(150)
            ok(pg.locator(".ds-camada").count()==0 and pg.evaluate("document.activeElement.id")=="bt-gav" and not pg.evaluate("document.documentElement.classList.contains('ds-travado')"),"Esc fecha, foco volta ao botão e a rolagem destrava")
            pg.click("#bt-gav"); pg.wait_for_timeout(150); pg.evaluate("document.getElementById('ds-veu').click()"); pg.wait_for_timeout(150); ok(pg.locator(".ds-camada").count()==0,"toque no véu fecha")
            # confirmar
            pg.click("#bt-conf"); pg.wait_for_timeout(200)
            ok(pg.locator(".ds-camada[role=alertdialog]").count()==1 and pg.evaluate("document.activeElement.tagName")=="TEXTAREA","confirmar abre como alertdialog com foco no motivo")
            pg.click(".ds-camada [type=submit]"); pg.wait_for_timeout(150); ok("Escreva o motivo" in pg.inner_text(".ds-camada .ds-erro"),"motivo obrigatório com erro no campo")
            pg.fill(".ds-camada textarea","família pediu retorno"); pg.click(".ds-camada [type=submit]"); pg.wait_for_timeout(200)
            ok(pg.inner_text("#conf")=="sim: família pediu retorno" and pg.locator(".ds-camada").count()==0,"confirmar executa com o motivo e fecha")
            pg.click("#bt-conf"); pg.wait_for_timeout(150); pg.keyboard.press("Escape"); pg.wait_for_timeout(150); ok(pg.locator(".ds-camada").count()==0 and pg.evaluate("document.activeElement.id")=="bt-conf","Esc cancela o confirmar e o foco volta")
            # foco visível
            pg.keyboard.press("Tab"); ow=pg.evaluate("getComputedStyle(document.activeElement).outlineWidth"); ok(ow in ("3px",),f"foco visível de 3 px ({ow})")
            # tabela vira cartão
            if mob:
                hs=pg.evaluate("[...document.querySelectorAll('.ds-tabela tbody tr')].map(r=>r.getBoundingClientRect().height)"); ok(all(x<=140 for x in hs),f"390: cartão da tabela com 140 px ou menos ({[round(x) for x in hs]})")
            pg.screenshot(path=str(OUT/f"ds-demo-{'cel' if mob else 'desk'}-claro-depois.png"),full_page=True)
            c.close()
    b.close()
print("\nConsole:", "\n".join(ERR) if ERR else "sem erros"); print("Falhas:", sum(1 for r in R if "FALHOU" in r), "de", len(R))

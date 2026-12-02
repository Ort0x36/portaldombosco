// Portal Dom Bosco | Equipe: telas (parte 3: funcionários, comunicados, área da família, configurações).
(function () {
  "use strict";
  var T = P.TELAS, A = P.ACOES, F = P.FORMS, B = P.B, HOJE = P.HOJE, V = P.V, U = P.U;
  var ic = P.ic, esc = P.esc, st = P.st, av = P.av, fd = P.fd, fdc = P.fdc, rel = P.rel;
  var ph = U.ph, abas = U.abas, filtros = U.filtros, tabela = U.tabela, pes = U.pes, msgBloco = U.msgBloco, so = U.so, norm = U.norm, opcs = U.opcs, sel = U.sel, nomeT = U.nomeT;
  function S() { return P.S; }
  function corta(v, n) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n || 80); }
  function radio(f, n) { var e = f.querySelector("[name='" + n + "']:checked"); return e ? e.value : ""; }

  // ================= FUNCIONÁRIOS =================
  function abasFunc(at) {
    var L = P.perfil == "direcao" ? [["funcionarios", "Cadastro"], ["funcionarios/ausencias", "Ausências e afastamentos"], ["funcionarios/substituicoes", "Substituições", S().aulas.filter(function (a) { return !a.cobre; }).length], ["funcionarios/documentos", "Documentos e validade"], ["funcionarios/escala", "Escala"]]
      : [["funcionarios/substituicoes", "Substituições", S().aulas.filter(function (a) { return !a.cobre; }).length], ["funcionarios/ausencias", "Ausências e atestados"], ["funcionarios/escala", "Escala"]];
    return abas(L, at);
  }
  var NAO_SUBST = '<p class="nota">' + "Não substitui o ponto eletrônico oficial nem a folha de pagamento: o portal organiza a rotina e manda os dados para quem cuida deles.</p>";
  T.funcionarios = function (r) {
    var sub = r.seg[0] || "";
    // EQ7 (E-19): endereço de uma parte que não é do perfil mostra o bloqueio com o motivo, em vez de cair em outra tela
    if (P.perfil != "direcao" && sub && ["ausencias", "substituicoes", "escala"].indexOf(sub) < 0) return DS.cabecalho({ area: "Funcionários", titulo: "Cadastro da equipe" }) + DS.vazio({ tom: "bloqueio", titulo: "O cadastro, os documentos e as fichas da equipe são da direção", texto: "A coordenação cuida das ausências, das substituições e da escala.", acao: DS.botao({ rotulo: "Ir para as substituições", tipo: "secundario", href: "#/funcionarios/substituicoes" }) });
    if (P.perfil != "direcao" && !sub) sub = "substituicoes";
    if (sub == "ausencias") return telaAus(r.q.quando == "hoje");
    if (sub == "substituicoes") return telaSub();
    if (sub == "documentos") return telaDocs();
    if (sub == "escala") return telaEscala();
    if (sub == "novo" && P.perfil == "direcao" && T.novoFunc) return T.novoFunc();
    if (sub && P.func(sub) && r.seg[1] == "desativar" && P.perfil == "direcao" && T.desativarFunc) return T.desativarFunc(P.func(sub));
    if (sub && P.func(sub)) return telaFunc(P.func(sub));
    var q = norm(V.fQ), L = B.F.filter(function (f) { return (!V.fS || f.setor == V.fS) && (!q || norm(f.nome + " " + f.cargo).indexOf(q) > -1); });
    var setores = [["", "Todos os setores"]].concat(["Direção", "Coordenação", "Secretaria", "Pedagógico", "Portaria", "Apoio", "Cozinha"]);
    return ph("Funcionários", "Funcionários", B.F.length + " pessoas na equipe, com cargo, turno, ausências, substituições e documentos com validade.") + abasFunc("funcionarios") + NAO_SUBST + '<p><a class="bt dc" href="#/funcionarios/novo">' + ic("mais") + "Novo funcionário</a></p>" +
      '<div class="linha2"><div class="busca"><label class="sr" for="f-q">Buscar</label>' + ic("busca") + '<input type="search" id="f-q" data-digita="fBusca" placeholder="Buscar pelo nome ou cargo" value="' + esc(V.fQ || "") + '" autocomplete="off"></div><div class="campo"><label class="sr" for="f-s">Setor</label>' + sel("setor", setores, V.fS || "", "f-s", ' data-muda="fSetor"') + "</div></div>" +
      '<section class="cx tbx" id="f-lista">' + listaF(L) + "</section>";
  };
  function docsSt(f) { var v = f.docs.filter(function (d) { return d.val < HOJE; }).length, p = f.docs.filter(function (d) { return d.val >= HOJE && P.difDias(d.val) <= 30; }).length; return v ? st(P.plural(v, "vencido", "vencidos"), "pe") : p ? st("Vence em breve", "al") : st("Em dia", "ok"); }
  function listaF(L0) { V.fN = V.fN || 20; var L = L0.slice(0, V.fN); return tabelaF(L) + (L0.length > L.length ? '<p class="mais-w">' + DS.botao({ rotulo: "Mostrar mais (" + (L0.length - L.length) + " restantes)", tipo: "secundario", acao: "fMais" }) + "</p>" : ""); }
  A.fMais = function () { V.fN = (V.fN || 20) + 20; P.rerender(true); };
  function tabelaF(L) { return tabela([{ t: "Nome", c: "prim" }, { t: "Cargo" }, { t: "Setor" }, { t: "Turno" }, { t: "Contato" }, { t: "Documentos" }], L.map(function (f) { return { href: "#/funcionarios/" + f.id, cells: [pes(f.nome, "na escola desde " + f.desde, "#/funcionarios/" + f.id), esc(f.cargo), esc(f.setor), esc(f.turno), esc(f.tel), docsSt(f)] }; }), "Ninguém encontrado."); }
  A.fBusca = function (i) { V.fQ = i.value; var q = norm(V.fQ); document.getElementById("f-lista").innerHTML = listaF(B.F.filter(function (f) { return (!V.fS || f.setor == V.fS) && (!q || norm(f.nome + " " + f.cargo).indexOf(q) > -1); })); };
  A.fSetor = function (c) { V.fS = c.value; P.rerender(true); };
  function telaFunc(f) {
    var aus = S().ausencias.filter(function (a) { return a.func == f.id; });
    return DS.trilha([{ rotulo: "Funcionários", href: "#/funcionarios" }, { rotulo: f.nome }]) + '<section class="cx"><div class="ficha-top">' + av(f.nome, true) + '<div class="ph" style="gap:4px"><span class="eb">' + esc(f.setor) + "</span><h1>" + esc(f.nome) + '</h1><p class="sub">' + esc(f.cargo) + " · " + esc(f.turno) + " · na escola desde " + f.desde + "</p></div></div></section>" + (T.funcStatus ? T.funcStatus(f) : "") +
      '<div class="grade g2"><section class="cx"><h2>Contato e turno</h2><dl class="dl"><div><dt>Telefone</dt><dd>' + esc(f.tel) + "</dd></div><div><dt>Turno</dt><dd>" + esc(f.turno) + "</dd></div><div><dt>Vínculo</dt><dd>" + esc(f.vinculo) + "</dd></div><div><dt>Carga horária</dt><dd>" + esc(f.carga) + "</dd></div><div><dt>Cargo e setor</dt><dd>" + esc(f.cargo) + " · " + esc(f.setor) + "</dd></div>" + (f.disc ? "<div><dt>Disciplina</dt><dd>" + esc(f.disc) + "</dd></div>" : "") + "</dl></section>" +
      '<section class="cx"><h2>Documentos com validade</h2><ul class="lista">' + f.docs.map(function (d) { var x = P.difDias(d.val); return '<li><span class="ic ' + (x < 0 ? "pe" : x <= 30 ? "al" : "ok") + '">' + ic(x < 0 ? "alerta" : "check") + '</span><div><div class="t">' + esc(d.nome) + '</div><div class="d">' + (x < 0 ? "Venceu em " : "Vale até ") + fdc(d.val) + "</div></div></li>"; }).join("") + (f.docs.some(function (d) { return /socorros/.test(d.nome); }) ? "" : '<li><span class="ic al">' + ic("alerta") + '</span><div><div class="t">Primeiros socorros (Lei Lucas)</div><div class="d">Ainda sem o curso</div></div></li>') + "</ul></section></div>" +
      acessoPortal(f) +
      '<section class="cx"><h2>Ausências e afastamentos</h2><ul class="lista">' + (aus.length ? aus.map(function (a) { return '<li><span class="ic">' + ic("relogio") + '</span><div><div class="t">' + esc(a.tipo) + '</div><div class="d">' + fdc(a.data) + (a.ate != a.data ? " a " + fdc(a.ate) : "") + "</div></div></li>"; }).join("") : '<li><div class="d">Nenhuma ausência registrada.</div></li>') + "</ul></section>";
  }
  function acessoPortal(f) {
    var c = P.contas().filter(function (x) { return x.func == f.id; })[0];
    if (!c) return '<section class="cx"><h2>Acesso ao portal</h2><p class="muted">' + esc(f.nome.split(" ")[0]) + " não tem conta no Portal da Equipe.</p></section>";
    var ok = P.contaAtiva(c);
    return '<section class="cx"><div class="cx-h"><h2>Acesso ao portal</h2>' + (P.perfil == "direcao" && c.papel != "direcao" ? (ok ? DS.botao({ rotulo: "Encerrar acesso", tipo: "perigo", href: "#/config/contas/" + c.id + "/encerrar" }) : (c.status == "Desligada" ? '<button class="bt dc" type="button" data-acao="reativar" data-id="' + c.id + '">Reativar</button>' : "")) : "") + '</div><dl class="dl"><div><dt>Conta</dt><dd>' + esc(c.login) + "</dd></div><div><dt>Papel</dt><dd>" + esc(P.PERFIS[c.papel].nome) + "</dd></div><div><dt>Situação</dt><dd>" + st(P.situacao(c), ok ? (c.status == "Temporária" ? "al" : "ok") : "pe") + "</dd></div><div><dt>Último acesso</dt><dd>" + (c.status == "Desligada" ? "Sessões encerradas" : esc(U.ultimoAcesso(c))) + "</dd></div><div><dt>Aparelhos</dt><dd>" + (c.status == "Desligada" ? "Nenhum" : c.aparelhos.length ? esc(c.aparelhos.join(", ")) : '<span class="muted">Nenhum aparelho conectado ainda</span>') + '</dd></div></dl><p class="nota" style="margin-top:10px">Encerrar o acesso de uma pessoa não muda as outras contas do mesmo setor.</p></section>';
  }
  function atestadoTxt(a) {
    if (!/Atestado/.test(a.tipo)) return '<span class="nota">Não se aplica</span>';
    if (a.entregue) { var h = (Date.parse(a.entregue.replace(" ", "T")) - Date.parse(a.data + "T07:00")) / 36e5; return st("Entregue " + fd(a.entregue) + (h <= 48 ? ", no prazo" : ", fora do prazo"), h <= 48 ? "ok" : "al"); }
    return st("Pendente: entregar até " + fd(DADOS.addDias(a.data, 2)), "al");
  }
  function telaAus(soHoje) {
    var s = S(), pode = P.perfil == "direcao", hoje = s.ausencias.filter(function (a) { return a.data <= HOJE && a.ate >= HOJE; }), ant = s.ausencias.filter(function (a) { return !(a.data <= HOJE && a.ate >= HOJE); });
    var cols = [{ t: "Funcionário", c: "prim" }, { t: "Tipo" }, { t: "Período" }, { t: "Atestado (48 h)" }, { t: "Observação" }];
    var row = function (a) { var f = P.func(a.func); return { cells: [pes(f.nome, esc(f.cargo)), esc(a.tipo), fd(a.data) + (a.ate != a.data ? " a " + fd(a.ate) : ""), atestadoTxt(a), esc(a.obs || "")] }; };
    var h = ph("Funcionários", "Funcionários", "Ausências e atestados. Pela convenção dos professores, o atestado é abonado se entregue em até 48 horas.") + abasFunc("funcionarios/ausencias") + NAO_SUBST;
    var pd = V.perguntaDesl && P.contaPor(V.perguntaDesl);
    if (pd && P.contaAtiva(pd)) h += '<div class="alerta al" role="alert"><h3>Encerrar o acesso de ' + esc(pd.nome) + ' agora?</h3><p>' + esc(pd.nome.split(" ")[0]) + ' foi registrada como desligada, mas a conta dela no portal continua ativa. Encerrar agora bloqueia a entrada e passa as pendências para outra pessoa.</p><div class="acoes">' + DS.botao({ rotulo: "Encerrar o acesso agora", tipo: "perigo", href: "#/config/contas/" + pd.id + "/encerrar" }) + '<button class="bt dc" type="button" data-acao="deslDepois">Depois</button></div></div>';
    h += '<section class="cx tbx"><h2 style="margin-bottom:12px">Hoje (' + hoje.length + ")</h2>" + tabela(cols, hoje.map(row), "Ninguém ausente hoje.") + "</section>";
    if (pode) h += '<form class="cx form" data-form="ausencia" style="max-width:860px"><h2>Registrar ausência</h2><div class="campo"><label for="au-f">Funcionário</label>' + sel("func", B.F.map(function (f) { return [f.id, f.nome + " · " + f.cargo]; }), "", "au-f") + '</div><fieldset><legend>Tipo</legend>' + opcs("tipo", ["Atestado médico", "Consulta médica", "Falta justificada", "Falta sem justificativa", "Luto ou casamento", "Desligamento"], "Atestado médico") + '</fieldset><div class="linha2"><div class="campo"><label for="au-d">De</label><input type="date" id="au-d" name="de" value="' + HOJE + '"></div><div class="campo"><label for="au-a">Até</label><input type="date" id="au-a" name="ate" value="' + HOJE + '"></div></div><label style="display:flex;gap:10px;align-items:center;font-weight:700"><input type="checkbox" name="entregue" style="width:24px;height:24px;flex:none">Atestado já entregue</label><div class="campo"><label for="au-o">Observação (opcional)</label><input type="text" id="au-o" name="obs" autocomplete="off"></div><p class="nota">Se for professor, as aulas de hoje aparecem em Substituições para alguém cobrir.</p><button class="bt lj gr" type="submit">Registrar ausência</button></form>';
    if (soHoje) h += '<p><a class="lk" href="#/funcionarios/ausencias">Ver também as ausências anteriores</a></p>';
    else h += '<section class="cx tbx"><h2 style="margin-bottom:12px">Antes de hoje</h2>' + tabela(cols, ant.map(row)) + "</section>";
    return h;
  }
  F.ausencia = function (f) {
    var s = S(), fu = P.func(f.func.value), tipo = radio(f, "tipo"), de = f.de.value || HOJE, ate = f.ate.value || de;
    s.ausencias.unshift({ id: "au" + P.seq(), func: fu.id, data: de, ate: ate < de ? de : ate, tipo: tipo, obs: corta(f.obs.value, 120), entregue: f.entregue.checked ? HOJE + " " + P.agora() : null });
    var novas = 0;
    if (de <= HOJE && ate >= HOJE && /Professor/.test(fu.cargo) && !s.aulas.some(function (a) { return a.func == fu.id; })) {
      if (fu.disc == "Polivalente") { var t = B.T.filter(function (x) { return x.prof == fu.id; })[0]; if (t) { s.aulas.push({ id: "aula" + P.seq(), func: fu.id, turma: t.id, inicio: t.per == "Manhã" ? "07:00" : "13:00", ordem: "Período todo", disc: "Polivalente", cobre: null, modo: "" }); novas++; } }
      else { var M = ["07:00", "07:50", "08:40", "09:50", "10:40", "11:30"], tm = B.T.filter(function (x) { return (x.seg == "fund2" || x.seg == "medio") && x.per == "Manhã"; }); [1, 3, 4].forEach(function (k, j) { s.aulas.push({ id: "aula" + P.seq(), func: fu.id, turma: tm[(k + j * 2 + fu.id.length) % tm.length].id, inicio: M[k], ordem: (k + 1) + "ª aula", disc: fu.disc || "", cobre: null, modo: "" }); novas++; }); }
    }
    P.log("Registrou uma ausência de funcionário"); P.salvar();
    var cd = P.contas().filter(function (c) { return c.func == fu.id && P.contaAtiva(c); })[0];
    if (tipo == "Desligamento" && cd) { V.perguntaDesl = cd.id; P.toast("Desligamento registrado. Falta encerrar o acesso de " + fu.nome.split(" ")[0] + " ao portal."); P.rerender(false); return; }
    P.toast(novas ? P.plural(novas, "aula ficou", "aulas ficaram") + " sem professor. Veja em Substituições." : "Ausência registrada.");
    if (novas) P.ir("#/funcionarios/substituicoes"); else P.rerender(true);
  };
  A.deslDepois = function () { V.perguntaDesl = null; P.rerender(true); };
  function candidatos(a) {
    var f = P.func(a.func), t = P.turma(a.turma), aus = S().ausencias.filter(function (x) { return x.data <= HOJE && x.ate >= HOJE; }).map(function (x) { return x.func; });
    var ocup = S().aulas.filter(function (x) { return x.inicio == a.inicio && x.cobre; }).map(function (x) { return x.cobre; });
    var L = [];
    if (t.seg == "infantil") B.F.filter(function (x) { return x.cargo == "Auxiliar de classe" && x.turno == t.per; }).forEach(function (x) { L.push([x.id, x.nome, "Auxiliar de classe do turno"]); });
    else B.F.filter(function (x) { return x.seg == "fund2" && /Professor/.test(x.cargo) && x.id != f.id; }).forEach(function (x, k) { if ((k + a.inicio.length + a.id.length) % 3 == 0) L.push([x.id, x.nome, x.disc + ", em janela nesse horário"]); });
    L = L.filter(function (x) { return aus.indexOf(x[0]) < 0 && ocup.indexOf(x[0]) < 0; }).slice(0, 4);
    var c = B.F.filter(function (x) { return x.setor == "Coordenação" && x.seg == (t.seg == "medio" ? "fund2" : t.seg); })[0];
    if (c) L.push([c.id, c.nome, "Atividade orientada com a coordenação"]);
    return L;
  }
  function telaSub() {
    var s = S(), pode = P.perfil == "direcao" || P.perfil == "coordenacao";
    var L = s.aulas.slice().sort(function (a, b) { return (!!a.cobre) - (!!b.cobre) || (a.inicio < b.inicio ? -1 : 1); });
    var h = ph("Funcionários · " + P.fdl(HOJE), "Substituições", "Aulas de hoje sem professor por causa de ausência. Escolha quem cobre: o portal avisa a pessoa e registra para o pagamento (aula normal ou extra, conforme a convenção).") + abasFunc("funcionarios/substituicoes");
    h += '<div class="grade" style="gap:12px">' + L.map(function (a) {
      var f = P.func(a.func), t = P.turma(a.turma), c = a.cobre && P.func(a.cobre);
      var x = '<section class="cx" style="' + (a.cobre ? "" : "box-shadow:inset 4px 0 0 #D92D20,var(--sh)") + '"><div class="cx-h"><h3>' + esc(t.nome) + " · " + esc(a.ordem) + '</h3><span class="muted" style="font-weight:700">' + a.inicio + "</span></div>" +
        '<p class="muted" style="margin-bottom:10px">' + esc(a.disc) + " · " + esc(f.nome) + " (" + esc(S().ausencias.filter(function (z) { return z.func == f.id && z.data <= HOJE && z.ate >= HOJE; }).map(function (z) { return z.tipo.toLowerCase(); })[0] || "ausente") + ")</p>";
      if (c) x += '<p>' + st("Coberta", "ok") + " " + esc(c.nome) + " · " + esc(a.modo) + "</p>";
      else if (V.cobrir == a.id && pode) {
        x += '<form class="form" data-form="cobrir" data-id="' + a.id + '"><fieldset><legend>Quem cobre</legend><div class="aut">' + candidatos(a).map(function (cd, k) { return '<label class="p" style="cursor:pointer"><input type="radio" name="quem" value="' + cd[0] + '|' + esc(cd[2]) + '"' + (k == 0 ? " checked" : "") + ' style="width:22px;height:22px;flex:none;accent-color:var(--marinho)">' + av(cd[1]) + "<div><b>" + esc(cd[1]) + "</b><small>" + esc(cd[2]) + "</small></div></label>"; }).join("") + '</div></fieldset>' + U.aoSalvar(["quem você escolher recebe o aviso da substituição (na versão real, no WhatsApp)", "a aula sai da lista de aulas sem professor e fica registrada para o pagamento"]) + '<div class="acoes"><button class="bt ok" type="submit">' + ic("check") + 'Confirmar substituição</button><button class="bt dc" type="button" data-acao="cobrirAbrir" data-id="">Cancelar</button></div></form>';
      } else x += "<p>" + st("Sem professor", "pe") + "</p>" + (pode ? '<p style="margin-top:10px"><button class="bt ln" type="button" data-acao="cobrirAbrir" data-id="' + a.id + '">Cobrir esta aula</button></p>' : "");
      return x + "</section>";
    }).join("") + "</div>";
    return h;
  }
  A.cobrirAbrir = function (b) { V.cobrir = b.dataset.id || null; P.rerender(true); };
  F.cobrir = function (f) {
    var a = S().aulas.filter(function (x) { return x.id == f.dataset.id; })[0], v = radio(f, "quem").split("|");
    a.cobre = v[0]; a.modo = v[1].indexOf("coordenação") > -1 ? "Atividade orientada com a coordenação" : v[1].indexOf("Auxiliar") > -1 ? "Auxiliar assume a turma com apoio da coordenação" : "Substituição em janela (aula extra)";
    V.cobrir = null; P.log("Cobriu uma aula sem professor"); P.salvar();
    P.toast("Aula coberta. Prévia: no sistema real, " + P.func(a.cobre).nome.split(" ")[0] + " recebe o aviso no WhatsApp."); P.rerender(true);
  };
  function primeirosSocorros() {
    return ["Manhã", "Tarde"].map(function (tu) {
      var L = B.F.filter(function (f) { return f.turno == tu || f.turno == "Integral" || f.turno == "Manhã e tarde"; });
      var ok = L.filter(function (f) { return f.docs.some(function (d) { return /socorros/.test(d.nome) && d.val >= HOJE; }); }).length;
      return { tu: tu, ok: ok, tot: L.length, meta: Math.ceil(L.length / 3) };
    });
  }
  P.U.primeirosSocorros = primeirosSocorros;
  function telaDocs() {
    var L = U.docsEquipe(); V.dF = V.dF || "atencao";
    var vis = L.filter(function (x) { return V.dF == "todos" || (V.dF == "atencao" ? x.s != "Em dia" : x.s == V.dF); }).sort(function (a, b) { return a.d.val < b.d.val ? -1 : 1; });
    var ps = primeirosSocorros();
    var h = ph("Funcionários", "Funcionários", "Documentos com validade: ASO, certidão de antecedentes criminais (ECA, art. 59-A) e curso de primeiros socorros (Lei Lucas).") + abasFunc("funcionarios/documentos");
    h += '<div class="kpis">' + ps.map(function (p) { var bom = p.ok >= p.meta; return '<div class="kpi ' + (bom ? "ok" : "pe") + '"><span class="v">' + p.ok + " de " + p.tot + '</span><span class="r">Primeiros socorros, ' + p.tu.toLowerCase() + "</span><small>A Lei SP 15.661/2015 pede um terço por turno: " + p.meta + " pessoas. " + (bom ? "Em dia." : "Faltam " + (p.meta - p.ok) + ".") + "</small></div>"; }).join("") +
      '<div class="kpi pe"><span class="v" data-conta="' + L.filter(function (x) { return x.s == "Vencido"; }).length + '">0</span><span class="r">Documentos vencidos</span><small>de toda a equipe</small></div><div class="kpi al"><span class="v" data-conta="' + L.filter(function (x) { return x.s == "Vence em 30 dias"; }).length + '">0</span><span class="r">Vencem em 30 dias</span><small>dá tempo de renovar</small></div></div>';
    h += filtros([["atencao", "Pedem atenção"], ["Vencido", "Vencidos"], ["Vence em 30 dias", "Vencem em 30 dias"], ["todos", "Todos"]], V.dF, "dFiltro", "Situação dos documentos");
    h += '<section class="cx tbx">' + tabela([{ t: "Funcionário", c: "prim" }, { t: "Documento" }, { t: "Validade" }, { t: "Situação" }, { t: "Ação" }], vis.map(function (x) { return { cells: [pes(x.f.nome, esc(x.f.cargo)), esc(x.d.nome), fdc(x.d.val), st(x.s, x.s == "Vencido" ? "pe" : x.s == "Em dia" ? "ok" : "al"), x.s != "Em dia" ? '<button class="bt dc" type="button" data-acao="docLembrar" data-id="' + x.f.id + '">Lembrar</button>' : ""] }; }), "Nada com esse filtro.") + "</section>";
    return h;
  }
  A.dFiltro = function (b) { V.dF = b.dataset.v; P.rerender(true); };
  A.docLembrar = function (b) { P.log("Lembrou um funcionário de renovar documento"); P.salvar(); P.toast("Prévia: no sistema real, " + P.func(b.dataset.id).nome.split(" ")[0] + " recebe o lembrete no WhatsApp."); };
  function telaEscala() {
    var por = B.F.filter(function (f) { return /^Porteir/.test(f.cargo); }), ins = B.F.filter(function (f) { return /^Inspetor/.test(f.cargo); });
    var dias = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta"];
    var postos = [["Portão principal, manhã", function (d) { return por[0]; }], ["Portão principal, tarde", function () { return por[1]; }], ["Entrada da Educação Infantil, manhã", function (d) { return d == 2 ? ins[1] : ins[0]; }], ["Pátio e intervalo, manhã", function (d) { return d == 2 ? ins[0] : ins[1]; }], ["Pátio e intervalo, tarde", function () { return ins[2]; }], ["Saída da tarde", function (d) { return d % 2 ? ins[2] : por[1]; }]];
    return ph("Funcionários", "Funcionários", "Escala da portaria e dos inspetores na semana. Quem falta aparece em Ausências e a coordenação ajusta aqui.") + abasFunc("funcionarios/escala") +
      '<section class="cx tbx">' + tabela([{ t: "Posto", c: "prim" }].concat(dias.map(function (d) { return { t: d }; })), postos.map(function (p) { return { cells: ["<b>" + p[0] + "</b>"].concat(dias.map(function (d, k) { var f = p[1](k); return esc(f.nome.split(" ")[0] + " " + f.nome.split(" ").slice(-1)[0]); })) }; })) + "</section>";
  }

  // ================= COMUNICADOS =================
  function publicoTxt(p) { return p.tipo == "escola" ? "Toda a escola" : p.tipo == "segmento" ? B.SEG[p.valor] : "Turma " + nomeT(p.valor); }
  function lidos(c) { if (!c.ts) return c.lidos; return Math.min(Math.round(c.total * .46), c.lidos + Math.floor((Date.now() - c.ts) / 1000 * Math.max(1, c.total / 80))); }
  var timer = null;
  function abasCom(at) { return abas([["comunicados", "Comunicados"], ["comunicados/agenda", "Agenda", S().eventos.filter(function (e) { return e.data >= HOJE; }).length]], at); }
  T.comunicados = function (r) {
    if (r.seg[0] == "novo" && P.total("comunicados")) return telaNovoC();
    if ((r.seg[0] == "novo" || (r.seg[0] == "agenda" && r.seg[1] == "novo")) && !P.total("comunicados")) return DS.cabecalho({ area: "Comunicados e agenda", titulo: "Publicar para as famílias" }) + DS.vazio({ tom: "bloqueio", titulo: "Quem publica é a direção, a secretaria ou a coordenação", texto: "Seu perfil acompanha os comunicados e a agenda, mas não publica.", acao: DS.botao({ rotulo: "Ver os comunicados", tipo: "secundario", href: "#/comunicados" }) });
    if (r.seg[0] == "agenda") return r.seg[1] == "novo" && P.total("comunicados") ? telaNovoEv() : telaAgenda();
    var s = S();
    clearInterval(timer); timer = setInterval(function () { if (P.rota().mod != "comunicados") { clearInterval(timer); return; } document.querySelectorAll("[data-lid]").forEach(function (el) { var c = s.comunicados.filter(function (x) { return x.id == el.dataset.lid; })[0]; if (!c) return; var n = lidos(c), p = Math.round(n / c.total * 100); el.querySelector(".bv").textContent = n + " de " + c.total + " (" + p + "%)"; el.querySelector(".tr i").style.transform = "scaleX(" + (p / 100) + ")"; }); }, 1000);
    return ph("Comunicação", "Comunicados e agenda", "Avisos para uma turma, um segmento ou a escola toda. A família recebe no Portal do Aluno e da Família e o portal mostra quem já leu.", P.total("comunicados") ? '<a class="bt lj" href="#/comunicados/novo">' + ic("mais") + "Novo comunicado</a>" : "") + abasCom("comunicados") +
      (V.cNovo && s.comunicados[0].id == V.cNovo ? '<div class="alerta ok"><h3>Comunicado publicado</h3><p>As famílias recebem no Portal do Aluno e da Família e o portal conta quem já leu.</p>' + U.ponte({ tipo: "comunicado", id: s.comunicados[0].id, titulo: s.comunicados[0].titulo, texto: s.comunicados[0].texto, publico: s.comunicados[0].pub, pedeLeitura: true }) + "</div>" : "") +
      '<div class="grade g2">' + s.comunicados.map(function (c) {
        var n = lidos(c), p = Math.round(n / c.total * 100);
        return '<section class="cx"><div class="cx-h"><h3>' + esc(c.titulo) + "</h3></div><p class=\"nota\" style=\"margin-bottom:8px\">" + esc(publicoTxt(c.pub)) + " · " + fdc(c.em) + " · " + esc(c.por) + '</p><p style="margin-bottom:14px">' + esc(c.texto) + '</p><div data-lid="' + c.id + '">' + U.bar("Lidos", n, c.total, n + " de " + c.total + " (" + p + "%)") + '</div>' + (P.total("comunicados") ? '<p style="margin-top:12px"><button class="bt dc" type="button" data-acao="cLembrar" data-id="' + c.id + '">Lembrar quem não leu</button></p>' : "") + "</section>";
      }).join("") + "</div>";
  };
  A.cLembrar = function (b) { var c = S().comunicados.filter(function (x) { return x.id == b.dataset.id; })[0]; P.log("Reenviou um comunicado para quem não leu"); P.salvar(); P.toast("Prévia: no sistema real, " + (c.total - lidos(c)) + " famílias recebem o lembrete no WhatsApp."); };
  function telaNovoC() {
    return '<a class="lk" href="#/comunicados">Voltar para os comunicados</a>' + ph("Comunicação", "Novo comunicado", "Escreva uma vez: o aviso aparece no portal da família e, se quiser, também no WhatsApp.") +
      '<form class="cx form" data-form="comunicado" style="max-width:760px"><div class="campo"><label for="c-t">Título</label><input type="text" id="c-t" name="titulo" maxlength="80" required></div><div class="campo"><label for="c-x">Texto</label><textarea id="c-x" name="texto" maxlength="600"></textarea></div>' +
      '<fieldset><legend>Para quem</legend>' + opcs("pub", [["escola", "Toda a escola"], ["segmento", "Um segmento"], ["turma", "Uma turma"]], "escola", ' data-muda="cPub"') + '</fieldset><div id="c-alvo"></div>' +
      '<label style="display:flex;gap:10px;align-items:center;font-weight:700"><input type="checkbox" name="wa" checked data-muda="pubResumo" style="width:24px;height:24px;flex:none">Também avisar no WhatsApp</label>' + resumoPub("comunicado", "escola", "", true) + '<p class="erro" role="alert"></p><button class="bt lj gr" type="submit">Enviar comunicado</button></form>';
  }
  function totPub(tp, v) { return B.A.filter(function (a) { var t = P.turmaDe(a); return tp == "escola" || (tp == "segmento" ? t.seg == v : t.id == v); }).length; }
  function resumoPub(tipo, tp, v, extra) {
    var n = totPub(tp, v), alvo = tp == "escola" ? "toda a escola" : tp == "segmento" ? B.SEG[v] : "a turma " + U.nomeT(v);
    var L = tipo == "evento" ? ["o evento entra na agenda de " + n + " alunos (" + esc(alvo) + ") no Portal do Aluno e da Família", extra ? "pai e mãe podem responder Vou ou Não vou, e você vê as confirmações aqui" : "sem pedido de confirmação"] : ["as famílias de " + n + " alunos (" + esc(alvo) + ") recebem no Portal do Aluno e da Família", extra ? "também sai um aviso no WhatsApp de cada responsável" : "sem aviso no WhatsApp", "o portal conta quem já leu"];
    return U.aoSalvar(L, "pub-resumo").replace('class="ao-salvar"', 'class="ao-salvar" data-tipo="' + tipo + '"');
  }
  A.pubResumo = function (c) {
    var f = c.closest("form"), el = document.getElementById("pub-resumo"); if (!f || !el) return;
    var tp = (f.querySelector("[name=pub]:checked") || {}).value || "escola", v = tp == "segmento" ? (f.seg ? f.seg.value : "fund1") : tp == "turma" ? (f.tur ? f.tur.value : B.T[0].id) : "";
    var tipo = el.dataset.tipo, x = tipo == "evento" ? f.confirma.checked : f.wa.checked;
    el.outerHTML = resumoPub(tipo, tp, v, x);
  };
  A.cPub = function (c) { var b = document.getElementById("c-alvo"); b.innerHTML = c.value == "segmento" ? '<div class="campo"><label for="c-s">Segmento</label>' + sel("seg", Object.keys(B.SEG).map(function (k) { return [k, B.SEG[k]]; }), "fund1", "c-s", ' data-muda="pubResumo"') + "</div>" : c.value == "turma" ? '<div class="campo"><label for="c-u">Turma</label>' + sel("tur", B.T.map(function (t) { return [t.id, t.nome]; }), "", "c-u", ' data-muda="pubResumo"') + "</div>" : ""; A.pubResumo(c); };
  F.comunicado = function (f) {
    var e = f.querySelector(".erro"); if (!f.titulo.value.trim()) { e.textContent = "Coloque o título."; f.titulo.focus(); return; } if (!f.texto.value.trim()) { e.textContent = "Escreva o texto."; f.texto.focus(); return; }
    var tp = radio(f, "pub"), pub = { tipo: tp, valor: tp == "segmento" ? f.seg.value : tp == "turma" ? f.tur.value : "" };
    var tot = B.A.filter(function (a) { var t = P.turmaDe(a); return tp == "escola" || (tp == "segmento" ? t.seg == pub.valor : t.id == pub.valor); }).length;
    S().comunicados.unshift({ id: "c" + P.seq(), titulo: corta(f.titulo.value, 80), texto: corta(f.texto.value, 600), pub: pub, em: HOJE, por: P.nomePerfil(), total: Math.max(1, tot), lidos: 0, ts: Date.now() });
    V.cNovo = S().comunicados[0].id; P.log("Enviou um comunicado para " + publicoTxt(pub)); P.salvar();
    P.toast("Publicado no Portal do Aluno e da Família de " + tot + " alunos." + (f.wa.checked ? " Prévia: no sistema real, o aviso também vai pelo WhatsApp." : "")); P.ir("#/comunicados");
  };
  // ----- agenda e eventos -----
  function confirmados(e) { if (!e.confirma) return 0; if (!e.ts) return e.sim; return Math.min(Math.round(e.total * .35), e.sim + Math.floor((Date.now() - e.ts) / 1000 * Math.max(1, e.total / 90))); }
  function telaAgenda() {
    var s = S(), L = s.eventos.filter(function (e) { return e.data >= HOJE; }).sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    clearInterval(timer); timer = setInterval(function () { if (P.rota().mod != "comunicados") { clearInterval(timer); return; } document.querySelectorAll("[data-ev]").forEach(function (el) { var e = s.eventos.filter(function (x) { return x.id == el.dataset.ev; })[0]; if (!e || !e.ts) return; var n = confirmados(e); el.querySelector(".bv").textContent = n + " de " + e.total; el.querySelector(".tr i").style.transform = "scaleX(" + (n / e.total) + ")"; }); }, 1000);
    return ph("Comunicação", "Comunicados e agenda", "Os próximos eventos da escola. Cada família vê a agenda dos filhos no Portal do Aluno e da Família e confirma presença por lá.", P.total("comunicados") ? '<a class="bt lj" href="#/comunicados/agenda/novo">' + ic("mais") + "Novo evento</a>" : "") + abasCom("comunicados/agenda") +
      (function () { var e = s.eventos.filter(function (x) { return x.id == V.evNovo; })[0]; return e ? '<div class="alerta ok"><h3>Evento publicado</h3><p>' + esc(e.titulo) + " entrou na agenda do Portal do Aluno e da Família de " + e.total + " alunos" + (e.confirma ? ", com pedido de confirmação de presença" : "") + ".</p>" + U.ponte({ tipo: "evento", id: e.id, titulo: e.titulo, data: e.data, hora: e.hora, local: e.local, publico: e.pub, pedeConfirmacao: e.confirma }) + "</div>" : ""; })() +
      '<div class="grade g2">' + L.map(function (e) {
        var n = confirmados(e);
        return '<section class="cx"><p class="eb" style="font:700 14px/1.3 var(--f-tx);letter-spacing:.1em;text-transform:uppercase;color:var(--laranjaD);margin-bottom:6px">' + P.fdl(e.data) + " · " + e.hora + '</p><h3 style="margin-bottom:8px">' + esc(e.titulo) + '</h3><p class="nota" style="margin-bottom:12px">' + esc(e.local) + " · " + esc(publicoTxt(e.pub)) + " · " + rel(e.data) + "</p>" +
          (e.confirma ? '<div data-ev="' + e.id + '">' + U.bar("Confirmaram", n, e.total, n + " de " + e.total) + "</div>" + (e.nao ? '<p class="nota" style="margin-top:8px">' + e.nao + " avisaram que não vão.</p>" : "") : '<p class="nota">Aviso sem pedido de confirmação.</p>') + "</section>";
      }).join("") + "</div>";
  }
  function telaNovoEv() {
    return '<a class="lk" href="#/comunicados/agenda">Voltar para a agenda</a>' + ph("Comunicação", "Novo evento", "O evento aparece na agenda do Portal do Aluno e da Família de quem você escolher.") +
      '<form class="cx form" data-form="evento" style="max-width:760px"><div class="campo"><label for="e-t">Nome do evento</label><input type="text" id="e-t" name="titulo" maxlength="80" placeholder="Ex.: Reunião de pais do 4º bimestre"></div>' +
      '<div class="linha2"><div class="campo"><label for="e-d">Data</label><input type="date" id="e-d" name="data" value="' + DADOS.addUteis(HOJE, 3) + '" min="' + HOJE + '"></div><div class="campo"><label for="e-h">Hora</label><input type="time" id="e-h" name="hora" value="08:00"></div></div>' +
      '<div class="campo"><label for="e-l">Local</label><input type="text" id="e-l" name="local" maxlength="60" placeholder="Ex.: Quadra coberta"></div>' +
      '<fieldset><legend>Para quem</legend>' + opcs("pub", [["escola", "Toda a escola"], ["segmento", "Um segmento"], ["turma", "Uma turma"]], "escola", ' data-muda="cPub"') + '</fieldset><div id="c-alvo"></div>' +
      '<label style="display:flex;gap:10px;align-items:center;font-weight:700"><input type="checkbox" name="confirma" checked data-muda="pubResumo" style="width:24px;height:24px;flex:none">Pedir confirmação de presença</label>' + resumoPub("evento", "escola", "", true) + '<p class="erro" role="alert"></p><button class="bt lj gr" type="submit">Publicar evento</button></form>';
  }
  F.evento = function (f) {
    var e = f.querySelector(".erro"); if (!f.titulo.value.trim()) { e.textContent = "Coloque o nome do evento."; f.titulo.focus(); return; } if (!f.data.value || f.data.value < HOJE) { e.textContent = "Escolha uma data de hoje em diante."; return; }
    var tp = radio(f, "pub"), pub = { tipo: tp, valor: tp == "segmento" ? f.seg.value : tp == "turma" ? f.tur.value : "" };
    var tot = B.A.filter(function (a) { var t = P.turmaDe(a); return tp == "escola" || (tp == "segmento" ? t.seg == pub.valor : t.id == pub.valor); }).length;
    S().eventos.push({ id: "ev" + P.seq(), titulo: corta(f.titulo.value, 80), data: f.data.value, hora: f.hora.value || "08:00", local: corta(f.local.value, 60) || "Escola", pub: pub, confirma: f.confirma.checked, total: Math.max(1, tot), sim: 0, nao: 0, ts: Date.now() });
    V.evNovo = S().eventos[S().eventos.length - 1].id; P.log("Publicou um evento na agenda"); P.salvar(); P.toast("Publicado no Portal do Aluno e da Família de " + tot + " alunos."); P.ir("#/comunicados/agenda");
  };

  // ================= PROFESSOR (acesso mínimo: suas turmas, chamada e as ocorrências que abriu) =================
  function minhasTurmas() { return U.turmasProf(); }
  var AULAS_P = ["07:00", "07:50", "08:40", "09:50"];
  T.professor = function (r) {
    var L = minhasTurmas(), s = S(); s.chamadas = s.chamadas || {};
    if (r.seg[0] == "chamada") return telaChamada(P.turma(r.seg[1]) && L.some(function (t) { return t.id == r.seg[1]; }) ? P.turma(r.seg[1]) : L[0]);
    var pf = P.PERFIS.professor;
    var conta = P.contaAtual(), temp = conta && conta.status == "Temporária", disc = temp ? "Polivalente" : "Língua Portuguesa";
    return ph("Professor · " + P.fdl(HOJE), "Minhas turmas", "Olá, " + esc(pf.pessoa.split(" ")[0]) + ". Você vê só as suas turmas, faz a chamada e registra ocorrências. Ficha completa, saúde e dados da família ficam com a secretaria e a coordenação.") +
      (temp ? '<p class="nota">' + ic("info", "ii") + " Acesso temporário até " + P.fdc(conta.ate) + ". " + esc(conta.motivo || "") + ".</p>" : "") + U.blocoHoje() +
      '<div class="grade g2">' + L.map(function (t, k) {
        var n = B.A.filter(function (a) { return a.turma == t.id; }).length, ch = s.chamadas[t.id + HOJE];
        return '<section class="cx"><div class="cx-h"><h2>' + esc(t.nome) + '</h2><span class="muted" style="font-weight:700">' + (temp ? "Período todo · " + (t.per == "Tarde" ? "13:00" : "07:00") : (k + 1) + "ª aula · " + AULAS_P[k]) + '</span></div><p class="muted" style="margin-bottom:12px">' + n + " alunos · " + esc(t.sala) + " · " + disc + "</p><p style=\"margin-bottom:12px\">" + (ch ? st("Chamada feita: " + ch.faltas.length + (ch.faltas.length == 1 ? " falta" : " faltas"), "ok") : st("Chamada de hoje pendente", "al")) + '</p><div class="acoes"><a class="bt" href="#/professor/chamada/' + t.id + '">' + (ch ? "Ver chamada" : "Fazer a chamada") + '</a><a class="bt dc" href="#/ocorrencias/nova">Registrar ocorrência</a></div></section>';
      }).join("") + "</div>" +
      (temp ? "" : '<section class="cx"><h2>Horário de hoje</h2><ul class="lista">' + [["07:00", "1ª aula", L[0]], ["07:50", "2ª aula", L[1]], ["08:40", "3ª aula", L[2]], ["09:30", "Intervalo", null], ["09:50", "4ª aula", L[3]], ["10:40", "5ª aula", "Planejamento (hora-atividade)"], ["11:30", "6ª aula", L[0]]].map(function (x) { return '<li><span class="h">' + x[0] + '</span><div><div class="t">' + x[1] + '</div><div class="d">' + (x[2] && x[2].nome ? esc(x[2].nome) + " · Língua Portuguesa · " + esc(x[2].sala) : esc(x[2] || "Pátio")) + "</div></div></li>"; }).join("") + "</ul></section>");
  };
  function telaChamada(t) {
    var s = S(), ch = s.chamadas[t.id + HOJE], L = B.A.filter(function (a) { return a.turma == t.id && P.ativo(a); });
    var falta = ch ? ch.faltas : [];
    return '<a class="lk" href="#/professor">Voltar para as turmas</a>' + ph("Professor · chamada simulada", esc(t.nome), "Toque em quem faltou. Na prévia, a chamada fica só no portal: o diário oficial continua onde a escola lança hoje.") +
      filtros(minhasTurmas().map(function (x) { return [x.id, x.serie]; }), t.id, "chTurma", "Turma") +
      '<form class="cx form" data-form="chamada" data-id="' + t.id + '"><ul class="lista">' + L.map(function (a) {
        var f = falta.indexOf(a.id) > -1;
        return '<li style="align-items:center">' + av(a.nome) + '<div><div class="t">' + esc(a.nome) + "</div>" + (a.saude.alergias.length ? '<div class="d">' + st("Alergia: " + a.saude.alergias.join(", "), "pe") + "</div>" : "") + '<div class="d">Emergência: ' + esc(a.saude.emerg) + '</div></div><div class="opcs fim" role="radiogroup" aria-label="Presença de ' + esc(a.nome) + '"><label><input type="radio" name="p-' + a.id + '" value="p"' + (f ? "" : " checked") + '><span>Presente</span></label><label><input type="radio" name="p-' + a.id + '" value="f"' + (f ? " checked" : "") + "><span>Faltou</span></label></div></li>";
      }).join("") + '</ul><button class="bt lj gr" type="submit">' + ic("check") + (ch ? "Salvar de novo" : "Salvar a chamada") + "</button>" + (ch ? '<p class="nota">Salva às ' + ch.em + ".</p>" : "") + "</form>";
  }
  A.chTurma = function (b) { P.ir("#/professor/chamada/" + b.dataset.v); };
  F.chamada = function (f) {
    var t = P.turma(f.dataset.id), fal = B.A.filter(function (a) { return a.turma == t.id && radio(f, "p-" + a.id) == "f"; }).map(function (a) { return a.id; });
    S().chamadas[t.id + HOJE] = { faltas: fal, em: P.agora() };
    P.log("Fez a chamada de uma turma"); P.salvar();
    P.toast("Chamada salva: " + P.plural(fal.length, "falta", "faltas") + ". A coordenação vê na busca ativa.");
    P.ir("#/professor");
  };

  // ================= CONFIGURAÇÕES E LGPD (Direção) =================
  T.config = function (r) {
    var sub = r.seg[0] || "";
    if (sub == "contas" && r.seg[1] && r.seg[2] == "encerrar") return T.cfgEncerrar(P.contaPor(r.seg[1]));
    var ab = abas([["config", "Perfis e permissões"], ["config/contas", "Contas e acessos"], ["config/regras-acesso", "Regras de acesso"], ["config/regras", "Regras do regimento"], ["config/valores", "Valores"], ["config/acessos", "Registro de acessos"], ["config/lixeira", "Lixeira", (S().lixeira || []).length || null], ["config/dados", "Dados e LGPD"]], "config" + (sub ? "/" + sub : ""));
    var h = ph("Configurações e LGPD", "Configurações e LGPD", "Quem vê o quê, quem entra de onde, as regras da escola, quem acessou e onde ficam os dados.") + ab;
    if (sub == "contas") return h + T.cfgContas();
    if (sub == "regras-acesso") return h + T.cfgRegrasAcesso();
    if (sub == "valores") return h + T.cfgValores();
    if (sub == "lixeira") return h + T.cfgLixeira();
    if (sub == "regras") return h + telaRegras();
    if (sub == "acessos") return h + telaAcessos();
    if (sub == "dados") return h + telaDados();
    var cor = function (v) { return !v ? '<span class="nota">Sem acesso</span>' : st(v, v == "Total" ? "ok" : v == "Consulta" ? "in" : "al"); };
    h += '<section class="cx tbx">' + tabela([{ t: "Módulo", c: "prim" }].concat(P.ORDEM.map(function (k) { return { t: P.PERFIS[k].nome }; })), P.MODS.map(function (m) { return { cells: ["<b>" + esc(m.nome) + "</b>"].concat(P.ORDEM.map(function (k) { return cor(m.perm[k]); })) }; })) + "</section>";
    h += '<section class="cx"><h2>Dados de acesso restrito</h2><ul class="lista"><li><span class="ic pe">' + ic("trava") + '</span><div><div class="t">Ocorrências de bullying, violência, automutilação e saúde</div><div class="d">Só coordenação e direção. Cada abertura fica no registro de acessos.</div></div></li><li><span class="ic pe">' + ic("trava") + '</span><div><div class="t">Saúde do aluno (alergias, medicação, emergência)</div><div class="d">Direção, secretaria e coordenação. A portaria vê só os autorizados de busca.</div></div></li><li><span class="ic pe">' + ic("trava") + '</span><div><div class="t">Documento dos autorizados</div><div class="d">O portal guarda só os três últimos números, o bastante para a conferência na portaria.</div></div></li></ul><p class="nota" style="margin-top:12px">Na prévia, a matriz é um exemplo. No portal real, cada pessoa tem o seu login e a direção ajusta as permissões.</p></section>' +
      '<section class="aviso-p"><p><b>Alunos e famílias não entram neste portal.</b> Eles têm o Portal do Aluno e da Família, em outro endereço, e só veem os próprios dados. O que a família pede lá (declaração, inclusão de autorizado) chega aqui em Pedidos das famílias, marcado como "Portal da Família".</p></section>';
    return h;
  };
  function telaRegras() {
    var g = S().regras, L = [["tolerancia", "Tolerância de atraso (minutos)", "text"], ["atrasosAviso", "Atrasos no mês que geram comunicado à família", "text"], ["media", "Média para aprovação", "text"], ["recuperacao", "Recuperação", "area"], ["sancoes", "Medidas disciplinares", "area"], ["compensacao", "Compensação de faltas", "area"], ["celular", "Guarda do celular", "area"]];
    return '<p class="nota">' + ic("info", "ii") + " Conforme o regimento escolar aprovado. Na prévia, os valores são exemplos: no portal real, a direção copia as regras do regimento e o portal usa cada uma (o aviso de atrasos na portaria, por exemplo).</p>" +
      '<form class="cx form" data-form="regras" style="max-width:860px">' + L.map(function (x) { return '<div class="campo"><label for="rg-' + x[0] + '">' + x[1] + "</label>" + (x[2] == "area" ? '<textarea id="rg-' + x[0] + '" name="' + x[0] + '" style="min-height:80px">' + esc(g[x[0]]) + "</textarea>" : '<input type="text" id="rg-' + x[0] + '" name="' + x[0] + '" value="' + esc(g[x[0]]) + '" style="max-width:200px">') + "</div>"; }).join("") + '<button class="bt gr" type="submit">Salvar regras</button></form>' +
      '<section class="cx"><h2>Etapas do funil de matrículas</h2><p class="nota" style="margin-bottom:10px">Nome e ordem de cada etapa. No portal real, a secretaria renomeia, troca a ordem e cria etapas.</p><ol class="lista" style="list-style:none">' + DADOS.ETAPAS.map(function (e, k) { return '<li><span class="ic">' + (k + 1) + '</span><div><div class="t">' + e + "</div></div></li>"; }).join("") + "</ol></section>";
  }
  F.regras = function (f) { var g = S().regras; Object.keys(g).forEach(function (k) { if (f[k]) g[k] = corta(f[k].value, 300) || g[k]; }); P.log("Alterou as regras do regimento no portal"); P.salvar(); P.toast("Regras salvas. A portaria e a coordenação já usam os novos valores."); P.rerender(true); };
  function telaAcessos() {
    V.lgF = V.lgF || "";
    var L = S().log.filter(function (x) { return !V.lgF || x.perfil == V.lgF; }).slice(0, 60);
    return filtros([["", "Todos"]].concat(P.ORDEM.map(function (k) { return [P.PERFIS[k].nome, P.PERFIS[k].nome]; })), V.lgF, "lgFiltro", "Perfil") +
      '<p class="nota">Cada ação no portal fica registrada com data, hora, a pessoa e o papel dela. Na prévia, as suas ações também entram aqui.</p>' +
      '<section class="cx tbx">' + tabela([{ t: "Quando", c: "prim" }, { t: "Quem" }, { t: "O que fez" }], L.map(function (x) { return { cells: ["<b>" + fd(x.em) + " " + x.em.slice(11) + "</b>", esc((x.quem ? x.quem + ", " : "") + x.perfil), esc(x.acao)] }; }), "Nenhum registro.") + "</section>";
  }
  A.lgFiltro = function (b) { V.lgF = b.dataset.v; P.rerender(true); };
  function telaDados() {
    var g = [["Registros da portaria (atrasos, saídas, visitantes)", "Sugestão: 2 anos"], ["Pedidos de visita que não viraram matrícula", "Sugestão: 12 meses, ou antes se a família pedir"], ["Ocorrências e guarda de celular", "Sugestão: enquanto o aluno estiver na escola e mais 2 anos"], ["Ficha de saúde e autorizados de busca", "Enquanto o aluno estiver na escola"], ["Vida escolar (matrícula, histórico)", "Guarda permanente, conforme as normas de escrituração escolar"], ["Registro de acessos do portal", "Sugestão: 5 anos"]];
    return '<div class="grade g2"><section class="cx"><h2>Onde ficam os dados</h2><ul class="lista">' +
      [["Servidor em nuvem com cópia de segurança todo dia", "Nada fica só no computador da secretaria."], ["Login individual", "Cada pessoa da equipe com a sua senha. Direção e secretaria com verificação em duas etapas."], ["Conexão criptografada", "O portal só abre por https."], ["Registro de acessos", "Quem abriu cada ficha e cada ocorrência restrita."], ["Pedido do titular", "A família pede cópia ou correção dos dados pelo próprio portal."]].map(function (x) { return '<li><span class="ic ok">' + ic("check") + '</span><div><div class="t">' + x[0] + '</div><div class="d">' + x[1] + "</div></div></li>"; }).join("") + "</ul></section>" +
      '<section class="cx"><h2>Prazos de guarda</h2>' + tabela([{ t: "Tipo de dado", c: "prim" }, { t: "Prazo" }], g.map(function (x) { return { cells: ["<b>" + x[0] + "</b>", x[1]] }; })) + '<p class="nota" style="margin-top:12px">Os prazos marcados como sugestão são definidos pela escola com a assessoria jurídica.</p></section></div>' +
      '<section class="cx"><h2>O que o portal não substitui</h2><p class="nota" style="margin-bottom:10px">O portal organiza a rotina e conversa com estes sistemas (links, planilhas e integrações futuras), sem competir com eles.</p><ul class="lista">' +
      [["Secretaria Escolar Digital (SED) e Censo Escolar", "Sistemas do governo, com o login da escola."], ["Escrituração oficial", "Diário de classe, atas de resultados, histórico e certificados."], ["educbank", "Cobrança, boletos, garantia das mensalidades e portal de faturas."], ["Ponto eletrônico oficial", "Registro de jornada da equipe."], ["Folha de pagamento, eSocial e notas fiscais", "Com o contador da escola."], ["AVA / Portal SAE", "Plataforma pedagógica do sistema de ensino Dom Bosco: conteúdo, livros e avaliações."]].map(function (x) { return '<li><span class="ic">' + ic("externo") + '</span><div><div class="t">' + x[0] + '</div><div class="d">' + x[1] + "</div></div></li>"; }).join("") + "</ul></section>" +
      '<section class="aviso-p"><p>Restaurar a prévia apaga as ações feitas neste aparelho e volta aos dados fictícios do começo.</p><button class="bt ln" type="button" data-acao="restaurar">Restaurar a prévia</button></section>';
  }

  // ================= SEM ACESSO / NÃO ACHEI =================
  T.semacesso = function (mod) {
    var m = P.MOD[mod], quem = P.ORDEM.filter(function (k) { return m.perm[k]; }).map(function (k) { return P.PERFIS[k].nome; });
    return ph("Permissões", "Esta tela não é do seu perfil", "Como " + P.nomePerfil() + ", você não vê " + esc(m.nome) + ". Quem vê: " + esc(quem.join(", ")) + ". Cada perfil vê só o que precisa: é assim que o portal protege os dados dos alunos.") +
      '<div class="acoes"><a class="bt dc" href="#/' + P.PERFIS[P.perfil].home + '">Voltar para o início</a></div>';
  };
  T.naoachei = function () { return ph("Portal Dom Bosco", "Página não encontrada", "O endereço não existe nesta prévia.") + '<p><a class="bt" href="#/">Ir para o início</a></p>'; };
})();

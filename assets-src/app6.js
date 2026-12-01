// Portal Dom Bosco | Equipe: implantação e importação de planilhas (só a direção).
// Mostra que, fechado o contrato, a escola começa a usar: checklist por etapa e importação conferida linha a linha.
// Os modelos CSV ficam em site/modelos/ (servidos pelo site) e entram aqui pelo build.py (MODELOS_CSV).
(function () {
  "use strict";
  var T = P.TELAS, A = P.ACOES, F = P.FORMS, B = P.B, HOJE = P.HOJE, V = P.V, U = P.U;
  var ic = P.ic, esc = P.esc, st = P.st, fd = P.fd, fdc = P.fdc;
  function S() { return P.S; }
  var TIPOS = {
    funcionarios: { nome: "Funcionários", arq: "funcionarios.csv", desc: "Cria as contas da equipe e prepara os convites de acesso.", passo: "funcionarios" },
    turmas: { nome: "Turmas", arq: "turmas.csv", desc: "Turmas, períodos, capacidade e professor responsável.", passo: "turmas" },
    alunos: { nome: "Alunos e responsáveis", arq: "alunos-responsaveis.csv", desc: "Um aluno por linha, com até dois responsáveis.", passo: "alunos" },
    autorizados: { nome: "Autorizados de busca", arq: "autorizados.csv", desc: "Quem pode buscar cada aluno, além dos responsáveis.", passo: "autorizados" }
  };
  var ORDEM = ["funcionarios", "turmas", "alunos", "autorizados"];
  var OBRIG = {
    funcionarios: ["nome_completo", "cpf", "celular", "cargo", "setor", "turno"],
    turmas: ["codigo", "serie", "segmento", "periodo", "capacidade"],
    alunos: ["aluno_nome", "aluno_nascimento", "matricula", "turma_codigo", "resp1_nome", "resp1_parentesco", "resp1_cpf", "resp1_financeiro", "pode_sair_sozinho", "autoriza_imagem"],
    autorizados: ["aluno_matricula", "nome", "parentesco", "documento"]
  };
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[·]/g, " ").replace(/\s+/g, " ").trim(); }
  var TURMAS = {}; B.T.forEach(function (t) { TURMAS[norm(t.nome)] = t; });
  var MATS = {}; B.A.forEach(function (a) { MATS[a.mat] = a; });
  function cpfOk(c) {
    c = String(c).replace(/\D/g, ""); if (c.length != 11 || /^(\d)\1+$/.test(c)) return false;
    var s = 0, i; for (i = 0; i < 9; i++) s += +c[i] * (10 - i); var d1 = (s * 10) % 11 % 10;
    s = 0; for (i = 0; i < 10; i++) s += +c[i] * (11 - i); var d2 = (s * 10) % 11 % 10;
    return d1 == +c[9] && d2 == +c[10];
  }
  function dataISO(s) { s = String(s || "").trim(); var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/) || s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/); if (!m) return ""; return m[1].length == 4 ? m[1] + "-" + m[2] + "-" + m[3] : m[3] + "-" + m[2] + "-" + m[1]; }
  function lerCSV(txt) {
    var L = String(txt || "").replace(/^﻿/, "").split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (!L.length) return { cab: [], rows: [] };
    var sep = L[0].indexOf(";") > -1 ? ";" : ",", cab = L[0].split(sep).map(function (x) { return x.trim(); });
    return { cab: cab, rows: L.slice(1).map(function (l, i) { var v = l.split(sep), o = { _n: i + 2 }; cab.forEach(function (c, k) { o[c] = (v[k] || "").trim(); }); return o; }) };
  }
  function validar(tipo, rows) {
    var vistos = {};
    rows.forEach(function (r) {
      var e = [];
      OBRIG[tipo].forEach(function (c) { if (!r[c]) e.push([c, "campo obrigatório vazio"]); });
      if (tipo == "alunos") {
        if (r.resp1_nome && !r.resp1_celular) e.push(["resp1_celular", "responsável sem telefone: sem celular, ele não recebe o código de acesso nem os avisos"]);
        ["aluno_cpf", "resp1_cpf", "resp2_cpf"].forEach(function (c) { if (r[c] && !cpfOk(r[c])) e.push([c, "CPF inválido: os dígitos verificadores não conferem"]); });
        if (r.turma_codigo && !TURMAS[norm(r.turma_codigo)]) e.push(["turma_codigo", 'a turma "' + r.turma_codigo + '" não existe nas turmas da escola']);
        if (r.aluno_nascimento && !dataISO(r.aluno_nascimento)) e.push(["aluno_nascimento", "data inválida: use AAAA-MM-DD ou DD/MM/AAAA"]);
        var k = norm(r.aluno_nome) + "|" + dataISO(r.aluno_nascimento);
        if (r.aluno_nome && !r._ign) { if (vistos[k]) e.push(["aluno_nome", "aluno duplicado: mesmo nome e nascimento da linha " + vistos[k]]); else vistos[k] = r._n; }
      }
      if (tipo == "funcionarios") {
        if (r.cpf && !cpfOk(r.cpf)) e.push(["cpf", "CPF inválido: os dígitos verificadores não conferem"]);
        if (r.setor && ["Direção", "Secretaria", "Coordenação", "Pedagógico", "Portaria", "Apoio", "Cozinha"].indexOf(r.setor) < 0) e.push(["setor", "setor fora da lista (Direção, Secretaria, Coordenação, Pedagógico, Portaria, Apoio, Cozinha)"]);
        if (r.papel_no_portal && ["direcao", "secretaria", "coordenacao", "portaria", "professor"].indexOf(r.papel_no_portal) < 0) e.push(["papel_no_portal", "papel inválido: use direcao, secretaria, coordenacao, portaria ou professor"]);
        if (r.papel_no_portal && !r.email_institucional) e.push(["email_institucional", "quem tem acesso ao portal precisa de e-mail para receber o convite"]);
      }
      if (tipo == "turmas") {
        if (r.periodo && ["Manhã", "Tarde", "Integral"].indexOf(r.periodo) < 0) e.push(["periodo", "período inválido: Manhã, Tarde ou Integral"]);
        if (r.capacidade && !/^\d+$/.test(r.capacidade)) e.push(["capacidade", "capacidade precisa ser um número"]);
        if (r.professor_responsavel_cpf && !cpfOk(r.professor_responsavel_cpf)) e.push(["professor_responsavel_cpf", "CPF inválido: os dígitos verificadores não conferem"]);
      }
      if (tipo == "autorizados" && r.aluno_matricula && !MATS[r.aluno_matricula]) e.push(["aluno_matricula", "matrícula não encontrada entre os alunos da escola"]);
      r._err = e;
    });
    return rows;
  }
  function principal(tipo, r) { return tipo == "funcionarios" ? r.nome_completo : tipo == "turmas" ? r.codigo : tipo == "alunos" ? r.aluno_nome + (r.turma_codigo ? " · " + r.turma_codigo : "") : r.nome + (r.aluno_matricula ? " · matrícula " + r.aluno_matricula : ""); }
  function abasImp(at) { return U.abas([["implantacao", "Checklist"], ["implantacao/importar", "Importar planilha"], ["implantacao/modelos", "Modelos"]], at); }
  var topo = function () { return U.ph("Implantação e importação", "Implantação e importação", "Fechou o contrato, a escola já começa a usar: o que falta, quem cuida e a importação das planilhas que a escola já tem."); };

  T.implantacao = function (r) {
    var sub = r.seg[0];
    if (sub == "importar") return topo() + abasImp("implantacao/importar") + telaImportar(r);
    if (sub == "modelos") return topo() + abasImp("implantacao/modelos") + telaModelos();
    return topo() + abasImp("implantacao") + telaChecklist();
  };

  // ---------- checklist ----------
  function telaChecklist() {
    var L = S().implantacao, feitos = L.filter(function (x) { return x.st == "Feito"; }).length;
    var h = '<section class="cx"><div class="cx-h"><h2>Andamento</h2><span class="muted" style="font-weight:700">' + feitos + " de " + L.length + " etapas</span></div>" + U.bar("Implantação", feitos, L.length, Math.round(feitos / L.length * 100) + "%") +
      '<p class="nota" style="margin-top:10px">Só a direção vê esta área. Na versão real, a direção pode liberar a importação para a secretaria.</p></section>';
    h += '<ol class="impl-l">' + L.map(function (x, i) {
      var cls = x.st == "Feito" ? "ok" : x.st == "Em andamento" ? "al" : "";
      var acao = "";
      if (x.id == "acessos") acao = '<button class="bt dc" type="button" data-acao="impConvites" data-v="equipe">Enviar os convites de acesso</button>';
      if (x.id == "familias") acao = '<button class="bt dc" type="button" data-acao="impConvites" data-v="familias">Enviar os convites às famílias</button>';
      if (x.imp) acao = '<a class="bt dc" href="#/implantacao/importar?tipo=' + ORDEM.filter(function (k) { return TIPOS[k].arq == x.imp; })[0] + '">Importar ' + esc(x.imp) + "</a>";
      if (x.link) acao = '<a class="bt dc" href="' + x.link + '">Abrir</a>';
      if (x.id == "inicio") acao = '<label class="sr" for="imp-ini">Data de início</label><input type="date" id="imp-ini" value="' + (x.data || "") + '" data-muda="impData" data-id="' + x.id + '" style="max-width:200px">';
      return '<li class="impl-i"><span class="impl-n ' + cls + '">' + (x.st == "Feito" ? ic("check") : i + 1) + '</span><div class="impl-c"><b>' + esc(x.nome) + '</b><span class="nota">Responsável: ' + esc(x.resp) + (x.em ? " · feito em " + fd(x.em) : x.data && x.id != "inicio" ? " · marcado para " + fd(x.data) : "") + '</span></div><div class="impl-a">' + acao +
        '<label class="sr" for="st-' + x.id + '">Situação de ' + esc(x.nome) + "</label>" + U.sel("st", ["A fazer", "Em andamento", "Feito"], x.st, "st-" + x.id, ' data-muda="impSt" data-id="' + x.id + '"') + "</div></li>";
    }).join("") + "</ol>";
    return h;
  }
  function passo(id) { return S().implantacao.filter(function (x) { return x.id == id; })[0]; }
  A.impSt = function (c) { var x = passo(c.dataset.id); x.st = c.value; if (x.st == "Feito") x.em = HOJE; P.log("Atualizou a implantação: " + x.nome + " (" + x.st + ")"); P.salvar(); P.toast(x.nome + ": " + x.st.toLowerCase() + "."); P.rerender(true); };
  A.impData = function (c) { var x = passo(c.dataset.id); x.data = c.value; P.salvar(); P.toast("Data de início: " + fdc(c.value) + "."); };
  A.impConvites = function (b) {
    var fam = b.dataset.v == "familias", n;
    if (fam) { var R = {}; B.A.forEach(function (a) { a.resp.forEach(function (r) { R[r.nome] = 1; }); }); n = Object.keys(R).length; }
    else n = P.contas().filter(P.contaAtiva).length;
    var x = passo(fam ? "familias" : "acessos"); x.st = "Feito"; x.em = HOJE;
    P.log(fam ? "Enviou os convites às famílias" : "Enviou os convites de acesso da equipe"); P.salvar();
    P.toast(fam ? "Prévia: " + n + " responsáveis recebem o convite do Portal do Aluno e da Família no WhatsApp e no e-mail." : "Prévia: " + n + " convites de acesso enviados por e-mail, com o link para criar a senha.");
    P.rerender(true);
  };

  // ---------- importar planilha (assistente em passos) ----------
  function fluxo(n) { return '<div class="fluxo" aria-label="Passos">' + ["1. O que importar", "2. Enviar o arquivo", "3. Conferir", "4. Importar"].map(function (e, k) { return '<span class="' + (k + 1 < n ? "feito" : k + 1 == n ? "atual" : "") + '"' + (k + 1 == n ? ' aria-current="step"' : "") + ">" + e + "</span>"; }).join("") + "</div>"; }
  function telaImportar(r) {
    V.imp = V.imp || { passo: 1, tipo: "alunos" };
    if (r.q.tipo && TIPOS[r.q.tipo]) { V.imp = { passo: 2, tipo: r.q.tipo }; history.replaceState(null, "", "#/implantacao/importar"); }
    var g = V.imp, t = TIPOS[g.tipo], h = fluxo(g.passo);
    if (g.passo == 1) {
      h += '<form class="cx form" data-form="impTipo"><fieldset><legend>O que você quer importar?</legend><div class="aut">' + ORDEM.map(function (k) { return '<label class="p" style="cursor:pointer"><input type="radio" name="tipo" value="' + k + '"' + (k == g.tipo ? " checked" : "") + ' style="width:22px;height:22px;flex:none;accent-color:var(--marinho)"><div><b>' + esc(TIPOS[k].nome) + "</b><small>" + esc(TIPOS[k].desc) + '</small></div><a class="bt dc" href="modelos/' + TIPOS[k].arq + '" download>Baixar o modelo</a></label>'; }).join("") + '</div></fieldset><p class="nota">Ordem recomendada: funcionários, turmas, alunos e responsáveis, autorizados.</p><button class="bt gr" type="submit">Continuar</button></form>';
    } else if (g.passo == 2) {
      h += '<section class="cx form"><h2>' + esc(t.nome) + '</h2><p class="muted">' + esc(t.desc) + ' Use o modelo: as colunas precisam ter os mesmos nomes.</p><p><a class="bt ln" href="modelos/' + t.arq + '" download>' + ic("pedidos") + "Baixar o modelo " + esc(t.arq) + "</a></p>" +
        '<div class="campo"><span class="rot">Enviar a planilha preenchida (CSV)</span><label class="bt gr arq-bt" for="imp-arq">' + ic("mais") + 'Escolher o arquivo</label><input type="file" id="imp-arq" accept=".csv,text/csv" class="sr" data-muda="impArquivo"><span class="aj">CSV separado por ponto e vírgula, como o Excel salva em português.</span></div>' +
        '<p class="nota">Na prévia, também dá para testar com estes arquivos:</p><div class="acoes"><button class="bt dc" type="button" data-acao="impModelo">Usar o modelo (2 linhas certas)</button>' + (g.tipo == "alunos" ? '<button class="bt dc" type="button" data-acao="impExemplo">Usar o arquivo de exemplo da escola (com erros)</button>' : "") + '</div><p><button class="lk" type="button" data-acao="impPasso" data-v="1">Voltar</button></p></section>';
    } else if (g.passo == 3) {
      var rows = g.rows, ativos = rows.filter(function (x) { return !x._ign; }), comErro = ativos.filter(function (x) { return x._err.length; }).length;
      h += '<section class="cx"><div class="cx-h"><h2>Conferir ' + esc(g.arq) + '</h2><span class="muted" style="font-weight:700">' + P.plural(rows.length, "linha", "linhas") + "</span></div>" +
        '<p style="display:flex;flex-wrap:wrap;gap:8px">' + st(P.plural(ativos.length - comErro, "linha pronta", "linhas prontas"), "ok") + (comErro ? st(P.plural(comErro, "linha com problema", "linhas com problema"), "pe") : "") + (rows.length - ativos.length ? st(P.plural(rows.length - ativos.length, "linha ignorada", "linhas ignoradas"), "sem") : "") + "</p>" +
        '<p class="nota" style="margin-top:8px">Nada foi gravado ainda. Corrija na tela ou ignore a linha; depois importe.</p></section>';
      h += '<ul class="imp-rows">' + rows.map(function (x) {
        var cls = x._ign ? "ign" : x._err.length ? "err" : "ok";
        return '<li class="imp-r ' + cls + '"><div class="imp-h"><b>Linha ' + x._n + ": " + esc(principal(g.tipo, x)) + "</b>" + (x._ign ? st("Ignorada", "sem") : x._err.length ? st("Problema", "pe") : st("Pronta", "ok")) + "</div>" +
          (x._err.length && !x._ign ? '<ul class="imp-e">' + x._err.map(function (e, k) { var id = "fx-" + x._n + "-" + k; return '<li><p><b>' + esc(e[0]) + "</b>: " + esc(e[1]) + '</p><div class="imp-fx"><label class="sr" for="' + id + '">Novo valor de ' + esc(e[0]) + '</label><input type="text" id="' + id + '" value="' + esc(x[e[0]] || "") + '"><button class="bt dc" type="button" data-acao="impCorrigir" data-n="' + x._n + '" data-c="' + esc(e[0]) + '" data-i="' + id + '">Corrigir</button></div></li>'; }).join("") + "</ul>" : "") +
          (x._err.length || x._ign ? '<p><button class="lk" type="button" data-acao="impIgnorar" data-n="' + x._n + '">' + (x._ign ? "Voltar a incluir" : "Ignorar linha") + "</button></p>" : "") + "</li>";
      }).join("") + "</ul>";
      h += '<div class="acoes">' + (comErro ? '<button class="bt gr" type="button" disabled>Importar ' + P.plural(ativos.length, "linha", "linhas") + '</button><p class="nota" style="align-self:center">Corrija ou ignore as linhas com problema para importar.</p>' : '<button class="bt lj gr" type="button" data-acao="impImportar">Importar ' + P.plural(ativos.length, "linha", "linhas") + "</button>") + '<button class="bt dc gr" type="button" data-acao="impPasso" data-v="2">Enviar outro arquivo</button></div>';
    } else {
      var f = g.fim;
      h += '<section class="cx"><div class="ficha-top">' + U.visto() + '<div><h2>Importação concluída</h2><p class="muted">' + esc(f.resumo) + '</p></div></div><p class="nota" style="margin-top:12px">Prévia: nada foi gravado na escola de verdade. Na versão real, os dados entram no portal e a importação fica registrada (quem importou, quando, quantas linhas e quais foram ignoradas).</p>' +
        '<div class="acoes" style="margin-top:12px"><button class="bt" type="button" data-acao="impPasso" data-v="1">Importar outra planilha</button><a class="bt dc" href="#/implantacao">Voltar para o checklist</a></div></section>';
    }
    var hist = S().importacoes;
    if (hist.length) h += '<section class="cx"><h2>Importações feitas</h2><ul class="lista">' + hist.map(function (x) { return '<li><span class="ic ok">' + ic("check") + '</span><div><div class="t">' + esc(x.resumo) + '</div><div class="d">' + esc(x.arq) + " · " + fd(x.em) + " às " + esc(x.hora) + " · " + esc(x.por) + (x.ign ? " · " + P.plural(x.ign, "linha ignorada", "linhas ignoradas") : "") + "</div></div></li>"; }).join("") + "</ul></section>";
    return h;
  }
  function carregar(texto, arq) {
    var g = V.imp, d = lerCSV(texto), falta = OBRIG[g.tipo].filter(function (c) { return d.cab.indexOf(c) < 0; });
    if (falta.length) { P.toast("A planilha não segue o modelo de " + TIPOS[g.tipo].nome.toLowerCase() + ": faltam as colunas " + falta.slice(0, 3).join(", ") + "."); return; }
    if (!d.rows.length) { P.toast("A planilha está vazia."); return; }
    g.rows = validar(g.tipo, d.rows); g.arq = arq; g.passo = 3;
    P.log("Conferiu a planilha " + arq); P.salvar(); P.rerender(false);
  }
  F.impTipo = function (f) { var v = (f.querySelector("[name=tipo]:checked") || {}).value; if (!v) return; V.imp = { passo: 2, tipo: v }; P.rerender(false); };
  A.impPasso = function (b) { var n = +b.dataset.v; V.imp.passo = n; if (n == 1) { V.imp.rows = null; } P.rerender(false); };
  A.impModelo = function () { var t = TIPOS[V.imp.tipo]; carregar(MODELOS_CSV[t.arq], t.arq); };
  A.impExemplo = function () { carregar(MODELOS_CSV["exemplo-escola-alunos.csv"], "exemplo-escola-alunos.csv"); };
  A.impArquivo = function (inp) {
    var f = inp.files && inp.files[0]; if (!f) return;
    if (!/\.csv$/i.test(f.name)) { P.toast("Envie o arquivo em CSV (no Excel: Salvar como > CSV separado por ponto e vírgula)."); return; }
    var rd = new FileReader(); rd.onload = function () { carregar(String(rd.result), f.name); }; rd.readAsText(f, "utf-8");
  };
  function linha(n) { return V.imp.rows.filter(function (x) { return x._n == +n; })[0]; }
  A.impCorrigir = function (b) { var x = linha(b.dataset.n), i = document.getElementById(b.dataset.i); x[b.dataset.c] = i.value.trim(); validar(V.imp.tipo, V.imp.rows); P.rerender(true); P.toast(x._err.length ? "Ainda falta resolver: " + x._err[0][1] + "." : "Linha " + x._n + " corrigida."); };
  A.impIgnorar = function (b) { var x = linha(b.dataset.n); x._ign = !x._ign; validar(V.imp.tipo, V.imp.rows); P.rerender(true); };
  A.impImportar = function () {
    var g = V.imp, L = g.rows.filter(function (x) { return !x._ign; }), ign = g.rows.length - L.length, resumo;
    if (g.tipo == "alunos") { var resp = 0, tur = {}; L.forEach(function (x) { resp += (x.resp1_nome ? 1 : 0) + (x.resp2_nome ? 1 : 0); tur[norm(x.turma_codigo)] = 1; }); resumo = P.plural(L.length, "aluno", "alunos") + ", " + P.plural(resp, "responsável", "responsáveis") + ", " + P.plural(Object.keys(tur).length, "turma", "turmas"); }
    else if (g.tipo == "funcionarios") { var ac = L.filter(function (x) { return x.papel_no_portal; }).length; resumo = P.plural(L.length, "funcionário", "funcionários") + ", " + P.plural(ac, "convite de acesso pronto", "convites de acesso prontos"); }
    else if (g.tipo == "turmas") { var cap = L.reduce(function (s, x) { return s + (+x.capacidade || 0); }, 0); resumo = P.plural(L.length, "turma", "turmas") + ", " + cap + " vagas"; }
    else { var al = {}; L.forEach(function (x) { al[x.aluno_matricula] = 1; }); resumo = P.plural(L.length, "autorizado", "autorizados") + " para " + P.plural(Object.keys(al).length, "aluno", "alunos"); }
    S().importacoes.unshift({ tipo: g.tipo, arq: g.arq, resumo: resumo, ign: ign, em: HOJE, hora: P.agora(), por: (P.contaAtual() || {}).nome || "Direção" });
    var x = passo(TIPOS[g.tipo].passo); if (x) { x.st = "Feito"; x.em = HOJE; }
    g.fim = { resumo: resumo + (ign ? " (" + P.plural(ign, "linha ignorada", "linhas ignoradas") + ")" : "") }; g.passo = 4;
    P.log("Importou " + g.arq + ": " + resumo); P.salvar(); P.toast("Importado: " + resumo + "."); P.rerender(false);
  };

  // ---------- modelos ----------
  function telaModelos() {
    return '<p class="nota">Arquivos CSV separados por ponto e vírgula, como o Excel salva em português. A primeira linha é o cabeçalho; as duas seguintes são exemplos fictícios, para apagar.</p>' +
      '<div class="grade g2">' + ORDEM.map(function (k) {
        var t = TIPOS[k], cab = lerCSV(MODELOS_CSV[t.arq]).cab;
        return '<section class="cx"><h2>' + esc(t.nome) + '</h2><p class="muted" style="margin:4px 0 10px">' + esc(t.desc) + '</p><p class="nota"><b>Colunas:</b> ' + cab.map(function (c) { return OBRIG[k].indexOf(c) > -1 ? "<b>" + esc(c) + "</b>" : esc(c); }).join(", ") + '. Em negrito, as obrigatórias.</p><p style="margin-top:12px"><a class="bt ln" href="modelos/' + t.arq + '" download>' + ic("pedidos") + "Baixar " + esc(t.arq) + "</a></p></section>";
      }).join("") + "</div>" +
      '<section class="cx"><h2>O que o portal confere antes de importar</h2><ul class="lista">' + [["CPF", "dígitos verificadores de cada CPF"], ["Turma", "se a turma do aluno existe"], ["Duplicados", "o mesmo aluno duas vezes (nome e nascimento)"], ["Telefone", "responsável sem celular, que não receberia o código nem os avisos"], ["Obrigatórios", "campos que não podem ficar vazios"]].map(function (x) { return '<li><span class="ic ok">' + ic("check") + '</span><div><div class="t">' + x[0] + '</div><div class="d">' + x[1] + "</div></div></li>"; }).join("") + "</ul></section>";
  }
})();

// Portal Dom Bosco | Equipe: telas (parte 1: utilidades das telas, painel, matrículas, alunos e turmas).
(function () {
  "use strict";
  var T = P.TELAS, A = P.ACOES, F = P.FORMS, B = P.B, HOJE = P.HOJE;
  var ic = P.ic, esc = P.esc, st = P.st, av = P.av, fd = P.fd, fdc = P.fdc, fdl = P.fdl, rel = P.rel;
  var ETAPAS = DADOS.ETAPAS;
  function S() { return P.S; }
  var V = P.V = {};
  P.U = {};

  // ---------- pedaços de tela ----------
  function ph(eb, titulo, sub, acoes) { return '<div class="ph-l"><div class="ph"><span class="eb">' + eb + "</span><h1>" + titulo + "</h1>" + (sub ? '<p class="sub">' + sub + "</p>" : "") + "</div>" + (acoes ? '<div class="acoes">' + acoes + "</div>" : "") + "</div>"; }
  function abas(L, atual, rotulo) { return '<nav class="abas" aria-label="' + (rotulo || "Seções") + '">' + L.map(function (x) { return '<a href="#/' + x[0] + '"' + (x[0] == atual ? ' aria-current="page"' : "") + ">" + x[1] + (x[2] != null ? ' <span class="n">' + x[2] + "</span>" : "") + "</a>"; }).join("") + "</nav>"; }
  function filtros(L, atual, acao, rotulo) { return '<div class="abas" role="group" aria-label="' + (rotulo || "Filtro") + '">' + L.map(function (x) { return '<button type="button" data-acao="' + acao + '" data-v="' + x[0] + '" aria-pressed="' + (x[0] == atual) + '">' + x[1] + (x[2] != null ? ' <span class="n">' + x[2] + "</span>" : "") + "</button>"; }).join("") + "</div>"; }
  function tabela(cols, rows, vazio) {
    if (!rows.length) return '<div class="vazio">' + (vazio || "Nada por aqui.") + "</div>";
    return '<div class="tb-w"><table class="tb cartoes"><thead><tr>' + cols.map(function (c) { return '<th scope="col"' + (c.c == "num" ? ' class="num"' : "") + ">" + c.t + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr" + (r.href ? ' class="cl" data-href="' + r.href + '"' : "") + ">" + r.cells.map(function (x, i) { return '<td data-r="' + esc(cols[i].t) + '"' + (cols[i].c ? ' class="' + cols[i].c + '"' : "") + ">" + x + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function pes(nome, sub, href) { return '<div class="pes">' + av(nome) + "<div>" + (href ? '<a href="' + href + '">' + esc(nome) + "</a>" : "<b>" + esc(nome) + "</b>") + (sub ? "<small>" + sub + "</small>" : "") + "</div></div>"; }
  function msgBloco(para, texto) {
    return '<div class="cx" data-msg><div class="form"><p class="msg-r">Mensagem pronta para ' + esc(para) + '</p><div class="msg">' + esc(texto) + '</div><div class="acoes"><button class="bt wa" type="button" data-acao="wa">' + ic("wa") + 'Enviar no WhatsApp</button><button class="bt dc" type="button" data-acao="copiar">' + ic("copiar") + "Copiar o texto</button></div></div></div>";
  }
  function visto() { return '<span class="visto anima" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>'; }
  function so(p) { return '<p class="nota">' + ic("info", "ii") + " Seu perfil (" + P.nomePerfil() + ") só consulta esta tela" + (p ? ": " + p : "") + ".</p>"; }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function art(a) { return a.fem ? "a" : "o"; }
  function Art(a) { return a.fem ? "A" : "O"; }
  function ele(a) { return a.fem ? "Ela" : "Ele"; }
  function nomeT(id) { var t = P.turma(id); return t ? t.nome : ""; }
  function lead(id) { return S().leads.filter(function (l) { return l.id == id; })[0]; }
  function serie27(s) { s = String(s || ""); var m = { "Pré I (4 anos)": "Pré I", "Pré II (5 anos)": "Pré II", "1ª série do médio": "1ª série", "2ª série do médio": "2ª série", "3ª série do médio": "3ª série" }; return m[s] || s; }
  function opcs(nome, L, sel, extra) { return '<div class="opcs">' + L.map(function (o, i) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<label><input type="radio" name="' + nome + '" value="' + esc(v) + '"' + (v == sel ? " checked" : "") + (extra || "") + "><span>" + esc(t) + "</span></label>"; }).join("") + "</div>"; }
  function sel(nome, L, atual, id, extra) { return '<select class="in" name="' + nome + '" id="' + (id || nome) + '"' + (extra || "") + ">" + L.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (v == atual ? " selected" : "") + ">" + esc(t) + "</option>"; }).join("") + "</select>"; }
  function bar(rot, v, max, txt, cor) { var p = max ? Math.min(100, v / max * 100) : 0; return '<div class="bar"><span class="bl">' + rot + '</span><span class="tr" aria-hidden="true"><i class="pre" style="width:100%;transform:scaleX(' + (p / 100).toFixed(3) + ")" + (cor ? ";background:" + cor : "") + '"></i></span><span class="bv">' + (txt || v) + "</span></div>"; }
  P.U = { ph: ph, abas: abas, filtros: filtros, tabela: tabela, pes: pes, msgBloco: msgBloco, visto: visto, so: so, norm: norm, art: art, Art: Art, ele: ele, nomeT: nomeT, opcs: opcs, sel: sel, bar: bar, serie27: serie27 };
  var U = P.U;
  // ponte entre os portais (ver sistema/PONTE.md): na prévia, a ação abre o outro portal com os dados no endereço
  var PORTAL_FAMILIA = "https://alunodombosco.vercel.app/";
  function b64url(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function b64urlLer(s) { s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; var bin = atob(s), by = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) by[i] = bin.charCodeAt(i); return JSON.parse(new TextDecoder().decode(by)); }
  U.ponte = function (o) { o.v = 1; return '<p class="pportal"><a href="' + PORTAL_FAMILIA + "#/chegou?d=" + b64url(o) + '" target="_blank" rel="noopener">' + ic("externo", "ii") + " Prévia: ver como isso chega no Portal da Família</a></p>"; };
  U.b64urlLer = b64urlLer;
  U.turmasProf = function () { var c = P.contaAtual(); return c && c.papel == "professor" && c.turmas ? c.turmas.map(P.turma) : B.T.filter(function (t) { return t.seg == "fund2" && t.per == "Manhã"; }); };

  // barras: a classe pre zera a escala; o animar() do núcleo tira a classe e a barra cresce até o valor
  var cssBar = document.createElement("style");
  cssBar.textContent = ".js .bar .tr i.pre{transform:scaleX(0)!important}";
  document.head.appendChild(cssBar);

  // ---------- contas usadas em várias telas ----------
  function pedidoAberto(p) { return p.status != "Entregue" && p.status != "Recusado" && p.status != "Aprovado"; }
  function vencendo(p) { return (p.status == "Novo" || p.status == "Em andamento" || p.status == "Aguardando aprovação") && p.prazo <= DADOS.addUteis(HOJE, 1); }
  function vagas27() {
    var R = {}, s = S();
    B.T.forEach(function (t) { R[t.id] = { t: t, rem: 0, novos: 0, res: 0 }; });
    function alvo(serie, per) { var c = B.T.filter(function (t) { return t.serie == serie; }); return c.filter(function (t) { return t.per == per; })[0] || c[0]; }
    B.A.forEach(function (a) { var t = P.turmaDe(a), nx = B.PROX[t.serie], r = s.rematr[a.id]; if (nx && r && r.st == "Confirmada") R[alvo(nx, t.per).id].rem++; });
    s.leads.forEach(function (l) { var i = ETAPAS.indexOf(l.etapa); if (i < 3) return; l.filhos.forEach(function (f) { var t = alvo(serie27(f.serie), l.per == "Tarde" ? "Tarde" : "Manhã"); if (!t) return; if (i >= 5) R[t.id].novos++; else R[t.id].res++; }); });
    return R;
  }
  P.U.vagas27 = vagas27;
  function remCont() { var c = { "Confirmada": 0, "Pendente": 0, "Não volta": 0 }; for (var k in S().rematr) c[S().rematr[k].st]++; return c; }
  function docsEquipe() { var L = []; B.F.forEach(function (f) { f.docs.forEach(function (d) { var dd = P.difDias(d.val); L.push({ f: f, d: d, s: dd < 0 ? "Vencido" : dd <= 30 ? "Vence em 30 dias" : "Em dia" }); }); }); return L; }
  // faltas: 30% dos 25% permitidos (LDB, art. 12, VIII). Leitura a confirmar com a secretaria e a supervisão de ensino.
  var LIM_FALTAS = 7.5;
  P.U.LIM_FALTAS = LIM_FALTAS;
  P.U.pedidoAberto = pedidoAberto; P.U.vencendo = vencendo; P.U.docsEquipe = docsEquipe;

  // ================= PAINEL (Direção) =================
  T.painel = function () {
    var s = S(), tot = B.A.filter(P.ativo).length, faltas = 14, saidas = s.saidas.filter(function (x) { return x.autorizado; }).length;
    var tarde = s.atrasos.filter(function (x) { return x.hora >= "12:00"; }).length;
    var abertas = s.ocorrencias.filter(function (o) { return o.status != "Encerrada"; }), graves = abertas.filter(function (o) { return o.grav == "Grave"; }).length;
    var venc = s.pedidos.filter(vencendo), ausHoje = s.ausencias.filter(function (a) { return a.data <= HOJE && a.ate >= HOJE; }), desc = s.aulas.filter(function (a) { return !a.cobre; });
    // EQ3: cada número abre a lista filtrada pelo mesmo critério que contou; sem lista com esse filtro, o número vira texto
    function kpi(v, r, sub, href, cls) { var tag = href ? "a" : "div"; return "<" + tag + ' class="kpi ' + (cls || "") + (href ? "" : " kpi-tx") + '"' + (href ? ' href="' + href + '"' : "") + '><span class="v" data-conta="' + v + '">' + v + '</span><span class="r">' + r + "</span><small>" + sub + "</small></" + tag + ">"; }
    var h = ph("Painel · " + fdl(HOJE), "Painel do dia", "O que está acontecendo na escola agora, com os números de matrícula e rematrícula de 2027.");
    // decisão 5: o que a direção decide fica no topo; o que é de outros setores vai para "Acompanhar a equipe", só leitura
    if (DECISOES.painelDirecaoSeparado) h += '<section class="cx pv-dir"><h2>Precisa de você hoje</h2><ul class="lista">' + atencao("dir") + "</ul></section>";
    h += '<section class="kpis k7" aria-label="Hoje na escola">' +
      kpi(tot - faltas - saidas, "Presentes (estimativa)", "de " + tot + " alunos, menos faltas avisadas e saídas", "", "ok") +
      kpi(s.atrasos.length, "Atrasos hoje", tarde ? tarde + " no turno da tarde" : "todos no turno da manhã", "#/portaria/hoje?f=atraso", s.atrasos.length > 6 ? "al" : "") +
      kpi(saidas, "Saídas antecipadas", "com autorizado conferido", "#/portaria/hoje?f=saida") +
      kpi(abertas.length, "Ocorrências abertas", graves ? P.plural(graves, "grave", "graves") : "nenhuma grave", "#/ocorrencias?f=abertas", graves ? "al" : "") +
      kpi(venc.length, "Pedidos vencendo", "prazo até amanhã ou vencido", "#/pedidos?f=vencendo", venc.length ? "al" : "") +
      kpi(ausHoje.length, "Funcionários ausentes", "atestados e faltas de hoje", "#/funcionarios/ausencias?quando=hoje") +
      kpi(desc.length, "Aulas sem professor", desc.length ? "precisam de substituto" : "todas cobertas", "#/funcionarios/substituicoes", desc.length ? "pe" : "ok") +
      "</section>";
    // funil e vagas
    var n = s.leads.length, idx = function (l) { return ETAPAS.indexOf(l.etapa); };
    var fu = [["Interessados", n], ["Visitas agendadas ou feitas", s.leads.filter(function (l) { return idx(l) >= 1; }).length], ["Pré-matrículas", s.leads.filter(function (l) { return idx(l) >= 3; }).length], ["Matriculados", s.leads.filter(function (l) { return idx(l) == 6; }).length]];
    var vg = vagas27(), segs = {}; Object.keys(B.SEG).forEach(function (k) { segs[k] = { cap: 0, oc: 0 }; });
    for (var k in vg) { var x = vg[k]; segs[x.t.seg].cap += x.t.cap; segs[x.t.seg].oc += x.rem + x.novos + x.res; }
    var rc = remCont(), rt = rc["Confirmada"] + rc["Pendente"] + rc["Não volta"];
    h += '<div class="grade g2">' +
      '<section class="cx"><div class="cx-h"><h2>Matrículas 2027</h2><a href="#/matriculas">Abrir o funil</a></div><div class="funil-v">' +
      fu.map(function (f) { return '<a class="fv" href="#/matriculas" style="--p:' + Math.round(f[1] / n * 100) + '%"><span>' + f[0] + (f[0] != "Interessados" ? " · " + Math.round(f[1] / n * 100) + "%" : "") + '</span><b data-conta="' + f[1] + '">' + f[1] + "</b></a>"; }).join("") +
      '</div><p class="nota" style="margin-top:12px">Contagem acumulada: quem já passou por cada etapa. Origem dos interessados: ' + ["Site", "WhatsApp", "Instagram", "Indicação", "Google"].map(function (o) { return o + " " + s.leads.filter(function (l) { return l.origem == o; }).length; }).join(", ") + ".</p></section>" +
      '<section class="cx"><div class="cx-h"><h2>Ocupação das vagas de 2027</h2><a href="#/matriculas/vagas">Ver por turma</a></div><div class="barras">' +
      Object.keys(segs).map(function (k) { return bar(B.SEG[k], segs[k].oc, segs[k].cap, segs[k].oc + " de " + segs[k].cap); }).join("") +
      '</div><p class="nota" style="margin-top:12px">Rematrículas confirmadas, novos alunos e reservas, contra a capacidade de cada turma.</p></section>' +
      "</div>";
    // coluna da esquerda empilha os cartões curtos; a da direita fica com a lista longa (as duas terminam perto)
    h += '<div class="grade g2"><div class="pilha-cx">' +
      '<section class="cx"><div class="cx-h"><h2>Rematrícula 2027</h2><a href="#/matriculas/rematricula">Ver alunos</a></div>' +
      '<div class="pilha" role="img" aria-label="Rematrícula: ' + rc["Confirmada"] + " confirmadas, " + rc["Pendente"] + " pendentes, " + rc["Não volta"] + ' não voltam"><i style="width:' + (rc["Confirmada"] / rt * 100) + '%;background:#239394"></i><i style="width:' + (rc["Pendente"] / rt * 100) + '%;background:#FFB21C"></i><i style="width:' + (rc["Não volta"] / rt * 100) + '%;background:var(--marinho)"></i></div>' +
      '<div class="leg"><span><i style="background:#239394"></i>Confirmadas: <b>' + rc["Confirmada"] + '</b></span><span><i style="background:#FFB21C"></i>Pendentes: <b>' + rc["Pendente"] + '</b></span><span><i style="background:var(--marinho)"></i>Não voltam: <b>' + rc["Não volta"] + "</b></span></div>" +
      '<p class="nota" style="margin-top:12px">' + Math.round(rc["Confirmada"] / rt * 100) + "% dos " + rt + " alunos que seguem em 2027 já confirmaram. Os concluintes do médio e do pré-vestibular ficam de fora da conta.</p></section>" +
      '<section class="cx"><div class="cx-h"><h2>Avisos de segurança</h2><a href="#/config/regras-acesso">Regras de acesso</a></div><ul class="lista">' + U.avisosSeg(4) + "</ul></section></div>" +
      (DECISOES.painelDirecaoSeparado ? '<section class="cx"><h2>Acompanhar a equipe</h2><p class="nota" style="margin-bottom:8px">Pendências da secretaria e da coordenação. Quem resolve é cada setor; aqui é só para acompanhar.</p><ul class="lista">' + atencao("equipe") + "</ul></section></div>" : '<section class="cx"><h2>Precisa de você hoje</h2><ul class="lista">' + atencao() + "</ul></section></div>");
    h += '<section class="cx"><div class="cx-h"><h2>Agora na escola</h2><a href="#/portaria/hoje">Registros de hoje</a></div><ul class="lista">' + feed(7) + "</ul></section>";
    return h;
  };
  function atencao(quem) {
    var s = S(), L = [], DIR = {};
    var desc = s.aulas.filter(function (a) { return !a.cobre; }).length; if (desc) L.push(["pe", "alerta", P.plural(desc, "aula sem professor", "aulas sem professor") + " hoje", "Escolha quem cobre cada aula.", "#/funcionarios/substituicoes"]);
    var v = s.pedidos.filter(vencendo).length; if (v) L.push(["al", "pedidos", P.plural(v, "pedido vencendo", "pedidos vencendo"), "Declarações e pedidos com prazo até amanhã ou vencido.", "#/pedidos?f=vencendo"]);
    var au = s.pedidos.filter(function (p) { return p.tipo == "Inclusão de autorizado" && p.status == "Aguardando aprovação"; }).length; if (au) L.push(["al", "alunos", P.plural(au, "autorizado de busca para aprovar", "autorizados de busca para aprovar"), "Pedidos feitos pelas famílias no portal.", "#/pedidos?f=autorizados"]);
    var dv = docsEquipe().filter(function (x) { return x.s == "Vencido"; }).length; if (dv) DIR[L.length] = 1; if (dv) L.push(["al", "funcionarios", P.plural(dv, "documento da equipe vencido", "documentos da equipe vencidos"), "Primeiros socorros (Lei Lucas) e ASO.", "#/funcionarios/documentos"]);
    var lp = s.leads.filter(function (l) { return l.etapa != "Matriculado" && l.data < HOJE; }).length; if (lp) L.push(["al", "matriculas", P.plural(lp, "família de matrícula sem retorno", "famílias de matrícula sem retorno"), "O próximo passo passou da data.", "#/matriculas"]);
    var g = s.ocorrencias.filter(function (o) { return o.grav == "Grave" && o.status != "Encerrada"; }).length; if (g) L.push(["pe", "ocorrencias", P.plural(g, "ocorrência grave em aberto", "ocorrências graves em aberto"), "Acompanhamento da coordenação.", "#/ocorrencias"]);
    var nf = B.A.filter(function (a) { return a.faltas >= LIM_FALTAS; }).length; if (nf) L.push(["al", "alunos", P.plural(nf, "aluno com faltas acima de 30% do permitido", "alunos com faltas acima de 30% do permitido"), "Conversar com a família e avaliar a comunicação ao Conselho Tutelar.", "#/alunos?f=faltas"]);
    var ct = s.ocorrencias.filter(function (o) { return (o.tipo == "Violência" || o.tipo == "Automutilação ou risco à vida") && !o.ct; }).length; if (ct) DIR[L.length] = 1; if (ct) L.push(["pe", "ocorrencias", P.plural(ct, "ocorrência para avaliar comunicação ao Conselho Tutelar", "ocorrências para avaliar comunicação ao Conselho Tutelar"), "Violência ou automutilação.", "#/ocorrencias"]);
    if (P.U.primeirosSocorros) P.U.primeirosSocorros().forEach(function (p) { if (p.ok < p.meta) DIR[L.length] = 1; if (p.ok < p.meta) L.push(["al", "funcionarios", "Primeiros socorros no turno da " + p.tu.toLowerCase() + ": " + p.ok + " de " + p.tot, "A Lei SP 15.661/2015 pede um terço por turno.", "#/funcionarios/documentos"]); });
    if (U.alertasMetas) U.alertasMetas().forEach(function (x) { DIR[L.length] = 1; L.push(x); });
    if (quem) L = L.filter(function (x, i) { return quem == "dir" ? DIR[i] : !DIR[i]; });
    if (!L.length) return '<li><div class="t">' + (quem == "dir" ? "Nada esperando uma decisão da direção agora." : "Tudo em dia.") + "</div></li>";
    return L.map(function (x) { return '<li><span class="ic ' + x[0] + '">' + ic(x[1]) + '</span><div><a class="t" href="' + x[4] + '" style="text-decoration:none;color:inherit">' + x[2] + '</a><div class="d">' + x[3] + "</div></div></li>"; }).join("");
  }
  function feed(n, filtro, excluir) {
    var ex = excluir && P.perfil == "direcao";
    var s = S(), L = [];
    s.atrasos.forEach(function (x) { var a = P.aluno(x.aluno); L.push({ id: x.id, col: "atrasos", h: x.hora, k: "atraso", c: "al", i: "relogio", t: "Atraso: " + a.nome, d: nomeT(a.turma) + " · " + x.motivo + " · " + x.trouxe }); });
    s.saidas.forEach(function (x) { var a = P.aluno(x.aluno); L.push(x.autorizado ? { h: x.hora, k: "saida", c: "ok", i: "saida", t: "Saída antecipada: " + a.nome, d: "Com " + x.quem + " (" + x.par.toLowerCase() + "), documento conferido · " + x.motivo } : { h: x.hora, k: "alerta", c: "pe", i: "alerta", t: "Saída não liberada: " + a.nome, d: (x.quem || "Pessoa") + " não está entre os autorizados. Coordenação avisada." }); });
    s.visitantes.forEach(function (x) { L.push({ id: x.id, col: "visitantes", h: x.entrada, k: "visitante", c: "", i: "visitante", t: "Visitante: " + x.nome, d: x.motivo + " · recebe: " + x.recebe + (x.saida ? " · saiu às " + x.saida : " · ainda na escola") }); });
    s.ocorrencias.filter(function (o) { return o.data == HOJE; }).forEach(function (o) { L.push({ h: o.hora, k: "ocorrencia", c: "al", i: "ocorrencias", t: "Ocorrência " + o.id + ": " + o.tipo, d: o.alunos.map(function (id) { return P.aluno(id).nome; }).join(", ") }); });
    if (filtro && filtro != "tudo") L = L.filter(function (x) { return x.k == filtro; });
    L.sort(function (a, b) { return a.h < b.h ? 1 : -1; });
    if (!L.length) return '<li><div class="d">Nenhum registro ainda.</div></li>';
    return L.slice(0, n || 999).map(function (x) { return '<li><span class="h">' + x.h + '</span><span class="ic ' + x.c + '">' + ic(x.i) + '</span><div><div class="t">' + esc(x.t) + '</div><div class="d">' + esc(x.d) + "</div></div>" + (ex && x.col ? '<button class="bt dc fim" type="button" data-acao="excluirAbrir" data-col="' + x.col + '" data-id="' + x.id + '">Excluir</button>' : "") + "</li>"; }).join("");
  }
  P.U.feed = feed;

  // ================= MATRÍCULAS 2027 =================
  function abasMat(at) { return abas([["matriculas", "Funil"], ["matriculas/vagas", "Vagas por turma"], ["matriculas/rematricula", "Rematrícula", remCont()["Pendente"]]], at); }
  function filhosTxt(l) { return l.filhos.map(function (f) { return (f.nome ? primeiroN(f.nome) + ", " : "") + (f.serie || "série a confirmar"); }).join(" · "); }
  function primeiroN(n) { return String(n).trim().split(" ")[0]; }
  var PROX = ["Confirmar a visita com a família", "Receber a família na visita", "Enviar a proposta de 2027 por escrito", "Conferir a reserva de vaga", "Receber os documentos que faltam", "Lançar a matrícula no sistema da escola", "Enviar o kit de boas-vindas e a lista de material"];

  // pedido de visita vindo da landing: #/matriculas?lead=<base64url do JSON>
  function b64urlDecode(s) { s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; var bin = atob(s), bytes = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return new TextDecoder().decode(bytes); }
  function corta(v, n) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n || 80); }
  function receberLead(raw) {
    var s = S(); s.leadsSite = s.leadsSite || {};
    if (s.leadsSite[raw] && lead(s.leadsSite[raw])) return s.leadsSite[raw];
    var d; try { d = JSON.parse(b64urlDecode(raw)); } catch (e) { P.toast("Não deu para ler o pedido que veio do site."); return null; }
    if (!d || typeof d != "object" || !corta(d.resp)) { P.toast("O pedido que veio do site está sem o nome do responsável."); return null; }
    var filhos = (Array.isArray(d.filhos) ? d.filhos : []).slice(0, 4).map(function (f) { return { nome: corta(f && f.nome, 60), serie: corta(f && f.serie, 40), nasc: /^\d{4}-\d{2}-\d{2}$/.test(f && f.nasc) ? f.nasc : "" }; }).filter(function (f) { return f.nome || f.serie || f.nasc; });
    if (!filhos.length) filhos = [{ nome: "", serie: "" }];
    var id = "L" + P.seq(), dia = corta(d.dia, 40), hor = corta(d.horario, 20);
    var l = { id: id, resp: corta(d.resp, 80), tel: corta(d.tel, 20), filhos: filhos, per: corta(d.periodo, 20) || "Ainda não sei", origem: "Site", origemTxt: corta(d.origem, 40), etapa: "Interessado", prox: "Confirmar a visita pedida pelo site" + (dia ? " (" + dia + (hor && dia.indexOf("Combinar") ? ", " + hor.toLowerCase() : "") + ")" : ""), data: HOJE, criado: HOJE, hist: [{ etapa: "Interessado", em: HOJE, por: "Site, formulário de visita" }], obs: corta(d.duvida, 200), dia: dia, horario: hor, lgpd: !!d.lgpd, novo: true, hora: P.agora() };
    s.leads.unshift(l); s.leadsSite[raw] = id;
    P.log("Recebeu um pedido de visita pelo site"); P.salvar();
    return id;
  }

  T.matriculas = function (r) {
    if (r.q.lead) {
      var id = receberLead(r.q.lead);
      history.replaceState(null, "", "#/matriculas");
      if (id) { V.destaque = id; setTimeout(function () { P.toast("Novo pedido de visita recebido pelo site. O cartão está em Interessado."); }, 400); }
    }
    if (r.q.etapa != null && r.q.etapa !== "") { var ne = +r.q.etapa; V.etapaF = ne >= 0 && ne < ETAPAS.length ? ne : null; history.replaceState(null, "", "#/matriculas"); }  // EQ5: etapa no endereço
    var sub = r.seg[0];
    if (sub == "vagas") return telaVagas();
    if (sub == "rematricula") return telaRemat();
    if (sub == "lead" && lead(r.seg[1]) && r.seg[2] == "concluir" && T.concluirLead) return T.concluirLead(lead(r.seg[1]));
    if (sub == "lead" && lead(r.seg[1])) return telaLead(lead(r.seg[1]));
    if (sub == "novo" && P.total("matriculas")) return telaNovoLead();
    return telaFunil();
  };
  // ----- funil: barra de etapas no topo, lista "Precisa de ação" / "Próximos dias" e gaveta de detalhe -----
  var CURTO = ["Interessado", "Visita marcada", "Visitou", "Pré-matrícula", "Documentos", "Contrato", "Matriculado"];

  function etq(e) { var i = Math.max(0, ETAPAS.indexOf(e)); return '<span class="etq e' + i + '">' + CURTO[i] + "</span>"; }
  function filtrados() {
    var q = norm(V.mq), o = V.origem || "";
    return S().leads.filter(function (l) { return (!o || l.origem == o) && (!V.etapaF && V.etapaF !== 0 || ETAPAS.indexOf(l.etapa) == V.etapaF) && (!q || norm(l.resp + " " + l.filhos.map(function (f) { return f.nome; }).join(" ")).indexOf(q) > -1); });
  }
  function telaFunil(gaveta) {
    var s = S(), pode = P.total("matriculas"), L = s.leads, n = L.length;
    var cont = ETAPAS.map(function (e) { return L.filter(function (l) { return l.etapa == e; }).length; });
    var visit = L.filter(function (l) { return ETAPAS.indexOf(l.etapa) >= 2; }).length, mat = cont[6];
    var h = ph("Matrículas 2027 · captação", "Funil de matrículas", "Interessados de todas as origens, da primeira conversa até a matrícula.", pode ? '<a class="bt lj" href="#/matriculas/novo">' + ic("mais") + "Novo interessado</a>" : "");
    if (P.perfil == "secretaria") h += U.blocoHoje();
    h += abasMat("matriculas");
    h += '<section class="fbar-w" aria-label="Funil de matrículas"><div class="fbar" role="group" aria-label="Filtrar por etapa">' + ETAPAS.map(function (e, i) {
      return '<button type="button" class="e' + i + '" data-acao="fEtapa" data-i="' + i + '" aria-pressed="' + (V.etapaF === i) + '" style="flex-grow:' + Math.max(cont[i], 2) + '"><b>' + cont[i] + "</b><span>" + CURTO[i] + "</span></button>";
    }).join("") + '</div><p class="fres">' + n + " famílias · " + mat + " matriculadas · da visita à matrícula: " + (visit ? Math.round(mat / visit * 100) : 0) + "%" + (V.etapaF != null ? ' · <button type="button" class="lk" data-acao="fEtapa" data-i="">Ver todas as etapas</button>' : "") + "</p></section>";
    h += '<div class="mctl"><div class="busca pq"><label class="sr" for="m-q">Buscar família</label>' + ic("busca") + '<input type="search" id="m-q" placeholder="Buscar família ou aluno" data-digita="mBusca" value="' + esc(V.mq || "") + '" autocomplete="off"></div>' +
      '<label class="sr" for="f-origem">Origem</label>' + sel("origem", [["", "Todas as origens"], "Site", "WhatsApp", "Instagram", "Indicação", "Google"], V.origem || "", "f-origem", ' data-muda="filtroOrigem"') +
      '<div class="seg2" role="group" aria-label="Ver como"><button type="button" data-acao="mVista" data-v="lista" aria-pressed="' + (V.mVista != "quadro") + '">Lista</button><button type="button" data-acao="mVista" data-v="quadro" aria-pressed="' + (V.mVista == "quadro") + '">Quadro</button></div></div>';
    h += '<div id="m-lista">' + listaFunil() + "</div>";
    if (gaveta) h = '<div class="funil-fundo" aria-hidden="true" inert>' + h + "</div>" + gaveta;  // com a gaveta aberta, o funil fica fora do leitor de tela e do teclado
    if (V.destaque) {
      var dz = V.destaque; V.destaque = null;
      P.aoRender(function () {
        var el = document.getElementById("ld-" + dz); if (!el || gaveta) return;
        // espera a abertura com a marca sair (a página fica travada enquanto ela está na tela) e centraliza a linha
        var t0 = Date.now();
        (function rolar() {
          var h = document.documentElement;
          if (!h.classList.contains("pronto") && !h.classList.contains("sem-intro") && Date.now() - t0 < 4500) return setTimeout(rolar, 120);
          el.classList.remove("chegou"); void el.offsetWidth; el.classList.add("chegou");
          var y = el.getBoundingClientRect().top + scrollY - (innerHeight - el.offsetHeight) / 2;
          scrollTo({ top: Math.max(0, y), behavior: P.reduz ? "auto" : "smooth" });
        })();
      });
    }
    return h;
  }
  function listaFunil() {
    var pode = P.total("matriculas"), L = filtrados();
    if (!L.length) return '<div class="vazio">Nenhuma família com esse filtro.</div>';
    if (V.mVista == "quadro") return '<div class="quadro">' + ETAPAS.map(function (e, i) {
      var C = L.filter(function (l) { return l.etapa == e; }).sort(function (a, b) { return (b.novo ? 1 : 0) - (a.novo ? 1 : 0) || (a.data < b.data ? -1 : 1); });
      return '<section class="qcol"><h3>' + CURTO[i] + " <span>" + C.length + "</span></h3>" + C.map(function (l) { return '<a class="qc' + (l.novo ? " novo" : "") + '" id="ld-' + l.id + '" href="#/matriculas/lead/' + l.id + '"><b>' + esc(l.resp) + "</b><small" + (l.data < HOJE && i < 6 ? ' class="atr"' : "") + ">" + esc(l.prox) + " · " + rel(l.data) + "</small></a>"; }).join("") + "</section>";
    }).join("") + "</div>";
    var ord = function (a, b) { return (b.novo ? 1 : 0) - (a.novo ? 1 : 0) || (a.data < b.data ? -1 : a.data > b.data ? 1 : 0); };
    var acao = L.filter(function (l) { return l.etapa != "Matriculado" && l.data <= HOJE; }).sort(ord);
    var prox = L.filter(function (l) { return l.etapa != "Matriculado" && l.data > HOJE; }).sort(ord);
    var feitos = L.filter(function (l) { return l.etapa == "Matriculado"; }).sort(ord);
    V.mN = V.mN || {};
    function grupo(t, X, sub) { var lim = t == "Precisa de ação" ? 20 : 8, n = V.mN[t] || lim, tot = X.length; X = X.slice(0, n); return tot ? (function () { return '<section class="lgr"><h2>' + t + ' <span class="muted">' + X.length + "</span></h2>" + (sub ? '<p class="nota">' + sub + "</p>" : "") + '<ul class="lfun">' + X.map(function (l) { return linha(l, pode); }).join("") + "</ul>" + (tot > n ? '<p class="mais-w">' + DS.botao({ rotulo: "Mostrar mais (" + (tot - n) + " restantes)", tipo: "secundario", acao: "mMais", dados: { g: t } }) + "</p>" : "") + "</section>"; })() : ""; }
    return grupo("Precisa de ação", acao, "Próximo passo para hoje ou já passou da data.") + grupo("Próximos dias", prox) + grupo("Matriculadas", feitos);
  }
  A.mMais = function (b) { V.mN = V.mN || {}; V.mN[b.dataset.g] = (V.mN[b.dataset.g] || 8) + 20; P.rerender(true); };
  function linha(l, pode) {
    var i = ETAPAS.indexOf(l.etapa), atr = l.data < HOJE && i < 6;
    var alunos = l.filhos.map(function (f) { return (f.nome ? primeiroN(f.nome) : "Aluno") + " · " + (f.serie ? serie27(f.serie) : "série a confirmar"); }).join(", ");
    return '<li class="lr' + (l.novo ? " novo" : "") + '" id="ld-' + l.id + '"><a class="lr-a" href="#/matriculas/lead/' + l.id + '"><span class="lr-n">' + esc(l.resp) + (l.novo ? ' <span class="selo-novo">Chegou agora pelo site</span>' : "") + "</span>" +
      '<span class="lr-s">' + esc(alunos) + ' <span class="org">· ' + esc(l.origem) + "</span></span>" +
      '<span class="lr-p' + (atr ? " atr" : "") + '">' + esc(l.prox) + " · <b>" + rel(l.data) + "</b></span></a>" +
      '<div class="lr-d">' + etq(l.etapa) + (pode && i < 6 ? '<button class="bt dc lr-b" type="button" data-acao="avancar" data-id="' + l.id + '" aria-label="Avançar ' + esc(l.resp) + " para " + ETAPAS[i + 1] + '">Avançar ' + ic("seta") + "</button>" : "") + "</div></li>";
  }
  P.U.moverLead = function (l, e) { moverLead(l, e); };
  function moverLead(l, etapa) {
    var i = ETAPAS.indexOf(etapa); if (i < 0 || l.etapa == etapa) return;
    l.etapa = etapa; l.novo = false; l.prox = PROX[i]; l.data = i == 1 ? DADOS.addUteis(HOJE, 2) : DADOS.addUteis(HOJE, 1);
    l.hist.push({ etapa: etapa, em: HOJE, por: P.nomePerfil(), hora: P.agora() });
    P.log("Moveu uma família do funil para " + etapa); P.salvar();
  }
  function msgLead(l) {
    var p = P.PERFIS[P.perfil === "direcao" ? "direcao" : "secretaria"].pessoa.split(" ")[0], nomes = l.filhos.map(function (f) { return f.nome ? primeiroN(f.nome) : ""; }).filter(Boolean), quem = nomes.length ? nomes.join(" e ") : "seu filho";
    var r = primeiroN(l.resp), i = ETAPAS.indexOf(l.etapa);
    return ["Olá, " + r + "! Aqui é a " + p + ", da secretaria do Colégio Dom Bosco Vila Matilde. Recebemos o seu pedido de visita para " + quem + (l.dia && l.dia.indexOf("Combinar") ? ". Podemos receber vocês na " + l.dia + (l.horario ? ", " + l.horario.toLowerCase() : "") + "?" : ". Qual o melhor dia e horário para a visita?") + " Se preferir outro horário, é só responder aqui.",
      "Olá, " + r + "! Confirmando a visita ao Colégio Dom Bosco Vila Matilde " + rel(l.data) + ", dia " + fd(l.data) + ". O endereço é R. Atuaí, 691, Vila Matilde. Qualquer imprevisto, é só avisar por aqui.",
      "Olá, " + r + "! Obrigada pela visita. Segue a proposta de 2027 para " + quem + ", com mensalidade, material e uniforme, por escrito. Ficou alguma dúvida?",
      "Olá, " + r + "! A vaga de " + quem + " para 2027 está reservada. Para concluir, falta enviar os documentos da lista que mandamos. Pode mandar foto por aqui mesmo.",
      "Olá, " + r + "! Recebemos parte dos documentos de " + quem + ". Assim que chegar o que falta, preparamos o contrato de 2027 para você assinar.",
      "Olá, " + r + "! Contrato recebido, obrigada. A matrícula de " + quem + " para 2027 está sendo concluída e logo mandamos a confirmação.",
      "Olá, " + r + "! Boas-vindas ao Dom Bosco! Segue a lista de material e o calendário de 2027 de " + quem + ". Qualquer dúvida, estamos por aqui."][i];
  }
  A.filtroOrigem = function (c) { V.origem = c.value; document.getElementById("m-lista").innerHTML = listaFunil(); };
  A.mBusca = function (i) { V.mq = i.value; document.getElementById("m-lista").innerHTML = listaFunil(); };
  A.fEtapa = function (b) { var i = b.dataset.i === "" ? null : +b.dataset.i; V.etapaF = V.etapaF === i ? null : i; P.rerender(true); };
  A.mVista = function (b) { V.mVista = b.dataset.v; P.rerender(true); };
  A.avancar = function (b) {
    var l = lead(b.dataset.id); if (!l) return;
    var i = ETAPAS.indexOf(l.etapa); if (i >= 6) return;
    if (i == 5 && T.concluirLead && P.total("matriculas")) { P.ir("#/matriculas/lead/" + l.id + "/concluir"); return; }  // Contrato -> Matriculado: concluir a matrícula cria o aluno
    var el = document.getElementById("ld-" + l.id), r0 = el.getBoundingClientRect();
    moverLead(l, ETAPAS[i + 1]);
    document.getElementById("m-lista").innerHTML = listaFunil();
    var el2 = document.getElementById("ld-" + l.id);
    P.toast(l.resp + " passou para " + l.etapa + ".");
    if (!el2) return;
    if (!P.reduz) {
      var r1 = el2.getBoundingClientRect(), dy = r0.top - r1.top;
      el2.style.transition = "none"; el2.style.transform = "translateY(" + dy + "px)"; el2.style.position = "relative"; el2.style.zIndex = "2";
      requestAnimationFrame(function () { requestAnimationFrame(function () { el2.style.transition = "transform .55s cubic-bezier(.2,.8,.25,1)"; el2.style.transform = "none"; el2.classList.add("mudou"); setTimeout(function () { el2.style.zIndex = ""; }, 600); }); });
    } else el2.classList.add("mudou");
    var bt2 = el2.querySelector("[data-acao=avancar]") || el2.querySelector("a"); if (bt2) bt2.focus({ preventScroll: true });
    // barra do funil: atualiza os números sem redesenhar a tela
    var cont = ETAPAS.map(function (e) { return S().leads.filter(function (x) { return x.etapa == e; }).length; });
    document.querySelectorAll(".fbar button").forEach(function (bb, k) { bb.querySelector("b").textContent = cont[k]; bb.style.flexGrow = Math.max(cont[k], 2); });
  };
  function telaLead(l) {
    var pode = P.total("matriculas"), i = ETAPAS.indexOf(l.etapa);
    if (l.novo && pode) { l.novo = false; P.salvar(); }
    var g = '<div class="veu" data-acao="fecharGaveta"></div><aside class="gaveta" role="dialog" aria-modal="true" aria-labelledby="g-t"><div class="g-top"><div>' + DS.trilha([{ rotulo: "Matrículas 2027", href: "#/matriculas" }, { rotulo: l.resp }]) + '<span class="eb">' + esc(l.etapa) + " · origem: " + esc(l.origem) + '</span><h2 id="g-t">' + esc(l.resp) + '</h2></div><a class="bt dc g-x" href="#/matriculas" aria-label="Fechar">' + ic("x") + "</a></div>";
    g += '<div class="g-c"><dl class="dl">' +
      "<div><dt>Telefone</dt><dd>" + (l.tel ? esc(l.tel) : "Chega com a mensagem do WhatsApp") + "</dd></div>" +
      "<div><dt>" + (l.filhos.length > 1 ? "Alunos" : "Aluno") + "</dt><dd>" + l.filhos.map(function (f) { return esc((f.nome || "Nome não informado") + " · " + (f.serie ? f.serie + " em 2027" : "série a confirmar") + (f.nasc ? " · nascimento " + fdc(f.nasc) : "")); }).join("<br>") + "</dd></div>" +
      "<div><dt>Período</dt><dd>" + esc(l.per) + "</dd></div>" +
      (l.dia ? "<div><dt>Visita pedida</dt><dd>" + esc(l.dia) + (l.horario && l.dia.indexOf("Combinar") ? ", " + esc(l.horario.toLowerCase()) : "") + "</dd></div>" : "") +
      (l.obs ? "<div><dt>Dúvida</dt><dd>" + esc(l.obs) + "</dd></div>" : "") +
      (l.origem == "Site" ? "<div><dt>LGPD</dt><dd>" + (l.lgpd ? "Autorizou o uso dos dados para a visita e a matrícula" : "Sem o aceite registrado") + "</dd></div>" : "") +
      "<div><dt>No funil desde</dt><dd>" + fdc(l.criado) + "</dd></div></dl>";
    if (pode) {
      g += '<form class="form g-b" data-form="etapaLead" data-id="' + l.id + '"><div class="campo"><label for="l-etapa">Etapa</label>' + sel("etapa", ETAPAS, l.etapa, "l-etapa") + '</div><div class="campo"><label for="l-prox">Próximo passo</label><input type="text" id="l-prox" name="prox" value="' + esc(l.prox) + '"></div><div class="campo"><label for="l-data">Data</label><input type="date" id="l-data" name="data" value="' + l.data + '"></div><button class="bt" type="submit">Salvar</button></form>';
      g += '<div class="g-b"><div class="acoes"><button class="bt wa" type="button" data-acao="wa">' + ic("wa") + 'WhatsApp</button><button class="bt ln" type="button" data-acao="visitaForm">' + ic("relogio") + "Marcar visita</button></div>" +
        (V.visita == l.id ? '<form class="form" data-form="marcarVisita" data-id="' + l.id + '" style="margin-top:12px"><div class="linha2"><div class="campo"><label for="v-d">Dia</label><input type="date" id="v-d" name="dia" value="' + DADOS.addUteis(HOJE, 1) + '" min="' + HOJE + '"></div><div class="campo"><label for="v-h">Hora</label><input type="time" id="v-h" name="hora" value="09:00"></div></div><button class="bt ok" type="submit">Confirmar visita</button></form>' : "") +
        '<p class="msg-r" style="margin-top:14px">Mensagem pronta</p><div class="msg">' + esc(msgLead(l)) + "</div></div>";
    } else g += so();
    if (P.perfil == "direcao") g += '<div class="g-b"><button class="bt dc" type="button" data-acao="excluirAbrir" data-col="leads" data-id="' + l.id + '">Excluir este interessado</button><p class="nota" style="margin-top:6px">Só para cadastro de teste ou lançado por engano. Vai para a lixeira por 30 dias.</p></div>';
    g += '<div class="g-b"><h3>Histórico</h3><ul class="lista">' + l.hist.slice().reverse().map(function (x) { return '<li><span class="ic ok">' + ic("check") + '</span><div><div class="t">' + esc(x.etapa) + '</div><div class="d">' + fdc(x.em) + (x.hora ? " às " + x.hora : "") + " · " + esc(x.por) + "</div></div></li>"; }).join("") + "</ul></div></div></aside>";
    P.aoRender(function () { document.documentElement.classList.add("gaveta-on"); var x = document.querySelector(".g-x"); if (x) x.focus({ preventScroll: true }); });
    return telaFunil(g);
  }
  A.fecharGaveta = function () { P.ir("#/matriculas"); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.querySelector(".gaveta")) P.ir("#/matriculas"); });
  A.visitaForm = function () { var id = P.rota().seg[1]; V.visita = V.visita == id ? null : id; P.rerender(true); };
  F.marcarVisita = function (f) {
    var l = lead(f.dataset.id), d = f.dia.value || DADOS.addUteis(HOJE, 1);
    if (ETAPAS.indexOf(l.etapa) < 1) moverLead(l, "Visita agendada");
    l.prox = "Receber a família na visita às " + (f.hora.value || "09:00"); l.data = d; V.visita = null;
    P.log("Marcou uma visita de matrícula"); P.salvar(); P.toast("Visita marcada para " + P.fdl(d) + " às " + (f.hora.value || "09:00") + "."); P.rerender(true);
  };
  F.etapaLead = function (f) {
    var l = lead(f.dataset.id), e = f.etapa.value;
    if (e == "Matriculado" && l.etapa != "Matriculado" && T.concluirLead && !(l.alunos || []).length) { P.ir("#/matriculas/lead/" + l.id + "/concluir"); return; }  // virar Matriculado cria o aluno
    if (e != l.etapa) moverLead(l, e);
    l.prox = f.prox.value.trim() || l.prox; if (f.data.value) l.data = f.data.value;
    P.log("Atualizou o próximo passo de uma família"); P.salvar(); P.toast("Cartão atualizado."); P.rerender(true);
  };
  function telaNovoLead() {
    var series = B.SERIES.map(function (s) { return s[0]; });
    return '<a class="lk" href="#/matriculas">Voltar para o funil</a>' + ph("Matrículas 2027", "Novo interessado", "Para a família que ligou, mandou mensagem ou passou na secretaria.") +
      '<form class="cx form" data-form="novoLead" style="max-width:760px">' +
      '<div class="linha2"><div class="campo"><label for="n-resp">Nome do responsável</label><input type="text" id="n-resp" name="resp" required autocomplete="off"></div>' +
      '<div class="campo"><label for="n-tel">Telefone</label><input type="tel" id="n-tel" name="tel" placeholder="(11) 90000-0000" autocomplete="off"></div></div>' +
      '<div class="linha2"><div class="campo"><label for="n-al">Nome do aluno (opcional)</label><input type="text" id="n-al" name="al" autocomplete="off"></div>' +
      '<div class="campo"><label for="n-se">Série em 2027</label>' + sel("serie", [["", "Escolha"]].concat(series), "", "n-se") + "</div></div>" +
      '<fieldset><legend>Período</legend>' + opcs("per", ["Manhã", "Tarde", "Integral", "Ainda não sei"], "Ainda não sei") + "</fieldset>" +
      '<fieldset><legend>Origem</legend>' + opcs("origem", ["WhatsApp", "Instagram", "Indicação", "Google", "Site"], "WhatsApp") + "</fieldset>" +
      '<p class="erro" role="alert"></p><button class="bt lj gr" type="submit">Criar cartão</button></form>';
  }
  F.novoLead = function (f) {
    var e = f.querySelector(".erro"); if (!f.resp.value.trim()) { e.textContent = "Coloque o nome do responsável."; f.resp.focus(); return; }
    var id = "L" + P.seq(), per = f.querySelector("[name=per]:checked").value, origem = f.querySelector("[name=origem]:checked").value;
    S().leads.unshift({ id: id, resp: corta(f.resp.value), tel: corta(f.tel.value, 20), filhos: [{ nome: corta(f.al.value, 60), serie: f.serie.value }], per: per, origem: origem, etapa: "Interessado", prox: PROX[0], data: DADOS.addUteis(HOJE, 1), criado: HOJE, hist: [{ etapa: "Interessado", em: HOJE, por: P.nomePerfil(), hora: P.agora() }], obs: "" });
    P.log("Criou um cartão no funil de matrículas"); P.salvar(); V.destaque = id; P.toast("Cartão criado em Interessado."); P.ir("#/matriculas");
  };
  function telaVagas() {
    var vg = vagas27(), rows = [], tot = { cap: 0, oc: 0 };
    B.T.forEach(function (t) {
      var x = vg[t.id], oc = x.rem + x.novos + x.res, liv = Math.max(0, t.cap - oc), p = Math.round(oc / t.cap * 100); tot.cap += t.cap; tot.oc += oc;
      rows.push({ cells: ["<b>" + esc(t.nome) + "</b>", B.SEG[t.seg], t.cap, x.rem, x.novos, x.res, liv ? "<b>" + liv + "</b>" : st("Lotada", "pe"), '<span style="display:inline-flex;align-items:center;gap:8px;width:100%;max-width:150px"><span class="tr" style="flex:1;height:10px;border-radius:5px;background:var(--nuvem);overflow:hidden;display:block"><i style="display:block;height:100%;width:' + p + '%;background:' + (p >= 90 ? "var(--laranjaD)" : "#239394") + '"></i></span>' + p + "%</span>"] });
    });
    return ph("Matrículas 2027", "Vagas por turma", "Quantas vagas cada turma de 2027 ainda tem. Conta as rematrículas confirmadas, os novos alunos com contrato e as reservas de vaga.") + abasMat("matriculas/vagas") +
      '<div class="kpis"><div class="kpi"><span class="v" data-conta="' + tot.cap + '">' + tot.cap + '</span><span class="r">Vagas em 2027</span><small>30 turmas</small></div><div class="kpi ok"><span class="v" data-conta="' + tot.oc + '">' + tot.oc + '</span><span class="r">Ocupadas</span><small>' + Math.round(tot.oc / tot.cap * 100) + '% do total</small></div><div class="kpi al"><span class="v" data-conta="' + (tot.cap - tot.oc) + '">' + (tot.cap - tot.oc) + '</span><span class="r">Livres</span><small>para novos alunos</small></div><div class="kpi"><span class="v" data-conta="' + remCont()["Pendente"] + '">' + remCont()["Pendente"] + '</span><span class="r">Rematrículas pendentes</span><small>ainda podem ocupar vaga</small></div></div>' +
      '<section class="cx tbx">' + tabela([{ t: "Turma 2027", c: "prim" }, { t: "Segmento" }, { t: "Capacidade", c: "num" }, { t: "Rematrículas", c: "num" }, { t: "Novos", c: "num" }, { t: "Reservas", c: "num" }, { t: "Livres", c: "num" }, { t: "Ocupação" }], rows) + "</section>";
  }
  function telaRemat() {
    var c = remCont(), rt = c["Confirmada"] + c["Pendente"] + c["Não volta"];
    V.remF = V.remF || "Pendente"; V.remN = V.remN || 30;
    return ph("Matrículas 2027", "Rematrícula", "Os alunos de 2026 que seguem em 2027. Confirme quem já assinou e lembre as famílias que ainda não responderam.") + abasMat("matriculas/rematricula") +
      '<section class="cx"><div class="pilha" role="img" aria-label="' + c["Confirmada"] + " confirmadas, " + c["Pendente"] + " pendentes, " + c["Não volta"] + ' não voltam"><i style="width:' + (c["Confirmada"] / rt * 100) + '%;background:#239394"></i><i style="width:' + (c["Pendente"] / rt * 100) + '%;background:#FFB21C"></i><i style="width:' + (c["Não volta"] / rt * 100) + '%;background:var(--marinho)"></i></div><div class="leg"><span><i style="background:#239394"></i>Confirmadas: <b>' + c["Confirmada"] + '</b></span><span><i style="background:#FFB21C"></i>Pendentes: <b>' + c["Pendente"] + '</b></span><span><i style="background:var(--marinho)"></i>Não voltam: <b>' + c["Não volta"] + "</b></span></div></section>" +
      filtros([["Pendente", "Pendentes", c["Pendente"]], ["Confirmada", "Confirmadas", c["Confirmada"]], ["Não volta", "Não voltam", c["Não volta"]], ["", "Todos", rt]], V.remF, "remFiltro", "Situação da rematrícula") +
      '<div class="busca"><label class="sr" for="rem-q">Buscar aluno</label>' + ic("busca") + '<input type="search" id="rem-q" placeholder="Buscar pelo nome ou pela turma" data-digita="remBusca" value="' + esc(V.remQ || "") + '" autocomplete="off"></div>' +
      '<section class="cx tbx" id="rem-lista">' + listaRem() + "</section>";
  }
  function listaRem() {
    var s = S(), q = norm(V.remQ), pode = P.total("matriculas");
    var L = B.A.filter(function (a) { var r = s.rematr[a.id]; return r && (!V.remF || r.st == V.remF) && (!q || norm(a.nome + " " + nomeT(a.turma)).indexOf(q) > -1); });
    var rows = L.slice(0, V.remN).map(function (a) {
      var r = s.rematr[a.id], t = P.turmaDe(a);
      var acao = r.st == "Pendente" ? (pode ? '<span class="acoes" style="justify-content:flex-end"><button class="bt ok" type="button" data-acao="remConf" data-id="' + a.id + '">Confirmar</button><button class="bt dc" type="button" data-acao="remLembrar" data-id="' + a.id + '">Lembrar a família</button></span>' : "") : r.st == "Confirmada" ? '<span class="nota">em ' + fd(r.em) + "</span>" : '<span class="nota">' + esc(r.mot || "") + "</span>";
      return { cells: [pes(a.nome, esc(t.nome), "#/alunos/" + a.id), esc(B.PROX[t.serie] || ""), st(r.st, r.st == "Confirmada" ? "ok" : r.st == "Pendente" ? "al" : "in"), acao] };
    });
    return tabela([{ t: "Aluno", c: "prim" }, { t: "Em 2027" }, { t: "Situação" }, { t: "Ação" }], rows, "Nenhum aluno com esse filtro.") + (L.length > V.remN ? '<p style="margin-top:12px"><button class="bt ln" type="button" data-acao="remMais">Mostrar mais (' + (L.length - V.remN) + " restantes)</button></p>" : "");
  }
  A.remFiltro = function (b) { V.remF = b.dataset.v; V.remN = 30; P.rerender(true); };
  A.remBusca = function (i) { V.remQ = i.value; V.remN = 30; document.getElementById("rem-lista").innerHTML = listaRem(); };
  A.remMais = function () { V.remN += 30; document.getElementById("rem-lista").innerHTML = listaRem(); };
  A.remConf = function (b) { var a = P.aluno(b.dataset.id); S().rematr[a.id] = { st: "Confirmada", em: HOJE }; P.log("Confirmou uma rematrícula 2027"); P.salvar(); P.toast("Rematrícula de " + a.nome + " confirmada."); P.rerender(true); };
  A.remLembrar = function (b) { var a = P.aluno(b.dataset.id); P.log("Lembrou uma família da rematrícula"); P.salvar(); P.toast("Prévia: no sistema real, " + P.respPrincipal(a).nome.split(" ")[0] + " recebe o lembrete da rematrícula no WhatsApp."); };

  // ================= ALUNOS E TURMAS =================
  T.turmas = function (r) { return T.alunos({ mod: "alunos", seg: ["turmas"].concat(r.seg), q: r.q }); };
  T.alunos = function (r) {
    if (r.seg[0] == "turmas") return r.seg[1] && P.turma(r.seg[1]) ? telaTurma(P.turma(r.seg[1])) : telaTurmas();
    if (r.seg[0] == "busca-ativa") return telaBusca();
    if (r.seg[0] == "novo" && T.novoAluno) return T.novoAluno();
    if (r.seg[0] && P.aluno(r.seg[0]) && r.seg[1] == "desativar" && P.perfil == "direcao" && T.desativarAluno) return T.desativarAluno(P.aluno(r.seg[0]));
    if (r.seg[0] && P.aluno(r.seg[0]) && r.seg[1] == "financeiro") {  // decisão 6: o endereço do financeiro também respeita o perfil
      if (!veFin()) return DS.cabecalho({ area: "Alunos e turmas", titulo: "Financeiro do aluno", trilha: [{ rotulo: "Alunos e turmas", href: "#/alunos" }, { rotulo: P.aluno(r.seg[0]).nome, href: "#/alunos/" + r.seg[0] }, { rotulo: "Financeiro" }] }) + DS.vazio({ tom: "bloqueio", titulo: "O financeiro fica com a direção e a secretaria", texto: "A coordenação vê a vida escolar do aluno, mas não a situação das mensalidades.", acao: DS.botao({ rotulo: "Voltar para a ficha", tipo: "secundario", href: "#/alunos/" + r.seg[0] }) });
      V.fichaId = r.seg[0]; V.fichaAba = "financeiro"; history.replaceState(null, "", "#/alunos/" + r.seg[0]);
    }
    if (r.seg[0] && P.aluno(r.seg[0])) return ficha(P.aluno(r.seg[0]));
    V.alN = V.alN || 20;
    if (r.q.f == "faltas") { V.alFaltas = true; history.replaceState(null, "", "#/alunos"); }
    var segs = [["", "Todos os segmentos"]].concat(Object.keys(B.SEG).map(function (k) { return [k, B.SEG[k]]; }));
    var tur = [["", "Todas as turmas"]].concat(B.T.filter(function (t) { return !V.alSeg || t.seg == V.alSeg; }).map(function (t) { return [t.id, t.nome]; }));
    return ph("Alunos e turmas", "Alunos e turmas", B.A.filter(P.ativo).length + " alunos em 30 turmas. Toque no aluno para ver a ficha com responsáveis, autorizados de busca, saúde e documentos.", (P.perfil == "direcao" || P.perfil == "secretaria") ? DS.botao({ rotulo: "Cadastrar aluno", tipo: "primario", href: "#/alunos/novo", icone: "mais" }) : "") +
      abas([["alunos", "Alunos", B.A.length], ["alunos/turmas", "Turmas", 30], ["alunos/busca-ativa", "Busca ativa"]], "alunos") +
      '<div class="busca"><label class="sr" for="al-q">Buscar aluno</label>' + ic("busca") + '<input type="search" id="al-q" placeholder="Buscar pelo nome do aluno ou do responsável" data-digita="alBusca" value="' + esc(V.alQ || "") + '" autocomplete="off"></div>' +
      '<div class="linha2"><div class="campo"><label for="al-seg">Segmento</label>' + sel("seg", segs, V.alSeg || "", "al-seg", ' data-muda="alSeg"') + '</div><div class="campo"><label for="al-tu">Turma</label>' + sel("tu", tur, V.alTu || "", "al-tu", ' data-muda="alTu"') + "</div></div>" +
      '<label style="display:flex;gap:10px;align-items:center;font-weight:700;min-height:44px"><input type="checkbox" data-muda="alInat"' + (V.alInat ? " checked" : "") + ' style="width:24px;height:24px;flex:none">Ver só os alunos inativos (transferidos, desistentes e concluintes)</label>' +
      '<label style="display:flex;gap:10px;align-items:center;font-weight:700;min-height:44px"><input type="checkbox" data-muda="alFaltas"' + (V.alFaltas ? " checked" : "") + ' style="width:24px;height:24px;flex:none">Só alunos com faltas acima de 30% do permitido</label>' +
      '<section class="cx tbx" id="al-lista">' + listaAlunos() + "</section>";
  };
  A.alInat = function (c) { V.alInat = c.checked; V.alN = 20; document.getElementById("al-lista").innerHTML = listaAlunos(); };
  A.alFaltas = function (c) { V.alFaltas = c.checked; V.alN = 20; document.getElementById("al-lista").innerHTML = listaAlunos(); };
  function alertasAluno(a) {
    var x = [];
    if (a.saude.alergias.length) x.push(st("Alergia", "pe"));
    if (Object.keys(a.docs).some(function (k) { return a.docs[k] === false; })) x.push(st("Documento pendente", "al"));
    if (P.auts(a).some(P.autVencida)) x.push(st("Autorizado vencido", "al"));
    if (a.faltas >= LIM_FALTAS) x.push(st("Faltas", "pe"));
    if (!x.length) return '<span class="nota">Nada pendente</span>';
    return x.slice(0, 2).join("") + (x.length > 2 ? '<span class="nota">e mais ' + (x.length - 2) + " na ficha</span>" : "");
  }
  function listaAlunos() {
    var q = norm(V.alQ);
    var L = B.A.filter(function (a) { var t = P.turmaDe(a); return (V.alInat ? !P.ativo(a) && !a.futuro : P.ativo(a) || a.futuro) && (!V.alSeg || t.seg == V.alSeg) && (!V.alTu || t.id == V.alTu) && (!V.alFaltas || a.faltas >= LIM_FALTAS) && (!q || norm(a.nome + " " + a.resp.map(function (r) { return r.nome; }).join(" ")).indexOf(q) > -1); });
    var rows = L.slice(0, V.alN).map(function (a) { return { href: "#/alunos/" + a.id, cells: [pes(a.nome, "Matrícula " + a.mat, "#/alunos/" + a.id), esc(nomeT(a.turma)), esc(P.respPrincipal(a).nome), '<span class="ds-grupo" style="justify-content:flex-end">' + alertasAluno(a) + "</span>"] }; });
    return '<p class="nota" style="margin-bottom:8px">' + P.plural(L.length, "aluno encontrado", "alunos encontrados") + "</p>" + tabela([{ t: "Aluno", c: "prim" }, { t: "Turma" }, { t: "Responsável" }, { t: "Atenção" }], rows, "Nenhum aluno encontrado.") + (L.length > V.alN ? '<p style="margin-top:12px"><button class="bt ln" type="button" data-acao="alMais">Mostrar mais (' + (L.length - V.alN) + " restantes)</button></p>" : "");
  }
  A.alBusca = function (i) { V.alQ = i.value; V.alN = 40; document.getElementById("al-lista").innerHTML = listaAlunos(); };
  A.alSeg = function (c) { V.alSeg = c.value; V.alTu = ""; V.alN = 40; P.rerender(true); };
  A.alTu = function (c) { V.alTu = c.value; V.alN = 40; document.getElementById("al-lista").innerHTML = listaAlunos(); };
  A.alMais = function () { V.alN += 40; document.getElementById("al-lista").innerHTML = listaAlunos(); };
  function telaTurmas() {
    var rows = B.T.map(function (t) { var n = B.A.filter(function (a) { return a.turma == t.id; }).length, p = Math.round(n / t.cap * 100); return { href: "#/alunos/turmas/" + t.id, cells: ['<a href="#/alunos/turmas/' + t.id + '">' + esc(t.nome) + "</a>", B.SEG[t.seg], esc(P.func(t.prof).nome), n + " de " + t.cap + " (" + p + "%)"] }; });
    return ph("Alunos e turmas", "Turmas", "As 30 turmas de 2026, com o professor responsável e a ocupação.") + abas([["alunos", "Alunos", B.A.length], ["alunos/turmas", "Turmas", 30], ["alunos/busca-ativa", "Busca ativa"]], "alunos/turmas") +
      '<section class="cx tbx">' + tabela([{ t: "Turma", c: "prim" }, { t: "Segmento" }, { t: "Professor(a) responsável" }, { t: "Alunos", c: "num" }], rows) + "</section>";
  }
  function telaTurma(t) {
    V.fichaDeTurma = t.id;
    var L = B.A.filter(function (a) { return a.turma == t.id && P.ativo(a); }), n = L.length;
    return '<a class="lk" href="#/alunos/turmas">Voltar para as turmas</a>' + ph(B.SEG[t.seg], esc(t.nome), "Professor(a) responsável: " + esc(P.func(t.prof).nome) + " · " + n + " de " + t.cap + " vagas ocupadas · " + esc(t.sala)) +
      '<section class="cx tbx">' + tabela([{ t: "Aluno", c: "prim" }, { t: "Idade" }, { t: "Responsável" }, { t: "Atenção" }], L.map(function (a) { return { href: "#/alunos/" + a.id, cells: [pes(a.nome, "Matrícula " + a.mat, "#/alunos/" + a.id), P.idade(a.nasc) + " anos", esc(P.respPrincipal(a).nome), '<span class="ds-grupo" style="justify-content:flex-end">' + alertasAluno(a) + "</span>"] }; })) + "</section>";
  }
  function autCard(u, extra) {
    var val = u.val ? (P.autVencida(u) ? st("Venceu em " + fdc(u.val), "pe") : st("Vale até " + fdc(u.val), "ok")) : st("Responsável legal", "in");
    var ret = u.ret ? " · retira " + (u.ret == "A pé" ? "a pé" : u.ret == "Van escolar" ? "de van" : "de " + u.ret.toLowerCase()) : "";
    return '<div class="p' + (P.autVencida(u) ? " venc" : "") + '">' + av(u.nome) + "<div><b>" + esc(u.nome) + "</b><small>" + esc(u.par) + " · documento final " + esc(u.doc) + esc(ret) + "</small>" + (u.veic ? "<small>" + esc(u.veic) + "</small>" : "") + (u.obs ? "<small>" + esc(u.obs) + "</small>" : "") + "</div>" + val + (extra || "") + "</div>";
  }
  P.U.autCard = autCard;
  var RESTR = { "Bullying": 1, "Violência": 1, "Automutilação ou risco à vida": 1, "Saúde ou acidente": 1 };
  function atencaoAluno(a) {
    var s = S(), L = [];
    if (a.saude.alergias.length) L.push(["pe", "Alergia: " + a.saude.alergias.join(", ")]);
    a.resp.forEach(function (r) { var ve = P.vinculoEnc(a, r.nome); if (ve) L.push(["pe", r.nome.split(" ")[0] + ": vínculo encerrado em " + fd(ve.em) + " (decisão judicial). Não pode buscar nem ver dados."]); });
    P.auts(a).filter(P.autVencida).forEach(function (u) { L.push(["al", "Autorização de " + u.nome.split(" ")[0] + " (" + u.par.toLowerCase() + ") venceu em " + fdc(u.val)]); });
    if (a.faltas >= LIM_FALTAS) L.push(["pe", "Faltas acima de 30% do permitido: " + String(a.faltas).replace(".", ",") + "% das aulas"]);
    if (a.faltasSeg) L.push(["pe", "Faltou os últimos " + a.faltasSeg + " dias de aula seguidos"]);
    var ab = s.ocorrencias.filter(function (o) { return o.alunos.indexOf(a.id) > -1 && o.status != "Encerrada"; });
    if (ab.length) L.push(["al", P.plural(ab.length, "ocorrência em aberto", "ocorrências em aberto")]);
    Object.keys(a.docs).forEach(function (k) { if (a.docs[k] === false) L.push(["al", "Documento pendente: " + k]); });
    var im = s.ocorrencias.filter(function (o) { return o.alunos.indexOf(a.id) > -1 && o.imped && o.imped >= HOJE; })[0];
    if (im) L.push(["pe", "Impedido de frequentar até " + fdc(im.imped) + " (medida do regimento)"]);
    return L;
  }
  P.U.atencaoAluno = atencaoAluno;
  function veFin() { return !DECISOES.financeiroSoDirSec || P.perfil == "direcao" || P.perfil == "secretaria"; }
  function ficha(a) {
    var s = S(), t = P.turmaDe(a), pode = P.total("alunos"), rm = s.rematr[a.id], at = atencaoAluno(a);
    if (V.fichaId != a.id) { V.fichaId = a.id; V.fichaAba = "visao"; P.log("Abriu a ficha de um aluno"); P.salvar(); }
    if (V.fichaAba == "financeiro" && !veFin()) V.fichaAba = "visao";
    var ab = V.fichaAba || "visao", resp = P.respPrincipal(a), fin = a.resp.filter(function (r) { return r.fin; })[0] || a.resp[0];
    var ocAb = s.ocorrencias.filter(function (o) { return o.alunos.indexOf(a.id) > -1 && o.status != "Encerrada"; }).length;
    var h = DS.trilha([{ rotulo: "Alunos e turmas", href: "#/alunos" }].concat(V.fichaDeTurma && V.fichaDeTurma == a.turma ? [{ rotulo: nomeT(a.turma), href: "#/alunos/turmas/" + a.turma }] : []).concat([{ rotulo: a.nome }]));
    h += '<section class="cx"><div class="ficha-top">' + av(a.nome, true) + '<div class="ph" style="gap:4px"><span class="eb">Aluno 360 · ' + esc(B.SEG[t.seg]) + "</span><h1>" + esc(a.nome) + '</h1><p class="sub">' + esc(t.nome) + " · " + P.idade(a.nasc) + " anos · responsável: " + esc(resp.nome) + '</p></div></div><p style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">' + (a.novo ? st(a.futuro ? "Novo · começa em 2027" : "Novo", "in") : rm ? st("Rematrícula 2027 " + rm.st.toLowerCase(), rm.st == "Confirmada" ? "ok" : rm.st == "Pendente" ? "al" : "in") : st("Concluinte em 2026", "in")) + st("No Dom Bosco desde " + a.desde, "sem") + st("Matrícula " + a.mat, "sem") + "</p></section>";
    if (T.alunoStatus) h += T.alunoStatus(a);
    if (T.notaNovo) h += T.notaNovo(a);
    h += '<div class="kpis"><div class="kpi ' + (a.faltas >= LIM_FALTAS ? "pe" : "ok") + '"><span class="v">' + String(Math.round((100 - a.faltas) * 10) / 10).replace(".", ",") + '%</span><span class="r">Frequência</span><small>' + String(a.faltas).replace(".", ",") + '% de faltas no ano</small></div><div class="kpi ' + ((s.atrasosMes[a.id] || 0) >= 3 ? "al" : "") + '"><span class="v">' + (s.atrasosMes[a.id] || 0) + '</span><span class="r">Atrasos no mês</span><small>registrados pela portaria</small></div><div class="kpi ' + (ocAb ? "al" : "") + '"><span class="v">' + ocAb + '</span><span class="r">Ocorrências abertas</span><small>coordenação</small></div>' + (veFin() ? '<div class="kpi"><span class="v" style="font-size:30px">Em dia</span><span class="r">Financeiro</span><small>na educbank (exemplo)</small></div>' : "") + '</div>';
    h += '<div class="abas" role="tablist" aria-label="Partes da ficha">' + [["visao", "Visão geral"], ["academico", "Acadêmico"], ["frequencia", "Frequência"], ["comunicacao", "Comunicação"], ["documentos", "Documentos"], ["saude", "Saúde e autorizações"]].concat(veFin() ? [["financeiro", "Financeiro"]] : []).map(function (x) { return '<button type="button" role="tab" aria-selected="' + (x[0] == ab) + '" aria-pressed="' + (x[0] == ab) + '" data-acao="fichaAba" data-v="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>";
    if (ab == "visao") {
      h += '<div class="grade g2"><section class="cx"><h2>Atenção</h2>' + (at.length ? '<ul class="lista">' + at.map(function (x) { return '<li><span class="ic ' + x[0] + '">' + ic("alerta") + '</span><div><div class="t">' + esc(x[1]) + "</div></div></li>"; }).join("") + "</ul>" : '<p class="muted">Nada pendente com ' + U.art(a) + " " + esc(P.primeiro(a.nome)) + ".</p>") + "</section>";
      h += '<section class="cx"><h2>Responsáveis</h2><div class="aut">' + a.resp.map(function (r) { return '<div class="p">' + av(r.nome) + (function () { var ve = P.vinculoEnc(a, r.nome); return ve ? "<div><b>" + esc(r.nome) + "</b><small>" + esc(r.par) + " · vínculo com " + esc(P.primeiro(a.nome)) + " encerrado em " + fd(ve.em) + " (" + esc(ve.motivo) + ")</small><small>Não vê mais os dados de " + esc(P.primeiro(a.nome)) + " no Portal da Família e saiu da lista de quem pode buscar.</small></div>" + st("Vínculo encerrado", "pe") + "</div>" : "<div><b>" + esc(r.nome) + "</b><small>" + esc(r.par) + " · " + esc(r.tel) + "</small><small>Login próprio no Portal da Família</small></div>" + (r.fin ? st("Financeiro", "in") : "") + (r.ped ? st("Pedagógico", "ok") : "") + "</div>"; })(); }).join("") + '</div><p class="nota" style="margin-top:12px">Pai e mãe têm acesso ao Portal do Aluno e da Família, cada um com o seu login, e veem só os dados dos próprios filhos.</p></section></div>';
      h += '<section class="cx"><div class="cx-h"><h2>Autorizados de busca</h2>' + (pode ? '<button class="bt dc" type="button" data-acao="autForm">' + ic("mais") + "Incluir autorizado</button>" : "") + '</div><div class="aut">' + P.auts(a).map(function (u) { return autCard(u); }).join("") + "</div>" +
        (V.autForm == a.id ? '<form class="form" data-form="autIncluir" data-id="' + a.id + '" style="margin-top:16px;padding-top:16px;border-top:1px solid var(--linha)"><div class="linha2"><div class="campo"><label for="ai-n">Nome completo</label><input type="text" id="ai-n" name="nome" required></div><div class="campo"><label for="ai-p">Parentesco</label>' + sel("par", ["Avó", "Avô", "Tia", "Tio", "Madrinha", "Padrinho", "Irmã maior de idade", "Irmão maior de idade", "Transporte escolar", "Outro"], "Avó", "ai-p") + '</div></div><div class="linha2"><div class="campo"><label for="ai-d">Três últimos números do documento</label><input type="text" id="ai-d" name="doc" inputmode="numeric" maxlength="3" pattern="[0-9]{3}" required></div><div class="campo"><label for="ai-v">Vale até</label><input type="date" id="ai-v" name="val" value="2027-12-31"></div></div><div class="linha2"><div class="campo"><label for="ai-r">Forma de retirada</label>' + sel("ret", ["A pé", "Carro", "Moto", "Van escolar"], "A pé", "ai-r") + '</div><div class="campo"><label for="ai-c">Veículo (modelo, cor e placa)</label><input type="text" id="ai-c" name="veic" placeholder="Opcional"></div></div><div class="campo"><label for="ai-o">Observação</label><input type="text" id="ai-o" name="obs" placeholder="Ex.: busca às terças"></div><p class="erro" role="alert"></p><div class="acoes"><button class="bt" type="submit">Salvar autorizado</button><button class="bt dc" type="button" data-acao="autForm">Cancelar</button></div></form>' : "") +
        '<p class="nota" style="margin-top:12px">A portaria consulta esta lista na hora da saída e confere o documento.</p></section>';
      h += '<section class="cx"><h2>Linha do tempo</h2><ul class="lista">' + linhaTempo(a) + "</ul></section>";
    } else if (ab == "academico") {
      h += '<div class="grade g2"><section class="cx"><h2>Turma</h2><dl class="dl"><div><dt>Turma</dt><dd>' + esc(t.nome) + "</dd></div><div><dt>Sala</dt><dd>" + esc(t.sala) + "</dd></div><div><dt>Professor(a)</dt><dd>" + esc(P.func(t.prof).nome) + "</dd></div><div><dt>Nascimento</dt><dd>" + fdc(a.nasc) + "</dd></div><div><dt>Em 2027</dt><dd>" + esc(B.PROX[t.serie] || "Conclui em 2026") + "</dd></div></dl></section>" +
        '<section class="cx"><h2>Notas e conteúdo</h2><p style="margin-bottom:14px">Notas, boletim e diário ficam onde a escola já lança hoje: no AVA / Portal SAE e na escrituração oficial. O portal mostra o atalho e não copia as notas.</p><button class="bt ln" type="button" data-acao="sae">' + ic("externo") + "Abrir o Portal SAE</button></section></div>";
    } else if (ab == "frequencia") {
      var atr = s.atrasos.filter(function (x) { return x.aluno == a.id; }), sai = s.saidas.filter(function (x) { return x.aluno == a.id; });
      if (a.faltas >= LIM_FALTAS) h += '<div class="alerta al"><h3>Faltas acima de 30% do permitido</h3><p>' + esc(P.primeiro(a.nome)) + " faltou " + String(a.faltas).replace(".", ",") + "% das aulas do ano. O limite legal é 25%, e a LDB (art. 12, VIII) pede que a escola informe ao Conselho Tutelar os alunos com faltas acima de 30% desse limite. Antes, a escola conversa com a família. A conta exata deve ser confirmada com a secretaria e a supervisão de ensino.</p></div>";
      h += '<section class="cx"><h2>Frequência</h2><div class="barras">' + U.bar("Faltas no ano", a.faltas, 25, String(a.faltas).replace(".", ",") + "% de 25%", a.faltas >= LIM_FALTAS ? "var(--laranjaD)" : "#239394") + '</div><dl class="dl" style="margin-top:12px"><div><dt>Faltas seguidas</dt><dd>' + (a.faltasSeg ? a.faltasSeg + ' dias <a href="#/alunos/busca-ativa" style="color:var(--marinho);font-weight:700;display:inline-block;padding:6px 0">Ver na busca ativa</a>' : "Nenhuma agora") + "</dd></div><div><dt>Atrasos no mês</dt><dd>" + (s.atrasosMes[a.id] || 0) + "</dd></div><div><dt>Saídas antecipadas hoje</dt><dd>" + sai.length + '</dd></div></dl><p class="nota" style="margin-top:12px">A frequência vem do diário de classe. Na prévia, os números são fictícios.</p></section>';
      h += '<section class="cx"><h2>Hoje na portaria</h2><ul class="lista">' + (atr.concat(sai).length ? atr.map(function (x) { return '<li><span class="h">' + x.hora + '</span><div><div class="t">Atraso</div><div class="d">' + esc(x.motivo + " · " + x.trouxe) + "</div></div></li>"; }).join("") + sai.map(function (x) { return '<li><span class="h">' + x.hora + '</span><div><div class="t">' + (x.autorizado ? "Saída antecipada" : "Saída não liberada") + '</div><div class="d">' + esc((x.quem || "") + " · " + x.motivo) + "</div></div></li>"; }).join("") : '<li><div class="d">Nenhum registro hoje.</div></li>') + "</ul></section>";
    } else if (ab == "comunicacao") {
      var cs = s.comunicados.filter(function (c) { return c.pub.tipo == "escola" || (c.pub.tipo == "segmento" ? t.seg == c.pub.valor : t.id == c.pub.valor); });
      h += '<section class="cx"><h2>Comunicados que a família recebeu</h2><ul class="lista">' + (cs.length ? cs.map(function (c) { return '<li><span class="ic">' + ic("comunicados") + '</span><div><div class="t">' + esc(c.titulo) + '</div><div class="d">' + fdc(c.em) + " · " + esc(c.por) + "</div></div></li>"; }).join("") : '<li><div class="d">Nenhum comunicado.</div></li>') + "</ul></section>";
      h += '<form class="cx form" data-form="msgLivre"><div class="campo"><label for="ml-t">Mensagem para ' + esc(resp.nome) + " (" + esc(resp.par.toLowerCase()) + ')</label><textarea id="ml-t" name="txt">Olá, ' + esc(resp.nome.split(" ")[0]) + '. Aqui é a secretaria do Colégio Dom Bosco Vila Matilde.</textarea></div><div class="acoes"><button class="bt wa" type="submit">' + ic("wa") + 'Enviar no WhatsApp</button></div><p class="nota">Cada mensagem enviada pelo portal fica registrada na ficha, com data e quem mandou.</p></form>';
    } else if (ab == "documentos") {
      var ps = s.pedidos.filter(function (p) { return p.aluno == a.id || (p.alunos && p.alunos.indexOf(a.id) > -1); });
      h += '<div class="grade g2"><section class="cx"><h2>Documentos de matrícula</h2><ul class="chk">' + Object.keys(a.docs).map(function (k) { var v = a.docs[k]; if (v === undefined) return ""; return '<li class="' + (v ? "" : "nao") + '"><i>' + ic(v ? "check" : "x") + "</i>" + esc(k) + (v ? "" : " · pendente") + "</li>"; }).join("") + "</ul></section>" +
        '<section class="cx"><h2>Requerimentos</h2><ul class="lista">' + (ps.length ? ps.map(function (p) { return '<li><span class="ic">' + ic("pedidos") + '</span><div><a class="t" href="#/pedidos/' + p.id + '" style="text-decoration:none;display:inline-block;padding:6px 0">' + esc(p.tipo) + '</a><div class="d">' + p.id + " · " + esc(p.status) + "</div></div></li>"; }).join("") : '<li><div class="d">Nenhum pedido.</div></li>') + "</ul></section></div>";
    } else if (ab == "saude") {
      var s1 = a.saude;
      h += '<div class="grade g2"><section class="cx"><div class="cx-h"><h2>Saúde</h2><span class="trava">' + ic("trava") + "Acesso restrito</span></div><dl class=\"dl\"><div><dt>Alergias</dt><dd>" + (s1.alergias.length ? st(s1.alergias.join(", "), "pe") : "Nenhuma informada") + "</dd></div><div><dt>Medicação</dt><dd>" + esc(s1.med || "Nenhuma") + "</dd></div>" + (s1.obs ? "<div><dt>Observação</dt><dd>" + esc(s1.obs) + "</dd></div>" : "") + "<div><dt>Emergência</dt><dd>" + esc(s1.emerg) + '</dd></div></dl><p class="nota" style="margin-top:12px">Visível para direção, secretaria e coordenação. A portaria vê só os autorizados de busca.</p></section>';
      h += '<section class="cx"><h2>Autorizações da família</h2><dl class="dl"><div><dt>Uso de imagem</dt><dd>' + (a.img ? st("Autorizado", "ok") : st("Não autorizado", "pe")) + "</dd></div><div><dt>Sair sozinho(a)</dt><dd>" + (a.sozinho ? st("Autorizado pela família", "ok") : st("Não", "in")) + "</dd></div></dl></section></div>";
    } else if (ab == "financeiro") {
      h += '<section class="cx" style="display:grid;gap:14px;justify-items:start"><h2>Financeiro</h2><p>Mensalidades, boletos e negociação ficam na educbank. O responsável financeiro é ' + esc(fin.nome) + " (" + esc(fin.par.toLowerCase()) + '). O portal não guarda dados de pagamento.</p><a class="bt ln" href="https://minhasfaturas.educbank.com.br/" target="_blank" rel="noopener">' + ic("externo") + "Minhas Faturas (educbank)</a></section>";
    }
    if (T.alunoArquivo) h += T.alunoArquivo(a);
    return h;
  }
  F.msgLivre = function () { P.toast(P.PREVIA_WA); P.log("Mandou uma mensagem para a família pela ficha do aluno"); P.salvar(); };
  A.fichaAba = function (b) { V.fichaAba = b.dataset.v; P.rerender(true); };
  A.sae = function () { P.toast("Prévia: no portal real, este atalho abre o AVA / Portal SAE da escola."); };
  // busca ativa: alunos com faltas seguidas ou acima do limite
  function telaBusca() {
    var s = S(); s.buscaAtiva = s.buscaAtiva || {};
    var hojeF = {}; Object.keys(s.chamadas || {}).forEach(function (k) { if (k.slice(-10) == HOJE) s.chamadas[k].faltas.forEach(function (id) { hojeF[id] = 1; }); });
    var L = B.A.filter(function (a) { return a.faltasSeg || a.faltas >= LIM_FALTAS || hojeF[a.id]; }).sort(function (x, y) { return (!!hojeF[y.id] - !!hojeF[x.id]) || (y.faltasSeg || 0) - (x.faltasSeg || 0) || y.faltas - x.faltas; });
    var sel1 = V.ba && P.aluno(V.ba);
    var rows = L.map(function (a) { var r = P.respPrincipal(a), c = s.buscaAtiva[a.id]; return { cells: [pes(a.nome, esc(nomeT(a.turma)), "#/alunos/" + a.id), a.faltasSeg ? st((a.faltasSeg + (hojeF[a.id] ? 1 : 0)) + " dias seguidos", "pe") : hojeF[a.id] ? st("Faltou hoje (chamada)", "al") : '<span class="nota">Nenhuma</span>', String(a.faltas).replace(".", ",") + "%", esc(r.nome) + '<br><span class="nota">' + esc(r.tel) + "</span>", c ? st("Contato em " + fd(c), "ok") : '<button class="bt wa" type="button" data-acao="baMsg" data-id="' + a.id + '">' + ic("wa") + "Mensagem</button>"] }; });
    return ph("Alunos e turmas", "Busca ativa", "Quem está faltando. A escola procura a família antes que as faltas virem evasão, e registra cada contato.") +
      abas([["alunos", "Alunos", B.A.length], ["alunos/turmas", "Turmas", 30], ["alunos/busca-ativa", "Busca ativa", L.filter(function (a) { return !s.buscaAtiva[a.id]; }).length]], "alunos/busca-ativa") +
      (sel1 ? msgBloco(P.respPrincipal(sel1).nome, "Olá, " + P.respPrincipal(sel1).nome.split(" ")[0] + ". Aqui é a coordenação do Colégio Dom Bosco Vila Matilde. Sentimos falta d" + U.art(sel1) + " " + P.primeiro(sel1.nome) + (sel1.faltasSeg ? " nos últimos " + sel1.faltasSeg + " dias de aula" : " nas aulas") + ". Está tudo bem? Se a família precisar de alguma ajuda da escola, é só responder aqui.") + '<p><button class="bt ok" type="button" data-acao="baFeito" data-id="' + sel1.id + '">' + ic("check") + "Registrar o contato feito</button></p>" : "") +
      '<section class="cx tbx">' + tabela([{ t: "Aluno", c: "prim" }, { t: "Faltas seguidas" }, { t: "Faltas no ano" }, { t: "Responsável" }, { t: "Contato" }], rows, "Ninguém com faltas seguidas.") + "</section>";
  }
  A.baMsg = function (b) { V.ba = b.dataset.id; P.rerender(false); };
  A.baFeito = function (b) { var s = S(); s.buscaAtiva = s.buscaAtiva || {}; s.buscaAtiva[b.dataset.id] = HOJE; V.ba = null; P.log("Registrou contato da busca ativa"); P.salvar(); P.toast("Contato registrado."); P.rerender(true); };
  function linhaTempo(a) {
    var s = S(), L = [];
    s.atrasos.filter(function (x) { return x.aluno == a.id; }).forEach(function (x) { L.push([HOJE + x.hora, "al", "relogio", "Atraso às " + x.hora, x.motivo + " · " + x.trouxe]); });
    var antes = (s.atrasosMes[a.id] || 0) - s.atrasos.filter(function (x) { return x.aluno == a.id; }).length;
    if (antes > 0) L.push([DADOS.subUteis(HOJE, 3), "al", "relogio", P.plural(antes, "atraso antes de hoje neste mês", "atrasos antes de hoje neste mês"), "Registrados pela portaria"]);
    s.saidas.filter(function (x) { return x.aluno == a.id; }).forEach(function (x) { L.push([HOJE + x.hora, x.autorizado ? "ok" : "pe", "saida", x.autorizado ? "Saída antecipada às " + x.hora : "Saída não liberada às " + x.hora, (x.quem || "") + " · " + x.motivo]); });
    s.ocorrencias.filter(function (o) { return o.alunos.indexOf(a.id) > -1; }).forEach(function (o) {
      var restr = RESTR[o.tipo] && !P.restritoOk();
      L.push([o.data + o.hora, "al", "ocorrencias", restr ? "Ocorrência de acesso restrito" : "Ocorrência " + o.id + ": " + o.tipo, restr ? "Detalhes só para a coordenação e a direção" : o.status + " · " + fdc(o.data)]);
    });
    s.pedidos.filter(function (p) { return p.aluno == a.id || (p.alunos && p.alunos.indexOf(a.id) > -1); }).forEach(function (p) { L.push([p.aberto, "", "pedidos", p.tipo + " (" + p.id + ")", p.status + " · aberto em " + fdc(p.aberto)]); });
    L.sort(function (x, y) { return x[0] < y[0] ? 1 : -1; });
    if (!L.length) return '<li><div class="d">Nenhum registro recente.</div></li>';
    return L.map(function (x) { return '<li><span class="ic ' + x[1] + '">' + ic(x[2]) + '</span><div><div class="t">' + esc(x[3]) + '</div><div class="d">' + esc(x[4]) + "</div></div></li>"; }).join("");
  }
  A.autForm = function (b) { var id = P.rota().seg[0]; V.autForm = V.autForm == id ? null : id; P.rerender(true); if (V.autForm) { var i = document.getElementById("ai-n"); if (i) i.focus(); } };
  F.autIncluir = function (f) {
    var e = f.querySelector(".erro"); if (!f.nome.value.trim()) { e.textContent = "Coloque o nome."; return; } if (!/^\d{3}$/.test(f.doc.value)) { e.textContent = "Coloque os três últimos números do documento."; return; }
    var id = f.dataset.id, s = S(); (s.autExtra[id] = s.autExtra[id] || []).push({ id: "x" + P.seq(), nome: corta(f.nome.value, 60), par: f.par.value, doc: f.doc.value, val: f.val.value, ret: f.ret.value, veic: corta(f.veic.value, 60), obs: corta(f.obs.value, 80) });
    V.autForm = null; P.log("Incluiu um autorizado de busca"); P.salvar(); P.toast("Autorizado incluído. A portaria já vê na hora da saída."); P.rerender(true);
  };
})();

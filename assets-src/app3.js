// Portal Dom Bosco | Equipe: telas (parte 2: portaria, ocorrências e pedidos das famílias).
(function () {
  "use strict";
  var T = P.TELAS, A = P.ACOES, F = P.FORMS, B = P.B, HOJE = P.HOJE, V = P.V, U = P.U;
  var ic = P.ic, esc = P.esc, st = P.st, av = P.av, fd = P.fd, fdc = P.fdc, rel = P.rel;
  var ph = U.ph, abas = U.abas, filtros = U.filtros, tabela = U.tabela, pes = U.pes, msgBloco = U.msgBloco, visto = U.visto, so = U.so, norm = U.norm, opcs = U.opcs, sel = U.sel, nomeT = U.nomeT;
  function S() { return P.S; }
  function corta(v, n) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n || 80); }
  function radio(f, n) { var e = f.querySelector("[name='" + n + "']:checked"); return e ? e.value : ""; }

  // ================= PORTARIA (celular primeiro) =================
  function buscar(q, n) { q = norm(q).trim(); if (q.length < 2) return []; return B.A.filter(function (a) { return P.ativo(a) && norm(a.nome + " " + nomeT(a.turma)).indexOf(q) > -1; }).slice(0, n || 8); }
  function resultados(q, modo) {
    var L = buscar(q), pode = P.total("portaria");
    if (norm(q).trim().length < 2) return "";
    if (!L.length) return '<div class="vazio">Nenhum aluno com esse nome ou turma.</div>';
    return L.map(function (a) {
      var info = av(a.nome) + "<div><b>" + esc(a.nome) + "</b><small>" + esc(nomeT(a.turma)) + (a.sozinho ? " · pode sair sozinho(a)" : "") + "</small></div>";
      if (modo == "atraso" || modo == "saida") return '<a class="ra" href="#/portaria/' + modo + "/" + a.id + '">' + info + ic("seta") + "</a>";
      // EQ2: nome em cima, inteiro; os dois botões grandes embaixo, metade cada (antes espremiam o nome em 3 linhas)
      return '<div class="ra ra-2">' + info + (pode ? '<span class="ra-ac">' + DS.botao({ rotulo: "Atraso", tipo: "secundario", grande: true, href: "#/portaria/atraso/" + a.id, icone: "relogio" }) + DS.botao({ rotulo: "Saída", tipo: "secundario", grande: true, href: "#/portaria/saida/" + a.id, icone: "seta" }) + "</span>" : "") + "</div>";
    }).join("");
  }
  function campoBusca(modo, rot) {
    return '<div class="busca"><label class="sr" for="bq">' + rot + "</label>" + ic("busca") + '<input type="search" id="bq" data-digita="buscaPortaria" data-modo="' + modo + '" placeholder="Nome do aluno ou turma" autocomplete="off" value="' + esc(V.bq || "") + '"></div><div class="res" id="bq-res" aria-live="polite">' + resultados(V.bq || "", modo) + "</div>";
  }
  A.buscaPortaria = function (i) { V.bq = i.value; document.getElementById("bq-res").innerHTML = resultados(i.value, i.dataset.modo); };
  function cartaoAluno(a) {
    var n = (S().atrasosMes[a.id] || 0);
    var im = S().ocorrencias.filter(function (o) { return o.alunos.indexOf(a.id) > -1 && o.imped && o.imped >= HOJE; })[0];
    return '<div class="cx"><div class="ficha-top">' + av(a.nome, true) + '<div><h2 style="font-size:26px">' + esc(a.nome) + '</h2><p class="muted">' + esc(nomeT(a.turma)) + "</p>" + (a.saude.alergias.length ? '<p style="margin-top:6px">' + st("Alergia: " + a.saude.alergias.join(", "), "pe") + "</p>" : "") + "</div></div>" + (im ? '<p style="margin-top:10px">' + st("Impedido de frequentar até " + fdc(im.imped) + ": chame a coordenação", "pe") + "</p>" : "") + "</div>";
  }
  T.portaria = function (r) {
    var sub = r.seg[0], a = r.seg[1] && P.aluno(r.seg[1]);
    if (sub == "atraso") return a ? telaAtraso(a) : telaEscolher("atraso");
    if (sub == "saida") return a ? telaSaida(a) : telaEscolher("saida");
    if (sub == "visitantes") return telaVisitantes();
    if (sub == "hoje") return telaHoje(r);
    V.bq = V.bqModo == "home" ? V.bq : ""; V.bqModo = "home";
    var s = S(), dentro = s.visitantes.filter(function (v) { return !v.saida; }).length;
    var h = ph("Portaria · " + P.fdl(HOJE) + " · " + P.agora(), "Quem está chegando ou saindo?", "Busque o aluno pelo nome ou pela turma.");
    var reg = P.total("portaria");
    if (!reg) h += DS.alerta({ tom: "info", titulo: "Você consulta esta tela", texto: "Quem registra atraso, saída e visitante é a portaria. Aqui você busca o aluno e vê os registros de hoje." });
    h += campoBusca("home", "Buscar aluno");
    if (P.perfil == "portaria") h += U.blocoHoje();
    h += '<div class="atalhos">' + (reg ?
      '<a class="atalho" href="#/portaria/atraso">' + DB.ico("relogio") + "Registrar atraso<small>" + P.plural(s.atrasos.length, "atraso hoje", "atrasos hoje") + "</small></a>" +
      '<a class="atalho" href="#/portaria/saida">' + DB.ico("escudo") + "Saída antecipada<small>confere os autorizados</small></a>" : "") +
      '<a class="atalho" href="#/portaria/visitantes">' + DB.ico("conversa") + "Visitantes<small>" + P.plural(dentro, "na escola agora", "na escola agora") + "</small></a>" +
      '<a class="atalho" href="#/portaria/hoje">' + DB.ico("calendario") + "Registros de hoje<small>atrasos, saídas e alertas</small></a></div>";
    h += '<section class="cx"><div class="cx-h"><h2>Últimos registros</h2><a href="#/portaria/hoje">Ver todos</a></div><ul class="lista">' + U.feed(5) + "</ul></section>";
    return h;
  };
  function telaEscolher(modo) {
    if (!P.total("portaria")) return semPerm();  // EQ2: quem só consulta não entra num fluxo que não pode terminar
    if (V.bqModo != modo) { V.bq = ""; V.bqModo = modo; }
    P.aoRender(function () { var i = document.getElementById("bq"); if (i && innerWidth > 700) i.focus(); });
    return '<a class="lk" href="#/portaria">Voltar para a portaria</a>' + ph("Portaria", modo == "atraso" ? "Registrar atraso" : "Saída antecipada", modo == "atraso" ? "Busque o aluno que chegou atrasado. A hora entra sozinha." : "Busque o aluno. Em seguida, o portal mostra quem pode buscar.") + campoBusca(modo, "Buscar aluno");
  }
  function semPerm() { return DS.cabecalho({ area: "Portaria", titulo: "Só a portaria registra", voltar: { href: "#/portaria", rotulo: "Voltar para a portaria" }, sobre: "Seu perfil (" + P.nomePerfil() + ") consulta os registros da portaria, mas não registra atraso nem saída." }) + DS.vazio({ tom: "bloqueio", titulo: "Registro de atraso e saída é da portaria", texto: "Para ver o que a portaria registrou hoje, abra os registros do dia.", acao: DS.botao({ rotulo: "Ver os registros de hoje", tipo: "secundario", href: "#/portaria/hoje" }) }); }

  // ----- atraso -----
  function msgAtraso(a, x) {
    var r = P.respPrincipal(a), so1 = x.trouxe.indexOf("sozinho") > -1;
    return "Olá, " + r.nome.split(" ")[0] + ". Aqui é a portaria do Colégio Dom Bosco Vila Matilde. " + U.Art(a) + " " + P.primeiro(a.nome) + " chegou hoje às " + x.hora + (so1 ? ", sozinh" + U.art(a) : ", trazid" + U.art(a) + " por " + x.trouxe) + ". Motivo informado: " + x.motivo.toLowerCase() + ". " + U.ele(a) + " já foi para a sala. Qualquer dúvida, fale com a secretaria.";
  }
  function telaAtraso(a) {
    if (!P.total("portaria")) return semPerm();
    var s = S(), ok = V.ok && V.ok.tipo == "atraso" && V.ok.aluno == a.id ? s.atrasos.filter(function (x) { return x.id == V.ok.id; })[0] : null;
    var h = '<a class="lk" href="#/portaria/atraso">Voltar para a busca</a>';
    if (ok) {
      var n = s.atrasosMes[a.id] || 1, lim = +(s.regras.atrasosAviso || 3);
      h += '<section class="cx"><div class="ficha-top">' + visto() + '<div><h1 style="font-size:32px">Atraso registrado às ' + ok.hora + '</h1><p class="muted">' + esc(a.nome) + " · " + esc(nomeT(a.turma)) + ". Pode seguir para a sala.</p></div></div></section>";
      if (n >= lim) h += '<div class="alerta al"><h3>' + n + "º atraso de " + esc(P.primeiro(a.nome)) + " neste mês</h3><p>Pela regra do regimento, a partir do " + lim + "º atraso no mês a família recebe um comunicado. A coordenação foi avisada no portal.</p></div>";
      h += msgBloco(P.respPrincipal(a).nome + " (" + P.respPrincipal(a).par.toLowerCase() + ")", msgAtraso(a, ok));
      h += U.ponte({ tipo: "atraso", id: ok.id, alunoId: a.id, data: HOJE, hora: ok.hora, motivo: ok.motivo, quemTrouxe: ok.trouxe });
      h += '<div class="acoes"><a class="bt lj gr" href="#/portaria/atraso">Registrar outro atraso</a><a class="bt ln gr" href="#/portaria">Voltar para a portaria</a></div>';
      return h;
    }
    var L = P.auts(a).filter(function (u) { return !P.autVencida(u); }).map(function (u) { return [u.nome + " (" + u.par.toLowerCase() + ")", P.primeiro(u.nome) + ", " + u.par.toLowerCase()]; });
    if (a.sozinho) L.push(["Chegou sozinho(a)", "Chegou sozinho(a)"]);
    L.push(["outra", "Outra pessoa"]);
    var n0 = (s.atrasosMes[a.id] || 0) - s.atrasos.filter(function (x) { return x.aluno == a.id; }).length;
    h += ph("Portaria", "Registrar atraso", "A hora entra sozinha. Confira e toque em registrar.");
    h += cartaoAluno(a);
    if (n0) h += '<p>' + st(P.plural(n0, "atraso antes de hoje neste mês", "atrasos antes de hoje neste mês"), "al") + "</p>";
    h += '<form class="cx form" data-form="atraso" data-id="' + a.id + '">' +
      '<div class="campo"><label for="at-h">Hora da chegada</label><input type="time" id="at-h" name="hora" value="' + P.agora() + '" required style="max-width:200px"></div>' +
      '<fieldset><legend>Motivo</legend>' + opcs("motivo", ["Trânsito", "Consulta médica", "Perdeu a hora", "Transporte escolar atrasou", "Outro"], "") + "</fieldset>" +
      '<fieldset><legend>Quem trouxe' + (DECISOES.portaria3Toques ? ' <span class="nota" style="font-weight:500">(já preenchido com quem costuma trazer; toque em outra pessoa para trocar)</span>' : "") + '</legend>' + opcs("trouxe", L, DECISOES.portaria3Toques ? (a.sozinho ? "Chegou sozinho(a)" : L[0][0]) : "") + "</fieldset>" +
      '<div class="campo"><label for="at-o">Observação ou nome de quem trouxe (opcional)</label><input type="text" id="at-o" name="obs" autocomplete="off"></div>' +
      U.aoSalvar(["a família de " + esc(P.primeiro(a.nome)) + " (" + U.paisTxt(a) + ") recebe no Portal do Aluno e da Família", "a mensagem para " + esc(P.primeiro(P.respPrincipal(a).nome)) + " fica pronta para o WhatsApp"].concat((s.atrasosMes[a.id] || 0) + 1 >= +(s.regras.atrasosAviso || 3) ? ["vai ser o " + ((s.atrasosMes[a.id] || 0) + 1) + "º atraso no mês: a coordenação é avisada"] : [])) +
      '<p class="erro" role="alert"></p><button class="bt lj gr" type="submit">' + ic("check") + "Registrar atraso</button></form>";
    return h;
  }
  F.atraso = function (f) {
    var a = P.aluno(f.dataset.id), e = f.querySelector(".erro"), m = radio(f, "motivo"), q = radio(f, "trouxe"), obs = corta(f.obs.value, 80);
    if (!m) { e.textContent = "Escolha o motivo."; f.querySelector("[name=motivo]").focus(); return; }
    if (!q) { e.textContent = "Escolha quem trouxe."; f.querySelector("[name=trouxe]").focus(); return; }
    if (q == "outra" && !obs) { e.textContent = "Escreva o nome de quem trouxe na observação."; f.obs.focus(); return; }
    if (m == "Outro" && obs) m = obs;
    var s = S(), x = { id: "at" + P.seq(), aluno: a.id, hora: f.hora.value || P.agora(), motivo: m, trouxe: q == "outra" ? obs : q, por: "Portaria", aviso: true };
    s.atrasos.push(x); s.atrasosMes[a.id] = (s.atrasosMes[a.id] || 0) + 1;
    V.ok = { tipo: "atraso", aluno: a.id, id: x.id };
    P.log("Registrou um atraso"); P.salvar(); P.toast("Atraso registrado."); P.rerender(false);
  };

  // ----- saída antecipada -----
  function msgSaida(a, x) {
    var r = P.respPrincipal(a);
    return "Olá, " + r.nome.split(" ")[0] + ". Aqui é a portaria do Colégio Dom Bosco Vila Matilde. " + U.Art(a) + " " + P.primeiro(a.nome) + " saiu hoje às " + x.hora + " com " + x.quem + " (" + x.par.toLowerCase() + "), que está na lista de autorizados. Documento conferido na portaria. Motivo: " + x.motivo.toLowerCase() + ".";
  }
  function telaSaida(a) {
    if (!P.total("portaria")) return semPerm();
    var s = S(), vs = V.saida && V.saida.aluno == a.id ? V.saida : (V.saida = { aluno: a.id, passo: 1 });
    var h = '<a class="lk" href="#/portaria/saida">Voltar para a busca</a>';
    var resp = P.respPrincipal(a);
    if (vs.passo == 9) {
      var x = s.saidas.filter(function (y) { return y.id == vs.id; })[0];
      h += '<section class="cx"><div class="ficha-top">' + visto() + '<div><h1 style="font-size:32px">Saída liberada às ' + x.hora + '</h1><p class="muted">' + esc(a.nome) + " saiu com " + esc(x.quem) + " (" + esc(x.par.toLowerCase()) + "). Documento conferido.</p></div></div></section>";
      h += msgBloco(resp.nome + " (" + resp.par.toLowerCase() + ")", msgSaida(a, x));
      h += '<div class="acoes"><a class="bt lj gr" href="#/portaria/saida" data-acao="novaSaida">Registrar outra saída</a><a class="bt ln gr" href="#/portaria">Voltar para a portaria</a></div>';
      return h;
    }
    if (vs.passo == 8) {
      h += '<div class="alerta pe"><h3>Tentativa registrada</h3><p>' + esc(a.nome) + " continua na escola. A coordenação e a secretaria receberam o alerta no portal, com o nome e o documento de quem tentou buscar.</p></div>";
      h += '<div class="acoes"><a class="bt ln gr" href="#/portaria">Voltar para a portaria</a><a class="bt dc gr" href="#/portaria/hoje">Ver os registros de hoje</a></div>';
      return h;
    }
    h += ph("Portaria", "Saída antecipada", vs.passo == 1 ? "Quem veio buscar? Toque na pessoa e confira o documento." : "");
    h += cartaoAluno(a);
    if (vs.passo == 1) {
      var L = P.auts(a);
      h += '<form class="cx form" data-form="saidaQuem" data-id="' + a.id + '"><fieldset><legend>Quem pode buscar ' + esc(P.primeiro(a.nome)) + '</legend><div class="aut">' +
        L.map(function (u) { return '<label class="p' + (P.autVencida(u) ? " venc" : "") + '" style="cursor:pointer;position:relative"><input type="radio" name="quem" value="' + u.id + '"' + (DECISOES.portaria3Toques ? ' data-muda="saidaToque"' : "") + ' style="width:22px;height:22px;flex:none;accent-color:var(--marinho)">' + av(u.nome) + "<div><b>" + esc(u.nome) + "</b><small>" + esc(u.par) + " · documento final " + esc(u.doc) + "</small></div>" + (u.val ? (P.autVencida(u) ? st("Venceu em " + fd(u.val), "pe") : st("Até " + fd(u.val), "ok")) : st("Responsável", "in")) + "</label>"; }).join("") +
        '<label class="p" style="cursor:pointer;border-style:dashed"><input type="radio" name="quem" value="nao"' + (DECISOES.portaria3Toques ? ' data-muda="saidaToque"' : "") + ' style="width:22px;height:22px;flex:none;accent-color:#B42318"><span class="ic pe">' + ic("alerta") + "</span><div><b>A pessoa não está na lista</b><small>O portal mostra o que fazer</small></div></label>" +
        '</div></fieldset><p class="erro" role="alert"></p>' + (DECISOES.portaria3Toques ? "" : '<button class="bt lj gr" type="submit">Continuar</button>') + "</form>";
      return h;
    }
    if (vs.passo == 2) {
      var u = P.auts(a).filter(function (x) { return x.id == vs.quem; })[0];
      h += '<div class="aut">' + U.autCard(u) + "</div>";
      if (P.autVencida(u)) h += '<div class="alerta al"><h3>Autorização vencida em ' + fdc(u.val) + "</h3><p>Ligue para " + esc(resp.nome) + " (" + esc(resp.par.toLowerCase()) + ") antes de liberar. Só continue se o responsável confirmar.</p></div>";
      if (vs.docErro) h += '<div class="alerta pe" role="alert"><h3>O documento não confere</h3><p>O número não bate com o cadastro de ' + esc(u.nome) + ". Não libere o aluno. Peça outro documento ou chame a coordenação.</p></div>";
      h += '<form class="cx form" data-form="saidaLibera" data-id="' + a.id + '">' +
        '<div class="campo"><label for="sd-doc">Confira o documento: três últimos números do RG ou da CNH</label><input type="text" id="sd-doc" name="doc" inputmode="numeric" maxlength="3" autocomplete="off" style="max-width:200px;font-size:22px;letter-spacing:.2em" required><span class="aj">Na prévia, o documento de ' + esc(P.primeiro(u.nome)) + " termina em " + esc(u.doc) + ".</span></div>" +
        '<fieldset><legend>Motivo' + (DECISOES.portaria3Toques ? ' <span class="nota" style="font-weight:500">(opcional)</span>' : "") + "</legend>" + opcs("motivo", ["Consulta médica", "Mal-estar", "Compromisso da família", "Outro"], "") + "</fieldset>" +
        '<div class="campo"><label for="sd-h">Hora da saída</label><input type="time" id="sd-h" name="hora" value="' + P.agora() + '" style="max-width:200px"></div>' +
        (P.autVencida(u) ? '<label class="campo" style="display:flex;gap:10px;align-items:center;font-weight:700"><input type="checkbox" name="conf" style="width:24px;height:24px;flex:none">O responsável confirmou por telefone</label>' : "") +
        U.aoSalvar([esc(resp.nome.split(" ")[0]) + " (" + esc(resp.par.toLowerCase()) + ") recebe o aviso de saída no Portal da Família e a mensagem pronta para o WhatsApp", "a saída fica em Registros de hoje, com quem buscou"]) +
        '<p class="erro" role="alert"></p><div class="acoes"><button class="bt ok gr" type="submit">' + ic("check") + 'Liberar saída</button><button class="bt dc gr" type="button" data-acao="saidaVolta">Escolher outra pessoa</button></div></form>';
      return h;
    }
    if (vs.passo == 3) {
      h += '<div class="alerta pe" role="alert"><h3>Não autorizado: não libere ' + U.art(a) + " aluno" + (a.fem ? "a" : "") + "</h3><p>Essa pessoa não está na lista de autorizados de " + esc(P.primeiro(a.nome)) + ".</p><ol style=\"margin:0;padding-left:22px;font-size:16px;display:grid;gap:4px\"><li>Peça para a pessoa aguardar na recepção.</li><li>Ligue para " + esc(resp.nome) + " (" + esc(resp.par.toLowerCase()) + ").</li><li>Registre a tentativa: a coordenação recebe o alerta.</li></ol>" +
        '<div class="acoes"><button class="bt pe" type="button" data-acao="ligarResp" data-id="' + a.id + '">' + ic("tel") + "Ligar para " + esc(resp.nome.split(" ")[0]) + "</button></div></div>";
      h += '<form class="cx form" data-form="saidaBloqueio" data-id="' + a.id + '"><h2>Quem tentou buscar</h2><div class="linha2"><div class="campo"><label for="nb-n">Nome</label><input type="text" id="nb-n" name="nome" required autocomplete="off"></div><div class="campo"><label for="nb-p">Diz ser</label><input type="text" id="nb-p" name="par" placeholder="Ex.: tio, vizinha" autocomplete="off"></div></div><div class="campo"><label for="nb-d">Documento apresentado</label><input type="text" id="nb-d" name="doc" autocomplete="off"></div>' + U.aoSalvar(["a coordenação e a secretaria recebem o alerta, com o nome e o documento de quem tentou", esc(P.primeiro(a.nome)) + " continua na escola", "o alerta fica em Registros de hoje"]) + '<p class="erro" role="alert"></p><div class="acoes"><button class="bt gr" type="submit">Registrar tentativa e avisar a coordenação</button><button class="bt dc gr" type="button" data-acao="saidaVolta">Voltar para a lista</button></div></form>';
      return h;
    }
    return h;
  }
  A.novaSaida = function () { V.saida = null; P.ir("#/portaria/saida"); };
  A.saidaVolta = function () { V.saida.passo = 1; V.saida.docErro = false; P.rerender(false); };
  A.ligarResp = function (b) { var r = P.respPrincipal(P.aluno(b.dataset.id)); P.toast("Prévia: no sistema real, o celular da portaria liga para " + r.nome.split(" ")[0] + " em " + r.tel + "."); };
  A.saidaToque = function (c) { var f = c.closest("form"); if (f) F.saidaQuem(f); };  // decisão 2: tocar na pessoa já abre a conferência
  F.saidaQuem = function (f) {
    var q = radio(f, "quem"); if (!q) { f.querySelector(".erro").textContent = "Escolha quem veio buscar."; return; }
    V.saida = { aluno: f.dataset.id, passo: q == "nao" ? 3 : 2, quem: q }; P.rerender(false);
  };
  F.saidaLibera = function (f) {
    var a = P.aluno(f.dataset.id), u = P.auts(a).filter(function (x) { return x.id == V.saida.quem; })[0], e = f.querySelector(".erro"), m = radio(f, "motivo");
    if (!/^\d{3}$/.test(f.doc.value)) { e.textContent = "Digite os três últimos números do documento."; f.doc.focus(); return; }
    if (f.doc.value != u.doc) { V.saida.docErro = true; P.log("Documento não conferiu numa saída antecipada"); P.salvar(); P.rerender(false); return; }
    if (!m && !DECISOES.portaria3Toques) { e.textContent = "Escolha o motivo."; return; }
    m = m || "Não informado";
    if (P.autVencida(u) && !(f.conf && f.conf.checked)) { e.textContent = "A autorização venceu: confirme com o responsável por telefone antes."; return; }
    var x = { id: "sa" + P.seq(), aluno: a.id, hora: f.hora.value || P.agora(), motivo: m, quem: u.nome, par: u.par, docOk: true, autorizado: true, por: "Portaria" };
    S().saidas.push(x); V.saida = { aluno: a.id, passo: 9, id: x.id };
    P.log("Liberou uma saída antecipada com autorizado conferido"); P.salvar(); P.toast("Saída registrada."); P.rerender(false);
  };
  F.saidaBloqueio = function (f) {
    var a = P.aluno(f.dataset.id); if (!f.nome.value.trim()) { f.querySelector(".erro").textContent = "Coloque o nome de quem tentou buscar."; f.nome.focus(); return; }
    S().saidas.push({ id: "sa" + P.seq(), aluno: a.id, hora: P.agora(), motivo: "Pessoa fora da lista" + (f.doc.value ? ", documento " + corta(f.doc.value, 30) : ""), quem: corta(f.nome.value, 60) + (f.par.value ? " (diz ser " + corta(f.par.value, 30) + ")" : ""), par: "", autorizado: false, por: "Portaria" });
    V.saida = { aluno: a.id, passo: 8 }; P.log("Registrou tentativa de retirada por pessoa não autorizada"); P.salvar(); P.toast("Tentativa registrada. A coordenação recebeu o alerta."); P.rerender(false);
  };

  // ----- visitantes -----
  function telaVisitantes() {
    var s = S(), pode = P.total("portaria"), dentro = s.visitantes.filter(function (v) { return !v.saida; }), fora = s.visitantes.filter(function (v) { return v.saida; });
    var lin = function (v) { return '<li><span class="h">' + v.entrada + "</span>" + av(v.nome) + '<div><div class="t">' + esc(v.nome) + '</div><div class="d">' + esc(v.motivo) + " · recebe: " + esc(v.recebe) + " · documento final " + esc(v.doc) + (v.saida ? " · saiu às " + v.saida : "") + "</div></div>" + (!v.saida && pode ? '<button class="bt dc fim" type="button" data-acao="visSaida" data-id="' + v.id + '">Registrar saída</button>' : "") + "</li>"; };
    var quem = ["Secretaria", "Diretora geral", "Coordenação do Fundamental I", "Coordenação do Fundamental II e Médio", "Coordenação da Educação Infantil", "Manutenção", "Cozinha"];
    var h = '<a class="lk" href="#/portaria">Voltar para a portaria</a>' + ph("Portaria", "Visitantes", "Quem entrou na escola hoje, quem recebe e se já saiu.");
    h += '<div class="grade g2"><section class="cx"><h2>Na escola agora (' + dentro.length + ')</h2><ul class="lista">' + (dentro.length ? dentro.map(lin).join("") : '<li><div class="d">Nenhum visitante dentro da escola.</div></li>') + "</ul>" + (fora.length ? '<h3 style="margin-top:16px">Já saíram (' + fora.length + ')</h3><ul class="lista">' + fora.map(lin).join("") + "</ul>" : "") + "</section>";
    h += pode ? '<form class="cx form" data-form="visitante"><h2>Registrar visitante</h2><div class="campo"><label for="vi-n">Nome</label><input type="text" id="vi-n" name="nome" required autocomplete="off"></div><div class="campo"><label for="vi-d">Três últimos números do documento</label><input type="text" id="vi-d" name="doc" inputmode="numeric" maxlength="3" autocomplete="off" style="max-width:200px"></div><fieldset><legend>Motivo</legend>' + opcs("motivo", ["Reunião", "Entrega", "Manutenção", "Entrevista", "Visita de matrícula", "Outro"], "") + '</fieldset><div class="campo"><label for="vi-r">Quem recebe</label>' + sel("recebe", quem, "Secretaria", "vi-r") + '</div><p class="erro" role="alert"></p><button class="bt lj gr" type="submit">Registrar entrada</button></form>' : '<section class="cx">' + so() + "</section>";
    return h + "</div>";
  }
  F.visitante = function (f) {
    var e = f.querySelector(".erro"), m = radio(f, "motivo"); if (!f.nome.value.trim()) { e.textContent = "Coloque o nome do visitante."; return; } if (!m) { e.textContent = "Escolha o motivo."; return; }
    S().visitantes.push({ id: "vi" + P.seq(), nome: corta(f.nome.value, 60), doc: corta(f.doc.value, 3) || "não informado", quem: "", motivo: m, recebe: f.recebe.value, entrada: P.agora(), saida: null });
    P.log("Registrou a entrada de um visitante"); P.salvar(); P.toast("Entrada registrada. Prévia: no sistema real, " + f.recebe.value + " recebe o aviso."); P.rerender(true);
  };
  A.visSaida = function (b) { var v = S().visitantes.filter(function (x) { return x.id == b.dataset.id; })[0]; v.saida = P.agora(); P.log("Registrou a saída de um visitante"); P.salvar(); P.toast("Saída de " + v.nome + " registrada às " + v.saida + "."); P.rerender(true); };

  // ----- registros de hoje -----
  function telaHoje(r) {
    if (r && r.q.f) { V.hojeF = r.q.f; history.replaceState(null, "", "#/portaria/hoje"); }
    var s = S(); V.hojeF = V.hojeF || "tudo";
    var alertas = s.saidas.filter(function (x) { return !x.autorizado; }).length;
    return '<a class="lk" href="#/portaria">Voltar para a portaria</a>' + ph("Portaria · " + P.fdl(HOJE), "Registros de hoje", "Tudo o que a portaria registrou hoje, do mais recente para o mais antigo.") +
      filtros([["tudo", "Tudo"], ["atraso", "Atrasos", s.atrasos.length], ["saida", "Saídas", s.saidas.filter(function (x) { return x.autorizado; }).length], ["visitante", "Visitantes", s.visitantes.length], ["alerta", "Alertas", alertas]], V.hojeF, "hojeFiltro", "Tipo de registro") +
      '<section class="cx"><ul class="lista">' + U.feed(0, V.hojeF, true) + "</ul></section>";
  }
  A.hojeFiltro = function (b) { V.hojeF = b.dataset.v; P.rerender(true); };

  // ================= OCORRÊNCIAS (Coordenação) =================
  var TIPOS = ["Convivência", "Bullying", "Violência", "Automutilação ou risco à vida", "Saúde ou acidente", "Pedagógica", "Uniforme ou material", "Uso de celular", "Outros"];
  var RESTRITO = { "Bullying": 1, "Violência": 1, "Automutilação ou risco à vida": 1, "Saúde ou acidente": 1 };
  var CT = { "Violência": 1, "Automutilação ou risco à vida": 1 };
  var FLUXO = ["Aberta", "Em acompanhamento", "Família comunicada", "Encerrada"];
  function oc(id) { return S().ocorrencias.filter(function (o) { return o.id == id; })[0]; }
  var DSMAP = { pe: "perigo", al: "atencao", ok: "ok", "in": "info", sem: "neutro" };
  function dsSt(txt, cls) { return DS.status(DSMAP[cls] || "neutro", txt); }
  function dsStOc(s) { return dsSt(s, s == "Aberta" ? "pe" : s == "Em acompanhamento" ? "al" : s == "Família comunicada" ? "in" : "ok"); }
  function stOc(s) { return st(s, s == "Aberta" ? "pe" : s == "Em acompanhamento" ? "al" : s == "Família comunicada" ? "in" : "ok"); }
  function alertaCT(o) {
    if (!CT[o.tipo]) return "";
    return '<div class="alerta al"><h3>Avaliar comunicação ao Conselho Tutelar</h3><p>Ocorrências de violência com alunos, especialmente automutilação, entram na comunicação ao Conselho Tutelar prevista na LDB (art. 12, VIII, com a redação da Lei 15.231/2025). O portal não faz diagnóstico: a direção avalia o caso com a orientação e registra aqui a decisão.</p>' +
      (o.ct ? "<p><b>Comunicado ao Conselho Tutelar em " + fdc(o.ct.em) + "</b>, registrado por " + esc(o.ct.por) + ".</p>" : (P.total("ocorrencias") && !(DECISOES.professorSoRelata && P.perfil == "professor") ? '<div class="acoes"><button class="bt" type="button" data-acao="ocCT" data-id="' + o.id + '">Registrar a comunicação feita</button></div>' : "")) + "</div>";
  }
  T.ocorrencias = function (r) {
    if (r.seg[0] == "nova" && P.total("ocorrencias")) return telaNovaOc(r);
    if (r.seg[0] == "celular") return telaCelular();
    if (r.seg[0] && oc(r.seg[0])) return telaOc(oc(r.seg[0]));
    if (r.q.f) { V.ocF = r.q.f; history.replaceState(null, "", "#/ocorrencias"); }
    var s = S(), prof = P.perfil == "professor"; V.ocF = V.ocF || (prof ? "todas" : "abertas");
    var L = s.ocorrencias.filter(function (o) { return !prof || o.por == P.PERFIS.professor.pessoa; }).filter(function (o) { return V.ocF == "todas" || (V.ocF == "abertas" ? o.status != "Encerrada" : V.ocF == "novas" ? o.status == "Aberta" : V.ocF == "ciencia" ? o.status == "Família comunicada" && !o.ciencia : o.status == "Encerrada"); });
    if (V.ocT) L = L.filter(function (o) { return o.tipo == V.ocT; });
    var oq = norm(V.ocQ || "").trim(); if (oq.length >= 2) L = L.filter(function (o) { return norm(o.id + " " + o.tipo + " " + o.alunos.map(function (id) { return P.aluno(id).nome; }).join(" ")).indexOf(oq) > -1; });
    var totL = L.length; V.ocN = V.ocN || 20; L = L.slice(0, V.ocN);
    // EQ4: tabela do DS; no celular cada ocorrência vira um cartão curto (número e tipo, gravidade e situação, aluno e data, ciência)
    var rows = L.map(function (o) {
      var al = o.alunos.map(function (id) { return P.aluno(id).nome; }).join(", ");
      var sit = o.ciencia ? dsSt("Ciente " + fd(o.ciencia.em), "ok") : o.status == "Família comunicada" ? dsSt("Aguardando ciência", "al") : dsStOc(o.status);
      return { href: "#/ocorrencias/" + o.id, cells: [DS.nivel(o.grav == "Grave" ? 3 : o.grav == "Média" ? 2 : 1, o.grav, "Gravidade") + '<a href="#/ocorrencias/' + o.id + '">' + o.id + "</a> · " + esc(o.tipo) + (RESTRITO[o.tipo] ? DS.icTexto("trava", "Acesso restrito") : ""), esc(al) + " · " + fd(o.data), DS.grupo([sit])] };
    });
    var ab = s.ocorrencias.filter(function (o) { return o.status != "Encerrada"; }).length, ci = s.ocorrencias.filter(function (o) { return o.status == "Família comunicada" && !o.ciencia; }).length;
    return ph(P.perfil == "professor" ? "Ocorrências · as que você abriu" : "Ocorrências", "Ocorrências", "Registro, acompanhamento e ciência da família. Bullying, violência, automutilação e saúde têm acesso restrito à coordenação e à direção.", P.total("ocorrencias") ? '<a class="bt lj" href="#/ocorrencias/nova">' + ic("mais") + "Nova ocorrência</a>" : "") + (P.perfil == "coordenacao" ? U.blocoHoje() : "") +
      abas([["ocorrencias", "Ocorrências"], ["ocorrencias/celular", "Guarda de celular", celVis().filter(function (c) { return c.status == "Guardado"; }).length]], "ocorrencias") +
      filtros([["abertas", "Em aberto", ab], ["novas", "Sem acompanhamento", s.ocorrencias.filter(function (o) { return o.status == "Aberta"; }).length], ["ciencia", "Aguardando ciência", ci], ["encerradas", "Encerradas"], ["todas", "Todas", s.ocorrencias.length]], V.ocF, "ocFiltro", "Situação") +
      '<div class="linha2 oc-ctl"><div class="busca"><label class="sr" for="oc-bq">Buscar ocorrência</label>' + ic("busca") + '<input type="search" id="oc-bq" data-digita="ocBusca" placeholder="Buscar pelo aluno, número ou tipo" autocomplete="off" value="' + esc(V.ocQ || "") + '"></div><div class="campo"><label class="sr" for="oc-t">Tipo</label>' + sel("tipo", [["", "Todos os tipos"]].concat(TIPOS), V.ocT || "", "oc-t", ' data-muda="ocTipo"') + "</div></div>" +
      '<section class="cx tbx">' + DS.tabela({ rotulo: "Ocorrências", colunas: [{ t: "Ocorrência", principal: true }, { t: "Aluno(s) e data", cartao: true, semRotulo: true }, { t: "Situação", status: true }], linhas: rows, vazio: { titulo: "Nenhuma ocorrência com esse filtro", texto: "Troque o filtro de situação ou de tipo para ver as outras.", acao: DS.botao({ rotulo: "Ver todas", tipo: "secundario", acao: "ocFiltro", dados: { v: "todas" } }) } }) + (totL > L.length ? '<p class="mais-w">' + DS.botao({ rotulo: "Mostrar mais (" + (totL - L.length) + " restantes)", tipo: "secundario", acao: "ocMais" }) + "</p>" : "") + "</section>";
  };
  A.ocFiltro = function (b) { V.ocF = b.dataset.v; V.ocN = 20; P.rerender(true); };
  A.ocTipo = function (c) { V.ocT = c.value; V.ocN = 20; P.rerender(true); };
  A.ocMais = function () { V.ocN = (V.ocN || 20) + 20; P.rerender(true); };
  var ocT0 = null; A.ocBusca = function (i) { V.ocQ = i.value; V.ocN = 20; clearTimeout(ocT0); ocT0 = setTimeout(function () { P.rerender(true); var j = document.getElementById("oc-bq"); if (j) { j.focus(); j.setSelectionRange(j.value.length, j.value.length); } }, 250); };
  function msgOc(o, a) {
    var r = P.respPrincipal(a);
    return "Olá, " + r.nome.split(" ")[0] + ". Aqui é a coordenação do Colégio Dom Bosco Vila Matilde. Registramos hoje uma ocorrência com " + U.art(a) + " " + P.primeiro(a.nome) + " (" + o.tipo.toLowerCase() + "). O que fizemos: " + o.prov.charAt(0).toLowerCase() + o.prov.slice(1) + " O registro completo está no Portal da Família. Pedimos que confirme a leitura por lá. Se quiser conversar, podemos marcar um horário.";
  }
  function telaOc(o) {
    if (P.perfil == "professor" && o.por != P.PERFIS.professor.pessoa) return ph("Ocorrências", "Esta ocorrência não é sua", "O professor vê só as ocorrências que ele mesmo abriu. As outras ficam com a coordenação e a direção.") + '<p><a class="bt" href="#/ocorrencias">Ver as minhas ocorrências</a></p>';
    var pode = P.total("ocorrencias") && P.perfil != "professor", i = FLUXO.indexOf(o.status), a = P.aluno(o.alunos[0]);
    var h = DS.cabecalho({ area: "Ocorrências" + (RESTRITO[o.tipo] ? " · acesso restrito" : ""), titulo: o.id + ": " + o.tipo, sobre: fdc(o.data) + " às " + o.hora + " · " + o.local + " · registrada por " + o.por, trilha: [{ rotulo: "Ocorrências", href: "#/ocorrencias" }, { rotulo: o.id }] });
    h += '<div class="fluxo" aria-label="Situação">' + FLUXO.map(function (e, k) { return '<span class="' + (k < i ? "feito" : k == i ? "atual" : "") + '"' + (k == i ? ' aria-current="step"' : "") + ">" + e + "</span>"; }).join("") + "</div>";
    if (V.ocNova == o.id) h += '<div class="alerta ok"><h3>Ocorrência registrada</h3><p>A coordenação acompanha a partir daqui. A família recebe no Portal do Aluno e da Família (pai e mãe, cada um com o seu login).</p>' + U.ponte({ tipo: "ocorrencia", id: o.id, alunoId: o.alunos[0], alunos: o.alunos, data: o.data, hora: o.hora, categoria: o.tipo, relato: o.relato.slice(0, 280), providencia: o.prov.slice(0, 200), quemRegistrou: P.perfil == "professor" ? P.PERFIS.professor.papel : P.PERFIS[P.perfil].nome }) + "</div>";
    h += alertaCT(o);
    if (P.perfil == "direcao") h += '<p><button class="bt dc" type="button" data-acao="excluirAbrir" data-col="ocorrencias" data-id="' + o.id + '">Excluir (lançada por engano)</button></p>';
    h += '<div class="grade g2"><section class="cx"><h2>Registro</h2><dl class="dl"><div><dt>Aluno(s)</dt><dd>' + o.alunos.map(function (id) { var x = P.aluno(id); return '<a href="#/alunos/' + id + '" style="color:var(--marinho);font-weight:700">' + esc(x.nome) + "</a> · " + esc(nomeT(x.turma)); }).join("<br>") + "</dd></div><div><dt>Acompanha</dt><dd>" + esc(o.resp || o.por) + "</dd></div><div><dt>Gravidade</dt><dd>" + esc(o.grav) + "</dd></div><div><dt>Relato</dt><dd>" + esc(o.relato) + "</dd></div><div><dt>Providência</dt><dd>" + esc(o.prov) + "</dd></div>" + (o.medida && o.medida != "Nenhuma por enquanto" ? "<div><dt>Medida</dt><dd>" + esc(o.medida) + (o.imped ? ". Impedido de frequentar até " + fdc(DADOS.addDias(o.imped, -1)) + ", liberação em " + fdc(o.imped) : "") + "</dd></div>" : "") + "<div><dt>Anexos</dt><dd>" + (o.anexos ? esc(o.anexos) : "Nenhum") + "</dd></div><div><dt>Ciência da família</dt><dd>" + (o.ciencia ? "Ciente em " + fdc(o.ciencia.em) + " · " + esc(o.ciencia.por) : o.status == "Família comunicada" ? "Aguardando a confirmação no portal da família" : "A família ainda não foi comunicada") + "</dd></div></dl></section>";
    h += '<section class="cx"><h2>Andamento</h2>' + (pode && i < 3 ? '<div class="acoes" style="margin-bottom:14px">' + FLUXO.slice(i + 1).map(function (e) { return '<button class="bt ' + (e == "Encerrada" ? "dc" : "") + '" type="button" data-acao="ocMover" data-id="' + o.id + '" data-v="' + e + '">' + (e == "Família comunicada" ? "Comunicar a família" : e == "Encerrada" ? "Encerrar" : "Passar para " + e.toLowerCase()) + "</button>"; }).join("") + "</div>" : pode ? "" : so()) +
      '<ul class="lista">' + o.hist.slice().reverse().map(function (x) { return '<li><span class="ic ok">' + ic("check") + '</span><div><div class="t">' + esc(x.st) + '</div><div class="d">' + fdc(x.em) + (x.por ? " · " + esc(x.por) : "") + "</div></div></li>"; }).join("") + "</ul></section></div>";
    if (o.status == "Família comunicada" || o.status == "Em acompanhamento") h += msgBloco(P.respPrincipal(a).nome + " (" + P.respPrincipal(a).par.toLowerCase() + ")", msgOc(o, a));
    return h;
  }
  A.anexo = function () { P.toast("Prévia: no portal real, a foto ou o PDF fica guardado junto da ocorrência, com o mesmo acesso restrito."); };
  A.ocMover = function (b) {
    var o = oc(b.dataset.id), v = b.dataset.v;
    if ((v == "Família comunicada" || v == "Encerrada") && !b.dataset.ok) {
      var a = P.aluno(o.alunos[0]), rs = a.resp.map(function (r) { return P.primeiro(r.nome); }).join(" e ");
      DS.confirmar(v == "Encerrada" ? { titulo: "Encerrar a " + o.id + "?", texto: "A ocorrência sai da lista Em aberto e fica no histórico do aluno.", aoSalvar: ["a situação vira Encerrada, com a data de hoje", "dá para consultar depois em Encerradas e na ficha do aluno"], confirmar: "Encerrar", tom: "ok", aoConfirmar: function () { b.dataset.ok = 1; A.ocMover(b); } }
        : { titulo: "Comunicar a família agora?", texto: "A família de " + P.primeiro(a.nome) + " (" + rs + ") recebe o registro no Portal do Aluno e da Família.", aoSalvar: ["a ocorrência fica como Família comunicada", "a mensagem pronta aparece para enviar pelo WhatsApp", "a família confirma a leitura pelo portal"], confirmar: "Comunicar a família", tom: "ok", aoConfirmar: function () { b.dataset.ok = 1; A.ocMover(b); } });
      return;
    }
    var o = oc(b.dataset.id); o.status = b.dataset.v; o.hist.push({ st: o.status, em: HOJE, por: P.nomePerfil() });
    P.log("Mudou o status de uma ocorrência para " + o.status); P.salvar();
    P.toast(o.status == "Família comunicada" ? "Família comunicada. Prévia: no sistema real, o aviso vai para o portal e o WhatsApp do responsável." : "Ocorrência: " + o.status.toLowerCase() + "."); P.rerender(true);
  };
  A.ocCT = function (b) { var o = oc(b.dataset.id); o.ct = { em: HOJE, por: P.PERFIS[P.perfil].nome }; o.hist.push({ st: "Comunicação ao Conselho Tutelar registrada", em: HOJE, por: P.nomePerfil() }); P.log("Registrou comunicação ao Conselho Tutelar"); P.salvar(); P.toast("Comunicação ao Conselho Tutelar registrada."); P.rerender(true); };
  function telaNovaOc(r) {
    V.ocSel = V.ocSel || [];
    if (r && r.q.aluno && P.aluno(r.q.aluno)) {  // veio da busca: o aluno já entra escolhido
      var tp = P.perfil == "professor" ? U.turmasProf().map(function (t) { return t.id; }) : null;
      if (!tp || tp.indexOf(P.aluno(r.q.aluno).turma) > -1) V.ocSel = [r.q.aluno];
      history.replaceState(null, "", "#/ocorrencias/nova");
    }
    var quem = P.contaAtual() ? P.contaAtual().nome : P.PERFIS[P.perfil].pessoa;
    return '<a class="lk" href="#/ocorrencias">Voltar para as ocorrências</a>' + ph("Ocorrências", "Nova ocorrência", "Registre o que aconteceu com fatos, sem julgamento. Bullying, violência, automutilação e saúde ficam com acesso restrito.") +
      '<form class="cx form" data-form="novaOc" style="max-width:860px"><p class="nota">Registrado por <b>' + esc(quem) + "</b> · hoje às " + P.agora() + ". Comece pelo aluno: a turma aparece sozinha.</p>" +
      '<div class="campo"><span class="rot" id="oc-al-r">Aluno ou alunos</span><div id="oc-sel" style="display:flex;flex-wrap:wrap;gap:8px">' + chipsOc() + '</div><div class="busca"><label class="sr" for="oc-q">Buscar aluno para incluir</label>' + ic("busca") + '<input type="search" id="oc-q" data-digita="ocBusca" placeholder="Buscar aluno pelo nome" autocomplete="off"></div><div class="res" id="oc-res"></div></div>' +
      '<fieldset><legend>Tipo</legend>' + opcs("tipo", TIPOS, "", ' data-muda="ocTipoNovo"') + "</fieldset><div id=\"oc-ct\"></div>" +
      '<fieldset><legend>Gravidade</legend>' + opcs("grav", ["Leve", "Média", "Grave"], "Leve") + "</fieldset>" +
      '<div class="linha2"><div class="campo"><label for="oc-h">Hora</label><input type="time" id="oc-h" name="hora" value="' + P.agora() + '"></div><div class="campo"><label for="oc-l">Local</label>' + sel("local", ["Sala de aula", "Pátio", "Quadra", "Corredor", "Refeitório", "Entrada ou saída", "Online ou grupo de mensagens"], "Sala de aula", "oc-l") + "</div></div>" +
      '<div class="campo"><label for="oc-r">Relato</label><textarea id="oc-r" name="relato" placeholder="O que aconteceu, onde e quem viu."></textarea></div>' +
      '<div class="campo"><label for="oc-p">Providência</label><textarea id="oc-p" name="prov" placeholder="O que a escola já fez e o que vai fazer." style="min-height:80px"></textarea></div>' +
      (DECISOES.professorSoRelata && P.perfil == "professor" ? "" : '<div class="linha2"><div class="campo"><label for="oc-m">Medida do regimento</label>' + sel("medida", ["Nenhuma por enquanto", "Advertência verbal", "Advertência escrita", "Suspensão"], "Nenhuma por enquanto", "oc-m") + '</div><div class="campo"><label for="oc-i">Impedimento: liberação em (só para suspensão)</label><input type="date" id="oc-i" name="imped"></div></div>') +
      '<div class="campo"><span class="rot">Anexos</span><p><button class="bt dc" type="button" data-acao="anexo">' + ic("mais") + 'Anexar foto ou PDF</button></p></div>' +
      '<label style="display:flex;gap:10px;align-items:center;font-weight:700"><input type="checkbox" name="comunicar" data-muda="ocComunicar"' + (P.perfil == "professor" ? " checked" : "") + ' style="width:24px;height:24px;flex:none">Comunicar a família agora</label>' + resumoOc(P.perfil == "professor", "") +
      '<p class="erro" role="alert"></p><button class="bt lj gr" type="submit">Registrar ocorrência</button></form>';
  }
  function resumoOc(com, tipo) {
    if (!V.ocSel.length) return U.aoSalvar(["escolha o aluno para ver quem será avisado"], "oc-resumo");
    var L = ["a coordenação acompanha a ocorrência a partir daqui"];
    V.ocSel.forEach(function (id) { var a = P.aluno(id); L.push(com ? "a família de " + esc(P.primeiro(a.nome)) + " (" + U.paisTxt(a) + ") recebe no Portal do Aluno e da Família, cada um no seu login" : "a família de " + esc(P.primeiro(a.nome)) + " (" + U.paisTxt(a) + ") só recebe quando a coordenação comunicar"); });
    if (RESTRITO[tipo]) L.push("só a coordenação e a direção veem os detalhes");
    if (CT[tipo]) L.push("a direção avalia a comunicação ao Conselho Tutelar");
    if (P.perfil == "professor" && DECISOES.sensivelPrimeiroCoordenacao && CT[tipo] && !com) L.push("por ser um caso sensível, vai primeiro para a coordenação avaliar; a família só recebe quando a coordenação comunicar");
    return U.aoSalvar(L, "oc-resumo");
  }
  A.ocComunicar = function (c) { c.dataset.mexeu = 1; A.ocResumo(); };
  A.ocResumo = function () { var f = document.querySelector("form[data-form=novaOc]"), el = document.getElementById("oc-resumo"); if (f && el) el.outerHTML = resumoOc(f.comunicar.checked, radio(f, "tipo")); };
  function chipsOc() { return V.ocSel.length ? V.ocSel.map(function (id) { var a = P.aluno(id); return '<span class="st in sem" style="min-height:44px;padding:4px 6px 4px 12px">' + esc(a.nome) + ' <button type="button" class="bt dc" style="min-height:40px;padding:4px 10px" data-acao="ocRem" data-id="' + id + '" aria-label="Tirar ' + esc(a.nome) + '">' + ic("x") + "</button></span>"; }).join("") : '<span class="nota">Nenhum aluno escolhido ainda.</span>'; }
  A.ocBusca = function (i) { var tp = P.perfil == "professor" ? U.turmasProf().map(function (t) { return t.id; }) : null; document.getElementById("oc-res").innerHTML = buscar(i.value, tp ? 400 : 5).filter(function (a) { return V.ocSel.indexOf(a.id) < 0 && (!tp || tp.indexOf(a.turma) > -1); }).slice(0, 5).map(function (a) { return '<button type="button" class="ra" data-acao="ocAdd" data-id="' + a.id + '">' + av(a.nome) + "<div><b>" + esc(a.nome) + "</b><small>" + esc(nomeT(a.turma)) + "</small></div>" + ic("mais") + "</button>"; }).join(""); };
  A.ocAdd = function (b) { V.ocSel.push(b.dataset.id); document.getElementById("oc-sel").innerHTML = chipsOc(); A.ocResumo(); document.getElementById("oc-res").innerHTML = ""; var q = document.getElementById("oc-q"); q.value = ""; q.focus(); };
  A.ocRem = function (b) { V.ocSel = V.ocSel.filter(function (x) { return x != b.dataset.id; }); document.getElementById("oc-sel").innerHTML = chipsOc(); A.ocResumo(); };
  A.ocTipoNovo = function (c) {
    var prof = P.perfil == "professor", f = c.closest("form");
    // decisão 4: violência e automutilação registradas pelo professor saem sem comunicar a família; a coordenação avalia antes
    if (prof && DECISOES.sensivelPrimeiroCoordenacao && f && f.comunicar) { var sens = !!CT[c.value]; if (sens) f.comunicar.checked = false; else if (!f.comunicar.dataset.mexeu) f.comunicar.checked = true; }
    setTimeout(A.ocResumo, 0);
    if (prof && DECISOES.professorSoRelata) { document.getElementById("oc-ct").innerHTML = RESTRITO[c.value] ? '<p class="trava" style="margin-top:4px">' + ic("trava") + " Este tipo fica com acesso restrito à coordenação e à direção, que avaliam os próximos passos.</p>" : ""; return; }
    document.getElementById("oc-ct").innerHTML = CT[c.value] ? alertaCT({ tipo: c.value, ct: { em: "", por: "" } }).replace(/<p><b>Comunicado[\s\S]*?<\/p>/, "<p>Depois de registrar, a direção marca aqui se fez a comunicação.</p>") : RESTRITO[c.value] ? '<p class="trava" style="margin-top:4px">' + ic("trava") + " Este tipo fica com acesso restrito à coordenação e à direção.</p>" : ""; };
  F.novaOc = function (f) {
    var e = f.querySelector(".erro"), tipo = radio(f, "tipo");
    if (!V.ocSel.length) { e.textContent = "Inclua pelo menos um aluno."; document.getElementById("oc-q").focus(); return; }
    if (!tipo) { e.textContent = "Escolha o tipo."; return; }
    if (!f.relato.value.trim()) { e.textContent = "Escreva o relato."; f.relato.focus(); return; }
    var com = f.comunicar.checked, id = "OC-" + P.seq(), hist = [{ st: "Aberta", em: HOJE, por: P.nomePerfil() }];
    if (com) hist.push({ st: "Família comunicada", em: HOJE, por: P.nomePerfil() });
    S().ocorrencias.unshift({ id: id, alunos: V.ocSel.slice(), tipo: tipo, grav: radio(f, "grav") || "Leve", relato: corta(f.relato.value, 600), prov: corta(f.prov.value, 400) || "Em definição pela coordenação.", status: com ? "Família comunicada" : "Aberta", data: HOJE, hora: f.hora.value || P.agora(), por: P.PERFIS[P.perfil].pessoa, resp: P.perfil == "coordenacao" ? P.PERFIS.coordenacao.pessoa : (P.contas().filter(function (c) { return c.papel == "coordenacao" && P.contaAtiva(c); })[0] || {}).nome || P.PERFIS[P.perfil].pessoa, local: f.local.value, ciencia: null, hist: hist, ct: null, medida: (f.medida ? f.medida.value : "Nenhuma por enquanto"), imped: (f.medida ? f.medida.value : "Nenhuma por enquanto") == "Suspensão" && (f.imped ? f.imped.value : "") > HOJE ? (f.imped ? f.imped.value : "") : "" });
    V.ocSel = []; P.log("Registrou uma ocorrência" + (RESTRITO[tipo] ? " de acesso restrito" : "")); P.salvar(); V.ocNova = id; P.toast("Ocorrência " + id + " registrada."); P.ir("#/ocorrencias/" + id);
  };
  // guarda de celular. Permissão "Só as que abriu" (professor): vê só os celulares que ele mesmo registrou e registra só alunos das turmas dele
  function soMeus() { return P.pode("ocorrencias") == "Só as que abriu"; }
  function celVis() { var s = S(); return soMeus() ? s.celulares.filter(function (c) { return c.por == P.PERFIS[P.perfil].pessoa; }) : s.celulares; }
  function telaCelular() {
    var s = S(), pode = P.total("ocorrencias");
    var rows = celVis().slice().reverse().map(function (c) { var a = P.aluno(c.aluno); return { cells: [U.pes(a.nome, esc(nomeT(a.turma)), "#/alunos/" + a.id), c.hora, esc(c.motivo), esc(c.local), c.status == "Guardado" ? st("Guardado", "al") : st(c.devolvido || "Devolvido", "ok"), c.status == "Guardado" && pode ? '<span class="acoes" style="justify-content:flex-end"><button class="bt dc" type="button" data-acao="celDev" data-id="' + c.id + '" data-v="aluno">Devolver ao aluno</button><button class="bt dc" type="button" data-acao="celDev" data-id="' + c.id + '" data-v="resp">Entregar ao responsável</button></span>' : ""] }; });
    return ph("Ocorrências", "Guarda de celular", "Registro simples de celular guardado, como pede o protocolo da escola (Lei federal 15.100/2025 e Lei SP 18.058/2024). Recado urgente da família vai pelo telefone da secretaria.") +
      abas([["ocorrencias", "Ocorrências"], ["ocorrencias/celular", "Guarda de celular", celVis().filter(function (c) { return c.status == "Guardado"; }).length]], "ocorrencias/celular") +
      '<p class="nota"><b>Regra da escola:</b> ' + esc(s.regras.celular) + ' <a href="#/config/regras" style="color:var(--marinho);font-weight:700;display:inline-block;padding:8px 0">Ver as regras do regimento</a></p>' +
      (pode ? '<form class="cx form" data-form="celular"><h2>Registrar celular guardado</h2><div class="busca"><label class="sr" for="ce-q">Aluno</label>' + ic("busca") + '<input type="search" id="ce-q" data-digita="celBusca" placeholder="Buscar aluno pelo nome" autocomplete="off"></div><div class="res" id="ce-res"></div><input type="hidden" name="aluno" id="ce-al"><fieldset><legend>Motivo</legend>' + opcs("motivo", ["Uso fora do combinado, na aula", "Uso no intervalo", "Uso no corredor", "Guarda pedida pelo aluno"], "") + '</fieldset><p class="erro" role="alert"></p><button class="bt lj gr" type="submit">Registrar</button></form>' : "") +
      '<section class="cx tbx">' + tabela([{ t: "Aluno", c: "prim" }, { t: "Hora" }, { t: "Motivo" }, { t: "Onde está" }, { t: "Situação" }, { t: "Ação" }], rows, "Nenhum celular guardado hoje.") + "</section>";
  }
  A.celBusca = function (i) { var tp = soMeus() ? U.turmasProf().map(function (t) { return t.id; }) : null; document.getElementById("ce-res").innerHTML = buscar(i.value, 600).filter(function (a) { return !tp || tp.indexOf(a.turma) > -1; }).slice(0, 5).map(function (a) { return '<button type="button" class="ra" data-acao="celEsc" data-id="' + a.id + '">' + av(a.nome) + "<div><b>" + esc(a.nome) + "</b><small>" + esc(nomeT(a.turma)) + "</small></div>" + ic("check") + "</button>"; }).join(""); };
  A.celEsc = function (b) { var a = P.aluno(b.dataset.id); document.getElementById("ce-al").value = a.id; document.getElementById("ce-q").value = a.nome; document.getElementById("ce-res").innerHTML = '<p class="nota">' + esc(a.nome) + " escolhid" + U.art(a) + ".</p>"; };
  F.celular = function (f) {
    var e = f.querySelector(".erro"), m = radio(f, "motivo"); if (!f.aluno.value) { e.textContent = "Escolha o aluno na busca."; return; } if (!m) { e.textContent = "Escolha o motivo."; return; }
    S().celulares.push({ id: "ce" + P.seq(), aluno: f.aluno.value, hora: P.agora(), motivo: m, local: "Caixa da coordenação", por: P.PERFIS[P.perfil].pessoa, status: "Guardado", devolvido: null });
    P.log("Registrou um celular guardado"); P.salvar(); P.toast("Celular registrado como guardado."); P.rerender(true);
  };
  A.celDev = function (b) { var c = celVis().filter(function (x) { return x.id == b.dataset.id; })[0]; c.status = "Devolvido"; c.devolvido = (b.dataset.v == "aluno" ? "Devolvido ao aluno às " : "Entregue ao responsável às ") + P.agora(); P.log("Devolveu um celular guardado"); P.salvar(); P.toast(c.devolvido + "."); P.rerender(true); };

  // ================= PEDIDOS DAS FAMÍLIAS (Secretaria) =================
  var TIPOS_P = [["Declaração de matrícula", 2], ["Declaração de frequência", 3], ["Histórico escolar", 15], ["Transferência", 5], ["Segunda via de boleto", 1], ["Reunião com a coordenação", 5], ["Atualização de cadastro", 2], ["Recurso contra resultado", 10]];
  var FLUXO_P = ["Novo", "Em andamento", "Pronto para retirar", "Entregue"];
  function ped(id) { return S().pedidos.filter(function (p) { return p.id == id; })[0]; }
  function prazoTxt(p) { if (!U.pedidoAberto(p)) return '<span class="nota">' + fdc(p.prazo) + "</span>"; var d = P.difDias(p.prazo); return d < 0 ? st("Venceu " + rel(p.prazo), "pe") : d == 0 ? st("Vence hoje", "al") : d == 1 ? st("Vence amanhã", "al") : st(fd(p.prazo) + " · " + rel(p.prazo), "sem"); }
  function stP(s) { return st(s, s == "Novo" || s == "Aguardando aprovação" ? "al" : s == "Em andamento" ? "in" : s == "Pronto para retirar" ? "ok" : s == "Recusado" ? "pe" : "sem"); }
  function notaP(tipo) {
    if (tipo == "Recurso contra resultado") return "A família pede a reconsideração em até 10 dias da divulgação do resultado e a escola responde em até 10 dias (Deliberação CEE 155/2017). Cabe recurso à Unidade Regional de Ensino em 10 dias.";
    if (tipo == "Histórico escolar" || tipo == "Transferência") return "A Lei 9.870/1999 não permite reter documento escolar por mensalidade em atraso.";
    if (tipo == "Segunda via de boleto") return "A cobrança é da educbank: a secretaria só envia o link do portal de faturas.";
    return "";
  }
  T.pedidos = function (r) {
    if (r.seg[0] == "novo" && P.total("pedidos")) return telaNovoP();
    if (r.seg[0] && ped(r.seg[0])) return telaP(ped(r.seg[0]));
    var s = S(); V.pF = r.q.f || V.pF || "abertos"; if (r.q.f) { history.replaceState(null, "", "#/pedidos"); }
    var aprovar = s.pedidos.filter(function (p) { return p.tipo == "Inclusão de autorizado" && p.status == "Aguardando aprovação"; });
    var L = s.pedidos.filter(function (p) { return V.pF == "todos" || (V.pF == "abertos" ? U.pedidoAberto(p) : V.pF == "vencendo" ? U.vencendo(p) : V.pF == "autorizados" ? p.tipo == "Inclusão de autorizado" : !U.pedidoAberto(p)); });
    L.sort(function (a, b) { return U.pedidoAberto(a) && U.pedidoAberto(b) ? (a.prazo < b.prazo ? -1 : 1) : 0; });
    var totP = L.length; V.pN = V.pN || 20; L = L.slice(0, V.pN);
    var rows = L.map(function (p) { var a = P.aluno(p.aluno); return { href: "#/pedidos/" + p.id, cells: ['<a href="#/pedidos/' + p.id + '">' + p.id + "</a>", esc(p.tipo), esc(a.nome) + '<br><span class="nota">' + esc(nomeT(a.turma)) + "</span>", esc(p.solicitante) + '<br><span class="nota">' + esc(p.canal) + "</span>", prazoTxt(p), esc(p.resp), stP(p.status)] }; });
    return ph("Pedidos das famílias", "Pedidos das famílias", "Cada pedido ganha um protocolo, um prazo e uma pessoa responsável. A família acompanha pelo portal.", P.total("pedidos") ? '<a class="bt lj" href="#/pedidos/novo">' + ic("mais") + "Novo pedido</a>" : "") +
      filtros([["abertos", "Em aberto", s.pedidos.filter(U.pedidoAberto).length], ["vencendo", "Vencendo", s.pedidos.filter(U.vencendo).length], ["autorizados", "Autorizados para aprovar", aprovar.length], ["concluidos", "Concluídos"], ["todos", "Todos", s.pedidos.length]], V.pF, "pFiltro", "Situação dos pedidos") +
      '<section class="cx tbx">' + tabela([{ t: "Protocolo", c: "prim" }, { t: "Tipo" }, { t: "Aluno" }, { t: "Pedido por" }, { t: "Prazo" }, { t: "Responsável" }, { t: "Situação" }], rows, "Nenhum pedido com esse filtro.") + (totP > L.length ? '<p class="mais-w">' + DS.botao({ rotulo: "Mostrar mais (" + (totP - L.length) + " restantes)", tipo: "secundario", acao: "pMais" }) + "</p>" : "") + "</section>";
  };
  A.pFiltro = function (b) { V.pF = b.dataset.v; V.pN = 20; P.rerender(true); };
  A.pMais = function () { V.pN = (V.pN || 20) + 20; P.rerender(true); };
  function msgP(p, a) {
    var r = p.solicitante.split(" ")[0];
    if (p.tipo == "Segunda via de boleto") return "Olá, " + r + ". Aqui é a secretaria do Colégio Dom Bosco Vila Matilde. A segunda via do boleto fica no portal de faturas da educbank: https://minhasfaturas.educbank.com.br/ . Protocolo " + p.id + ".";
    if (p.tipo == "Inclusão de autorizado") return "Olá, " + r + ". Aqui é a secretaria do Colégio Dom Bosco Vila Matilde. O pedido de inclusão de " + (p.dados ? p.dados.nome : "autorizado") + " foi " + (p.status == "Recusado" ? "recusado: " + (p.motivoRec || "fale com a secretaria") : "aprovado. A portaria já pode liberar a saída com essa pessoa, com documento") + ". Protocolo " + p.id + ".";
    return "Olá, " + r + ". Aqui é a secretaria do Colégio Dom Bosco Vila Matilde. Sobre o pedido " + p.id + " (" + p.tipo.toLowerCase() + ") de " + P.primeiro(a.nome) + ": " + (p.status == "Pronto para retirar" ? "já está pronto. Você pode retirar na secretaria ou baixar pelo portal da família." : p.status == "Entregue" ? "foi entregue. Obrigada!" : "estamos cuidando e o prazo é " + fdc(p.prazo) + ".");
  }
  function telaP(p) {
    var a = P.aluno(p.aluno), pode = P.total("pedidos"), aut = p.tipo == "Inclusão de autorizado";
    var fl = aut ? ["Aguardando aprovação", p.status == "Recusado" ? "Recusado" : "Aprovado"] : FLUXO_P, i = fl.indexOf(p.status);
    var h = DS.cabecalho({ area: "Pedidos das famílias", titulo: p.id + ": " + p.tipo, sobre: "Aberto em " + fdc(p.aberto) + " por " + p.solicitante + " · " + p.canal, trilha: [{ rotulo: "Pedidos das famílias", href: "#/pedidos" }, { rotulo: p.id }] });
    if (V.chegou == p.id) h += '<div class="alerta ok"><h3>Chegou agora do Portal da Família</h3><p>' + esc(p.solicitante) + " fez este pedido pelo Portal do Aluno e da Família. Ele já tem protocolo, prazo e responsável aqui na secretaria.</p></div>";
    h += '<div class="fluxo">' + fl.map(function (e, k) { return '<span class="' + (k < i ? "feito" : k == i ? "atual" : "") + '">' + e + "</span>"; }).join("") + "</div>";
    if (notaP(p.tipo)) h += '<p class="nota">' + ic("info", "ii") + " " + notaP(p.tipo) + "</p>";
    h += '<div class="grade g2"><section class="cx"><h2>Pedido</h2><dl class="dl"><div><dt>Aluno</dt><dd>' + (p.alunos || [p.aluno]).map(function (id) { var x = P.aluno(id); return esc(x.nome) + " · " + esc(nomeT(x.turma)); }).join("<br>") + "</dd></div><div><dt>Prazo</dt><dd>" + prazoTxt(p) + "</dd></div><div><dt>Responsável</dt><dd>" + esc(p.resp) + "</dd></div><div><dt>Setor</dt><dd>" + (/Reunião|Recurso/.test(p.tipo) ? "Coordenação" : "Secretaria") + "</dd></div><div><dt>Dias para entrega</dt><dd>" + (p.tipo == "Recurso contra resultado" ? "10 dias" : P.plural((TIPOS_P.filter(function (x) { return x[0] == p.tipo; })[0] || [0, 1])[1], "dia útil", "dias úteis")) + "</dd></div><div><dt>Taxa</dt><dd>Sem taxa</dd></div>" + (p.obs ? "<div><dt>Observação</dt><dd>" + esc(p.obs) + "</dd></div>" : "") +
      (aut && p.dados ? "<div><dt>Pessoa</dt><dd>" + esc(p.dados.nome) + " · " + esc(p.dados.par) + "<br>Documento final " + esc(p.dados.doc) + " · vale até " + fdc(p.dados.val) + (p.dados.ret ? "<br>Retira: " + esc(p.dados.ret.toLowerCase()) + (p.dados.veic ? ", " + esc(p.dados.veic) : "") : "") + (p.dados.obs ? "<br>" + esc(p.dados.obs) : "") + "</dd></div>" : "") + "</dl></section>";
    h += '<section class="cx"><h2>Andamento</h2>';
    if (!pode) h += so();
    else if (aut && p.status == "Aguardando aprovação") h += '<div class="form"><p>Confira os dados com a família antes de aprovar.</p>' + U.aoSalvar([esc(p.dados.nome) + " passa a aparecer na lista de quem pode buscar " + (p.alunos || [p.aluno]).map(function (id) { return esc(P.primeiro(P.aluno(id).nome)); }).join(" e "), esc(p.solicitante.split(" ")[0]) + " recebe a confirmação no Portal do Aluno e da Família"]) + '<div class="acoes"><button class="bt ok gr" type="button" data-acao="autAprovar" data-id="' + p.id + '">' + ic("check") + 'Aprovar e incluir na ficha</button><button class="bt dc gr" type="button" data-acao="autRecusar" data-id="' + p.id + '">Recusar</button></div></div>';
    else if (!aut && i < 3) h += '<div class="acoes">' + FLUXO_P.slice(i + 1, i + 2).map(function (e) { return '<button class="bt" type="button" data-acao="pMover" data-id="' + p.id + '" data-v="' + e + '">Marcar como ' + e.toLowerCase() + "</button>"; }).join("") + (p.tipo == "Segunda via de boleto" ? '<a class="bt ln" href="https://minhasfaturas.educbank.com.br/" target="_blank" rel="noopener">' + ic("externo") + "Abrir a educbank</a>" : "") + "</div>" +
      '<div class="campo" style="margin-top:14px"><label for="p-resp">Responsável interno</label>' + sel("resp", B.F.filter(function (f) { return f.setor == "Secretaria" || f.setor == "Coordenação"; }).map(function (f) { return f.nome; }), p.resp, "p-resp", ' data-muda="pResp" data-id="' + p.id + '"') + "</div>";
    h += '<ul class="lista" style="margin-top:12px">' + p.hist.slice().reverse().map(function (x) { return '<li><span class="ic ok">' + ic("check") + '</span><div><div class="t">' + esc(x.st) + '</div><div class="d">' + fdc(x.em) + (x.por ? " · " + esc(x.por) : "") + "</div></div></li>"; }).join("") + "</ul></section></div>";
    if (p.status != "Novo" && p.status != "Aguardando aprovação" || p.tipo == "Segunda via de boleto") h += msgBloco(p.solicitante, msgP(p, a));
    return h;
  }
  A.pMover = function (b) { var p = ped(b.dataset.id); p.status = b.dataset.v; p.hist.push({ st: p.status, em: HOJE, por: P.nomePerfil() }); P.log("Mudou o pedido " + p.id + " para " + p.status); P.salvar(); P.toast("Pedido " + p.id + ": " + p.status.toLowerCase() + "."); P.rerender(true); };
  A.pResp = function (c) { var p = ped(c.dataset.id); p.resp = c.value; p.hist.push({ st: "Passou para " + c.value, em: HOJE, por: P.nomePerfil() }); P.salvar(); P.toast("Responsável trocado."); P.rerender(true); };
  A.autAprovar = function (b) {
    var p = ped(b.dataset.id), s = S();
    (p.alunos || [p.aluno]).forEach(function (id) { (s.autExtra[id] = s.autExtra[id] || []).push({ id: "x" + P.seq(), nome: p.dados.nome, par: p.dados.par, doc: p.dados.doc, val: p.dados.val, ret: p.dados.ret, veic: p.dados.veic, obs: p.dados.obs }); });
    p.status = "Aprovado"; p.hist.push({ st: "Aprovado e incluído na ficha", em: HOJE, por: P.nomePerfil() });
    P.log("Aprovou a inclusão de um autorizado de busca"); P.salvar(); P.toast("Aprovado. " + p.dados.nome + " já aparece na lista da portaria."); P.rerender(true);
  };
  A.autRecusar = function (b) {
    if (!b.dataset.ok) { var pp = ped(b.dataset.id); DS.confirmar({ titulo: "Recusar o autorizado " + pp.dados.nome + "?", texto: "A família recebe a recusa com o motivo e pode pedir de novo.", aoSalvar: ["o pedido fica como Recusado", "a família vê o motivo no Portal do Aluno e da Família", pp.dados.nome + " não entra na lista de quem pode buscar"], confirmar: "Recusar", aoConfirmar: function () { b.dataset.ok = 1; A.autRecusar(b); } }); return; } var p = ped(b.dataset.id); p.status = "Recusado"; p.motivoRec = "faltou conferir o documento com a família. Passe na secretaria com o documento da pessoa"; p.hist.push({ st: "Recusado", em: HOJE, por: P.nomePerfil() }); P.log("Recusou a inclusão de um autorizado de busca"); P.salvar(); P.toast("Pedido recusado. A família vê o motivo no portal."); P.rerender(true); };
  function telaNovoP() {
    return '<a class="lk" href="#/pedidos">Voltar para os pedidos</a>' + ph("Pedidos das famílias", "Novo pedido", "Para o pedido que chegou pelo balcão, telefone ou WhatsApp. O prazo entra sozinho pelo tipo.") +
      '<form class="cx form" data-form="novoP" style="max-width:760px"><div class="busca"><label class="sr" for="np-q">Aluno</label>' + ic("busca") + '<input type="search" id="np-q" data-digita="npBusca" placeholder="Buscar aluno pelo nome" autocomplete="off"></div><div class="res" id="np-res"></div><input type="hidden" name="aluno" id="np-al">' +
      '<fieldset><legend>Tipo</legend>' + opcs("tipo", TIPOS_P.map(function (t) { return t[0]; }), "", ' data-muda="npTipo"') + '</fieldset><p class="nota" id="np-nota"></p>' +
      '<fieldset><legend>Chegou por</legend>' + opcs("canal", ["Balcão", "Telefone", "WhatsApp", "E-mail"], "Balcão") + "</fieldset>" +
      '<div class="campo"><label for="np-o">Observação (opcional)</label><input type="text" id="np-o" name="obs" autocomplete="off"></div>' + U.aoSalvar(["a família recebe o protocolo e o prazo no Portal do Aluno e da Família", "o pedido entra na fila da secretaria, com uma pessoa responsável"]) + '<p class="erro" role="alert"></p><button class="bt lj gr" type="submit">Abrir protocolo</button></form>';
  }
  A.npBusca = function (i) { document.getElementById("np-res").innerHTML = buscar(i.value, 5).map(function (a) { return '<button type="button" class="ra" data-acao="npEsc" data-id="' + a.id + '">' + av(a.nome) + "<div><b>" + esc(a.nome) + "</b><small>" + esc(nomeT(a.turma)) + " · " + esc(P.respPrincipal(a).nome) + "</small></div>" + ic("check") + "</button>"; }).join(""); };
  A.npEsc = function (b) { var a = P.aluno(b.dataset.id); document.getElementById("np-al").value = a.id; document.getElementById("np-q").value = a.nome; document.getElementById("np-res").innerHTML = '<p class="nota">Pedido de ' + esc(P.respPrincipal(a).nome) + " para " + esc(a.nome) + ".</p>"; };
  A.npTipo = function (c) { document.getElementById("np-nota").textContent = notaP(c.value); };
  function prazoDe(tipo, ab) { var t = TIPOS_P.filter(function (x) { return x[0] == tipo; })[0]; return tipo == "Recurso contra resultado" ? DADOS.addDias(ab, 10) : DADOS.addUteis(ab, t ? t[1] : 3); }
  F.novoP = function (f) {
    var e = f.querySelector(".erro"), tipo = radio(f, "tipo"); if (!f.aluno.value) { e.textContent = "Escolha o aluno na busca."; return; } if (!tipo) { e.textContent = "Escolha o tipo."; return; }
    var a = P.aluno(f.aluno.value), id = "P-" + (4300 + P.seq());
    S().pedidos.unshift({ id: id, tipo: tipo, aluno: a.id, solicitante: P.respPrincipal(a).nome, canal: radio(f, "canal"), aberto: HOJE, prazo: prazoDe(tipo, HOJE), resp: P.PERFIS.secretaria.pessoa, status: "Novo", obs: corta(f.obs.value, 200), hist: [{ st: "Novo", em: HOJE, por: P.nomePerfil() }] });
    P.log("Abriu o protocolo " + id); P.salvar(); P.toast("Protocolo " + id + " aberto."); P.ir("#/pedidos/" + id);
  };
  T.chegou = function (r) {
    var s = S(), raw = r.q.d || ""; s.ponte = s.ponte || {};
    if (s.ponte[raw] && ped(s.ponte[raw])) { V.chegou = s.ponte[raw]; return "#/pedidos/" + s.ponte[raw]; }
    var d; try { d = U.b64urlLer(raw); } catch (e) { P.toast("Não deu para ler o que veio do Portal da Família."); return "#/pedidos"; }
    var al = P.aluno(d.alunoId) || (Array.isArray(d.alunos) && P.aluno(d.alunos[0]));
    if (!d || (d.tipo != "autorizado" && d.tipo != "pedido") || !al) { P.toast("O link do Portal da Família está incompleto."); return "#/pedidos"; }
    var alunos = (Array.isArray(d.alunos) ? d.alunos : [al.id]).filter(function (id) { return P.aluno(id); });
    // o Portal da Família manda o protocolo dele ("id"): a família e a secretaria veem o mesmo número, sem duplicar
    var idF = /^P-\d{3,6}$/.test(String(d.id || "")) ? d.id : "";
    if (idF && ped(idF)) { s.ponte[raw] = idF; V.chegou = idF; return "#/pedidos/" + idF; }
    var id = idF || "P-" + (4300 + P.seq()), resp = P.respPrincipal(al).nome, x;
    if (d.tipo == "autorizado") {
      var doc = String(d.documento || d.doc || "").replace(/\D/g, "");
      x = { id: id, tipo: "Inclusão de autorizado", aluno: al.id, alunos: alunos, solicitante: corta(d.quemPediu || resp, 60), canal: "Portal da Família", aberto: HOJE, prazo: DADOS.addUteis(HOJE, 1), resp: P.PERFIS.secretaria.pessoa, status: "Aguardando aprovação", obs: "", dados: { nome: corta(d.nome, 60) || "Nome não informado", par: corta(d.parentesco || d.par, 30) || "Outro", doc: doc.slice(-3) || "000", val: /^\d{4}-\d{2}-\d{2}$/.test(d.validade || "") ? d.validade : "2027-12-31", ret: corta(d.retirada || d.formaRetirada || d.ret, 20), veic: corta(d.veiculo || d.veic, 60), obs: corta(d.observacao || d.obs, 80) }, hist: [{ st: "Pedido pelo Portal da Família", em: HOJE, por: corta(d.quemPediu || resp, 60) }] };
    } else {
      var tp = corta(d.tipoPedido || d.pedido || d.assunto || d.categoria, 40) || "Declaração de matrícula";
      x = { id: id, tipo: tp, aluno: al.id, solicitante: corta(d.quemPediu || resp, 60), canal: "Portal da Família", aberto: HOJE, prazo: prazoDe(tp, HOJE), resp: P.PERFIS.secretaria.pessoa, status: "Novo", obs: corta(d.observacao || d.obs, 200), hist: [{ st: "Pedido pelo Portal da Família", em: HOJE, por: corta(d.quemPediu || resp, 60) }] };
    }
    s.pedidos.unshift(x); s.ponte[raw] = id; V.chegou = id;
    P.log("Recebeu um pedido pelo Portal da Família"); P.salvar();
    setTimeout(function () { P.toast("Chegou agora do Portal da Família: " + x.tipo.toLowerCase() + "."); }, 400);
    return "#/pedidos/" + id;
  };
  P.U.prazoDe = prazoDe; P.U.stP = stP; P.U.notaP = notaP; P.U.stOc = stOc;
})();

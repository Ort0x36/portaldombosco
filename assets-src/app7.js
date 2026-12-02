// Portal Dom Bosco | Equipe: poderes da direção (arquivar aluno e funcionário, excluir com motivo, lixeira, valores)
// e Resultados e metas (site, matrículas, receita, metas e financeiro), tudo com números fictícios da prévia.
(function () {
  "use strict";
  var T = P.TELAS, A = P.ACOES, F = P.FORMS, B = P.B, HOJE = P.HOJE, V = P.V, U = P.U;
  var ic = P.ic, esc = P.esc, st = P.st, fd = P.fd, fdc = P.fdc;
  function S() { return P.S; }
  function primeiro(n) { return String(n).split(" ")[0]; }
  var BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  function reais(v) { return BRL.format(Math.round(v)).replace(/ /g, " "); }
  var ARQUIVO = "Aluno e funcionário são arquivados, não apagados: dados acadêmicos e documentos têm guarda obrigatória. Registros lançados por engano (atraso duplicado, ocorrência registrada errado, interessado de teste) podem ser excluídos, com motivo, e ficam 30 dias na lixeira.";

  // ================= ARQUIVAR ALUNO =================
  var MOTIVOS_AL = { "Transferido": 60, "Desistente": 60, "Concluinte": 0 };
  function fimAcesso(motivo, em) { return motivo == "Concluinte" ? (+em.slice(0, 4) + 1) + "-01-31" : DADOS.addDias(em, MOTIVOS_AL[motivo]); }
  T.alunoStatus = function (a) {
    var x = (S().inativos || {})[a.id];
    if (x) return '<div class="alerta al"><h3>Aluno inativo desde ' + fd(x.em) + " (" + esc(x.motivo.toLowerCase()) + ')</h3><p>O histórico continua guardado. A família e o aluno entram no Portal do Aluno e da Família só para documentos, até ' + fdc(x.ate) + ". Arquivado por " + esc(x.por) + ".</p>" + (P.perfil == "direcao" ? '<div class="acoes"><button class="bt dc" type="button" data-acao="reativarAluno" data-id="' + a.id + '">Reativar o aluno</button></div>' : "") + "</div>";
    return "";
  };
  // EQ7: ação rara e de impacto fica no fim da ficha, numa seção própria, só para a direção
  T.alunoArquivo = function (a) {
    if (P.perfil != "direcao" || (S().inativos || {})[a.id]) return "";
    return '<section class="cx arquivo"><h2>Arquivo</h2><p class="muted" style="margin:4px 0 12px">Para transferência, desistência ou conclusão. O aluno é arquivado, não apagado: o histórico e os documentos ficam guardados.</p><a class="bt ln" href="#/alunos/' + a.id + '/desativar">Desativar aluno</a></section>';
  };
  T.desativarAluno = function (a) {
    if ((S().inativos || {})[a.id]) return '<a class="lk" href="#/alunos/' + a.id + '">Voltar para a ficha</a>' + U.ph("Alunos", "Este aluno já está inativo", "");
    return '<a class="lk" href="#/alunos/' + a.id + '">Voltar para a ficha</a>' + U.ph("Alunos e turmas", "Desativar " + esc(a.nome), esc(U.nomeT(a.turma)) + ". O aluno é arquivado, não apagado.") +
      '<form class="cx form" data-form="desativarAluno" data-id="' + a.id + '" style="max-width:760px"><fieldset><legend>Motivo</legend>' + U.opcs("motivo", ["Transferido", "Desistente", "Concluinte"], "Transferido", ' data-muda="dsResumo" data-id="' + a.id + '"') + '</fieldset><div class="campo"><label for="ds-em">A partir de</label><input type="date" id="ds-em" name="em" value="' + HOJE + '" style="max-width:220px"></div><div class="campo"><label for="ds-o">Observação (opcional)</label><input type="text" id="ds-o" name="obs" placeholder="Ex.: transferido para escola em Guarulhos"></div>' +
      resumoDs(a, "Transferido", HOJE) + '<p class="nota">' + ARQUIVO + '</p><button class="bt pe gr" type="submit">Desativar ' + esc(primeiro(a.nome)) + "</button></form>";
  };
  function resumoDs(a, motivo, em) {
    return U.aoSalvar([esc(primeiro(a.nome)) + " sai da turma, da chamada, da portaria e das buscas; a vaga de 2027 é liberada", "o histórico (frequência, ocorrências, documentos e pedidos) continua guardado", "a família e o aluno passam a entrar só para documentos, até " + fdc(fimAcesso(motivo, em)) + "; depois o acesso se encerra", "dá para reativar se for engano"], "ds-resumo");
  }
  A.dsResumo = function (c) { var f = c.closest("form"), a = P.aluno(f.dataset.id), el = document.getElementById("ds-resumo"); if (el) el.outerHTML = resumoDs(a, c.value, f.em.value || HOJE); };
  F.desativarAluno = function (f) {
    var a = P.aluno(f.dataset.id), m = (f.querySelector("[name=motivo]:checked") || {}).value || "Transferido", em = f.em.value || HOJE, s = S();
    s.inativos[a.id] = { motivo: m, em: em, ate: fimAcesso(m, em), por: (P.contaAtual() || {}).nome || "Direção", obs: String(f.obs.value || "").slice(0, 120) };
    if (s.rematr[a.id]) s.rematr[a.id] = { st: "Não volta", mot: m };
    P.log("Desativou o aluno " + a.nome + " (" + m.toLowerCase() + ")"); P.salvar(); P.toast(a.nome + " foi arquivado. O histórico continua guardado."); P.ir("#/alunos/" + a.id);
  };
  A.reativarAluno = function (b) { var a = P.aluno(b.dataset.id); delete S().inativos[a.id]; P.log("Reativou o aluno " + a.nome); P.salvar(); P.toast(a.nome + " voltou a ficar ativo."); P.rerender(true); };

  // ================= ARQUIVAR FUNCIONÁRIO =================
  T.funcStatus = function (f) {
    if (P.perfil != "direcao") return "";
    var x = (S().funcInativos || {})[f.id], c = P.contas().filter(function (k) { return k.func == f.id; })[0];
    if (x) return '<div class="alerta al"><h3>Funcionário inativo desde ' + fd(x.em) + " (" + esc(x.motivo.toLowerCase()) + ')</h3><p>O cadastro e o histórico ficam guardados.' + (c && P.contaAtiva(c) ? " A conta no portal ainda está ativa." : "") + '</p><div class="acoes">' + (c && P.contaAtiva(c) ? DS.botao({ rotulo: "Encerrar o acesso agora", tipo: "perigo", href: "#/config/contas/" + c.id + "/encerrar" }) : "") + '<button class="bt dc" type="button" data-acao="reativarFunc" data-id="' + f.id + '">Reativar</button></div></div>';
    return '<p><a class="bt dc" href="#/funcionarios/' + f.id + '/desativar">Desativar funcionário</a></p>';
  };
  T.desativarFunc = function (f) {
    var c = P.contas().filter(function (k) { return k.func == f.id && P.contaAtiva(k); })[0];
    return '<a class="lk" href="#/funcionarios/' + f.id + '">Voltar para a ficha</a>' + U.ph("Funcionários", "Desativar " + esc(f.nome), esc(f.cargo) + ". O cadastro é arquivado, não apagado.") +
      '<form class="cx form" data-form="desativarFunc" data-id="' + f.id + '" style="max-width:760px"><fieldset><legend>Motivo</legend>' + U.opcs("motivo", ["Desligamento", "Fim de contrato", "Afastamento longo"], "Desligamento") + '</fieldset>' +
      U.aoSalvar([esc(primeiro(f.nome)) + " sai das escalas e das listas de substituição", "documentos, ausências e o que fez no portal ficam guardados", c ? "a conta no portal é encerrada em seguida, com a passagem das pendências" : "não tem conta no portal"]) +
      '<p class="nota">' + ARQUIVO + '</p><button class="bt pe gr" type="submit">Desativar ' + esc(primeiro(f.nome)) + "</button></form>";
  };
  F.desativarFunc = function (f) {
    var fu = P.func(f.dataset.id), m = (f.querySelector("[name=motivo]:checked") || {}).value || "Desligamento", c = P.contas().filter(function (k) { return k.func == fu.id && P.contaAtiva(k); })[0];
    S().funcInativos[fu.id] = { motivo: m, em: HOJE, por: (P.contaAtual() || {}).nome || "Direção" };
    P.log("Desativou o funcionário " + fu.nome); P.salvar();
    if (c) { P.toast(fu.nome + " foi desativado. Agora encerre o acesso dele ao portal."); P.ir("#/config/contas/" + c.id + "/encerrar"); return; }
    P.toast(fu.nome + " foi desativado."); P.ir("#/funcionarios/" + fu.id);
  };
  A.reativarFunc = function (b) { var fu = P.func(b.dataset.id); delete S().funcInativos[fu.id]; P.log("Reativou o funcionário " + fu.nome); P.salvar(); P.toast(fu.nome + " voltou a ficar ativo."); P.rerender(true); };

  // ================= EXCLUIR COM MOTIVO + LIXEIRA =================
  var COL = {
    atrasos: { nome: "Atraso", rot: function (x) { var a = P.aluno(x.aluno); return "Atraso de " + a.nome + " às " + x.hora; }, volta: "#/portaria/hoje" },
    visitantes: { nome: "Visitante", rot: function (x) { return "Visitante " + x.nome + " (" + x.motivo.toLowerCase() + ")"; }, volta: "#/portaria/hoje" },
    ocorrencias: { nome: "Ocorrência", rot: function (x) { return "Ocorrência " + x.id + " (" + x.tipo.toLowerCase() + ")"; }, volta: "#/ocorrencias" },
    leads: { nome: "Interessado", rot: function (x) { return "Interessado " + x.resp + " (" + x.origem + ")"; }, volta: "#/matriculas" }
  };
  function achar(col, id) { return (S()[col] || []).filter(function (x) { return x.id == id; })[0]; }
  A.excluirAbrir = function (b) {
    var col = b.dataset.col, x = achar(col, b.dataset.id); if (!x) return;
    var el = document.getElementById("dlg");
    el.innerHTML = '<div class="acoes-top"><h2 id="dlg-t">Excluir registro</h2><button class="bt dc g-x" type="button" data-acao="fecharCamadas" aria-label="Fechar">' + ic("x") + '</button></div><p style="margin-bottom:10px"><b>' + esc(COL[col].rot(x)) + '</b></p><p class="nota" style="margin-bottom:12px">' + ARQUIVO + "</p>" +
      '<form class="form" data-form="excluir" data-col="' + col + '" data-id="' + x.id + '"><div class="campo"><label for="ex-m">Motivo (obrigatório)</label><textarea id="ex-m" name="motivo" style="min-height:80px" placeholder="Ex.: atraso registrado duas vezes"></textarea></div>' +
      U.aoSalvar(["o registro sai das telas e vai para a lixeira por 30 dias", "dá para desfazer em Configurações e LGPD, Lixeira", "fica registrado quem excluiu, quando e o motivo"]) +
      '<p class="erro" role="alert"></p><div class="acoes"><button class="bt pe" type="submit">Excluir</button><button class="bt dc" type="button" data-acao="fecharCamadas">Cancelar</button></div></form>';
    U.abrirCamada(el); el.querySelector("textarea").focus();
  };
  F.excluir = function (f) {
    var col = f.dataset.col, x = achar(col, f.dataset.id), e = f.querySelector(".erro"), m = String(f.motivo.value || "").trim();
    if (m.length < 4) { e.textContent = "Escreva o motivo da exclusão."; f.motivo.focus(); return; }
    var s = S(); s[col] = s[col].filter(function (y) { return y !== x; });
    if (col == "atrasos") s.atrasosMes[x.aluno] = Math.max(0, (s.atrasosMes[x.aluno] || 1) - 1);
    s.lixeira.unshift({ id: "lx" + P.seq(), col: col, rot: COL[col].rot(x), item: x, motivo: m.slice(0, 200), por: (P.contaAtual() || {}).nome || "Direção", em: HOJE, hora: P.agora(), expira: DADOS.addDias(HOJE, 30) });
    P.log("Excluiu um registro: " + COL[col].rot(x)); P.salvar();
    U.fecharCamadas(true);
    P.toast("Excluído. Fica 30 dias na lixeira, em Configurações e LGPD."); P.ir(COL[col].volta);
  };
  T.cfgLixeira = function () {
    var L = S().lixeira || [];
    return '<p class="nota">' + ARQUIVO + "</p>" + '<section class="cx tbx">' + U.tabela([{ t: "Registro", c: "prim" }, { t: "Excluído por" }, { t: "Motivo" }, { t: "Apaga de vez em" }, { t: "Ação" }], L.map(function (x) {
      return { cells: ["<b>" + esc(x.rot) + "</b>", esc(x.por) + '<br><span class="nota">' + fd(x.em) + " às " + esc(x.hora) + "</span>", esc(x.motivo), fdc(x.expira) + " (" + P.difDias(x.expira) + " dias)", '<button class="bt dc" type="button" data-acao="desfazerLx" data-id="' + x.id + '">Desfazer</button>'] };
    }), "A lixeira está vazia.") + "</section>";
  };
  A.desfazerLx = function (b) {
    var s = S(), x = s.lixeira.filter(function (y) { return y.id == b.dataset.id; })[0]; if (!x) return;
    s[x.col].unshift(x.item); if (x.col == "atrasos") s.atrasosMes[x.item.aluno] = (s.atrasosMes[x.item.aluno] || 0) + 1;
    s.lixeira = s.lixeira.filter(function (y) { return y !== x; });
    P.log("Desfez a exclusão: " + x.rot); P.salvar(); P.toast("Restaurado: " + x.rot + "."); P.rerender(true);
  };

  // ================= VALORES (mensalidades fictícias) =================
  T.cfgValores = function () {
    var v = S().valores;
    return '<div class="alerta al"><h3>Valores fictícios da prévia</h3><p>Na versão real, a direção preenche as mensalidades de 2027 (ou o portal lê da educbank). Elas servem para calcular a receita contratada e a receita em risco em Resultados e metas.</p></div>' +
      '<form class="cx form" data-form="valores" style="max-width:640px"><h2>Mensalidade de 2027 por segmento</h2>' + Object.keys(B.SEG).map(function (k) { return '<div class="campo"><label for="vl-' + k + '">' + esc(B.SEG[k]) + '</label><input type="number" id="vl-' + k + '" name="' + k + '" min="0" step="10" value="' + v[k] + '" style="max-width:200px"></div>'; }).join("") + '<button class="bt gr" type="submit">Salvar valores</button></form>';
  };
  F.valores = function (f) { var v = S().valores; Object.keys(B.SEG).forEach(function (k) { var n = +f[k].value; if (n >= 0) v[k] = n; }); P.log("Alterou os valores das mensalidades"); P.salvar(); P.toast("Valores salvos. Resultados e metas já usam os novos números."); P.rerender(true); };

  // ================= RESULTADOS E METAS =================
  var ETAPAS = DADOS.ETAPAS;
  function segDaSerie(serie) { var s = B.SERIES.filter(function (x) { return x[0] == serie; })[0]; return s ? s[1] : null; }
  function somaDias(de, ate) { return S().site.dias.slice(60 - ate, 60 - de).reduce(function (s, x) { return s + x.v; }, 0); } // de/ate: dias atrás (0 = hoje)
  function contaEntre(lista, f, d0, d1) { return lista.filter(function (x) { var d = f(x); return d && P.difDias(d) <= -d0 && P.difDias(d) > -d1 - 1; }).length; }
  function seta(sobe) { return '<svg class="seta ' + (sobe ? "sobe" : "desce") + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (sobe ? "M12 5l7 9h-14z" : "M12 19l7-9h-14z") + '"/></svg>'; }
  function comp(atual, antes, rot, porque) {
    var dif = atual - antes, sobe = dif >= 0, pct = antes ? Math.round(Math.abs(dif) / antes * 100) : 0;
    return '<div class="kpi ' + (sobe ? "ok" : "al") + '"><span class="v" data-conta="' + atual + '">' + atual + '</span><span class="r">' + esc(rot) + '</span><small class="cmp">' + seta(sobe) + (dif == 0 ? "igual à semana anterior" : (sobe ? "+" : "") + dif + " (" + pct + "%) contra a semana anterior") + "</small>" + (porque ? "<small>" + esc(porque) + "</small>" : "") + "</div>";
  }
  function calc() {
    var s = S(), v = s.valores, conf = 0, pend = 0, nao = 0, porSerieNao = {}, recConf = 0, recPend = 0, recNao = 0;
    B.A.forEach(function (a) {
      var r = s.rematr[a.id], t = P.turmaDe(a), m = v[t.seg] * 12; if (!r) return;
      if (r.st == "Confirmada") { conf++; recConf += m; } else if (r.st == "Pendente") { pend++; recPend += m; } else { nao++; recNao += m; porSerieNao[t.serie] = (porSerieNao[t.serie] || 0) + 1; }
    });
    var novos = 0, recNovos = 0;
    s.leads.forEach(function (l) { var i = ETAPAS.indexOf(l.etapa); if (i == 6) l.filhos.forEach(function (f) { var g = segDaSerie(f.serie); novos++; if (g) recNovos += v[g] * 12; }); });
    var transf = s.pedidos.filter(function (p) { return p.tipo == "Transferência" && U.pedidoAberto(p); }), recTransf = 0;
    transf.forEach(function (p) { var a = P.aluno(p.aluno); recTransf += v[P.turmaDe(a).seg] * 12; });
    var topNao = Object.keys(porSerieNao).sort(function (x, y) { return porSerieNao[y] - porSerieNao[x]; })[0];
    var matHist = []; s.leads.forEach(function (l) { l.hist.forEach(function (h) { if (h.etapa == "Matriculado" && h.em <= HOJE) matHist.push(h.em); }); });
    var remHist = []; Object.keys(s.rematr).forEach(function (id) { if (s.rematr[id].st == "Confirmada" && s.rematr[id].em) remHist.push(s.rematr[id].em); });
    return { conf: conf, pend: pend, nao: nao, elegiveis: conf + pend + nao, recConf: recConf, recNovos: recNovos, recPend: recPend, recNao: recNao, novos: novos, transf: transf.length, recTransf: recTransf, topNao: topNao, nTopNao: topNao ? porSerieNao[topNao] : 0, matHist: matHist, remHist: remHist };
  }
  function previsoes(c) {
    var s = S(), m = s.metas, hoje = new Date(HOJE + "T12:00:00Z"), dim = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() + 1, 0)).getUTCDate();
    var mes = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"][hoje.getUTCMonth()];
    var mat30 = c.matHist.filter(function (d) { return P.difDias(d) > -30; }).length, noMes = c.matHist.filter(function (d) { return d.slice(0, 7) == HOJE.slice(0, 7); }).length;
    var dia = hoje.getUTCDate(), prevMat = noMes + Math.round(mat30 / 30 * (dim - dia + 1)), pctMat = m.matriculasMes ? Math.round(prevMat / m.matriculasMes * 100) : 100;
    var rem14 = c.remHist.filter(function (d) { return P.difDias(d) > -14; }).length, diasAte = Math.max(0, P.difDias(m.rematAte)), alvo = Math.ceil(c.elegiveis * m.rematPct / 100);
    var prevRem = Math.min(c.conf + c.pend, c.conf + Math.round(rem14 / 14 * diasAte)), pctRem = alvo ? Math.round(prevRem / alvo * 100) : 100;
    var ag = []; s.leads.forEach(function (l) { l.hist.forEach(function (h) { if (h.etapa == "Visita agendada" && h.em <= HOJE) ag.push(h.em); }); });
    var visHoje = ag.filter(function (d) { return d == HOJE; }).length, ini5 = DADOS.subUteis(HOJE, 5), vis5 = ag.filter(function (d) { return d >= ini5 && d < HOJE; }).length, media5 = Math.round(vis5 / 5 * 10) / 10;
    return { media5: media5, mes: mes, dim: dim, noMes: noMes, prevMat: prevMat, pctMat: pctMat, alvoRem: alvo, prevRem: prevRem, pctRem: pctRem, visHoje: visHoje, diasAte: diasAte };
  }
  U.alertasMetas = function () {
    if (P.perfil != "direcao") return [];
    var c = calc(), p = previsoes(c), L = [];
    if (p.pctMat < 100) L.push(["al", "painel", "Meta de matrículas de " + p.mes + ": no ritmo atual fecha em " + p.pctMat + "%", "Previsão de " + p.prevMat + " de " + S().metas.matriculasMes + ". Veja em Resultados e metas.", "#/resultados/metas"]);
    if (p.pctRem < 100) L.push(["al", "painel", "Rematrícula até " + fd(S().metas.rematAte) + ": no ritmo atual chega a " + p.pctRem + "% da meta", c.pend + " famílias ainda não confirmaram.", "#/resultados/metas"]);
    return L;
  };
  function graficoVisitas() {
    var d = S().site.dias.slice(30), max = Math.max.apply(null, d.map(function (x) { return x.v; })), W = 600, H = 170, bw = W / d.length;
    var barras = d.map(function (x, i) { var h = Math.round((x.v / max) * (H - 30)); return '<rect class="' + (i == d.length - 1 ? "gr-h" : "gr-b") + '" x="' + (i * bw + 2).toFixed(1) + '" y="' + (H - 20 - h) + '" width="' + (bw - 4).toFixed(1) + '" height="' + h + '" rx="3"><title>' + fd(x.d) + ": " + x.v + " visitas</title></rect>"; }).join("");
    var rot = [0, 10, 20, 29].map(function (i) { var an = i == 0 ? "start" : i == 29 ? "end" : "middle", x = i == 0 ? 2 : i == 29 ? W - 2 : i * bw + bw / 2; return '<text class="gr-t" x="' + x.toFixed(1) + '" y="' + (H - 4) + '" text-anchor="' + an + '">' + fd(d[i].d) + "</text>"; }).join("");
    return '<svg class="graf" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Visitas ao site por dia nos últimos 30 dias: de ' + Math.min.apply(null, d.map(function (x) { return x.v; })) + " a " + max + ' por dia; hoje ' + d[d.length - 1].v + '.">' + '<line class="gr-l" x1="0" y1="' + (H - 20) + '" x2="' + W + '" y2="' + (H - 20) + '"/>' + barras + rot + "</svg>";
  }
  function aviso() { return '<div class="alerta al"><h3>Valores fictícios da prévia</h3><p>Na versão real, as visitas vêm do site da escola e os números de cobrança vêm da educbank, pela integração.</p></div>'; }
  T.resultados = function (r) {
    var sub = r.seg[0] || "";
    var h = U.ph("Resultados e metas", "Resultados e metas", "Site, matrículas, receita e metas, num lugar só. Só a direção vê esta tela.") + U.abas([["resultados", "Site e captação"], ["resultados/receita", "Matrículas e receita"], ["resultados/metas", "Metas"], ["resultados/financeiro", "Financeiro"]], "resultados" + (sub ? "/" + sub : "")) + aviso();
    if (sub == "receita") return h + telaReceita();
    if (sub == "metas") return h + telaMetas();
    if (sub == "financeiro") return h + telaFinanceiro();
    return h + telaSite();
  };
  function telaSite() {
    var s = S(), hoje = s.site.dias[59].v, sem = somaDias(0, 6), semAnt = somaDias(7, 13), mes = somaDias(0, 29), mesAnt = somaDias(30, 59);
    var pedidos = s.leads.filter(function (l) { return l.origem == "Site" && P.difDias(l.criado) > -30; }).length, pedSem = contaEntre(s.leads.filter(function (l) { return l.origem == "Site"; }), function (l) { return l.criado; }, 0, 6), pedSemAnt = contaEntre(s.leads.filter(function (l) { return l.origem == "Site"; }), function (l) { return l.criado; }, 7, 13);
    var inter = 0, mats = 0;
    var anuncio = s.leads.filter(function (l) { return l.etapa == "Matriculado" && (l.origem == "Google" || l.origem == "Instagram"); }).length;
    var h = '<div class="kpis"><div class="kpi"><span class="v" data-conta="' + hoje + '">' + hoje + '</span><span class="r">Visitas hoje</span><small>no site de matrículas</small></div>' + comp(sem, semAnt, "Visitas na semana", "") + '<div class="kpi ' + (mes >= mesAnt ? "ok" : "al") + '"><span class="v" data-conta="' + mes + '">' + mes + '</span><span class="r">Visitas no mês</span><small class="cmp">' + seta(mes >= mesAnt) + Math.round(Math.abs(mes - mesAnt) / mesAnt * 100) + "% " + (mes >= mesAnt ? "acima" : "abaixo") + " dos 30 dias anteriores</small></div>" + comp(pedSem, pedSemAnt, "Pedidos de visita pelo site na semana", "") + "</div>";
    h += '<div class="grade g32"><section class="cx"><div class="cx-h"><h2>Visitas por dia</h2><span class="muted">últimos 30 dias</span></div>' + graficoVisitas() + '<p class="nota">Fim de semana tem menos visitas. A barra laranja é hoje.</p></section>' +
      '<section class="cx"><h2>De onde vieram</h2><div class="barras">' + s.site.origens.map(function (o) { return U.bar(esc(o[0]), o[1], 100, o[1] + "%"); }).join("") + "</div></section></div>";
    var sl = s.leads.filter(function (l) { return l.origem == "Site" && P.difDias(l.criado) > -60; }), ix = function (l) { return ETAPAS.indexOf(l.etapa); };
    var etp = [["Pedidos de visita pelo site", sl.length], ["Fizeram a visita", sl.filter(function (l) { return ix(l) >= 2; }).length], ["Pré-matrícula ou depois", sl.filter(function (l) { return ix(l) >= 3; }).length], ["Matriculados", sl.filter(function (l) { return ix(l) == 6; }).length]];
    h += '<div class="grade g2"><section class="cx"><div class="cx-h"><h2>Do site até a matrícula</h2><span class="muted">últimos 60 dias</span></div><div class="funil-v">' + etp.map(function (x, i) { var p = etp[0][1] ? Math.max(6, Math.round(x[1] / etp[0][1] * 100)) : 6; return '<div class="fv" style="--p:' + p + '%"><span>' + x[0] + (i && etp[i - 1][1] ? " · " + Math.round(x[1] / etp[i - 1][1] * 100) + "% da etapa anterior" : "") + '</span><b>' + x[1] + "</b></div>"; }).join("") + '</div><p class="nota" style="margin-top:10px">Taxa de visita para pedido no mês: ' + (Math.round(pedidos / mes * 1000) / 10).toString().replace(".", ",") + "% (" + pedidos + " pedidos em " + mes + " visitas).</p></section>" +
      '<section class="cx"><h2>Anúncios</h2><dl class="dl"><div><dt>Gasto no mês</dt><dd>' + reais(s.site.anuncio.gasto) + " (" + esc(s.site.anuncio.canal) + ")</dd></div><div><dt>Matrículas vindas de anúncio</dt><dd>" + anuncio + "</dd></div><div><dt>Custo por matrícula</dt><dd>" + (anuncio ? reais(s.site.anuncio.gasto / anuncio) : "sem matrícula de anúncio ainda") + "</dd></div></dl></section></div>";
    return h;
  }
  function telaReceita() {
    var s = S(), c = calc(), m = s.metas, totConf = c.recConf + c.recNovos, risco = c.recPend + c.recTransf + c.recNao;
    var remSem = contaEntre(c.remHist, function (d) { return d; }, 0, 6), remSemAnt = contaEntre(c.remHist, function (d) { return d; }, 7, 13);
    var matSem = contaEntre(c.matHist, function (d) { return d; }, 0, 6), matSemAnt = contaEntre(c.matHist, function (d) { return d; }, 7, 13);
    var h = '<div class="kpis">' + '<div class="kpi ok"><span class="v rs">' + reais(totConf) + '</span><span class="r">Receita anual contratada para 2027</span><small>' + c.conf + " rematrículas e " + c.novos + " matrículas novas, pela mensalidade de cada segmento</small></div>" +
      '<div class="kpi pe"><span class="v rs">' + reais(risco) + '</span><span class="r">Receita em risco</span><small>rematrículas pendentes, transferências pedidas e desistências</small></div>' +
      comp(remSem, remSemAnt, "Rematrículas confirmadas na semana", c.pend + " ainda pendentes") + comp(matSem, matSemAnt, "Matrículas novas na semana", "") + "</div>";
    h += '<div class="grade g2"><section class="cx"><h2>Matrículas e rematrículas de 2027</h2><div class="barras">' + U.bar("Matrículas novas", c.novos, m.matriculas2027, c.novos + " de " + m.matriculas2027) + U.bar("Rematrículas", c.conf, c.elegiveis, c.conf + " de " + c.elegiveis) + '</div><p class="nota" style="margin-top:10px">Meta de rematrícula: ' + m.rematPct + "% até " + fdc(m.rematAte) + ". Meta de matrículas novas: " + m.matriculas2027 + ".</p></section>" +
      '<section class="cx"><h2>De onde vem o risco</h2><ul class="lista">' +
      '<li><span class="ic al">' + ic("relogio") + '</span><div><div class="t">' + reais(c.recPend) + " em rematrículas pendentes</div><div class=\"d\">" + c.pend + ' famílias ainda não confirmaram. <a href="#/matriculas/rematricula" style="color:var(--marinho);font-weight:700;display:inline-flex;align-items:center;min-height:44px">Ver quem falta</a></div></div></li>' +
      '<li><span class="ic pe">' + ic("saida") + '</span><div><div class="t">' + reais(c.recTransf) + " em transferências pedidas</div><div class=\"d\">" + P.plural(c.transf, "pedido de transferência em aberto", "pedidos de transferência em aberto") + "</div></div></li>" +
      '<li><span class="ic pe">' + ic("alerta") + '</span><div><div class="t">' + reais(c.recNao) + " em desistências</div><div class=\"d\">" + P.plural(c.nao, "família não volta", "famílias não voltam") + (c.topNao ? "; a maior parte no " + esc(c.topNao) + " (" + c.nTopNao + ")" : "") + ".</div></div></li></ul></section></div>";
    return h;
  }
  function telaMetas() {
    var s = S(), m = s.metas, c = calc(), p = previsoes(c);
    function meta(rot, atual, alvo, prev, pct, detalhe) {
      return '<section class="cx"><div class="cx-h"><h2>' + rot + "</h2>" + st(pct >= 100 ? "No ritmo" : "Abaixo do ritmo", pct >= 100 ? "ok" : "al") + '</div><div class="barras">' + U.bar("Agora", atual, alvo, atual + " de " + alvo) + U.bar("Previsão", prev, alvo, pct + "% da meta") + '</div><p class="nota" style="margin-top:10px">' + detalhe + "</p></section>";
    }
    function metaDia() {
      var pct = m.visitasDia ? Math.round(p.media5 / m.visitasDia * 100) : 100, mv = String(p.media5).replace(".", ",");
      return '<section class="cx"><div class="cx-h"><h2>Visitas agendadas por dia</h2>' + st(pct >= 100 ? "No ritmo" : "Abaixo do ritmo", pct >= 100 ? "ok" : "al") + '</div><div class="barras">' + U.bar("Hoje", p.visHoje, m.visitasDia, p.visHoje + " de " + m.visitasDia) + U.bar("Média da semana", p.media5, m.visitasDia, mv + " por dia") + '</div><p class="nota" style="margin-top:10px">Meta diária: ' + m.visitasDia + " visitas agendadas. Nos últimos 5 dias úteis, a média foi " + mv + " por dia (" + pct + "% da meta).</p></section>";
    }
    var h = '<div class="grade g2">' +
      metaDia() +
      meta("Matrículas em " + p.mes, p.noMes, m.matriculasMes, p.prevMat, p.pctMat, "No ritmo dos últimos 30 dias, a meta de " + p.mes + " fecha em " + p.pctMat + "%.") +
      meta("Rematrícula até " + fd(m.rematAte), c.conf, p.alvoRem, p.prevRem, p.pctRem, "Meta: " + m.rematPct + "% das famílias. Faltam " + p.diasAte + " dias; no ritmo das últimas duas semanas, chega a " + p.pctRem + "% da meta.") +
      "</div>";
    h += '<form class="cx form" data-form="metas" style="max-width:760px"><h2>Ajustar as metas</h2><div class="linha2"><div class="campo"><label for="mt-v">Visitas agendadas por dia</label><input type="number" id="mt-v" name="visitasDia" min="0" value="' + m.visitasDia + '"></div><div class="campo"><label for="mt-m">Matrículas novas no mês</label><input type="number" id="mt-m" name="matriculasMes" min="0" value="' + m.matriculasMes + '"></div></div><div class="linha2"><div class="campo"><label for="mt-t">Matrículas novas para 2027</label><input type="number" id="mt-t" name="matriculas2027" min="0" value="' + m.matriculas2027 + '"></div><div class="campo"><label for="mt-p">Rematrícula (% das famílias)</label><input type="number" id="mt-p" name="rematPct" min="0" max="100" value="' + m.rematPct + '"></div></div><div class="campo"><label for="mt-d">Rematrícula até</label><input type="date" id="mt-d" name="rematAte" value="' + m.rematAte + '" style="max-width:220px"></div><button class="bt gr" type="submit">Salvar metas</button><p class="nota">Quando uma meta fica abaixo do ritmo, o aviso aparece no Painel, em Precisa de você hoje.</p></form>';
    return h;
  }
  F.metas = function (f) { var m = S().metas; ["visitasDia", "matriculasMes", "matriculas2027", "rematPct"].forEach(function (k) { var n = +f[k].value; if (n >= 0) m[k] = n; }); if (f.rematAte.value) m.rematAte = f.rematAte.value; P.log("Alterou as metas"); P.salvar(); P.toast("Metas salvas."); P.rerender(true); };
  function telaFinanceiro() {
    var v = S().valores, mensal = B.A.filter(P.ativo).reduce(function (s, a) { return s + v[P.turmaDe(a).seg]; }, 0);
    var atrasoFam = Math.round(B.A.length * .04), venc = HOJE.slice(0, 8) + "10";
    return '<div class="kpis"><div class="kpi ok"><span class="v rs">' + reais(mensal) + '</span><span class="r">Recebido em novembro</span><small>mês fechado, pela educbank</small></div><div class="kpi"><span class="v rs">' + reais(mensal) + '</span><span class="r">A receber em dezembro</span><small>vencimento em ' + fd(venc) + '</small></div><div class="kpi al"><span class="v">' + atrasoFam + '</span><span class="r">Famílias com boleto em atraso</span><small>a negociação é feita pela educbank</small></div></div>' +
      '<section class="cx"><h2>A cobrança continua na educbank</h2><p>Boletos, Pix, segunda via, negociação e a garantia das mensalidades ficam na educbank, conforme o contrato da escola com ela. O portal só mostra este resumo pela integração e leva a família para "Minhas Faturas".</p><p class="nota" style="margin-top:10px">Na prévia, os números são calculados com as mensalidades fictícias de Configurações e LGPD, Valores.</p></section>';
  }
})();

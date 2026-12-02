// Portal Dom Bosco | Equipe: cadastro de aluno (pedido do Wendel: "e quando entra aluno novo?").
// Dois caminhos: "Concluir matrícula" no fim do funil (o interessado vira aluno de 2027) e "Cadastrar aluno" direto
// (transferência no meio do ano ou quem chega no balcão). Só direção e secretaria; rascunho guardado; prévia no localStorage.
(function () {
  "use strict";
  var T = P.TELAS, A = P.ACOES, F = P.FORMS, B = P.B, HOJE = P.HOJE, V = P.V, U = P.U;
  var esc = P.esc;
  function S() { return P.S; }
  var KR = "pdb-rascunho-aluno";
  var DOCS = ["Certidão de nascimento", "CPF do aluno", "RG e CPF dos responsáveis", "Comprovante de residência", "Carteira de vacinação", "Histórico ou declaração de transferência", "Contrato assinado"];
  var MENINAS = DADOS.NOMES.MENINAS;
  function pode() { return P.perfil == "direcao" || P.perfil == "secretaria"; }
  // alunos criados na prévia entram na base ao carregar (Restaurar a prévia recarrega e some com eles)
  (S().alunosNovos || []).forEach(P.addAluno);

  function ocupacao(t, futuro) {
    if (futuro) { var v = U.vagas27 ? U.vagas27()[t.id] : null; var n = v ? v.rem + v.novos + v.res : 0; return { n: n, cap: t.cap }; }
    return { n: B.A.filter(function (a) { return a.turma == t.id && P.ativo(a); }).length, cap: t.cap };
  }
  function opcoesTurma(serie, per, futuro, sel) {
    var L = B.T.filter(function (t) { return !serie || t.serie == serie; });
    if (per && L.some(function (t) { return t.per == per; })) L.sort(function (a, b) { return (a.per == per ? 0 : 1) - (b.per == per ? 0 : 1); });
    return L.map(function (t) { var o = ocupacao(t, futuro), vg = o.cap - o.n; return [t.id, t.nome + " · " + (vg > 0 ? P.plural(vg, "vaga", "vagas") : "lotada")]; });
  }
  function novoMat() { var m = 0; B.A.forEach(function (a) { m = Math.max(m, +a.mat || 0); }); return String(m + 1); }
  function rascunho() { try { return JSON.parse(sessionStorage.getItem(KR) || "{}"); } catch (e) { return {}; } }

  function formAluno(o) {
    var r = o.rasc || {}, v = function (k, d) { return r[k] != null ? r[k] : (d || ""); };
    var fut = !!o.lead, sec = function (t, corpo) { return '<fieldset class="cx form-sec"><legend>' + t + "</legend>" + corpo + "</fieldset>"; };
    return '<form class="form-aluno" data-form="novoAluno" data-lead="' + (o.lead ? o.lead.id : "") + '" data-filho="' + (o.filho || 0) + '" novalidate>' +
      sec("Dados pessoais", '<div class="linha2">' + DS.campo({ id: "na-nome", nome: "nome", rotulo: "Nome completo do aluno", valor: v("nome", o.nome) }) + DS.campo({ id: "na-nasc", nome: "nasc", rotulo: "Data de nascimento", tipo: "data", valor: v("nasc", o.nasc) }) + "</div>" + DS.campo({ id: "na-cpf", nome: "cpf", rotulo: "CPF do aluno", opcional: true, mascara: "cpf", valor: v("cpf") })) +
      sec("Dados escolares", DS.campo({ id: "na-turma", nome: "turma", rotulo: fut ? "Turma de 2027" : "Turma", tipo: "select", opcoes: [["", "Escolha a turma"]].concat(opcoesTurma(o.serie, o.per, fut)), valor: v("turma"), ajuda: fut ? "Vagas de 2027: rematrículas confirmadas, matrículas novas e reservas, contra a capacidade." : "Vagas de hoje, contra a capacidade da turma." }) + (fut ? "" : DS.campo({ id: "na-ini", nome: "inicio", rotulo: "Começa em", tipo: "data", valor: v("inicio", HOJE) }))) +
      sec("Responsáveis", '<div class="linha2">' + DS.campo({ id: "na-r1", nome: "r1", rotulo: "Responsável principal", valor: v("r1", o.resp) }) + DS.campo({ id: "na-r1p", nome: "r1p", rotulo: "Parentesco", tipo: "select", opcoes: ["Mãe", "Pai", "Avó", "Avô", "Tia", "Tio", "Responsável legal"], valor: v("r1p", "Mãe") }) + "</div>" +
        '<div class="linha2">' + DS.campo({ id: "na-r1c", nome: "r1c", rotulo: "CPF do responsável", mascara: "cpf", valor: v("r1c"), ajuda: "É o login dele no Portal do Aluno e da Família." }) + DS.campo({ id: "na-r1t", nome: "r1t", rotulo: "Celular com DDD", mascara: "telefone", valor: v("r1t", o.tel) }) + "</div>" +
        '<div class="linha2">' + DS.campo({ id: "na-r2", nome: "r2", rotulo: "Segundo responsável", opcional: true, valor: v("r2") }) + DS.campo({ id: "na-r2t", nome: "r2t", rotulo: "Celular do segundo responsável", opcional: true, mascara: "telefone", valor: v("r2t") }) + "</div>" +
        DS.opcoes({ nome: "fin", legenda: "Quem assina o contrato", itens: [["1", "Responsável principal"], ["2", "Segundo responsável"]], valor: v("fin", "1") })) +
      sec("Saúde e autorizações", '<div class="linha2">' + DS.campo({ id: "na-al", nome: "alergias", rotulo: "Alergias", opcional: true, valor: v("alergias"), ajuda: "Separe por vírgula." }) + DS.campo({ id: "na-med", nome: "med", rotulo: "Medicação de uso contínuo", opcional: true, valor: v("med") }) + "</div>" +
        DS.opcoes({ nome: "sozinho", legenda: "Pode sair sozinho(a)?", itens: [["nao", "Não"], ["sim", "Sim, com autorização escrita"]], valor: v("sozinho", "nao") }) +
        DS.opcoes({ nome: "img", legenda: "Uso de imagem", itens: [["sim", "Autoriza"], ["nao", "Não autoriza"]], valor: v("img", "nao") }) +
        '<p class="nota">Autorizados de busca: dá para incluir depois, na ficha do aluno, ou a família pede pelo Portal do Aluno e da Família.</p>') +
      sec("Documentos entregues", DS.opcoes({ nome: "docs", legenda: "Marque o que a família já entregou", multiplo: true, itens: DOCS, valor: r.docs || [] })) +
      '<div id="na-resumo">' + resumo(o) + "</div>" +
      DS.botao({ rotulo: fut ? "Concluir a matrícula" : "Cadastrar aluno", tipo: "primario", grande: true, submit: true }) + "</form>";
  }
  function resumo(o) {
    return DS.aoSalvar(["o aluno entra em Alunos e turmas com matrícula " + novoMat() + " e o selo Novo", o.lead ? "o interessado vai para Matriculado no funil, com o aluno ligado no histórico" : "ele entra na ocupação da turma e nos números do Painel", "o responsável principal passa a entrar no Portal do Aluno e da Família com o CPF cadastrado (na prévia, simulado)"]);
  }

  // ---------- telas ----------
  T.novoAluno = function () {
    if (!pode()) return DS.cabecalho({ area: "Alunos e turmas", titulo: "Cadastrar aluno" }) + DS.vazio({ tom: "bloqueio", titulo: "O cadastro de aluno é da secretaria e da direção", texto: "Seu perfil consulta os alunos, mas não cadastra.", acao: DS.botao({ rotulo: "Ver os alunos", tipo: "secundario", href: "#/alunos" }) });
    var r = rascunho(); r = r.tipo == "direto" ? r : {};
    return DS.cabecalho({ area: "Alunos e turmas", titulo: "Cadastrar aluno", voltar: { href: "#/alunos", rotulo: "Voltar para os alunos" }, sobre: "Para transferência no meio do ano ou quem chega no balcão. Quem vem pelo funil de matrículas é cadastrado em Concluir matrícula." }) +
      (r.nome ? DS.alerta({ tom: "info", titulo: "Rascunho recuperado", texto: "Você saiu desta tela no meio do cadastro. Os campos voltaram como estavam.", acoesHtml: DS.botao({ rotulo: "Começar de novo", tipo: "discreto", acao: "naLimpar" }) }) : "") +
      formAluno({ rasc: r });
  };
  T.concluirLead = function (l) {
    if (!pode()) return DS.vazio({ tom: "bloqueio", titulo: "Concluir matrícula é da secretaria e da direção", texto: "Seu perfil consulta o funil, mas não matricula.", acao: DS.botao({ rotulo: "Voltar para o funil", tipo: "secundario", href: "#/matriculas" }) });
    var fi = l.filhos.findIndex(function (f, i) { return !(l.alunos || [])[i]; }); if (fi < 0) fi = 0;
    var f = l.filhos[fi], r = rascunho(); r = r.tipo == "lead" && r.lead == l.id ? r : {};
    var serie = U.serie27(f.serie), per = l.per == "Tarde" ? "Tarde" : l.per == "Manhã" ? "Manhã" : "";
    return DS.cabecalho({ area: "Matrículas 2027", titulo: "Concluir matrícula", trilha: [{ rotulo: "Matrículas 2027", href: "#/matriculas" }, { rotulo: l.resp, href: "#/matriculas/lead/" + l.id }, { rotulo: "Concluir matrícula" }], sobre: "O que o interessado já informou vem preenchido. Falta só a turma, os dados de saúde, as autorizações e os documentos." }) +
      (l.filhos.length > 1 ? DS.alerta({ tom: "info", titulo: P.primeiro(f.nome) + ": " + (fi + 1) + "º de " + l.filhos.length + " filhos", texto: "Depois de concluir, o portal abre a matrícula do próximo filho." }) : "") +
      formAluno({ lead: l, filho: fi, nome: f.nome, nasc: f.nasc, serie: serie, per: per, resp: l.resp, tel: l.tel, rasc: r });
  };

  // rascunho: cada mudança no formulário fica guardada nesta aba do navegador
  document.addEventListener("input", function (e) { var f = e.target.closest("form[data-form=novoAluno]"); if (f) guardar(f); });
  document.addEventListener("change", function (e) { var f = e.target.closest("form[data-form=novoAluno]"); if (f) guardar(f); });
  function guardar(f) {
    var o = { tipo: f.dataset.lead ? "lead" : "direto", lead: f.dataset.lead }; new FormData(f).forEach(function (val, k) { if (k == "docs") (o.docs = o.docs || []).push(val); else o[k] = val; });
    try { sessionStorage.setItem(KR, JSON.stringify(o)); } catch (e) { }
  }
  A.naLimpar = function () { try { sessionStorage.removeItem(KR); } catch (e) { } P.rerender(false); };

  // ---------- salvar ----------
  F.novoAluno = function (f) {
    var conf = f.dataset.lotadaOk == "1"; delete f.dataset.lotadaOk;
    DS.limparErros(f);
    var g = function (k) { return String((f[k] && f[k].value) || "").trim(); }, l = f.dataset.lead ? (S().leads.filter(function (x) { return x.id == f.dataset.lead; })[0]) : null;
    var nome = g("nome").replace(/\s+/g, " "), nasc = g("nasc"), tid = g("turma"), erros = 0;
    function erro(c, m) { erros++; DS.erroCampo(f, c, m, erros > 1); }
    if (nome.split(" ").length < 2) erro("nome", "Escreva o nome completo do aluno.");
    if (!nasc) erro("nasc", "Informe a data de nascimento.");
    if (g("cpf") && !DS.cpfValido(g("cpf"))) erro("cpf", "Confira o CPF do aluno: os dígitos não batem.");
    if (!tid) erro("turma", "Escolha a turma.");
    if (g("r1").split(" ").length < 2) erro("r1", "Escreva o nome completo do responsável.");
    if (!DS.cpfValido(g("r1c"))) erro("r1c", DS.digitos(g("r1c")).length < 11 ? "CPF do responsável incompleto: são 11 números." : "Confira o CPF do responsável: os dígitos não batem.");
    if (DS.digitos(g("r1t")).length < 10) erro("r1t", "Sem celular, o responsável não recebe o código de acesso nem os avisos.");
    if (g("r2") && DS.digitos(g("r2t")).length < 10) erro("r2t", "Informe o celular do segundo responsável, ou deixe o nome em branco.");
    var dup = nome && nasc && B.A.filter(function (a) { return P.U.norm(a.nome) == P.U.norm(nome) && a.nasc == nasc; })[0];
    if (dup) erro("nome", "Este aluno já está cadastrado (" + dup.nome + ", matrícula " + dup.mat + "). Abra a ficha em vez de cadastrar de novo.");
    if (erros) return;
    var t = P.turma(tid), oc = ocupacao(t, !!l);
    if (oc.n >= oc.cap && !conf) {
      DS.confirmar({ titulo: "A turma " + t.nome + " está lotada", texto: "Ela tem " + oc.n + " alunos para " + oc.cap + " vagas. Matricular acima da capacidade precisa do aval da direção.", aoSalvar: ["o aluno entra na turma acima da capacidade", "a ocupação passa a mostrar " + (oc.n + 1) + " de " + oc.cap], confirmar: "Matricular mesmo assim", aoConfirmar: function () { f.dataset.lotadaOk = "1"; F.novoAluno(f); } });
      return;
    }
    var first = nome.split(" ")[0], s = S(); s.alunosNovos = s.alunosNovos || [];
    var r1 = { nome: g("r1"), par: g("r1p") || "Mãe", tel: g("r1t"), cpf: g("r1c"), fin: g("fin") != "2", ped: true }, resp = [r1];
    if (g("r2")) resp.push({ nome: g("r2"), par: "Responsável", tel: g("r2t"), fin: g("fin") == "2", ped: true });
    var docs = {}; DOCS.forEach(function (d) { docs[d] = false; }); Array.prototype.forEach.call(f.querySelectorAll("[name=docs]:checked"), function (c) { docs[c.value] = true; });
    var a = { id: "an" + (s.alunosNovos.length + 1), nome: nome, fem: MENINAS.indexOf(first) > -1, turma: tid, nasc: nasc, mat: novoMat(), resp: resp,
      aut: resp.map(function (r, i) { return { id: "un" + (s.alunosNovos.length + 1) + i, nome: r.nome, par: r.par, doc: DS.digitos(r.cpf || "000").slice(-3) || "000", val: "", ret: "A pé", veic: "" }; }),
      saude: { alergias: g("alergias") ? g("alergias").split(",").map(function (x) { return x.trim(); }).filter(Boolean) : [], med: g("med"), obs: "", emerg: P.primeiro(r1.nome) + " (" + r1.par.toLowerCase() + ") " + r1.tel },
      img: g("img") == "sim", sozinho: g("sozinho") == "sim", desde: l ? 2027 : +HOJE.slice(0, 4), docs: docs, faltasSeg: 0, faltas: 0, novo: true, futuro: !!l, inicio: l ? "2027-02-01" : (g("inicio") || HOJE), lead: l ? l.id : null };
    s.alunosNovos.push(a); P.addAluno(a);
    if (l) { l.alunos = l.alunos || []; l.alunos[+f.dataset.filho] = a.id; l.hist.push({ etapa: "Matrícula concluída: " + a.nome + " (" + a.mat + ")", em: HOJE, por: P.nomePerfil(), hora: P.agora() }); if (l.etapa != "Matriculado") U.moverLead(l, "Matriculado"); }
    try { sessionStorage.removeItem(KR); } catch (e) { }
    P.log((l ? "Concluiu a matrícula de " : "Cadastrou o aluno ") + a.nome); P.salvar();
    var prox = l && l.filhos.findIndex(function (x, i) { return !(l.alunos || [])[i]; });
    DS.toast((l ? "Matrícula concluída: " : "Aluno cadastrado: ") + a.nome + ", matrícula " + a.mat + ".", { tipo: "ok" });
    P.ir(l && prox > -1 ? "#/matriculas/lead/" + l.id + "/concluir" : "#/alunos/" + a.id);
  };
  T.notaNovo = function (a) { return a.novo ? DS.alerta({ tom: "info", titulo: a.futuro ? "Aluno novo, começa em 2027" : "Aluno novo", texto: "Prévia: na versão real, o responsável já entra no Portal do Aluno e da Família com o CPF cadastrado." }) : ""; };
})();

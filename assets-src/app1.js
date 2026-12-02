// Portal Dom Bosco | Equipe: núcleo (estado, perfis, roteador, menu e utilidades).
// As telas ficam em app2.js. Tudo roda no aparelho: a prévia não manda nada para servidor nenhum.
var P = (function () {
  "use strict";
  var B = DADOS.gerarBase(), HOJE = DADOS.HOJE, K = "pdb-estado", KP = "pdb-perfil";
  var AL = {}, TU = {}, FU = {};
  B.A.forEach(function (a) { AL[a.id] = a; });
  B.T.forEach(function (t) { TU[t.id] = t; });
  B.F.forEach(function (f) { FU[f.id] = f; });
  var reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- estado guardado no aparelho ----------
  function lerLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravarLS(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
  var S = null;
  (function () {
    try { var s = JSON.parse(lerLS(K)); if (s && s.ver == 8 && s.dia == HOJE) S = s; } catch (e) { }
    if (!S) S = DADOS_EQUIPE.estadoInicial(B);
  })();
  function salvar() { gravarLS(K, JSON.stringify(S)); }
  function restaurar() { S = DADOS_EQUIPE.estadoInicial(B); P.S = S; salvar(); aplicarConta(conta ? contaPor(conta.id) : null); }

  // ---------- perfis e permissões ----------
  var PERFIS = {
    direcao: { nome: "Direção", pessoa: "Helena Duarte", papel: "Diretora", home: "painel" },
    secretaria: { nome: "Secretaria", pessoa: "Rosana Lima", papel: "Secretária escolar", home: "matriculas" },
    coordenacao: { nome: "Coordenação", pessoa: "Patrícia Moura", papel: "Coordenadora pedagógica", home: "ocorrencias" },
    portaria: { nome: "Portaria", pessoa: "Antônio Ferreira", papel: "Porteiro", home: "portaria" },
    professor: { nome: "Professor", pessoa: (B.F.filter(function (f) { return f.disc == "Língua Portuguesa"; })[0] || {}).nome || "Professor", papel: (B.F.filter(function (f) { return f.disc == "Língua Portuguesa"; })[0] || {}).cargo || "Professor", home: "professor" }
  };
  var ORDEM = ["direcao", "secretaria", "coordenacao", "portaria", "professor"];
  var MODS = [
    { id: "painel", nome: "Painel", perm: { direcao: "Total" } },
    { id: "matriculas", nome: "Matrículas 2027", perm: { direcao: "Total", secretaria: "Total", coordenacao: "Consulta" } },
    { id: "alunos", nome: "Alunos e turmas", perm: { direcao: "Total", secretaria: "Total", coordenacao: "Consulta" } },
    { id: "portaria", nome: "Portaria", perm: { direcao: "Consulta", secretaria: "Consulta", coordenacao: "Consulta", portaria: "Total" } },
    { id: "ocorrencias", nome: "Ocorrências", perm: { direcao: "Total", coordenacao: "Total", professor: "Só as que abriu" } },
    { id: "pedidos", nome: "Pedidos das famílias", perm: { direcao: "Consulta", secretaria: "Total", coordenacao: "Consulta" } },
    { id: "funcionarios", nome: "Funcionários", perm: { direcao: "Total", coordenacao: "Substituições" } },
    { id: "comunicados", nome: "Comunicados e agenda", perm: { direcao: "Total", secretaria: "Total", coordenacao: "Total", professor: "Consulta" } },
    { id: "professor", nome: "Minhas turmas e chamada", perm: { professor: "Total" } },
    { id: "resultados", nome: "Resultados e metas", perm: { direcao: "Total" } },
    { id: "implantacao", nome: "Implantação e importação", perm: { direcao: "Total" } },
    { id: "config", nome: "Configurações e LGPD", perm: { direcao: "Total" } }
  ];
  var MOD = {}; MODS.forEach(function (m) { MOD[m.id] = m; });
  // ---------- contas: uma por pessoa; o papel (setor) vem da conta ----------
  var KC = "pdb-conta", perfil = null, conta = null;
  function contas() { return S.contas || []; }
  function contaPor(id) { return contas().filter(function (c) { return c.id == id; })[0] || null; }
  function contaAtiva(c) { return !!c && (c.status == "Ativa" || (c.status == "Temporária" && c.ate >= HOJE)); }
  function situacao(c) { if (c.convite && c.convite.st == "Enviado" && c.status != "Desligada") return "Convite enviado em " + fd(c.convite.em); return c.status == "Desligada" ? "Desligada em " + fd(c.desligada.em) : c.status == "Temporária" ? (c.ate >= HOJE ? "Temporária até " + fd(c.ate) : "Encerrada em " + fd(DADOS.addDias(c.ate, 1))) : "Ativa"; }
  function aplicarConta(c) {
    conta = c || null; perfil = c ? c.papel : null;
    if (c) { var f = FU[c.func]; PERFIS[c.papel].pessoa = c.nome; PERFIS[c.papel].papel = c.cargo || (f && f.cargo) || PERFIS[c.papel].nome; }
    if (typeof P != "undefined") { P.perfil = perfil; }
  }
  function sairConta() { gravarLS(KC, null); gravarLS(KP, null); aplicarConta(null); }
  function setConta(id) { var c = contaPor(id); if (!contaAtiva(c)) return false; gravarLS(KC, id); gravarLS(KP, c.papel); aplicarConta(c); c.ultimo = HOJE + " " + DADOS.agoraHM(); salvar(); return true; }
  (function () {
    var c = contaPor(lerLS(KC));
    if (!contaAtiva(c)) { var kp = lerLS(KP); c = PERFIS[kp] ? contas().filter(function (x) { return x.papel == kp && contaAtiva(x); })[0] : null; }
    aplicarConta(c);
  })();
  function pode(mod) { return perfil && MOD[mod] ? MOD[mod].perm[perfil] || null : null; }
  function total(mod) { var p = pode(mod); return p && p != "Consulta"; }
  function restritoOk() { return perfil == "direcao" || perfil == "coordenacao"; }
  function nomePerfil() { return perfil ? PERFIS[perfil].nome : ""; }

  // ---------- ícones de linha (menu e botões) ----------
  var IP = {
    painel: '<rect x="3" y="3" width="7.5" height="9" rx="2"/><rect x="13.5" y="3" width="7.5" height="5" rx="2"/><rect x="13.5" y="11" width="7.5" height="10" rx="2"/><rect x="3" y="15" width="7.5" height="6" rx="2"/>',
    matriculas: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3.2-6.5 7-6.5s7 2.5 7 6.5"/><path d="M19 8v6M16 11h6"/>',
    alunos: '<circle cx="8" cy="8" r="3.5"/><circle cx="17" cy="9" r="3"/><path d="M1.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M15 14.2c3.6-.6 7 1.4 7 5.3"/>',
    portaria: '<path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16"/><path d="M2 21h20"/><circle cx="15" cy="12.5" r="1.2" fill="currentColor"/>',
    ocorrencias: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    pedidos: '<path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5"/><path d="M9 13h8M9 17h6"/>',
    funcionarios: '<rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M8 17c.6-2 2-3 4-3s3.4 1 4 3"/>',
    comunicados: '<path d="M3 10v4a1 1 0 0 0 1 1h3l6 5V4L7 9H4a1 1 0 0 0-1 1z"/><path d="M17 8.5c1.2 1 1.8 2.2 1.8 3.5s-.6 2.5-1.8 3.5"/>',
    familia: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M12 18s-3-1.8-3-4a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2.2-3 4-3 4z"/>',
    config: '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    saida: '<path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
    visitante: '<circle cx="10" cy="8" r="4"/><path d="M3 21c0-4 3.1-6.5 7-6.5 1.4 0 2.6.3 3.7.9"/><path d="M15.5 18l2 2 4-4.5"/>',
    lista: '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1.2" fill="currentColor"/><circle cx="4" cy="12" r="1.2" fill="currentColor"/><circle cx="4" cy="18" r="1.2" fill="currentColor"/>',
    wa: '<path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .9c-1-.4-2.4-1.8-2.8-2.8l.9-1-1-2z" fill="currentColor" stroke="none"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    trava: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    voltar: '<path d="M15 5l-7 7 7 7"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r="1" fill="currentColor"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    tel: '<path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/>',
    copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    externo: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    alerta: '<path d="M12 3l10 18H2z"/><path d="M12 10v5"/><circle cx="12" cy="18" r="1" fill="currentColor"/>'
  };
  function ic(k, c) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (c ? ' class="' + c + '"' : "") + ">" + IP[k] + "</svg>"; }

  // ---------- utilidades ----------
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ini(n) { var p = String(n || "?").trim().split(/\s+/); return ((p[0] || "?")[0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase(); }
  function hashN(s) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function av(n, gr) { return '<span class="av c' + (hashN(n) % 5) + (gr ? " gr" : "") + '" aria-hidden="true">' + esc(ini(n)) + "</span>"; }
  var DSEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  function fd(iso) { if (!iso) return ""; var p = iso.slice(0, 10).split("-"); return p[2] + "/" + p[1]; }
  function fdc(iso) { if (!iso) return ""; var p = iso.slice(0, 10).split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  function fdl(iso) { return DSEM[DADOS.diaSemana(iso.slice(0, 10))] + ", " + fd(iso); }
  function difDias(iso) { return Math.round((Date.parse(iso.slice(0, 10) + "T12:00:00Z") - Date.parse(HOJE + "T12:00:00Z")) / 864e5); }
  function rel(iso) { var d = difDias(iso); return d == 0 ? "hoje" : d == 1 ? "amanhã" : d == -1 ? "ontem" : d > 1 ? "em " + d + " dias" : "há " + (-d) + " dias"; }
  function st(t, c) { return '<span class="st ' + (c || "") + '">' + esc(t) + "</span>"; }
  function agora() { return DADOS.agoraHM(); }
  function aluno(id) { return AL[id]; }
  function turma(id) { return TU[id]; }
  function func(id) { return FU[id]; }
  function addFunc(f) { if (!FU[f.id]) { B.F.push(f); FU[f.id] = f; } }
  function turmaDe(a) { return TU[a.turma]; }
  function primeiro(n) { return String(n).split(" ")[0]; }
  function idade(nasc) { var p = nasc.split("-").map(Number), h = HOJE.split("-").map(Number), a = h[0] - p[0]; if (h[1] < p[1] || (h[1] == p[1] && h[2] < p[2])) a--; return a; }
  function vinculoEnc(a, nome) { return ((S.vinculosEnc || {})[a.id] || []).filter(function (x) { return x.resp == nome; })[0] || null; }
  function ativo(a) { return !(S.inativos || {})[a.id] && !a.futuro; }  // futuro: matriculado para 2027, ainda não está na escola
  function addAluno(a) { if (!AL[a.id]) { B.A.push(a); AL[a.id] = a; } }
  function auts(a) { return a.aut.concat(S.autExtra[a.id] || []).filter(function (u) { return !vinculoEnc(a, u.nome); }); }
  function autVencida(u) { return u.val && u.val < HOJE; }
  function seq() { S.seq = (S.seq || 500) + 1; return S.seq; }
  function log(acao) { S.log.unshift({ em: HOJE + " " + agora(), perfil: nomePerfil() || "Prévia", quem: conta ? conta.nome : "", acao: acao }); if (S.log.length > 200) S.log.length = 200; }
  function plural(n, s, p) { return n + " " + (n == 1 ? s : p); }
  function respPrincipal(a) { var L = a.resp.filter(function (r) { return !vinculoEnc(a, r.nome); }); return L.filter(function (r) { return r.ped; })[0] || L[0] || a.resp[0]; }

  // ---------- aviso (toast) ----------
  var tT;
  function toast(m) {
    var t = document.getElementById("toast");
    t.innerHTML = ic("info") + "<span>" + esc(m) + "</span>";
    t.classList.add("on"); clearTimeout(tT); tT = setTimeout(function () { t.classList.remove("on"); }, 4200);
  }
  var PREVIA_WA = "Prévia: no sistema real, a mensagem vai para o WhatsApp do responsável.";

  // ---------- roteador ----------
  function rota() {
    var h = location.hash.replace(/^#\/?/, ""), q = {}, i = h.indexOf("?");
    if (i > -1) { h.slice(i + 1).split("&").forEach(function (kv) { var p = kv.split("="); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p.slice(1).join("=") || ""); }); h = h.slice(0, i); }
    var seg = h.split("/").filter(Boolean);
    return { mod: seg[0] || "", seg: seg.slice(1), q: q };
  }
  function ir(h) { if (location.hash == h) render(); else location.hash = h; }
  var PADRAO = { painel: "direcao", matriculas: "secretaria", alunos: "secretaria", turmas: "secretaria", portaria: "portaria", ocorrencias: "coordenacao", pedidos: "secretaria", funcionarios: "direcao", comunicados: "direcao", professor: "professor", implantacao: "direcao", resultados: "direcao", config: "direcao" };
  function setPerfil(p) {  // atalho da prévia: entra na primeira conta ativa daquele papel
    if (conta && conta.papel == p && contaAtiva(conta)) return;
    var c = contas().filter(function (x) { return x.papel == p && contaAtiva(x); })[0];
    if (c) setConta(c.id); else { perfil = p; gravarLS(KP, p); P.perfil = p; }
  }

  var TELAS = {}, depois = [], trocouSec = false;
  function render() {
    var r = rota(), app = document.getElementById("app"), ent = document.getElementById("entrada"), body = document.body;
    document.documentElement.classList.remove("gaveta-on");
    fecharMenu();
    if (r.mod == "entrar") {  // endereço antigo de uma conta: vira o login com a conta de demonstração escolhida
      if (TELAS.demoPreencher) TELAS.demoPreencher(r.seg[0]);
      history.replaceState(null, "", "#/"); r = rota();
    }
    if (!r.mod && conta && contaAtiva(conta)) { history.replaceState(null, "", "#/" + PERFIS[conta.papel].home); r = rota(); }
    // sem conta: só o pedido vindo do site e a ponte do Portal da Família abrem direto (prévia); o resto pede login
    if (r.mod == "convite" && TELAS.abrirConvite) { TELAS.abrirConvite(r); history.replaceState(null, "", "#/"); r = rota(); }  // link do convite: tela Criar minha senha
    if (r.mod && !conta && !(r.mod == "chegou" || (r.mod == "matriculas" && r.q.lead))) {
      if (TELAS.pedirLogin) TELAS.pedirLogin(location.hash);
      history.replaceState(null, "", "#/"); r = rota();
    }
    if (!r.mod) {
      app.hidden = true; ent.hidden = false; body.classList.remove("com-perfil"); body.classList.add("sem-perfil"); body.classList.add("tela-login");
      document.title = "Entrar | Portal Dom Bosco | Equipe";
      if (TELAS.loginBox) document.getElementById("login-box").innerHTML = TELAS.loginBox();
      montarMenu(); atualizarAcoes(); scrollTo({ top: 0, behavior: "instant" });
      var dd = depois; depois = []; dd.forEach(function (f) { try { f(app); } catch (e) { console.error(e); } });
      return;
    }
    if (r.mod == "chegou" && TELAS.chegou) {  // ponte: pedido que chegou do Portal do Aluno e da Família
      var dest = TELAS.chegou(r);
      if (pode("pedidos") != "Total") { setPerfil("secretaria"); trocouSec = true; }
      history.replaceState(null, "", dest); r = rota();
    }
    var mod = r.mod == "turmas" ? "alunos" : r.mod;
    var semSessao = !conta;  // ninguém tinha entrado: a prévia é que coloca uma conta na sessão
    if (!perfil) setPerfil(PADRAO[r.mod] || "direcao");
    // pedido vindo do site abre sempre na secretaria; o aviso aparece sempre que a prévia pôs a Secretaria na sessão (inclusive sem sessão anterior)
    if (r.q.lead && mod == "matriculas" && (!pode("matriculas") || semSessao)) { trocouSec = true; setPerfil("secretaria"); }
    ent.hidden = true; app.hidden = false; body.classList.toggle("perfil-portaria", perfil == "portaria"); body.classList.add("com-perfil"); body.classList.remove("sem-perfil"); body.classList.remove("tela-login");
    montarMenu(); atualizarAcoes();
    var html;
    if (!MOD[mod] || !TELAS[r.mod]) html = TELAS.naoachei(r);
    else if (!pode(mod)) html = TELAS.semacesso(mod);
    else { try { html = TELAS[r.mod](r); } catch (e) { console.error(e); html = TELAS.naoachei(r); } }
    var chave = location.hash.split("?")[0].replace(/\/lead\/.*$/, ""), nova = chave != ultimaRota; ultimaRota = chave;
    if (!nova && location.hash != ultimoHash) manterRolagem = true;  // abrir ou fechar a gaveta do funil não volta a página para o topo
    ultimoHash = location.hash;
    // decisão 9: a prévia avisa quando entrou como Secretaria para mostrar onde o pedido chega
    if (trocouSec && DECISOES.avisoTrocaSecretaria && typeof DS != "undefined") html = DS.alerta({ tom: "info", titulo: "Prévia: entrando como Secretaria para mostrar onde o pedido chega", texto: "Na versão real, cada pessoa entra com a própria conta; o pedido aparece para a secretaria." }) + html;
    trocouSec = false;
    app.innerHTML = '<div class="vista' + (reduz || !nova ? "" : " entra") + '">' + html + "</div>";
    var h1 = app.querySelector("h1"); document.title = (h1 ? h1.textContent + " | " : "") + "Portal Dom Bosco";
    if (!manterRolagem) scrollTo({ top: 0, behavior: "instant" });
    manterRolagem = false;
    if (focarTitulo && h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
    focarTitulo = true;
    var d = depois; depois = []; d.forEach(function (f) { try { f(app); } catch (e) { console.error(e); } });
    animar(app);
    if (P.U && P.U.posRender) try { P.U.posRender(r); } catch (e) { console.error(e); }
  }
  var manterRolagem = false, focarTitulo = true, ultimaRota = "", ultimoHash = "";
  function rerender(manter) { manterRolagem = manter !== false; focarTitulo = false; render(); }

  // números que contam e barras que crescem
  function animar(raiz) {
    raiz.querySelectorAll("[data-conta]").forEach(function (el) {
      var fim = +el.dataset.conta; if (reduz || fim < 3) { el.textContent = fim; return; }
      var t0 = performance.now(), dur = 900;
      (function passo(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(fim * e); if (k < 1) requestAnimationFrame(passo); })(t0);
    });
    var bs = raiz.querySelectorAll(".bar .tr i.pre");
    if (bs.length) requestAnimationFrame(function () { requestAnimationFrame(function () { bs.forEach(function (i) { i.classList.remove("pre"); }); }); });
  }

  // ---------- menu (modelo menu-celular.html) ----------
  var MENUS = {
    direcao: [["painel", "Painel", "painel"], ["matriculas", "Matrículas 2027", "matriculas"], ["alunos", "Alunos e turmas", "alunos"], ["portaria", "Portaria", "portaria"], ["ocorrencias", "Ocorrências", "ocorrencias"], ["pedidos", "Pedidos das famílias", "pedidos"], ["funcionarios", "Funcionários", "funcionarios"], ["comunicados", "Comunicados e agenda", "comunicados"], ["resultados", "Resultados e metas", "painel"], ["implantacao", "Implantação e importação", "pedidos"], ["config", "Configurações e LGPD", "config"]],
    secretaria: [["matriculas", "Matrículas 2027", "matriculas"], ["pedidos", "Pedidos das famílias", "pedidos"], ["alunos", "Alunos e turmas", "alunos"], ["portaria/hoje", "Portaria (consulta)", "portaria"], ["comunicados", "Comunicados e agenda", "comunicados"]],
    coordenacao: [["ocorrencias", "Ocorrências", "ocorrencias"], ["alunos", "Alunos e turmas", "alunos"], ["alunos/busca-ativa", "Busca ativa", "busca"], ["funcionarios/substituicoes", "Substituições", "funcionarios"], ["matriculas", "Matrículas 2027 (consulta)", "matriculas"], ["portaria/hoje", "Portaria (consulta)", "portaria"], ["comunicados", "Comunicados e agenda", "comunicados"]],
    portaria: [["portaria", "Buscar aluno", "busca"], ["portaria/atraso", "Registrar atraso", "relogio"], ["portaria/saida", "Saída antecipada", "saida"], ["portaria/visitantes", "Visitantes", "visitante"], ["portaria/hoje", "Registros de hoje", "lista"]],
    professor: [["professor", "Minhas turmas", "alunos"], ["professor/chamada", "Chamada", "lista"], ["ocorrencias", "Minhas ocorrências", "ocorrencias"], ["ocorrencias/nova", "Nova ocorrência", "mais"], ["comunicados/agenda", "Agenda da escola", "comunicados"]]
  };
  function contagem(alvo) {
    if (alvo == "pedidos") return S.pedidos.filter(function (p) { return (p.status == "Novo" || p.status == "Em andamento" || p.status == "Aguardando aprovação") && p.prazo <= DADOS.addUteis(HOJE, 1); }).length;
    if (alvo == "ocorrencias") return S.ocorrencias.filter(function (o) { return o.status == "Aberta"; }).length;  // mesmo número do filtro "Sem acompanhamento" (EQ3)
    if (alvo == "funcionarios" || alvo == "funcionarios/substituicoes") return S.aulas.filter(function (a) { return !a.cobre; }).length;
    if (alvo == "matriculas") return S.leads.filter(function (l) { return l.etapa == "Interessado" && l.novo; }).length;
    return 0;
  }
  function montarMenu() {
    var r = rota(), cur = r.mod + (r.seg[0] ? "/" + r.seg[0] : ""), box = document.getElementById("menu-itens"), h = "";
    if (!perfil) {
      h = '<p class="mt">Portal da Equipe</p><ul><li><a href="#/">' + ic("trava") + "<span>Entrar</span></a></li></ul>";
    } else {
      var L = MENUS[perfil], ativo = null;
      L.forEach(function (it) { if (cur == it[0] || (!ativo && r.mod == it[0].split("/")[0])) ativo = it[0]; });
      L.forEach(function (it) { if (cur == it[0]) ativo = it[0]; });
      // C4 (E-05): quem está logado aparece no topo do menu e no botão da conta; Sair sai da lista de telas
      var cc = conta, car = cc ? (cc.cargo || (FU[cc.func] && FU[cc.func].cargo) || PERFIS[perfil].papel) : "";
      h = (cc ? '<div class="m-conta"><span class="ds-ini" aria-hidden="true">' + esc(DS.iniciais(cc.nome)) + '</span><div><b>' + esc(cc.nome) + "</b><small>" + esc(car) + " · " + esc(PERFIS[perfil].nome) + "</small></div></div>" : "") + '<p class="mt">' + esc(PERFIS[perfil].nome) + "</p><ul>" + L.map(function (it) {
        var n = contagem(it[0]);
        return '<li><a href="#/' + it[0] + '"' + (ativo == it[0] ? ' aria-current="page"' : "") + ">" + ic(it[2]) + "<span>" + esc(it[1]) + "</span>" + (n ? '<span class="n" aria-label="' + n + ' pendentes">' + n + "</span>" : "") + "</a></li>";
      }).join("") + "</ul>" + (cc ? '<div class="m-sair-w">' + DS.botao({ rotulo: "Sair", tipo: "sair", acao: "sair", largo: true, classe: "m-sair" }) + "</div>" : "");
      var ct = document.getElementById("conta-topo"); if (ct) ct.innerHTML = cc ? DS.conta({ nome: cc.nome, papel: PERFIS[perfil].nome, acao: "abrirConta" }) : "";
    }
    box.innerHTML = h;
    document.querySelectorAll("[data-perfil-sel]").forEach(function (s) {
      s.innerHTML = (conta ? "" : '<option value="">Escolha</option>') + contas().filter(contaAtiva).map(function (c) { return '<option value="' + c.id + '"' + (conta && c.id == conta.id ? " selected" : "") + ">" + esc(c.nome.split(" ")[0] + " (" + PERFIS[c.papel].nome + ")") + "</option>"; }).join("");
    });
  }
  function atualizarAcoes() { if (TELAS.atualizarAcoes) TELAS.atualizarAcoes(); }
  var setMenu = function () { };
  function fecharMenu() { setMenu(false); }
  function iniciarMenu() {
    var bt = document.querySelector(".menu-bt"), m = document.getElementById("menu"), hd = document.getElementById("hd"), H = document.documentElement, topo = document.querySelector(".topo");
    function alt() { H.style.setProperty("--hh", hd.getBoundingClientRect().height + "px"); H.style.setProperty("--th", topo.getBoundingClientRect().height + "px"); }
    var Y = 0, trav = false;
    function trava(on) {
      var st = document.body.style;
      if (on && !trav) { trav = true; Y = window.scrollY; H.classList.add("menu-on"); st.position = "fixed"; st.top = (-Y) + "px"; st.left = "0"; st.right = "0"; st.width = "100%"; }
      else if (!on && trav) { trav = false; H.classList.remove("menu-on"); st.position = st.top = st.left = st.right = st.width = ""; window.scrollTo({ top: Y, left: 0, behavior: "instant" }); }
    }
    // a posição é guardada ANTES de o topo virar fixo: com o topo dentro de um invólucro sticky, o topo fixo
    // encolhe a página e o navegador ajusta a rolagem (o body ficava fixo 67 px acima no iPad mini)
    function set(on) { if (on && innerWidth > 980 && perfil) on = false; if (on) { alt(); trava(true); } m.classList.toggle("on", on); document.body.classList.toggle("menu-on", on); if (!on) trava(false); bt.setAttribute("aria-expanded", on); bt.setAttribute("aria-label", on ? "Fechar menu" : "Abrir menu"); }
    setMenu = set;
    bt.addEventListener("click", function () { set(!m.classList.contains("on")); });
    m.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
    window.addEventListener("resize", function () { if (innerWidth > 980) set(false); alt(); });
    alt();
  }

  // ---------- abertura com a marca (modelo abertura-marca.html) ----------
  function abertura() {
    var el = document.getElementById("intro"), h = document.documentElement;
    function pronto() { h.classList.add("pronto"); }
    if (!el || h.classList.contains("sem-intro")) { if (el) el.remove(); requestAnimationFrame(pronto); return; }
    try { sessionStorage.setItem("pdb-intro", "1"); } catch (e) { }
    var t0 = performance.now(), foi = false;
    function sai() { if (foi) return; foi = true; var falta = Math.max(0, 1500 - (performance.now() - t0)); setTimeout(function () { el.classList.add("sai"); h.classList.add("intro-fim"); setTimeout(pronto, 250); setTimeout(function () { el.remove(); }, 900); }, falta); }
    if (document.readyState === "complete") sai(); else window.addEventListener("load", sai);
    setTimeout(sai, 2800);
  }

  // ---------- aparência: claro, escuro ou sistema (a escolha vale para o aparelho) ----------
  var KT = "pdb-tema", mqEscuro = matchMedia("(prefers-color-scheme: dark)");
  function temaAtual() { var t = lerLS(KT); return t == "claro" || t == "escuro" ? t : "sistema"; }
  function escuro() { var t = document.documentElement.getAttribute("data-tema"); return t ? t == "escuro" : mqEscuro.matches; }
  function corBarra() { var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", escuro() ? "#0C1526" : "#0B1F49"); }
  function marcarTema() { var t = temaAtual(); document.querySelectorAll("[data-tema-bt]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.temaBt == t)); }); }
  function aplicarTema(t) {
    var h = document.documentElement;
    if (t == "claro" || t == "escuro") h.setAttribute("data-tema", t); else h.removeAttribute("data-tema");
    gravarLS(KT, t == "claro" || t == "escuro" ? t : null); marcarTema(); corBarra();
  }
  if (mqEscuro.addEventListener) mqEscuro.addEventListener("change", corBarra); else if (mqEscuro.addListener) mqEscuro.addListener(corBarra);

  // ---------- ações (cliques com data-acao, formulários com data-form) ----------
  var ACOES = {}, FORMS = {};
  function iniciar() {
    try { if (sessionStorage.getItem("pdb-restaurou")) { sessionStorage.removeItem("pdb-restaurou"); setTimeout(function () { toast("Prévia restaurada: os dados fictícios voltaram ao começo."); }, 300); } } catch (e) { }
    abertura();
    var hr = +agora().slice(0, 2), sd = document.getElementById("saud");
    if (sd) sd.textContent = (hr < 12 ? "Bom dia" : hr < 18 ? "Boa tarde" : "Boa noite") + ", equipe do Dom Bosco";
    iniciarMenu();
    document.addEventListener("click", function (e) {
      var pf = e.target.closest("[data-perfil]");
      if (pf && pf.tagName == "A") { setPerfil(pf.dataset.perfil); if (pf.getAttribute("href") == location.hash) { e.preventDefault(); rerender(false); } }
      var a = e.target.closest("[data-acao]");
      if (a && ACOES[a.dataset.acao]) { e.preventDefault(); ACOES[a.dataset.acao](a, e); }
      var tr = e.target.closest("tr[data-href]");
      if (tr && !e.target.closest("a,button,input,select,label")) ir(tr.dataset.href);
    });
    document.addEventListener("change", function (e) {
      var s = e.target.closest("[data-perfil-sel]");
      if (s && s.value) { if (setConta(s.value)) { log("Entrou no portal"); salvar(); toast("Agora você está na conta de " + conta.nome + " (" + PERFIS[conta.papel].nome + ")."); ir("#/" + PERFIS[conta.papel].home); } return; }
      var c = e.target.closest("[data-muda]"); if (c && ACOES[c.dataset.muda]) ACOES[c.dataset.muda](c, e);
    });
    document.addEventListener("input", function (e) { var c = e.target.closest("[data-digita]"); if (c && ACOES[c.dataset.digita]) ACOES[c.dataset.digita](c, e); });
    document.addEventListener("submit", function (e) {
      var f = e.target.closest("form[data-form]"); if (!f) return; e.preventDefault();
      if (FORMS[f.dataset.form]) FORMS[f.dataset.form](f, e);
    });
    window.addEventListener("hashchange", render);
    ACOES.tema = function (b) { aplicarTema(b.dataset.temaBt); };
    ACOES.abrirConta = function () {
      if (!conta) return; var car = conta.cargo || (FU[conta.func] && FU[conta.func].cargo) || PERFIS[perfil].papel;
      DS.camada.abrir({ titulo: "Sua conta", lado: "baixo", corpoHtml: '<div class="ds-conta-topo"><span class="ds-ini" aria-hidden="true">' + esc(DS.iniciais(conta.nome)) + '</span><div><b>' + esc(conta.nome) + "</b><br><span class=\"muted\">" + esc(car) + " · " + esc(PERFIS[perfil].nome) + "</span><br><span class=\"muted\">" + esc(conta.login) + "</span></div></div>" + DS.botao({ rotulo: "Sair", tipo: "sair", largo: true, acao: "sair" }) + '<p class="nota">Sair encerra a sessão neste aparelho. Na prévia, a troca de pessoa é pelo botão Contas de demonstração, na faixa do topo.</p>' });
    };
    ACOES.sair = function () { if (typeof DS != "undefined") DS.camada.fecharTudo(true); if (conta) { log("Saiu do portal"); salvar(); toast("Você saiu do portal."); } sairConta(); ir("#/"); };
    marcarTema(); corBarra();
    // Restaurar: volta exatamente ao estado inicial da demonstração (dados, contas e telas); recarrega para limpar o que ficou na memória
    ACOES.restaurar = function () {
      restaurar(); try { sessionStorage.setItem("pdb-restaurou", "1"); sessionStorage.setItem("pdb-intro", "1"); } catch (e) { }
      var c = conta && contaAtiva(contaPor(conta.id)) ? conta : null; if (!c) { gravarLS(KC, null); gravarLS(KP, null); }
      location.hash = c ? "#/" + PERFIS[c.papel].home : "#/"; location.reload();
    };
    ACOES.wa = function () { toast(PREVIA_WA); log("Preparou uma mensagem para a família no WhatsApp"); salvar(); };
    ACOES.copiar = function (b) {
      var t = b.closest("[data-msg]"), txt = t ? t.querySelector(".msg").textContent : "";
      try { navigator.clipboard.writeText(txt).then(function () { toast("Mensagem copiada."); }, function () { toast("Não deu para copiar neste navegador."); }); } catch (e) { toast("Não deu para copiar neste navegador."); }
    };
    render();
  }

  return {
    B: B, S: S, HOJE: HOJE, PERFIS: PERFIS, MENUS: MENUS, MODS: MODS, MOD: MOD, ORDEM: ORDEM, perfil: perfil, TELAS: TELAS, ACOES: ACOES, FORMS: FORMS,
    contas: contas, contaPor: contaPor, contaAtiva: contaAtiva, situacao: situacao, setConta: setConta, aplicarConta: aplicarConta, contaAtual: function () { return conta; }, sairConta: sairConta,
    pode: pode, total: total, restritoOk: restritoOk, nomePerfil: nomePerfil, setPerfil: setPerfil, ic: ic, esc: esc, ini: ini, av: av, fd: fd, fdc: fdc, fdl: fdl, rel: rel, difDias: difDias, st: st, agora: agora,
    vinculoEnc: vinculoEnc, ativo: ativo, aluno: aluno, turma: turma, func: func, turmaDe: turmaDe, primeiro: primeiro, idade: idade, auts: auts, autVencida: autVencida, seq: seq, log: log, plural: plural, respPrincipal: respPrincipal,
    toast: toast, PREVIA_WA: PREVIA_WA, rota: rota, ir: ir, render: render, rerender: rerender, salvar: salvar, montarMenu: montarMenu, iniciar: iniciar,
    aoRender: function (f) { depois.push(f); }, addFunc: addFunc, addAluno: addAluno, reduz: reduz, get: function () { return S; }
  };
})();

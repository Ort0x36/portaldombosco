// Portal Dom Bosco | Equipe: app instalável (PWA), aviso "Instalar" e convite de primeiro acesso.
// Igual ao Portal do Aluno e da Família (sistema/login-opcoes/PWA.md): service worker, aviso uma vez por aparelho
// depois do login (Android/Chrome com beforeinstallprompt, iPhone com o passo a passo, computador), nunca já instalado.
// Convite: a direção cria o acesso e manda pelo WhatsApp o link "Criar minha senha" (tela no visual do login).
(function () {
  "use strict";
  var T = P.TELAS, A = P.ACOES, F = P.FORMS, B = P.B, HOJE = P.HOJE, V = P.V, U = P.U;
  var ic = P.ic, esc = P.esc, st = P.st, fd = P.fd;
  function S() { return P.S; }
  function primeiro(n) { return String(n).split(" ")[0]; }
  var KI = "pdb-instalar", KA = "pdb-inst-agora", adiado = null;
  function lerLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravarLS(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function standalone() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  function ios() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  function celular() { return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent); }
  function plataforma() { if (ios()) return "ios"; if (adiado) return celular() ? "android" : "desk"; return celular() ? "android-menu" : "desk-menu"; }
  U.standalone = standalone;

  // altura do topo (faixa de prévia + cabeçalho visível): a tela de login ocupa exatamente o resto da tela
  (function () {
    var topo = document.querySelector(".topo"); if (!topo) return;
    function medir() { document.documentElement.style.setProperty("--topo-h", topo.offsetHeight + "px"); }
    medir(); window.addEventListener("resize", medir);
    if ("ResizeObserver" in window) new ResizeObserver(medir).observe(topo);
  })();

  // ---------- service worker ----------
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () { }); });
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); adiado = e; });
  window.addEventListener("appinstalled", function () { gravarLS(KI, "instalado"); fechar(); P.toast("Pronto: o portal está instalado neste aparelho."); });

  // ---------- aviso Instalar ----------
  var BAIXAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/></svg>';
  var SHARE = '<svg class="ios-share" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M8 11H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-2"/></svg>';
  function conteudo(pl) {
    var desk = pl == "desk" || pl == "desk-menu";
    var cab = '<div class="inst-cab"><img src="icons/icon-192.png" alt="" width="48" height="48"><div><b id="inst-t">' + (desk ? "Instale o portal no computador" : "Instale o portal no celular") + "</b><span>Abre como um app, direto da tela de início. Sem loja e quase sem ocupar espaço.</span></div>" +
      '<button class="inst-x" type="button" data-acao="inst-nao" aria-label="Fechar">' + ic("x") + "</button></div>";
    if (pl == "android" || pl == "desk") return cab + '<div class="inst-ac"><button class="bt lj" type="button" data-acao="inst-sim">' + BAIXAR + (desk ? "Instalar no computador" : "Instalar") + '</button><button class="bt ln" type="button" data-acao="inst-nao">Agora não</button></div>';
    if (pl == "ios") return cab + '<ol class="inst-passos"><li><span class="n">1</span><span>Toque em <b>Compartilhar</b> ' + SHARE + ' na barra do Safari.</span></li><li><span class="n">2</span><span>Escolha <b>Adicionar à Tela de Início</b>.</span></li></ol><div class="inst-ac"><button class="bt ln" type="button" data-acao="inst-nao">Entendi</button></div>';
    if (pl == "android-menu") return cab + '<p class="inst-tx">No menu do navegador (o botão de três pontinhos), toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</p><div class="inst-ac"><button class="bt ln" type="button" data-acao="inst-nao">Entendi</button></div>';
    return cab + '<p class="inst-tx">No Chrome ou no Edge, use o botão de instalar na barra de endereço. No Safari do Mac, use Arquivo e depois Adicionar ao Dock.</p><div class="inst-ac"><button class="bt ln" type="button" data-acao="inst-nao">Entendi</button></div>';
  }
  function caixa() { var el = document.getElementById("inst"); if (!el) { el = document.createElement("div"); el.id = "inst"; el.className = "inst"; el.setAttribute("role", "dialog"); el.setAttribute("aria-labelledby", "inst-t"); el.hidden = true; document.body.appendChild(el); } return el; }
  function mostrar() { if (standalone()) return; var el = caixa(), pl = plataforma(); el.dataset.pl = pl; el.innerHTML = conteudo(pl); el.hidden = false; var to = document.getElementById("toast"); if (to) to.classList.remove("on"); requestAnimationFrame(function () { el.classList.add("on"); }); }
  function fechar() { var el = document.getElementById("inst"); if (!el) return; el.classList.remove("on"); el.hidden = true; }
  U.depoisDoLogin = function () { try { sessionStorage.setItem(KA, "1"); } catch (e) { } };
  U.posRender = function () {
    var agora = null; try { agora = sessionStorage.getItem(KA); } catch (e) { }
    if (!agora || !P.contaAtual()) return;
    try { sessionStorage.removeItem(KA); } catch (e) { }
    if (standalone() || lerLS(KI)) return;
    gravarLS(KI, "visto");
    setTimeout(mostrar, P.reduz ? 0 : 900);
  };
  A["inst-sim"] = function () {
    if (!adiado) { mostrar(); return; }
    var e = adiado; adiado = null; fechar();
    try { e.prompt(); (e.userChoice || Promise.resolve({})).then(function (c) { gravarLS(KI, c && c.outcome == "accepted" ? "instalado" : "dispensado"); }); } catch (x) { }
  };
  A["inst-nao"] = function () { gravarLS(KI, "dispensado"); fechar(); };
  A["inst-abrir"] = function () { mostrar(); };

  // ---------- convite de primeiro acesso ----------
  function base() { return location.origin + location.pathname; }
  function linkConvite(c) { return base() + "#/convite?c=" + c.id + "&t=" + c.convite.tok; }
  function msgConvite(c) { return "Olá, " + primeiro(c.nome) + ", seu acesso ao Portal da Equipe Dom Bosco está pronto. Toque aqui para criar sua senha: " + linkConvite(c); }
  function token() { var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = ""; for (var i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
  U.notaConvite = function (c) {
    if (!c.convite) return "";
    return c.convite.st == "Aceito" ? '<br><span class="nota">Convite aceito em ' + fd(c.convite.em) + "</span>" : '<br><span class="nota">Ainda não criou a senha</span>';
  };
  U.acaoConvite = function (c) { return c.convite && c.convite.st == "Enviado" && c.status != "Desligada" ? '<button class="bt dc" type="button" data-acao="convidar" data-id="' + c.id + '">Reenviar convite</button>' : ""; };
  function abrirConviteDlg(c, novo) {
    var el = document.getElementById("dlg");
    el.innerHTML = '<div class="acoes-top"><h2 id="dlg-t">' + (novo ? "Acesso criado" : "Convite de primeiro acesso") + '</h2><button class="bt dc g-x" type="button" data-acao="fecharCamadas" aria-label="Fechar">' + ic("x") + "</button></div>" +
      '<p style="margin-bottom:10px">' + esc(c.nome) + " · " + esc(P.PERFIS[c.papel].nome) + ". O convite vale por 7 dias. Quando a pessoa criar a senha, a situação muda para Convite aceito.</p>" +
      U.msgBloco(c.nome + " (" + (c.tel || "celular cadastrado") + ")", msgConvite(c)) +
      '<div class="acoes" style="margin-top:12px"><button class="bt dc" type="button" data-acao="copiarLink" data-id="' + c.id + '">' + ic("copiar") + 'Copiar o link</button><button class="bt ln" type="button" data-acao="abrirLinkConvite" data-id="' + c.id + '">Abrir o link (prévia)</button></div>' +
      '<p class="nota" style="margin-top:10px">Na prévia, "Abrir o link" sai da sua conta e mostra o que a pessoa vê ao tocar no link.</p>';
    U.abrirCamada(el);
  }
  A.convidar = function (b) {
    var c = P.contaPor(b.dataset.id); if (!c) return;
    c.convite = { st: "Enviado", em: HOJE, env: HOJE, tok: token() };
    P.log("Enviou o convite de primeiro acesso para " + c.nome); P.salvar(); P.rerender(true); abrirConviteDlg(c, false);
  };
  A.copiarLink = function (b) { var c = P.contaPor(b.dataset.id), l = linkConvite(c); try { navigator.clipboard.writeText(l); } catch (e) { } P.toast("Link do convite copiado."); };
  A.abrirLinkConvite = function (b) { var c = P.contaPor(b.dataset.id); U.fecharCamadas(true); location.hash = "#/convite?c=" + c.id + "&t=" + c.convite.tok; };

  // criar o acesso de alguém da equipe que ainda não tem conta
  function semConta() { var tem = {}; P.contas().forEach(function (c) { tem[c.func] = 1; }); return B.F.filter(function (f) { return !tem[f.id] && !(S().funcInativos || {})[f.id]; }); }
  var PAPEIS = [["professor", "Professor"], ["secretaria", "Secretaria"], ["coordenacao", "Coordenação"], ["portaria", "Portaria"], ["direcao", "Direção"]];
  function papelDe(f) { return f.setor == "Portaria" ? "portaria" : f.setor == "Secretaria" ? "secretaria" : f.setor == "Coordenação" ? "coordenacao" : f.setor == "Direção" ? "direcao" : "professor"; }
  U.blocoConvidar = function () {
    var L = semConta().filter(function (f) { return f.setor != "Cozinha" && f.setor != "Apoio"; });
    return '<form class="cx form" data-form="criarAcesso"><h2>Convidar alguém da equipe</h2><p class="muted">Cria a conta da pessoa e monta a mensagem de WhatsApp com o link para ela criar a senha. Para alguém que acabou de chegar, use Funcionários, Novo funcionário.</p>' +
      '<div class="linha2"><div class="campo"><label for="cv-f">Pessoa</label><select class="in" id="cv-f" name="func" data-muda="cvPapel">' + L.map(function (f) { return '<option value="' + f.id + '">' + esc(f.nome + " · " + f.cargo) + "</option>"; }).join("") + '</select></div><div class="campo"><label for="cv-p">Papel no portal</label><select class="in" id="cv-p" name="papel">' + PAPEIS.map(function (p) { return '<option value="' + p[0] + '"' + (L[0] && papelDe(L[0]) == p[0] ? " selected" : "") + ">" + p[1] + "</option>"; }).join("") + '</select></div></div><button class="bt gr" type="submit">Criar o acesso e convidar</button></form>';
  };
  function login(n) { return n.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().split(" ").filter(function (x, i, l) { return i == 0 || i == l.length - 1; }).join(".") + "@dombosco.exemplo"; }
  function criarConta(f, papel) {
    var s = S(), id = "k" + (s.contas.length + 1); while (P.contaPor(id)) id += "x";
    var c = { id: id, func: f.id, nome: f.nome, papel: papel, login: f.email || login(f.nome), tel: f.tel, cpf: f.cpf || "", status: "Ativa", aparelhos: [], ultimo: "", sessoes: 0, convite: { st: "Enviado", em: HOJE, env: HOJE, tok: token() } };
    s.contas.push(c); s.avisosSeg.unshift({ em: HOJE + " " + P.agora(), tipo: "in", txt: "Conta de " + f.nome + " criada por " + ((P.contaAtual() || {}).nome || "Direção") + "; convite enviado." });
    P.log("Criou o acesso de " + f.nome + " (" + P.PERFIS[papel].nome + ") e enviou o convite"); P.salvar();
    return c;
  }
  F.criarAcesso = function (f) { var fu = P.func(f.func.value); if (!fu) return; var c = criarConta(fu, f.papel.value); P.rerender(true); abrirConviteDlg(c, true); };
  A.cvPapel = function (sel) { var fu = P.func(sel.value), p = document.getElementById("cv-p"); if (fu && p) p.value = papelDe(fu); };

  // cadastro de funcionário novo (com acesso e convite)
  (S().funcNovos || []).forEach(P.addFunc);
  // Novo funcionário com os componentes do DS: CPF (login da equipe, decisão 1) com máscara, dígito e sem repetir; vínculo; acesso até (temporário); rascunho
  var KRF = "pdb-rascunho-func";
  function rascF() { try { return JSON.parse(sessionStorage.getItem(KRF) || "{}"); } catch (e) { return {}; } }
  function cpfsEquipe() { var L = []; P.contas().forEach(function (c) { L.push(DS.digitos(U.cpfConta ? U.cpfConta(c) : "")); }); (S().funcNovos || []).forEach(function (f) { if (f.cpf) L.push(DS.digitos(f.cpf)); }); return L; }
  T.novoFunc = function () {
    var r = rascF(), v = function (k, d) { return r[k] != null ? r[k] : (d || ""); };
    return DS.cabecalho({ area: "Funcionários", titulo: "Novo funcionário", voltar: { href: "#/funcionarios", rotulo: "Voltar para a equipe" }, sobre: "Cadastro de quem acabou de chegar. Se a pessoa vai usar o portal, o acesso e o convite saem daqui mesmo." }) +
      (r.nome ? DS.alerta({ tom: "info", titulo: "Rascunho recuperado", texto: "Você saiu desta tela no meio do cadastro. Os campos voltaram como estavam.", acoesHtml: DS.botao({ rotulo: "Começar de novo", tipo: "discreto", acao: "nfLimpar" }) }) : "") +
      '<form class="form-aluno" data-form="novoFunc" novalidate>' +
      '<fieldset class="cx form-sec"><legend>Dados pessoais</legend><div class="linha2">' + DS.campo({ id: "nf-n", nome: "nome", rotulo: "Nome completo", valor: v("nome") }) + DS.campo({ id: "nf-cpf", nome: "cpf", rotulo: "CPF", mascara: "cpf", valor: v("cpf"), ajuda: "Também serve para entrar no portal." }) + "</div>" +
      '<div class="linha2">' + DS.campo({ id: "nf-t", nome: "tel", rotulo: "Celular com DDD", mascara: "telefone", valor: v("tel"), ajuda: "Recebe o convite e o código de acesso." }) + DS.campo({ id: "nf-e", nome: "email", rotulo: "E-mail da escola", opcional: true, valor: v("email"), placeholder: "nome.sobrenome@dombosco.exemplo" }) + "</div></fieldset>" +
      '<fieldset class="cx form-sec"><legend>Trabalho</legend><div class="linha2">' + DS.campo({ id: "nf-c", nome: "cargo", rotulo: "Cargo", valor: v("cargo"), placeholder: "Ex.: Professora do 2º ano" }) + DS.campo({ id: "nf-s", nome: "setor", rotulo: "Setor", tipo: "select", opcoes: ["Pedagógico", "Secretaria", "Coordenação", "Portaria", "Direção", "Apoio", "Cozinha"], valor: v("setor", "Pedagógico") }) + "</div>" +
      '<div class="linha2">' + DS.campo({ id: "nf-u", nome: "turno", rotulo: "Turno", tipo: "select", opcoes: ["Manhã", "Tarde", "Integral", "Manhã e tarde"], valor: v("turno", "Manhã") }) + DS.campo({ id: "nf-ad", nome: "admissao", rotulo: "Data de admissão", tipo: "data", opcional: true, valor: v("admissao") }) + "</div>" +
      DS.opcoes({ nome: "vinculo", legenda: "Vínculo", itens: ["CLT", "Estágio", "Temporário"], valor: v("vinculo", "CLT"), aoMudar: "nfVinculo" }) +
      '<div id="nf-ate-w"' + (v("vinculo") == "Temporário" ? "" : " hidden") + ">" + DS.campo({ id: "nf-ate", nome: "ate", rotulo: "Acesso até", tipo: "data", valor: v("ate"), ajuda: "No dia seguinte, a conta se encerra sozinha (como a do professor substituto)." }) + "</div></fieldset>" +
      '<fieldset class="cx form-sec"><legend>Acesso ao portal</legend>' + DS.opcoes({ nome: "papel", legenda: "Papel no portal", itens: [["", "Sem acesso"]].concat(PAPEIS), valor: v("papel", "professor") }) + "</fieldset>" +
      DS.aoSalvar(["a pessoa entra no cadastro da equipe", "se tiver acesso, a conta é criada e a mensagem de WhatsApp com o link para criar a senha fica pronta", "ela entra com o e-mail da escola ou com o CPF; a situação aparece em Configurações, Contas e acessos: Convite enviado, depois Convite aceito"]) +
      DS.botao({ rotulo: "Salvar e convidar", tipo: "primario", grande: true, submit: true }) + "</form>";
  };
  document.addEventListener("input", function (e) { var f = e.target.closest("form[data-form=novoFunc]"); if (f) guardarF(f); });
  document.addEventListener("change", function (e) { var f = e.target.closest("form[data-form=novoFunc]"); if (f) guardarF(f); });
  function guardarF(f) { var o = {}; new FormData(f).forEach(function (val, k) { o[k] = val; }); try { sessionStorage.setItem(KRF, JSON.stringify(o)); } catch (e) { } }
  A.nfLimpar = function () { try { sessionStorage.removeItem(KRF); } catch (e) { } P.rerender(false); };
  A.nfVinculo = function (c) { var w = document.getElementById("nf-ate-w"); if (w) w.hidden = c.value != "Temporário"; };
  F.novoFunc = function (f) {
    DS.limparErros(f);
    var g = function (k) { var x = f.querySelector("[name=" + k + "]:checked") || f[k]; return String((x && x.value) || "").trim(); };
    var nome = g("nome").replace(/\s+/g, " "), cpf = g("cpf"), tel = g("tel"), papel = g("papel"), vinc = g("vinculo") || "CLT", ate = g("ate"), n = 0;
    function erro(c, m) { n++; DS.erroCampo(f, c, m, n > 1); }
    if (nome.split(" ").length < 2) erro("nome", "Escreva o nome completo.");
    if (!DS.cpfValido(cpf)) erro("cpf", DS.digitos(cpf).length < 11 ? "CPF incompleto: são 11 números." : "Confira o CPF: os dígitos não batem.");
    else if (cpfsEquipe().indexOf(DS.digitos(cpf)) > -1) erro("cpf", "Este CPF já é de outra pessoa da equipe. Confira o número ou abra a ficha dela.");
    if (papel && DS.digitos(tel).length < 10) erro("tel", "Para receber o convite, a pessoa precisa de um celular com DDD.");
    if (vinc == "Temporário" && (!ate || ate < HOJE)) erro("ate", "Informe até quando vale o acesso (hoje ou depois).");
    if (n) return;
    var s = S(); s.funcNovos = s.funcNovos || [];
    var fu = { id: "fn" + (s.funcNovos.length + 1), nome: nome, cpf: DS.mascarar("cpf", cpf), cargo: g("cargo") || "Professor", setor: g("setor"), turno: g("turno"), tel: tel || "não informado", email: g("email"), desde: +(g("admissao") || HOJE).slice(0, 4), admissao: g("admissao"), vinculo: vinc, carga: "a definir", docs: [{ nome: "ASO admissional", val: HOJE }, { nome: "Certidão de antecedentes criminais", val: HOJE }, { nome: "Primeiros socorros (Lei Lucas)", val: HOJE }] };
    s.funcNovos.push(fu); P.addFunc(fu); P.log("Cadastrou o funcionário " + nome);
    try { sessionStorage.removeItem(KRF); } catch (e) { }
    if (!papel) { P.salvar(); P.toast(nome + " entrou no cadastro da equipe."); P.ir("#/funcionarios/" + fu.id); return; }
    var c = criarConta(fu, papel); if (vinc == "Temporário") { c.status = "Temporária"; c.ate = ate; c.motivo = "Vínculo temporário até " + P.fd(ate); P.salvar(); }
    P.ir("#/config/contas"); setTimeout(function () { abrirConviteDlg(c, true); }, 60);
  };

  // ---------- tela Criar minha senha (no visual do login) ----------
  T.abrirConvite = function (r) {
    var c = P.contaPor(r.q.c);
    if (P.contaAtual()) P.sairConta();
    V.voltar = null; V.lg = { passo: "criar", conta: c ? c.id : null, tok: r.q.t || "", invalido: !c };
  };
  function ola(t, s) { return '<div class="lg-ola"><h2>' + t + "</h2><p>" + s + "</p></div>"; }
  var OLHO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  function regras(c, s1, s2) {
    var n = String(s1 || ""), nomes = c ? c.nome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(" ").filter(function (x) { return x.length > 2; }) : [], b = n.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    var usuario = c ? c.login.split("@")[0] : "";
    return [["tam", "Pelo menos 10 caracteres", n.length >= 10], ["mix", "Letras e números", /[a-zA-Z]/.test(n) && /\d/.test(n)], ["nome", "Sem o seu nome ou o seu e-mail", n.length > 0 && !nomes.some(function (x) { return b.indexOf(x) > -1; }) && (!usuario || b.indexOf(usuario) < 0)], ["igual", "As duas senhas iguais", n.length > 0 && n === s2]];
  }
  function listaRegras(c, s1, s2) { return regras(c, s1, s2).map(function (x) { return '<li class="' + (x[2] ? "ok" : "") + '" data-r="' + x[0] + '"><span class="rg-ic" aria-hidden="true">' + (x[2] ? "✓" : "") + "</span>" + x[1] + '<span class="sr">' + (x[2] ? ": cumprida" : ": falta") + "</span></li>"; }).join(""); }
  T.loginExtra = function (g, c) {
    if (g.passo == "pendente" && c) return ola("Falta criar a sua senha", "Olá, " + esc(primeiro(c.nome)) + ".") + '<div class="alerta al" role="status"><h3>O seu acesso foi criado pela direção, mas a senha ainda não.</h3><p>Use o link do convite que chegou no seu WhatsApp em ' + fd(c.convite.env || c.convite.em) + '. Se não achar, peça à direção para reenviar.</p></div><button class="bt ln gr" type="button" data-acao="lgVolta">Voltar</button>';
    if (g.passo == "criar") {
      if (!c || g.invalido) return ola("Link de convite inválido", "Este link não abre nenhum convite.") + '<p class="lg-nota">Peça à direção da escola um convite novo.</p><button class="bt ln gr" type="button" data-acao="lgVolta">Ir para o login</button>';
      if (c.convite && c.convite.st == "Aceito") return ola("Este convite já foi usado", "A senha de " + esc(primeiro(c.nome)) + " já foi criada em " + fd(c.convite.em) + ".") + '<button class="bt lj gr" type="button" data-acao="lgVolta">Entrar com e-mail e senha</button>';
      if (g.tok && c.convite && g.tok != c.convite.tok) return ola("Este link não vale mais", "A direção enviou um convite mais novo.") + '<p class="lg-nota">Use o link da mensagem mais recente ou peça à direção para reenviar.</p><button class="bt ln gr" type="button" data-acao="lgVolta">Ir para o login</button>';
      return '<form class="lg-form" data-form="lgCriar" novalidate>' + ola("Criar minha senha", "Olá, " + esc(primeiro(c.nome)) + ". Seu acesso ao Portal da Equipe está pronto. Crie a sua senha para entrar.") +
        '<div class="campo"><label for="lg-cu">Seu e-mail de acesso</label><input type="text" id="lg-cu" value="' + esc(c.login) + '" readonly autocomplete="username"></div>' +
        '<div class="campo"><label for="lg-n1">Senha nova</label><div class="lg-in"><input type="password" id="lg-n1" name="s1" autocomplete="new-password" data-digita="lgRegras" aria-describedby="lg-rg"><button class="lg-olho" type="button" data-acao="lgOlhoN" data-alvo="lg-n1" aria-label="Mostrar a senha" aria-pressed="false">' + OLHO + "</button></div></div>" +
        '<div class="campo"><label for="lg-n2">Repita a senha</label><div class="lg-in"><input type="password" id="lg-n2" name="s2" autocomplete="new-password" data-digita="lgRegras" aria-describedby="lg-rg"><button class="lg-olho" type="button" data-acao="lgOlhoN" data-alvo="lg-n2" aria-label="Mostrar a senha" aria-pressed="false">' + OLHO + "</button></div></div>" +
        '<ul class="lg-regras" id="lg-rg" aria-live="polite">' + listaRegras(c, "", "") + '</ul><p class="erro" role="alert"></p><button class="bt lj gr" type="submit">Continuar</button></form><p class="lg-termos">Acesso só para a equipe do colégio. A conta é pessoal e cada entrada fica registrada.</p>';
    }
    if (g.passo == "criarCod" && c) return '<form class="lg-form" data-form="lgCriarCod" novalidate>' + ola("Confirme que é você", "Enviamos um código de 6 números para o WhatsApp do celular terminado em 0000. Na prévia, qualquer código de 6 números serve.") +
      '<div class="campo"><label for="lg-cc">Código</label><input type="text" class="cod" id="lg-cc" name="cod" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div><p class="erro" role="alert"></p><button class="bt lj gr" type="submit">Ativar o meu acesso</button></form>';
    if (g.passo == "criado" && c) return ola("Acesso ativado", "Pronto, " + esc(primeiro(c.nome)) + ". A partir de agora você entra com " + esc(c.login) + " e a senha que acabou de criar.") +
      (standalone() ? "" : '<div class="lg-inst"><img src="icons/icon-192.png" alt="" width="48" height="48"><div><b>Instale o portal neste aparelho</b><span>Abre como um app, direto da tela de início.</span></div><button class="bt ln" type="button" data-acao="inst-abrir">' + BAIXAR + "Instalar</button></div>") +
      '<button class="bt lj gr" type="button" data-acao="lgEntrarCriado">Entrar no portal</button>';
    return "";
  };
  A.lgRegras = function () { var c = P.contaPor(V.lg.conta), a = document.getElementById("lg-n1"), b = document.getElementById("lg-n2"), ul = document.getElementById("lg-rg"); if (ul && a && b) ul.innerHTML = listaRegras(c, a.value, b.value); var e = document.querySelector("form[data-form=lgCriar] .erro"); if (e) e.textContent = ""; };
  A.lgOlhoN = function (b) { var i = document.getElementById(b.dataset.alvo), ver = i.type == "password"; i.type = ver ? "text" : "password"; b.setAttribute("aria-pressed", ver); b.setAttribute("aria-label", ver ? "Esconder a senha" : "Mostrar a senha"); };
  F.lgCriar = function (f) {
    var c = P.contaPor(V.lg.conta), e = f.querySelector(".erro"), falta = regras(c, f.s1.value, f.s2.value).filter(function (x) { return !x[2]; });
    if (falta.length) { e.textContent = "Falta: " + falta.map(function (x) { return x[1].toLowerCase(); }).join("; ") + "."; f.s1.focus(); return; }
    V.lg = { passo: "criarCod", conta: c.id }; T.caixaLogin(); var i = document.getElementById("lg-cc"); if (i) i.focus();
  };
  F.lgCriarCod = function (f) {
    var c = P.contaPor(V.lg.conta), e = f.querySelector(".erro");
    if (!/^\d{6}$/.test(f.cod.value.trim())) { e.textContent = "O código tem 6 números."; f.cod.focus(); return; }
    c.convite = { st: "Aceito", em: HOJE, env: c.convite.env || c.convite.em };
    S().avisosSeg.unshift({ em: HOJE + " " + P.agora(), tipo: "in", txt: c.nome + " criou a senha e ativou o acesso (convite aceito)." });
    P.salvar(); V.lg = { passo: "criado", conta: c.id }; T.caixaLogin();
  };
  A.lgEntrarCriado = function () { var c = P.contaPor(V.lg.conta); if (c) T.entrarConta(c); };
})();
P.iniciar();

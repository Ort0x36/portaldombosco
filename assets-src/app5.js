// Portal Dom Bosco | Equipe: contas por pessoa, login simulado, encerrar acesso, regras de acesso,
// botão "+ Registrar", busca "O que você quer fazer?", resumo "Ao salvar" e "Precisa de você hoje".
(function () {
  "use strict";
  var T = P.TELAS, A = P.ACOES, F = P.FORMS, B = P.B, HOJE = P.HOJE, V = P.V, U = P.U;
  var ic = P.ic, esc = P.esc, st = P.st, av = P.av, fd = P.fd, fdc = P.fdc;
  function S() { return P.S; }
  function primeiro(n) { return String(n).split(" ")[0]; }
  var ICO_PAPEL = { direcao: "alvo", secretaria: "doc", coordenacao: "lampada", portaria: "escudo", professor: "lousa" };
  var REGRAS = { qualquer2: "De qualquer lugar, com verificação em duas etapas", escola: "Só da rede da escola, com verificação em duas etapas", aparelho: "Só em aparelhos cadastrados da escola", qualquer: "De qualquer lugar" };
  var OPC_REGRAS = { direcao: ["qualquer2"], secretaria: ["qualquer2", "escola"], coordenacao: ["qualquer2", "escola"], portaria: ["aparelho"], professor: ["qualquer", "qualquer2"] };
  function cargo(c) { var f = P.func(c.func); return c.cargo || (f ? f.cargo : ""); }
  function papelNome(c) { return P.PERFIS[c.papel].nome; }

  // ---------- "Ao salvar": quem será avisado e onde, antes de confirmar ----------
  U.aoSalvar = function (linhas, id) {
    return '<div class="ao-salvar"' + (id ? ' id="' + id + '"' : "") + ' aria-live="polite"><p><b>Ao salvar:</b></p><ul>' + linhas.map(function (l) { return "<li>" + l + "</li>"; }).join("") + "</ul></div>";
  };
  U.paisTxt = function (a) { return a.resp.map(function (r) { return esc(primeiro(r.nome)) + " (" + esc(r.par.toLowerCase()) + ")"; }).join(" e "); };

  // ---------- entrada: a tela de login de verdade (o papel vem da conta, ninguém escolhe setor) ----------
  V.lg = V.lg || { passo: 1 };
  // Decisão 1: CPF fictício e válido de cada conta (calculado do nome, sem mudar o estado salvo)
  function cpfConta(c) {
    if (c.cpf) return DS.mascarar("cpf", DS.digitos(c.cpf));  // quem foi cadastrado com o CPF de verdade entra com ele
    var h = 7; String(c.nome).split("").forEach(function (ch) { h = (h * 31 + ch.charCodeAt(0)) % 1000000007; });
    var n = String(100000000 + h % 899999999).slice(0, 9).split("").map(Number), s = 0, i;
    for (i = 0; i < 9; i++) s += n[i] * (10 - i); n.push((s * 10) % 11 % 10); s = 0; for (i = 0; i < 10; i++) s += n[i] * (11 - i); n.push((s * 10) % 11 % 10);
    return DS.mascarar("cpf", n.join(""));
  }
  U.cpfConta = cpfConta;
  function contaPorLogin(u) {
    u = String(u || "").trim().toLowerCase(); var d = DS.digitos(u);
    if (DECISOES.loginCpf && d.length == 11 && /^[\d.\-\s]+$/.test(u)) return P.contas().filter(function (c) { return DS.digitos(cpfConta(c)) == d; })[0] || null;
    return P.contas().filter(function (c) { return c.login == u; })[0] || null;
  }
  T.pedirLogin = function (h) { V.voltar = h; V.lg = { passo: 1 }; };
  T.demoPreencher = function (id) { var c = P.contaPor(id); if (c) { V.lg = { passo: 1, u: c.login, s: "previa-dombosco" }; } };
  // Tela de login, opção 1 "Dividida com a marca" (molde em assets-src/login/, LOGIN_ESTILO no build.py). Aqui só o conteúdo do formulário.
  var OLHO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var INFO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>';
  function ola(t, s) { return '<div class="lg-ola"><h2>' + t + "</h2><p>" + s + "</p></div>"; }
  function nomePagina(h) { var m = String(h || "").replace(/^#\/?/, "").split(/[/?]/)[0]; m = m == "turmas" ? "alunos" : m; var x = P.MODS.filter(function (k) { return k.id == m; })[0]; return x ? x.nome : "a página que você pediu"; }
  var TERMOS = '<p class="lg-termos">Acesso só para a equipe do colégio. A conta é pessoal e cada entrada fica registrada.</p>';
  var SITE_ESCOLA = "https://dombosco-eta.vercel.app/";
  function rodLogin() { return '<p class="lg-sec"><button type="button" data-acao="lgPrimeiro">Primeiro acesso</button> · <a href="' + SITE_ESCOLA + '" target="_blank" rel="noopener">Site da escola' + DS.ic("externo") + "</a></p>" + TERMOS; }
  // EQ1: campos do DS (erro ao lado do campo, máscara), código com reenviar em 30 s, ajuda para quem perdeu o número, primeiro acesso explicado
  T.loginBox = function () {
    var g = V.lg, c = g.conta ? P.contaPor(g.conta) : null;
    if (g.passo == 2 && c) return '<form class="lg-form" data-form="lgCodigo" novalidate>' + ola("Código de verificação", "Olá, " + esc(primeiro(c.nome)) + ". Digite o código de 6 números do aplicativo autenticador ou do WhatsApp do celular terminado em 0000.") +
      DS.campo({ id: "lg-c", nome: "cod", rotulo: "Código", mascara: "codigo", valor: g.cod || "", ajuda: "Na prévia, qualquer código de 6 números serve." }) +
      DS.botao({ rotulo: "Entrar", tipo: "primario", grande: true, largo: true, submit: true }) +
      '<div class="lg-reenv" id="lg-reenv">' + reenviarHtml() + "</div>" +
      '<p class="lg-sec"><button type="button" data-acao="lgSemNumero">Não tenho mais acesso a este número</button></p>' + (g.semNumero ? DS.alerta({ tom: "info", titulo: "Fale com a secretaria da escola", texto: "Por segurança, o código vai só para o número cadastrado na sua conta. A secretaria confere quem você é e atualiza o número; a direção confirma a troca e o novo número passa a receber o código." }) : "") +
      '<button class="lk" type="button" data-acao="lgVolta">Usar outra conta</button></form>' + TERMOS;
    if (g.passo == "bloq" && c) return ola("Entrar", "Este e-mail não tem mais acesso.") + '<div class="alerta pe" role="alert"><h3>Este acesso foi encerrado pela direção em ' + fdc(c.desligada ? c.desligada.em : DADOS.addDias(c.ate, 1)) + '.</h3><p>A conta ' + esc(c.login) + ' não entra mais, de nenhum aparelho. Se for um engano, fale com a direção da escola.</p></div><button class="bt ln gr" type="button" data-acao="lgVolta">Voltar</button>';
    if (g.passo == "primeiro") return ola("Primeiro acesso", "A conta da equipe é criada pela direção. Ninguém cria a própria conta.") +
      '<ol class="lg-passos"><li><b>A direção cria o seu acesso</b><span>Com o seu e-mail da escola e o seu celular.</span></li><li><b>Chega uma mensagem no seu WhatsApp</b><span>"Seu acesso ao Portal da Equipe Dom Bosco está pronto. Toque aqui para criar sua senha", com um link que vale 7 dias.</span></li><li><b>Você cria a sua senha</b><span>Pelo link, no próprio celular, com um código de confirmação.</span></li><li><b>Pronto: entre com e-mail e senha</b><span>Se quiser, instale o portal como um app.</span></li></ol>' +
      DS.alerta({ tom: "info", titulo: "Não recebeu a mensagem?", texto: "Peça à direção para reenviar o convite. Ele aparece em Configurações, Contas e acessos." }) +
      '<button class="bt ln gr" type="button" data-acao="lgVolta">Voltar para o login</button>';
    if (T.loginExtra) { var ex = T.loginExtra(g, c); if (ex) return ex; }
    if (g.passo == "esqueci") return g.enviado ? ola("Confira o seu e-mail", "O link chega em instantes.") + '<div class="alerta ok" role="status"><h3>Link enviado</h3><p>Se o endereço estiver cadastrado, o link para criar uma senha nova já foi enviado. Ele vale por 30 minutos. Olhe também a caixa de spam.</p></div><button class="bt ln gr" type="button" data-acao="lgVolta">Voltar para o login</button>' :
      '<form class="lg-form" data-form="lgEsqueci" novalidate>' + ola("Esqueceu a senha?", "Digite o seu e-mail da escola. Você recebe um link para criar uma senha nova.") + DS.campo({ id: "lg-e", nome: "u", rotulo: "E-mail", valor: g.u || "", inputmode: "email", autocomplete: "username" }) + DS.botao({ rotulo: "Enviar o link", tipo: "primario", grande: true, largo: true, submit: true }) + '<button class="lk" type="button" data-acao="lgVolta">Voltar para o login</button></form>';
    return (V.voltar ? '<p class="lg-falta" role="status">' + INFO + "<span><b>Falta entrar.</b> Depois do login, você volta direto para " + esc(nomePagina(V.voltar)) + ".</span></p>" : "") +
      '<form class="lg-form" data-form="lgEntrar" novalidate>' + ola("Que bom ver você de novo", DECISOES.loginCpf ? "Entre com o seu e-mail da escola ou o seu CPF, e a sua senha." : "Entre com o seu e-mail da escola e a sua senha.") +
      DS.campo({ id: "lg-u", nome: "u", rotulo: DECISOES.loginCpf ? "E-mail ou CPF" : "E-mail da escola", mascara: DECISOES.loginCpf ? "email-cpf" : null, inputmode: "email", autocomplete: "username", valor: g.u || "", erro: g.erro || "" }) +
      DS.campo({ id: "lg-s", nome: "s", rotulo: "Senha", tipo: "senha", valor: g.s || "", autocomplete: "current-password", rotuloDireitaHtml: '<button class="lg-esq" type="button" data-acao="lgEsqueci">Esqueceu a senha?</button>' }) +
      DS.botao({ rotulo: "Entrar", tipo: "primario", grande: true, largo: true, submit: true }) +
      rodLogin() + "</form>";
  };
  var reenvT = null;
  function reenviarHtml() { var r = V.lg.reenvAte ? Math.max(0, Math.ceil((V.lg.reenvAte - Date.now()) / 1000)) : 0; return r > 0 ? '<p class="lg-nota" aria-live="polite">Reenviar o código em ' + r + " s</p>" : '<button class="ds-bt-texto" type="button" data-acao="lgReenviar">Reenviar código</button>'; }
  function tic() { clearTimeout(reenvT); var el = document.getElementById("lg-reenv"); if (!el || V.lg.passo != 2) return; el.innerHTML = reenviarHtml(); if (V.lg.reenvAte > Date.now()) reenvT = setTimeout(tic, 1000); }
  A.lgReenviar = function (b) { DS.enviando(b, { texto: "Enviando o código" }).then(function () { V.lg.reenvAte = Date.now() + 30000; tic(); P.toast("Prévia: no portal real, um código novo vai para o WhatsApp do celular terminado em 0000.", { tipo: "info" }); }); };
  A.lgSemNumero = function () { var i = document.getElementById("lg-c"); V.lg.cod = i ? i.value : ""; V.lg.semNumero = true; caixa(); };
  A.lgPrimeiro = function () { V.lg = { passo: "primeiro" }; caixa(); var h = document.querySelector("#login-box h2"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } };
  A.lgOlho = function (b) { var i = document.getElementById("lg-s"), ver = i.type == "password"; i.type = ver ? "text" : "password"; b.setAttribute("aria-pressed", ver); b.setAttribute("aria-label", ver ? "Esconder a senha" : "Mostrar a senha"); };
  A.lgAjuda = function () { P.toast("A conta é criada pela direção. Peça o convite: ele chega no seu WhatsApp com o link para criar a senha."); };
  function caixa() { var b = document.getElementById("login-box"); if (b) b.innerHTML = T.loginBox(); }
  function entrar(c) {
    if (!P.setConta(c.id)) { V.lg = { passo: "bloq", conta: c.id }; caixa(); return; }
    var volta = V.voltar; V.voltar = null; V.lg = { passo: 1 };
    P.log("Entrou no portal"); P.salvar(); if (U.depoisDoLogin) U.depoisDoLogin();
    P.toast("Olá, " + primeiro(c.nome) + ". Você entrou como " + P.PERFIS[c.papel].nome + ".");
    var m = volta ? volta.replace(/^#\/?/, "").split(/[/?]/)[0] : "";
    P.ir(m && P.pode(m == "turmas" ? "alunos" : m) ? volta : "#/" + P.PERFIS[c.papel].home);
  }
  F.lgEntrar = function (f) {
    var u = f.u.value.trim(), c = contaPorLogin(u);
    V.lg.u = u; V.lg.s = f.s.value; V.lg.erro = ""; DS.limparErros(f);
    if (!u) { DS.erroCampo(f, "u", "Digite o seu e-mail da escola."); if (!f.s.value) DS.erroCampo(f, "s", "Digite a sua senha.", true); return; }
    if (!f.s.value) { DS.erroCampo(f, "s", "Digite a sua senha."); return; }
    if (!c) { DS.erroCampo(f, "u", (DECISOES.loginCpf && DS.digitos(u).length == 11 ? "Não encontramos uma conta com esse CPF. Confira os números ou entre com o e-mail da escola." : "Não encontramos uma conta com esse e-mail. Confira o endereço da escola, por exemplo nome.sobrenome@dombosco.exemplo.")); return; }
    if (!P.contaAtiva(c)) { V.lg = { passo: "bloq", conta: c.id }; P.log("Tentativa de entrar numa conta encerrada: " + c.nome); S().avisosSeg.unshift({ em: HOJE + " " + P.agora(), tipo: "pe", txt: "Tentativa de entrar na conta encerrada de " + c.nome + ". Ninguém entrou." }); P.salvar(); caixa(); return; }
    if (c.convite && c.convite.st == "Enviado") { V.lg = { passo: "pendente", conta: c.id }; caixa(); return; }
    var regra = S().regrasAcesso[c.papel];
    if (regra == "qualquer") return entrar(c);
    if (regra == "aparelho") { P.toast("Aparelho cadastrado da escola reconhecido."); return entrar(c); }
    V.lg = { passo: 2, conta: c.id, cod: "", reenvAte: Date.now() + 30000 }; caixa(); tic(); var i = document.getElementById("lg-c"); if (i) i.focus();
  };
  T.entrarConta = entrar; T.caixaLogin = caixa;
  F.lgCodigo = function (f) {
    var c = P.contaPor(V.lg.conta); DS.limparErros(f);
    if (!/^\d{6}$/.test(f.cod.value.trim())) { DS.erroCampo(f, "cod", "O código tem 6 números."); return; }
    entrar(c);
  };
  F.lgEsqueci = function (f) { if (!f.u.value.trim()) { DS.erroCampo(f, "u", "Digite o seu e-mail da escola."); return; } V.lg = { passo: "esqueci", enviado: true }; caixa(); };
  A.lgEsqueci = function () { V.lg = { passo: "esqueci", u: (document.getElementById("lg-u") || {}).value || "" }; caixa(); var i = document.getElementById("lg-e"); if (i) i.focus(); };
  A.lgVolta = function () { V.lg = { passo: 1 }; caixa(); var i = document.getElementById("lg-u"); if (i) i.focus(); };

  // ---------- contas de demonstração: ferramenta da prévia, fora da interface do produto ----------
  A.abrirDemo = function (b) {
    ultimoFoco = b; var el = document.getElementById("demo"), eu = P.contaAtual();
    el.innerHTML = '<div class="acoes-top"><h2 id="demo-t">Contas de demonstração</h2><button class="bt dc g-x" type="button" data-acao="fecharCamadas" aria-label="Fechar">' + ic("x") + '</button></div>' +
      '<p class="muted" style="margin-bottom:12px">Só existe na prévia. "Usar esta conta" preenche o login e mostra o acesso acontecendo, com o papel que vem da conta.</p><ul class="demo-l">' +
      P.contas().map(function (c) { var ok = P.contaAtiva(c); return "<li>" + av(c.nome) + '<div class="demo-n"><b>' + esc(c.nome) + "</b><small>" + esc(papelNome(c) + " · " + cargo(c)) + "</small><small>" + esc(c.login) + (DECISOES.loginCpf ? " · CPF " + cpfConta(c) : "") + "</small><small>" + chipSit(c) + (eu && eu.id == c.id ? " " + st("Em uso agora", "in") : "") + '</small></div><button class="bt dc" type="button" data-acao="usarConta" data-id="' + c.id + '">Usar esta conta</button></li>'; }).join("") +
      '</ul><div class="acoes" style="margin-top:14px">' + (eu ? DS.botao({ rotulo: "Sair da conta de " + primeiro(eu.nome), tipo: "sair", acao: "sairDemo" }) : "") + '<button class="bt dc" type="button" data-acao="restaurarDemo">Restaurar a prévia</button></div><p class="nota" style="margin-top:10px">Tudo aqui é fictício e fica só neste aparelho.</p>';
    abrir(el); var x = el.querySelector("[data-acao=usarConta]"); if (x) x.focus();
  };
  A.sairDemo = function () { fecharCamadas(true); A.sair(); };
  A.restaurarDemo = function () { fecharCamadas(true); A.restaurar(); };
  function digitar(inp, txt, fim) {
    if (!inp) return;
    if (P.reduz) { inp.value = txt; return fim(); }
    var i = 0; (function passo() { inp.value = txt.slice(0, ++i); if (i < txt.length) setTimeout(passo, 22); else fim(); })();
  }
  function enviar(f) { if (f.requestSubmit) f.requestSubmit(); else f.querySelector("[type=submit]").click(); }
  A.usarConta = function (b) {
    var c = P.contaPor(b.dataset.id); fecharCamadas(true);
    if (P.contaAtual()) { P.log("Saiu do portal"); P.salvar(); }
    P.sairConta(); V.voltar = null; V.lg = { passo: 1 }; P.ir("#/");
    setTimeout(function () {
      var f = document.querySelector("form[data-form=lgEntrar]"); if (!f) return;
      f.scrollIntoView({ block: "center", behavior: P.reduz ? "auto" : "smooth" });
      digitar(f.u, c.login, function () { digitar(f.s, "previa-dombosco", function () { setTimeout(function () {
        enviar(f);
        setTimeout(function () { var g = document.querySelector("form[data-form=lgCodigo]"); if (!g) return; digitar(g.cod, "482913", function () { setTimeout(function () { enviar(g); }, 450); }); }, 450);
      }, 300); }); });
    }, 350);
  };

  // ---------- contas e acessos (Configurações) ----------
  function pendencias(c) {
    var s = S(), L = [];
    s.ocorrencias.forEach(function (o) { if (o.resp == c.nome && o.status != "Encerrada") L.push({ k: "oc", id: o.id, txt: "Ocorrência " + o.id + " (" + o.tipo.toLowerCase() + "), " + o.status.toLowerCase() }); });
    s.pedidos.forEach(function (p) { if (p.resp == c.nome && U.pedidoAberto(p)) L.push({ k: "pe", id: p.id, txt: "Pedido " + p.id + " (" + p.tipo.toLowerCase() + "), prazo " + fd(p.prazo) }); });
    s.aulas.forEach(function (a) { if (a.cobre == c.func) L.push({ k: "au", id: a.id, txt: "Substituição: " + U.nomeT(a.turma) + ", " + a.ordem + " às " + a.inicio }); });
    return L;
  }
  P.pendencias = pendencias;
  function chipSit(c) { var t = P.situacao(c); return st(t, c.status == "Desligada" || !P.contaAtiva(c) ? "pe" : c.status == "Temporária" ? "al" : "ok"); }
  T.cfgContas = function () {
    var s = S(), eu = P.contaAtual(), ok = s.contas.filter(function (c) { return c.id == V.encerrou; })[0];
    var h = "";
    if (ok) { var dest = ok.desligada && ok.desligada.para; h += '<div class="alerta ok"><h3>Acesso de ' + esc(ok.nome) + ' encerrado</h3><p>' + (dest ? esc(ok.desligada.n) + (ok.desligada.n == 1 ? " pendência passou" : " pendências passaram") + " para " + esc(dest) + ". " : "") + 'O histórico continua guardado. Teste: na entrada, a conta de ' + esc(primeiro(ok.nome)) + ' mostra "acesso encerrado", e as outras contas de ' + esc(papelNome(ok)) + " entram normalmente.</p></div>"; }
    h += '<p class="nota">Cada pessoa tem a própria conta. O setor é o papel da conta: encerrar o acesso de uma pessoa não mexe nas outras contas do mesmo setor.</p>';
    h += '<p class="nota">' + ic("info", "ii") + ' Onde a equipe entra: na versão real, pelo endereço próprio do Portal da Equipe ou pelo app instalado nos aparelhos da escola. O Portal da Equipe não aparece no site público da escola; lá fica só o link do Portal do Aluno e da Família.</p>';
    h += '<section class="cx tbx">' + U.tabela([{ t: "Pessoa", c: "prim" }, { t: "Papel" }, { t: "Situação" }, { t: "Último acesso" }, { t: "Aparelhos" }, { t: "Ação" }], s.contas.map(function (c) {
      var acao = c.papel == "direcao" ? '<span class="nota">A direção não encerra o próprio acesso</span>' : P.contaAtiva(c) ? DS.botao({ rotulo: "Encerrar acesso", tipo: "perigo", href: "#/config/contas/" + c.id + "/encerrar" }) : (c.status == "Desligada" ? '<button class="bt dc" type="button" data-acao="reativar" data-id="' + c.id + '">Reativar</button>' : "");
      if (U.acaoConvite && U.acaoConvite(c)) acao = U.acaoConvite(c) + " " + acao;
      return { cells: [U.pes(c.nome, esc(c.login)), esc(papelNome(c) + " · " + cargo(c)), chipSit(c) + (U.notaConvite ? U.notaConvite(c) : "") + (c.status == "Temporária" && c.motivo ? '<br><span class="nota">' + esc(c.motivo) + "</span>" : ""), c.status == "Desligada" ? '<span class="nota">Sessões encerradas</span>' : esc(U.ultimoAcesso(c)), c.status == "Desligada" ? "0" : !c.aparelhos.length ? '<span class="muted">Nenhum ainda</span>' : esc(c.aparelhos.join(", ")), acao] };
    })) + "</section>";
    h += '<p class="nota">Conta temporária (professor substituto, estagiário): tem data de fim e se encerra sozinha no dia seguinte.</p>';
    if (U.blocoConvidar) h += U.blocoConvidar();
    var ve = [], AL = s.vinculosEnc || {}; Object.keys(AL).forEach(function (id) { AL[id].forEach(function (x) { ve.push([P.aluno(id), x]); }); });
    h += '<section class="cx"><h2>Famílias e alunos (Portal do Aluno e da Família)</h2><ul class="lista">' +
      '<li><span class="ic">' + ic("trava") + '</span><div><div class="t">Responsável: CPF e código no WhatsApp, sem senha para esquecer</div><div class="d">Se alguém deixa de ser responsável (troca de guarda com decisão judicial), a secretaria encerra o vínculo com aquele aluno, não a conta inteira.</div></div></li>' +
      ve.map(function (z) { return '<li><span class="ic pe">' + ic("alerta") + '</span><div><div class="t">' + esc(z[1].resp) + ": vínculo com " + esc(z[0].nome.split(" ")[0]) + " encerrado em " + fd(z[1].em) + '</div><div class="d">' + esc(z[1].motivo.charAt(0).toUpperCase() + z[1].motivo.slice(1)) + '. Saiu também da lista de quem pode buscar. <a href="#/alunos/' + z[0].id + '" style="color:var(--marinho);font-weight:700;display:inline-block;padding:10px 0">Ver a ficha</a></div></div></li>'; }).join("") +
      '<li><span class="ic">' + ic("pedidos") + '</span><div><div class="t">Ex-alunos: somente documentos, por um prazo</div><div class="d">Quem sai da escola (transferência ou conclusão) entra só para baixar declarações e histórico até a data definida; depois o acesso se encerra.' + (s.exAlunos || []).map(function (x) { return " Ex.: " + esc(x.nome) + ", " + esc(x.saida.charAt(0).toLowerCase() + x.saida.slice(1)) + ", até " + fdc(x.ate) + "."; }).join("") + "</div></div></li></ul></section>";
    return h;
  };
  A.reativar = function (b) { var c = P.contaPor(b.dataset.id); c.status = "Ativa"; c.reativada = HOJE; delete c.desligada; V.encerrou = null; P.log("Reativou o acesso de " + c.nome); S().avisosSeg.unshift({ em: HOJE + " " + P.agora(), tipo: "in", txt: "Acesso de " + c.nome + " reativado por " + P.contaAtual().nome + "." }); P.salvar(); P.toast("Acesso de " + c.nome + " reativado."); P.rerender(true); };
  T.cfgEncerrar = function (c) {
    if (!c || c.papel == "direcao") return '<p class="nota">Esta conta não pode ser encerrada por aqui.</p>';
    if (!P.contaAtiva(c)) return '<div class="alerta pe"><h3>Este acesso já está encerrado</h3><p>' + esc(P.situacao(c)) + '.</p></div><p><a class="bt ln" href="#/config/contas">Voltar para as contas</a></p>';
    var outros = P.contas().filter(function (x) { return x.id != c.id && x.papel == c.papel && P.contaAtiva(x); });
    if (!outros.length) outros = P.contas().filter(function (x) { return x.papel == "direcao" && P.contaAtiva(x); });
    var pend = pendencias(c), nm = esc(primeiro(c.nome));
    var h = DS.trilha([{ rotulo: "Configurações e LGPD", href: "#/config" }, { rotulo: "Contas e acessos", href: "#/config/contas" }, { rotulo: c.nome }]) + U.ph("Configurações e LGPD", "Encerrar o acesso de " + esc(c.nome), esc(papelNome(c) + " · " + cargo(c)) + ". A conta de " + nm + " deixa de entrar; as outras contas de " + esc(papelNome(c)) + " continuam como estão.");
    h += '<form class="cx form" data-form="encerrar" data-id="' + c.id + '"><ol class="passos">' +
      "<li><b>1. Bloquear agora</b><p>A senha e o código de verificação de " + nm + " deixam de funcionar na hora.</p></li>" +
      "<li><b>2. Encerrar as sessões abertas</b><p>" + P.plural(c.sessoes || c.aparelhos.length, "aparelho com sessão aberta", "aparelhos com sessão aberta") + ": " + esc(c.aparelhos.join(", ")) + ". Saem do portal mesmo com a tela aberta.</p></li>" +
      "<li><b>3. Passar as pendências</b>" + (pend.length ? "<p>" + P.plural(pend.length, "pendência em aberto", "pendências em aberto") + ' de ' + nm + ':</p><ul class="pend">' + pend.map(function (x) { return "<li>" + esc(x.txt) + "</li>"; }).join("") + '</ul><div class="campo" style="margin-top:10px"><label for="enc-p">Passar para</label>' + U.sel("para", outros.map(function (o) { return [o.id, o.nome + " (" + papelNome(o) + ")"]; }), outros[0] ? outros[0].id : "", "enc-p", ' data-muda="encResumo" data-id="' + c.id + '"') + "</div>" : "<p>Nenhuma pendência em aberto.</p>") + "</li>" +
      "<li><b>4. Confirmar</b>" + resumoEnc(c, outros[0], pend.length) + "</li></ol>" +
      '<button class="bt pe gr" type="submit">Encerrar o acesso de ' + nm + "</button></form>";
    return h;
  };
  function resumoEnc(c, dest, n) {
    var nm = esc(primeiro(c.nome));
    return U.aoSalvar([nm + " não entra mais, de nenhum aparelho; a tela de entrada mostra que o acesso foi encerrado", n && dest ? P.plural(n, "pendência passa", "pendências passam") + " para " + esc(dest.nome) + ", que recebe o aviso" : "nenhuma pendência para passar", "o histórico do que " + nm + " fez continua guardado; a conta fica como Desligada e pode ser reativada", "o aviso entra nos avisos de segurança da direção"], "enc-resumo");
  }
  A.encResumo = function (s) { var c = P.contaPor(s.dataset.id), d = P.contaPor(s.value), el = document.getElementById("enc-resumo"); if (el) el.outerHTML = resumoEnc(c, d, pendencias(c).length); };
  F.encerrar = function (f) {
    var s = S(), c = P.contaPor(f.dataset.id), eu = P.contaAtual(), pend = pendencias(c), dest = f.para ? P.contaPor(f.para.value) : null;
    pend.forEach(function (x) {
      if (!dest) return;
      if (x.k == "oc") { var o = s.ocorrencias.filter(function (y) { return y.id == x.id; })[0]; o.resp = dest.nome; o.hist.push({ st: "Acompanhamento passou para " + dest.nome, em: HOJE, por: eu.nome }); }
      if (x.k == "pe") { var p = s.pedidos.filter(function (y) { return y.id == x.id; })[0]; p.resp = dest.nome; p.hist.push({ st: "Passou para " + dest.nome, em: HOJE, por: eu.nome }); }
      if (x.k == "au") { var a = s.aulas.filter(function (y) { return y.id == x.id; })[0]; a.cobre = dest.func; }
    });
    c.status = "Desligada"; c.sessoes = 0; c.desligada = { em: HOJE, hora: P.agora(), por: eu.nome, para: dest && pend.length ? dest.nome : "", n: pend.length };
    s.avisosSeg.unshift({ em: HOJE + " " + P.agora(), tipo: "in", txt: "Acesso de " + c.nome + " encerrado por " + eu.nome + (dest && pend.length ? ". " + P.plural(pend.length, "pendência passou", "pendências passaram") + " para " + dest.nome : "") + "." });
    P.log("Encerrou o acesso de " + c.nome); V.encerrou = c.id; P.salvar();
    P.toast("Acesso de " + c.nome + " encerrado. As sessões abertas foram derrubadas."); P.ir("#/config/contas");
  };

  // ---------- regras de acesso por perfil ----------
  T.cfgRegrasAcesso = function () {
    var s = S(), g = s.regrasAcesso;
    var h = '<p class="nota">' + ic("info", "ii") + " Simulação: na versão real, \"só da escola\" usa o endereço de internet da escola ou o aparelho cadastrado. A direção liga e desliga cada regra.</p>";
    h += '<form class="cx form" data-form="regrasAcesso" style="max-width:860px"><h2>Quem entra de onde</h2>' + P.ORDEM.map(function (k) {
      var op = OPC_REGRAS[k];
      return '<div class="campo"><label for="ra-' + k + '">' + esc(P.PERFIS[k].nome) + "</label>" + (op.length > 1 ? U.sel(k, op.map(function (o) { return [o, REGRAS[o]]; }), g[k], "ra-" + k) : '<p id="ra-' + k + '" style="font-weight:600">' + REGRAS[op[0]] + "</p>") + "</div>";
    }).join("") + '<button class="bt gr" type="submit">Salvar regras de acesso</button></form>';
    h += '<section class="cx"><div class="cx-h"><h2>Aparelhos cadastrados da portaria</h2><button class="bt dc" type="button" data-acao="novoAparelho">' + ic("mais") + 'Cadastrar aparelho</button></div><ul class="lista">' + s.aparelhos.map(function (a) { return '<li><span class="ic">' + ic("portaria") + '</span><div><div class="t">' + esc(a.nome) + '</div><div class="d">' + esc(a.local) + " · cadastrado em " + fdc(a.desde) + '</div></div><button class="bt dc fim" type="button" data-acao="tirarAparelho" data-id="' + a.id + '">Remover</button></li>'; }).join("") + '</ul><p class="nota" style="margin-top:10px">A conta da portaria só entra nestes aparelhos. Celular pessoal do porteiro não entra.</p></section>';
    h += '<section class="cx"><h2>Avisos de segurança</h2><ul class="lista">' + avisosSeg(8) + "</ul></section>";
    return h;
  };
  function avisosSeg(n) { var L = S().avisosSeg.slice(0, n); return L.length ? L.map(function (a) { return '<li><span class="ic ' + a.tipo + '">' + ic(a.tipo == "pe" ? "alerta" : "trava") + '</span><div><div class="t">' + esc(a.txt) + '</div><div class="d">' + fd(a.em) + " às " + a.em.slice(11) + "</div></div></li>"; }).join("") : '<li><div class="d">Nenhum aviso.</div></li>'; }
  U.avisosSeg = avisosSeg;
  F.regrasAcesso = function (f) { var g = S().regrasAcesso; P.ORDEM.forEach(function (k) { if (f[k] && f[k].value) g[k] = f[k].value; }); P.log("Alterou as regras de acesso"); P.salvar(); P.toast("Regras de acesso salvas. Valem no próximo login de cada pessoa."); P.rerender(true); };
  A.novoAparelho = function () { P.toast("Prévia: no portal real, a direção abre o portal no aparelho novo e confirma com o código dela."); };
  A.tirarAparelho = function (b) { var s = S(), a = s.aparelhos.filter(function (x) { return x.id == b.dataset.id; })[0]; s.aparelhos = s.aparelhos.filter(function (x) { return x !== a; }); s.avisosSeg.unshift({ em: HOJE + " " + P.agora(), tipo: "in", txt: "Aparelho removido da portaria: " + a.nome + "." }); P.log("Removeu um aparelho cadastrado"); P.salvar(); P.toast(a.nome + " removido. A portaria não entra mais por ele."); P.rerender(true); };

  // ---------- "+ Registrar": as ações mais comuns de cada perfil, escritas como verbo ----------
  var ACOES_PERFIL = {
    professor: [["Registrar ocorrência", "#/ocorrencias/nova", "ocorrencias", "aluno briga celular bullying"], ["Fazer a chamada", "#/professor/chamada", "lista", "presença falta frequência"], ["Ver a agenda da escola", "#/comunicados/agenda", "comunicados", "reunião evento"]],
    portaria: [["Registrar atraso", "#/portaria/atraso", "relogio", "atrasado chegou tarde"], ["Saída antecipada", "#/portaria/saida", "saida", "buscar sair cedo autorizado"], ["Registrar visitante", "#/portaria/visitantes", "visitante", "visita entrada fornecedor"]],
    coordenacao: [["Registrar ocorrência", "#/ocorrencias/nova", "ocorrencias", "briga bullying violência"], ["Faltou professor", "#/funcionarios/substituicoes", "funcionarios", "substituição atestado cobrir aula"], ["Guardar celular", "#/ocorrencias/celular", "lista", "celular guarda"], ["Avisar as famílias", "#/comunicados/novo", "comunicados", "comunicado aviso recado"], ["Procurar quem está faltando", "#/alunos/busca-ativa", "busca", "faltas busca ativa"]],
    secretaria: [["Novo pedido", "#/pedidos/novo", "pedidos", "declaração histórico transferência requerimento boleto"], ["Nova família interessada", "#/matriculas/novo", "matriculas", "matrícula visita interessado"], ["Aprovar autorizados", "#/pedidos?f=autorizados", "alunos", "autorizado buscar"], ["Avisar as famílias", "#/comunicados/novo", "comunicados", "comunicado aviso recado"], ["Publicar evento", "#/comunicados/agenda/novo", "comunicados", "reunião festa agenda"], ["Cadastrar aluno", "#/alunos/novo", "alunos", "aluno novo transferência matrícula cadastro"]],
    direcao: [["Avisar as famílias", "#/comunicados/novo", "comunicados", "comunicado aviso recado"], ["Publicar evento", "#/comunicados/agenda/novo", "comunicados", "reunião festa agenda"], ["Faltou professor", "#/funcionarios/substituicoes", "funcionarios", "substituição atestado cobrir aula"], ["Registrar ausência de funcionário", "#/funcionarios/ausencias", "funcionarios", "atestado falta desligamento demissão"], ["Registrar ocorrência", "#/ocorrencias/nova", "ocorrencias", "briga bullying"], ["Encerrar o acesso de alguém", "#/config/contas", "config", "demissão desligar senha conta acesso"], ["Cadastrar aluno", "#/alunos/novo", "alunos", "aluno novo transferência matrícula cadastro"], ["Cadastrar funcionário", "#/funcionarios/novo", "funcionarios", "funcionário professor contratação equipe cadastro"]]
  };
  function abrir(el) { fecharCamadas(true); el.hidden = false; document.getElementById("veu2").hidden = false; document.documentElement.classList.add("camada-on"); }
  function fecharCamadas(silencio) {
    ["acoes", "busca-g", "demo", "dlg", "veu2"].forEach(function (id) { var e = document.getElementById(id); if (e) e.hidden = true; });
    document.documentElement.classList.remove("camada-on");
    if (!silencio && ultimoFoco && document.body.contains(ultimoFoco)) ultimoFoco.focus({ preventScroll: true });
  }
  var ultimoFoco = null, obsAt = null;
  U.abrirCamada = function (el) { ultimoFoco = document.activeElement; abrir(el); }; U.fecharCamadas = fecharCamadas;
  A.fecharCamadas = function () { fecharCamadas(); };
  A.abrirAcoes = function (b) {
    if (!P.perfil) return;
    ultimoFoco = b; var el = document.getElementById("acoes"), L = ACOES_PERFIL[P.perfil] || [];
    el.innerHTML = '<div class="acoes-top"><h2 id="acoes-t">Registrar</h2><button class="bt dc g-x" type="button" data-acao="fecharCamadas" aria-label="Fechar">' + ic("x") + '</button></div><p class="muted" style="margin-bottom:10px">O que você quer fazer agora?</p><ul class="acoes-l">' +
      L.map(function (x, i) { return '<li><a href="' + x[1] + '" data-acao="irAcao" data-h="' + x[1] + '"' + (i == 0 ? ' class="prim"' : "") + ">" + ic(x[2]) + "<span>" + esc(x[0]) + "</span>" + ic("seta") + "</a></li>"; }).join("") +
      '</ul><button class="bt ln" type="button" data-acao="abrirBusca" style="width:100%;margin-top:12px">' + ic("busca") + "Buscar uma ação, um aluno ou uma tela</button>";
    abrir(el); var a = el.querySelector("a"); if (a) a.focus();
  };
  A.irAcao = function (a) { fecharCamadas(true); P.ir(a.dataset.h); };

  // ---------- busca "O que você quer fazer?" ----------
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  A.abrirBusca = function (b) {
    if (!P.perfil) return;
    if (b && b.closest && !b.closest("#acoes")) ultimoFoco = b;
    var el = document.getElementById("busca-g");
    el.innerHTML = '<div class="bg-top"><div class="busca"><label class="sr" for="bg-q">O que você quer fazer?</label>' + ic("busca") + '<input type="search" id="bg-q" placeholder="O que você quer fazer?" autocomplete="off" data-digita="buscaG"></div><button class="bt dc g-x" type="button" data-acao="fecharCamadas" aria-label="Fechar">' + ic("x") + '</button></div><div id="bg-res" class="bg-res">' + resultados("") + "</div>";
    abrir(el); document.getElementById("bg-q").focus();
  };
  function resultados(q) {
    var n = norm(q).trim(), pf = P.perfil, h = "";
    var acs = (ACOES_PERFIL[pf] || []).filter(function (x) { return !n || norm(x[0] + " " + x[3]).indexOf(n) > -1 || n.split(" ").every(function (w) { return norm(x[0] + " " + x[3]).indexOf(w) > -1; }); });
    if (acs.length) h += '<p class="bg-g">' + (n ? "Ações" : "Sugestões para você") + '</p><ul class="acoes-l">' + acs.slice(0, 6).map(function (x) { return '<li><a href="' + x[1] + '" data-acao="irAcao" data-h="' + x[1] + '">' + ic(x[2]) + "<span>" + esc(x[0]) + "</span>" + ic("seta") + "</a></li>"; }).join("") + "</ul>";
    if (n.length >= 2) {
      var turmasProf = pf == "professor" ? U.turmasProf().map(function (t) { return t.id; }) : null;
      var al = pf == "direcao" || pf == "secretaria" || pf == "coordenacao" || pf == "portaria" || pf == "professor" ? B.A.filter(function (a) { return P.ativo(a) && (!turmasProf || turmasProf.indexOf(a.turma) > -1) && norm(a.nome).indexOf(n) > -1; }).slice(0, 6) : [];
      if (al.length) h += '<p class="bg-g">Alunos</p><ul class="acoes-l">' + al.map(function (a) {
        var dest = pf == "portaria" ? [["Atraso", "#/portaria/atraso/" + a.id], ["Saída", "#/portaria/saida/" + a.id]] : pf == "professor" ? [["Registrar ocorrência", "#/ocorrencias/nova?aluno=" + a.id]] : [["Ficha", "#/alunos/" + a.id]];
        return '<li class="bg-al">' + av(a.nome) + '<span class="bg-n"><b>' + esc(a.nome) + "</b><small>" + esc(U.nomeT(a.turma)) + '</small></span><span class="bg-b">' + dest.map(function (d) { return '<a class="bt dc" href="' + d[1] + '" data-acao="irAcao" data-h="' + d[1] + '">' + d[0] + "</a>"; }).join("") + "</span></li>";
      }).join("") + "</ul>";
      var telas = []; (P.MENUS || {})[pf] && P.MENUS[pf].forEach(function (m) { if (norm(m[1]).indexOf(n) > -1) telas.push(m); });
      if (telas.length) h += '<p class="bg-g">Telas</p><ul class="acoes-l">' + telas.slice(0, 5).map(function (m) { return '<li><a href="#/' + m[0] + '" data-acao="irAcao" data-h="#/' + m[0] + '">' + ic(m[2]) + "<span>" + esc(m[1]) + "</span>" + ic("seta") + "</a></li>"; }).join("") + "</ul>";
    }
    return h || '<p class="vazio">Nada encontrado para "' + esc(q) + '". Tente o nome de um aluno ou um verbo, como "registrar".</p>';
  }
  A.buscaG = function (i) { document.getElementById("bg-res").innerHTML = resultados(i.value); };
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key == "k" || e.key == "K") && P.perfil && P.rota().mod && P.rota().mod != "entrar") { e.preventDefault(); A.abrirBusca(document.activeElement); return; }
    if (e.key == "Escape" && document.documentElement.classList.contains("camada-on")) { fecharCamadas(); return; }
    if (e.key == "Enter" && e.target && e.target.id == "bg-q") { var a = document.querySelector("#bg-res a"); if (a) { e.preventDefault(); a.click(); } }
  });

  // mostra os botões só com uma conta dentro do portal; o botão do celular some perto do rodapé
  T.atualizarAcoes = function () {
    var r = P.rota(), dentro = !!P.perfil && !!r.mod && r.mod != "entrar";
    document.documentElement.classList.toggle("com-acoes", dentro);
    // em tela de formulário a ação principal é o botão do próprio formulário: o "+ Registrar" do celular sai do caminho
    var form = /\/(nova|novo|encerrar)\b|\/(atraso|saida)\/|\/lead\/|\/chamada/.test(location.hash);
    var fab = document.querySelector(".fab"); if (fab) fab.hidden = !dentro || form;
    // EQ2: na portaria, os atalhos já são as mesmas ações; o botão flutuante some enquanto eles estão na tela (não cobre o atalho)
    if (fab && "IntersectionObserver" in window) { if (obsAt) obsAt.disconnect(); fab.classList.remove("some-at"); P.aoRender(function (app) { var at = app.querySelector(".atalhos"); if (!at) return; obsAt = new IntersectionObserver(function (es) { fab.classList.toggle("some-at", es.some(function (x) { return x.isIntersecting; })); }); obsAt.observe(at); }); }
    fecharCamadas(true);
  };
  if ("IntersectionObserver" in window) {
    var rod = document.querySelector("body>footer"), fab = document.querySelector(".fab");
    if (rod && fab) new IntersectionObserver(function (es) { fab.classList.toggle("some", es.some(function (x) { return x.isIntersecting; })); }, { rootMargin: "0px 0px 140px 0px" }).observe(rod);
  }

  // último acesso sem texto solto: quem nunca entrou diz por quê; data faltando vira "Sem registro"
  U.ultimoAcesso = function (c) {
    if (!c.ultimo) return c.convite && c.convite.st == "Enviado" ? "Ainda não entrou (convite enviado em " + fd(c.convite.env || c.convite.em) + ")" : "Sem registro";
    return fd(c.ultimo) + (c.ultimo.length > 11 ? " às " + c.ultimo.slice(11) : "");
  };
  // ---------- "Precisa de você hoje" ----------
  U.precisaHoje = function () {
    var s = S(), pf = P.perfil, L = [];
    function add(n, cls, i, t, d, href) { if (n) L.push([cls, i, t, d, href]); }
    if (pf == "secretaria") {
      add(s.pedidos.filter(U.vencendo).length, "al", "pedidos", P.plural(s.pedidos.filter(U.vencendo).length, "pedido vencendo", "pedidos vencendo"), "Prazo até amanhã ou já vencido.", "#/pedidos?f=vencendo");
      var au = s.pedidos.filter(function (p) { return p.tipo == "Inclusão de autorizado" && p.status == "Aguardando aprovação"; }).length; add(au, "al", "alunos", P.plural(au, "autorizado para aprovar", "autorizados para aprovar"), "Pedidos das famílias pelo Portal da Família.", "#/pedidos?f=autorizados");
      var lp = s.leads.filter(function (l) { return l.etapa != "Matriculado" && l.data <= HOJE; }).length; add(lp, "", "matriculas", P.plural(lp, "família para responder hoje", "famílias para responder hoje"), "Em Matrículas 2027, Precisa de ação.", "#/matriculas");
    } else if (pf == "coordenacao") {
      var ab = s.ocorrencias.filter(function (o) { return o.status == "Aberta"; }).length; add(ab, "pe", "ocorrencias", P.plural(ab, "ocorrência aberta", "ocorrências abertas"), "Ainda sem acompanhamento.", "#/ocorrencias?f=novas");
      var ci = s.ocorrencias.filter(function (o) { return o.status == "Família comunicada" && !o.ciencia; }).length; add(ci, "al", "ocorrencias", P.plural(ci, "família sem ciência", "famílias sem ciência"), "Ocorrências comunicadas e ainda não lidas.", "#/ocorrencias?f=ciencia");
      var de = s.aulas.filter(function (a) { return !a.cobre; }).length; add(de, "pe", "funcionarios", P.plural(de, "aula sem professor", "aulas sem professor"), "Escolha quem cobre.", "#/funcionarios/substituicoes");
      var ba = B.A.filter(function (a) { return a.faltasSeg && !(s.buscaAtiva || {})[a.id]; }).length; add(ba, "al", "busca", P.plural(ba, "aluno faltando há dias", "alunos faltando há dias"), "Busca ativa: falar com a família.", "#/alunos/busca-ativa");
    } else if (pf == "portaria") {
      var vi = s.visitantes.filter(function (v) { return !v.saida; }).length; add(vi, "", "visitante", P.plural(vi, "visitante na escola agora", "visitantes na escola agora"), "Registre a saída quando sair.", "#/portaria/visitantes");
      var bl = s.saidas.filter(function (x) { return !x.autorizado; }).length; add(bl, "pe", "alerta", P.plural(bl, "tentativa de saída não autorizada hoje", "tentativas de saída não autorizadas hoje"), "A coordenação foi avisada.", "#/portaria/hoje");
    } else if (pf == "professor") {
      var pend = U.turmasProf().filter(function (t) { return !(s.chamadas || {})[t.id + HOJE]; }).length; add(pend, "al", "lista", P.plural(pend, "chamada de hoje pendente", "chamadas de hoje pendentes"), "Toque em Fazer a chamada.", "#/professor/chamada");
      var mi = s.ocorrencias.filter(function (o) { return o.por == P.PERFIS.professor.pessoa && o.status != "Encerrada"; }).length; add(mi, "", "ocorrencias", P.plural(mi, "ocorrência sua em acompanhamento", "ocorrências suas em acompanhamento"), "A coordenação acompanha.", "#/ocorrencias");
    }
    return L;
  };
  U.blocoHoje = function () {
    var L = U.precisaHoje();
    return '<section class="cx hoje"><h2>Precisa de você hoje</h2>' + (L.length ? '<ul class="lista">' + L.map(function (x) { return '<li><span class="ic ' + x[0] + '">' + ic(x[1]) + '</span><div><a class="t" href="' + x[4] + '" style="text-decoration:none;color:inherit">' + esc(x[2]) + '</a><div class="d">' + esc(x[3]) + "</div></div></li>"; }).join("") + "</ul>" : '<p class="muted">Nada pendente agora.</p>') + "</section>";
  };
})();

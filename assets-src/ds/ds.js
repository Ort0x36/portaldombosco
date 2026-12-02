// ds.js: design system comum dos portais Dom Bosco (Equipe e Aluno e Família). FONTE ÚNICA: sistema/ux/ds/ds.js.
// O build de cada portal copia este arquivo sem mudança; não edite as cópias. Regras em sistema/ux/DESIGN-SYSTEM.md.
// Objeto global DS: funções que devolvem HTML (texto sempre escapado, exceto campos terminados em Html) e comportamentos
// (máscaras, erro ao lado do campo, um clique só, envio honesto, toast com desfazer, camada com foco preso, confirmar).
// O DS não lê estado nem decide permissão: isso fica em cada portal (P.pode na Equipe, F.pode na Família).
var DS = (function () {
  "use strict";
  var d = typeof document != "undefined" ? document : null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var IC = {
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    alerta: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.2v.3"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    trava: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    voltar: '<path d="M15 5l-7 7 7 7"/>',
    seta: '<path d="M9 5l7 7-7 7"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    busca: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    externo: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    ponto: '<circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
    sair: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M9 8l-4 4 4 4"/><path d="M5 12h10"/>',
    olho: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    olhoFechado: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'
  };
  function ic(n, cls) { return '<svg class="ds-ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || IC.info) + "</svg>"; }
  function attrs(o) { var s = ""; for (var k in o || {}) if (o[k] != null && o[k] !== false) s += " " + k + '="' + esc(o[k] === true ? "" : o[k]) + '"'; return s; }
  function dados(o) { var r = {}; for (var k in o || {}) r["data-" + k] = o[k]; return r; }
  var seq = 0; function uid(p) { return (p || "ds") + "-" + (++seq); }

  // ---------- cabeçalho, trilha, voltar ----------
  function trilha(itens) {
    if (!itens || itens.length < 2) return "";
    return '<nav class="ds-trilha" aria-label="Você está em"><ol>' + itens.map(function (x, i) {
      var ult = i == itens.length - 1, pen = i == itens.length - 2;
      return "<li" + (pen ? ' class="ds-pen"' : "") + ">" + (ult ? '<span aria-current="page">' + esc(x.rotulo) + "</span>" : '<a href="' + esc(x.href) + '">' + esc(x.rotulo) + "</a>") + "</li>";
    }).join("") + "</ol></nav>";
  }
  function voltar(o) { return '<a class="ds-voltar" href="' + esc(o.href) + '">' + ic("voltar") + esc(o.rotulo || "Voltar") + "</a>"; }
  function cabecalho(o) {
    var nav = o.trilha && o.trilha.length ? trilha(o.trilha) : o.voltar ? voltar(o.voltar) : "";
    var a = (o.acao || "") + (o.secundarias || "");
    return '<header class="ds-cab">' + nav + '<div class="ds-cab-l"><div class="ds-cab-t">' + (o.area ? '<p class="ds-eb">' + esc(o.area) + "</p>" : "") + '<h1 tabindex="-1">' + esc(o.titulo) + "</h1>" + (o.sobre ? '<p class="ds-sobre">' + (o.sobreHtml ? o.sobre : esc(o.sobre)) + "</p>" : "") + "</div>" + (a ? '<div class="ds-cab-a">' + a + "</div>" : "") + "</div></header>";
  }

  // ---------- botão, status, vazio, alerta ----------
  function botao(o) {
    var cls = "ds-bt ds-bt-" + (o.tipo || "secundario") + (o.grande ? " ds-bt-gr" : "") + (o.largo ? " ds-bt-largo" : "") + (o.classe ? " " + o.classe : "");
    if (o.tipo == "texto") cls = "ds-bt-texto" + (o.classe ? " " + o.classe : "");
    var icone = o.icone || (o.tipo == "sair" ? "sair" : o.tipo == "perigo" ? "trava" : "");  // "perigo": contorno vermelho para ação séria (Encerrar acesso); o vermelho cheio ("perigoso") fica só na confirmação final  // "sair": só nas ações que encerram a sessão (texto e contorno vermelhos, fundo transparente)
    var conteudo = (icone ? ic(icone) : "") + esc(o.rotulo);
    var at = dados(o.dados); if (o.acao) at["data-acao"] = o.acao; if (o.umClique) at["data-um-clique"] = true; if (o.id) at.id = o.id; if (o.rotuloAcessivel) at["aria-label"] = o.rotuloAcessivel;
    if (o.href && !o.desabilitado) return '<a class="' + cls + '" href="' + esc(o.href) + '"' + attrs(at) + ">" + conteudo + "</a>";
    if (o.href) return '<a class="' + cls + '" aria-disabled="true" role="link"' + attrs(at) + ">" + conteudo + "</a>";
    if (o.submit) at["data-um-clique"] = true;
    return '<button class="' + cls + '" type="' + (o.submit ? "submit" : "button") + '"' + (o.desabilitado ? " disabled" : "") + attrs(at) + ">" + conteudo + "</button>";
  }
  var ICS = { ok: "check", atencao: "relogio", perigo: "alerta", info: "info", neutro: "ponto", restrito: "trava" };
  // grupo de etiquetas ou botões: sempre com espaço entre eles (8 px na linha e na coluna), nunca colados
  function grupo(itens, cls) { return '<span class="ds-grupo' + (cls ? " " + cls : "") + '">' + [].concat(itens).filter(Boolean).join("") + "</span>"; }
  // nível compacto (gravidade): 1, 2 ou 3 barras; a forma e o texto escondido dizem o nível, a cor só reforça
  function nivel(n, texto, rotulo) { n = Math.max(1, Math.min(3, n)); return '<span class="ds-nivel ds-nivel-' + n + '" title="' + esc((rotulo ? rotulo + ": " : "") + texto) + '"><i></i><i></i><i></i><span class="ds-sr">' + esc((rotulo ? rotulo + ": " : "") + texto) + "</span></span>"; }
  // ícone com texto só para leitor de tela (ex.: cadeado de "Restrita")
  function icTexto(nome, texto) { return '<span class="ds-ictx" title="' + esc(texto) + '">' + ic(nome) + '<span class="ds-sr">' + esc(texto) + "</span></span>"; }
  function status(tipo, texto) { tipo = ICS[tipo] ? tipo : "neutro"; return '<span class="ds-status ds-status-' + tipo + '">' + ic(ICS[tipo]) + esc(texto) + "</span>"; }
  function vazio(o) {
    var bl = o.tom == "bloqueio";
    return '<div class="ds-vazio' + (bl ? " ds-vazio-bloqueio" : "") + '" role="status">' + ic(bl ? "trava" : (o.icone || "info")) + '<p class="ds-vazio-t">' + esc(o.titulo) + "</p>" + (o.texto ? '<p class="ds-vazio-x">' + esc(o.texto) + "</p>" : "") + (o.acao || "") + "</div>";
  }
  var ICA = { perigo: "alerta", atencao: "relogio", ok: "check", info: "info" };
  function alerta(o) {
    var tom = ICA[o.tom] ? o.tom : "info", papel = o.papel || (tom == "perigo" ? "alert" : "");
    return '<div class="ds-alerta ds-alerta-' + tom + '"' + (papel ? ' role="' + papel + '"' : "") + ">" + ic(o.icone || ICA[tom]) + "<div>" + (o.titulo ? '<h2 class="ds-alerta-t">' + esc(o.titulo) + "</h2>" : "") + (o.texto ? "<p>" + esc(o.texto) + "</p>" : "") + (o.textoHtml || "") + (o.acoesHtml ? '<div class="ds-acoes">' + o.acoesHtml + "</div>" : "") + "</div></div>";
  }

  // ---------- campo, máscaras, erros ----------
  function digitos(v) { return String(v || "").replace(/\D/g, ""); }
  function cpfValido(c) {
    c = digitos(c); if (c.length != 11 || /^(\d)\1+$/.test(c)) return false;
    var s = 0, i; for (i = 0; i < 9; i++) s += +c[i] * (10 - i); var d1 = (s * 10) % 11 % 10;
    s = 0; for (i = 0; i < 10; i++) s += +c[i] * (11 - i); var d2 = (s * 10) % 11 % 10;
    return d1 == +c[9] && d2 == +c[10];
  }
  function fmtCpf(n) { n = n.slice(0, 11); return n.length <= 3 ? n : n.length <= 6 ? n.slice(0, 3) + "." + n.slice(3) : n.length <= 9 ? n.slice(0, 3) + "." + n.slice(3, 6) + "." + n.slice(6) : n.slice(0, 3) + "." + n.slice(3, 6) + "." + n.slice(6, 9) + "-" + n.slice(9); }
  function fmtTel(n) { n = n.slice(0, 11); if (n.length <= 2) return n.length ? "(" + n : n; var dd = "(" + n.slice(0, 2) + ") ", r = n.slice(2); return r.length <= 4 ? dd + r : r.length <= 8 ? dd + r.slice(0, 4) + "-" + r.slice(4) : dd + r.slice(0, 5) + "-" + r.slice(5); }
  function mascarar(tipo, v) {
    var n = digitos(v);
    if (tipo == "cpf") return fmtCpf(n);
    if (tipo == "cpf-ra") return /^[\d.\-\s]*$/.test(v) && n.length > 6 ? fmtCpf(n) : n;
    if (tipo == "email-cpf") return /^[\d.\-\s]+$/.test(v) && n.length ? fmtCpf(n) : v;
    if (tipo == "telefone") return fmtTel(n);
    if (tipo == "codigo") return n.slice(0, 6);
    if (tipo == "doc3") return n.slice(0, 3);
    return v;
  }
  var MASC = { cpf: { im: "numeric", ac: "off", max: 14 }, "cpf-ra": { im: "numeric", ac: "username", max: 14 }, "email-cpf": { im: "email", ac: "username" }, telefone: { im: "tel", ac: "tel", max: 15 }, codigo: { im: "numeric", ac: "one-time-code", max: 6 }, doc3: { im: "numeric", ac: "off", max: 3 } };
  function campo(o) {
    var id = o.id || uid("cp"), aj = id + "-aj", er = id + "-er", tipo = o.tipo || "texto", m = o.mascara ? MASC[o.mascara] || {} : {};
    var desc = (o.ajuda ? aj + " " : "") + er;
    var base = ' id="' + id + '" name="' + esc(o.nome || id) + '" aria-describedby="' + desc + '" aria-invalid="' + (o.erro ? "true" : "false") + '"' + (o.somenteLeitura ? " readonly" : "") + (o.desabilitado ? " disabled" : "") + attrs(dados(o.dados));
    var ctl;
    if (tipo == "select") ctl = "<select" + base + ">" + (o.opcoes || []).map(function (x) { var v = Array.isArray(x) ? x[0] : x, t = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(v) + '"' + (String(v) == String(o.valor) ? " selected" : "") + ">" + esc(t) + "</option>"; }).join("") + "</select>";
    else if (tipo == "area") ctl = "<textarea" + base + (o.linhas ? ' rows="' + o.linhas + '"' : "") + (o.max ? ' maxlength="' + o.max + '"' : "") + ">" + esc(o.valor || "") + "</textarea>";
    else {
      var ty = tipo == "senha" ? "password" : tipo == "data" ? "date" : tipo == "hora" ? "time" : tipo == "busca" ? "search" : tipo == "numero" ? "number" : "text";
      ctl = '<input type="' + ty + '"' + base + ' value="' + esc(o.valor || "") + '"' + (o.mascara ? ' data-mascara="' + o.mascara + '"' : "") + ((o.inputmode || m.im) ? ' inputmode="' + (o.inputmode || m.im) + '"' : "") + ((o.autocomplete || m.ac) ? ' autocomplete="' + (o.autocomplete || m.ac) + '"' : "") + ((o.max || m.max) ? ' maxlength="' + (o.max || m.max) + '"' : "") + (o.placeholder ? ' placeholder="' + esc(o.placeholder) + '"' : "") + ">";
      if (tipo == "senha") ctl = '<div class="ds-senha">' + ctl + '<button class="ds-olho" type="button" data-ds-olho="' + id + '" aria-label="Mostrar a senha" aria-pressed="false">' + ic("olho") + "</button></div>";
    }
    var reserva = ["cpf", "cpf-ra", "email-cpf"].indexOf(o.mascara) > -1;  // erro que aparece ao sair do campo: o espaço já fica reservado e o botão não desce
    return '<div class="ds-campo" data-campo="' + esc(o.nome || id) + '"' + (reserva ? " data-reserva" : "") + ">" + (o.rotuloDireitaHtml ? '<div class="ds-rot-l" style="display:flex;justify-content:space-between;align-items:baseline;gap:12px"><label for="' + id + '">' + esc(o.rotulo) + "</label>" + o.rotuloDireitaHtml + "</div>" : '<label for="' + id + '">' + esc(o.rotulo) + (o.opcional ? ' <span class="ds-opc">(opcional)</span>' : "") + "</label>") +
      ctl + (o.ajuda ? '<p class="ds-ajuda" id="' + aj + '">' + esc(o.ajuda) + "</p>" : "") + '<p class="ds-erro" id="' + er + '" role="alert"' + (o.erro ? "" : " hidden") + ">" + esc(o.erro || "") + "</p></div>";
  }
  function controleDe(form, nome) { return form.querySelector('[name="' + nome + '"]') || form.querySelector("#" + nome); }
  function erroCampo(form, nome, msg, semFoco) {
    var c = controleDe(form, nome); if (!c) return false;
    var box = c.closest(".ds-campo"), p = box ? box.querySelector(".ds-erro") : null;
    c.setAttribute("aria-invalid", "true");
    if (!p && box) { p = d.createElement("p"); p.className = "ds-erro"; p.setAttribute("role", "alert"); p.id = (c.id || nome) + "-er"; box.appendChild(p); }
    if (p) { p.textContent = msg; p.hidden = false; var db = c.getAttribute("aria-describedby") || ""; if (db.indexOf(p.id) < 0) c.setAttribute("aria-describedby", (db + " " + p.id).trim()); }
    liberar(form);
    var errs = form.querySelectorAll('[aria-invalid="true"]');
    var res = form.querySelector(".ds-resumo-erros");
    if (errs.length > 1) {
      if (!res) { res = d.createElement("div"); res.className = "ds-resumo-erros"; res.setAttribute("role", "alert"); form.insertBefore(res, form.firstChild); }
      res.innerHTML = "<b>Falta corrigir " + errs.length + " campos:</b><ul>" + Array.prototype.map.call(errs, function (x) { var l = form.querySelector('label[for="' + x.id + '"]'); return '<li><a href="#' + x.id + '" data-ds-ir="' + x.id + '">' + esc(l ? l.textContent.replace("(opcional)", "").trim() : x.name) + "</a></li>"; }).join("") + "</ul>";
    } else if (res) res.remove();
    if (!semFoco) { var alvo = errs.length > 1 ? errs[0] : c; try { alvo.focus(); } catch (e) { } }
    return false;
  }
  function limparErros(form) {
    form.querySelectorAll('[aria-invalid="true"]').forEach(function (c) { c.setAttribute("aria-invalid", "false"); });
    form.querySelectorAll(".ds-erro").forEach(function (p) { p.textContent = ""; p.hidden = true; });
    var r = form.querySelector(".ds-resumo-erros"); if (r) r.remove();
  }
  function opcoes(o) {
    var t = o.multiplo ? "checkbox" : "radio", sel = [].concat(o.valor == null ? [] : o.valor).map(String);
    return '<fieldset class="ds-opcoes' + (o.grande ? " ds-opcoes-gr" : "") + '"' + (o.id ? ' id="' + o.id + '"' : "") + "><legend>" + esc(o.legenda) + (o.opcional ? ' <span class="ds-opc">(opcional)</span>' : "") + '</legend><div class="ds-opcoes-l">' + o.itens.map(function (x) {
      var v = Array.isArray(x) ? x[0] : x, tx = Array.isArray(x) ? x[1] : x;
      return '<label><input type="' + t + '" name="' + esc(o.nome) + '" value="' + esc(v) + '"' + (sel.indexOf(String(v)) > -1 ? " checked" : "") + (o.aoMudar ? ' data-muda="' + o.aoMudar + '"' : "") + "><span>" + esc(tx) + "</span></label>";
    }).join("") + "</div></fieldset>";
  }
  function aoSalvar(linhas, o) { o = o || {}; return '<div class="ds-ao-salvar"' + (o.id ? ' id="' + o.id + '"' : "") + ' aria-live="polite"><p><b>Ao ' + (o.verbo || "salvar") + ":</b></p><ul>" + linhas.map(function (l) { return "<li>" + l + "</li>"; }).join("") + "</ul></div>"; }

  // ---------- cartão, número, precisa, lista, tabela, abas, passos ----------
  function cartao(o) { var id = o.id || uid("ct"); return '<section class="ds-cartao' + (o.tom ? " ds-cartao-" + o.tom : "") + '" aria-labelledby="' + id + '-t"><div class="ds-cartao-h"><h2 id="' + id + '-t">' + esc(o.titulo) + "</h2>" + (o.link ? '<a class="ds-bt-texto" href="' + esc(o.link.href) + '">' + esc(o.link.rotulo) + "</a>" : "") + "</div>" + (o.corpoHtml || "") + "</section>"; }
  function numero(o) {
    var tag = o.href ? "a" : "div", cls = "ds-num" + (o.tom ? " ds-num-" + o.tom : "");
    return "<" + tag + ' class="' + cls + '"' + (o.href ? ' href="' + esc(o.href) + '"' : "") + '><span class="ds-num-v"' + (o.conta ? ' data-conta="' + o.valor + '"' : "") + ">" + esc(o.valor) + '</span><span class="ds-num-r">' + esc(o.rotulo) + "</span>" + (o.sub ? '<span class="ds-num-s">' + esc(o.sub) + "</span>" : "") + "</" + tag + ">";
  }
  function itemLista(x) {
    return "<li>" + (x.hora ? '<span class="ds-li-h">' + esc(x.hora) + "</span>" : '<span class="ds-li-ic' + (x.tom ? " ds-" + x.tom : "") + '">' + (x.iconeHtml || ic(x.icone || "info")) + "</span>") +
      '<div><div class="ds-li-t">' + (x.href ? '<a href="' + esc(x.href) + '">' + esc(x.titulo) + "</a>" : esc(x.titulo)) + "</div>" + (x.texto ? '<div class="ds-li-x">' + esc(x.texto) + "</div>" : "") + (x.extraHtml || "") + "</div>" + (x.acaoHtml ? '<div class="ds-li-a">' + x.acaoHtml + "</div>" : "<span></span>") + "</li>";
  }
  function lista(itens, o) { o = o || {}; if (!itens.length) return o.vazio ? vazio(o.vazio) : ""; return '<ul class="ds-lista">' + itens.map(itemLista).join("") + "</ul>"; }
  function precisa(o) {
    var id = o.id || uid("pv");
    return '<section class="ds-cartao ds-precisa" aria-labelledby="' + id + '"><h2 id="' + id + '">' + esc(o.titulo || "Precisa de você hoje") + (o.itens.length ? ' <span class="ds-cont" aria-label="' + o.itens.length + ' itens">' + o.itens.length + "</span>" : "") + "</h2>" + (o.itens.length ? lista(o.itens) : vazio(o.vazio || { titulo: "Nada pendente agora", texto: "Quando aparecer algo que depende de você, ele aparece aqui." })) + "</section>";
  }
  function tabela(o) {
    if (!o.linhas.length) return o.vazio ? vazio(o.vazio) : "";
    var P = o.colunas.map(function (c, i) { return c.principal || (i == 0 && !o.colunas.some(function (k) { return k.principal; })); });
    return '<table class="ds-tabela"' + (o.rotulo ? ' aria-label="' + esc(o.rotulo) + '"' : "") + "><thead><tr>" + o.colunas.map(function (c) { return '<th scope="col">' + esc(c.t) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      o.linhas.map(function (l) {
        return "<tr" + (l.href ? ' data-href="' + esc(l.href) + '"' : "") + ">" + l.cells.map(function (v, i) {
          var c = o.colunas[i] || {}, k = P[i] ? "ds-td-p" : c.status ? "ds-td-s" : c.cartao ? "ds-td-c" : "ds-td-fora";
          return '<td class="' + k + (c.c ? " " + c.c : "") + '"' + (c.cartao && !c.semRotulo ? ' data-r="' + esc(c.t) + '"' : "") + ">" + v + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table>";
  }
  function abas(o) {
    var modo = o.modo || "rotas";
    if (modo == "rotas") return '<nav class="ds-abas" aria-label="' + esc(o.rotulo || "Partes desta tela") + '">' + o.itens.map(function (x) { return '<a href="' + esc(x.href) + '"' + (x.href == o.atual || x.id == o.atual ? ' aria-current="page"' : "") + ">" + esc(x.rotulo) + (x.cont != null ? status("neutro", x.cont) : "") + "</a>"; }).join("") + "</nav>";
    if (modo == "filtro") return '<div class="ds-abas" role="group" aria-label="' + esc(o.rotulo || "Filtro") + '">' + o.itens.map(function (x) { return '<button type="button" data-acao="' + esc(o.acao) + '" data-v="' + esc(x.id) + '" aria-pressed="' + (x.id == o.atual) + '">' + esc(x.rotulo) + (x.cont != null ? status("neutro", x.cont) : "") + "</button>"; }).join("") + "</div>";
    return '<div class="ds-abas" role="tablist" aria-label="' + esc(o.rotulo || "Partes") + '">' + o.itens.map(function (x) { return '<button type="button" role="tab" id="tab-' + esc(x.id) + '" aria-controls="' + esc(o.painel || "painel-" + x.id) + '" aria-selected="' + (x.id == o.atual) + '" tabindex="' + (x.id == o.atual ? 0 : -1) + '" data-acao="' + esc(o.acao) + '" data-v="' + esc(x.id) + '">' + esc(x.rotulo) + "</button>"; }).join("") + "</div>";
  }
  function passos(itens, atual) { return '<ol class="ds-passos" aria-label="Etapas">' + itens.map(function (t, i) { var n = i + 1; return "<li" + (n < atual ? ' class="ds-feito"' : "") + (n == atual ? ' aria-current="step"' : "") + ">" + (n < atual ? ic("check") : "") + esc(t) + (n == atual ? '<span class="ds-sr"> (etapa atual)</span>' : "") + "</li>"; }).join("") + "</ol>"; }
  function iniciais(n) { var p = String(n || "?").trim().split(/\s+/); return ((p[0] || "?")[0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase(); }
  function conta(o) { return '<button class="ds-conta-bt" type="button" data-acao="' + esc(o.acao || "abrirConta") + '" aria-haspopup="dialog"><span class="ds-ini" aria-hidden="true">' + esc(iniciais(o.nome)) + '</span><span class="ds-conta-n"><b>' + esc(String(o.nome).split(" ")[0]) + "</b><small>" + esc(o.papel) + '</small></span><span class="ds-sr">: menu da conta</span></button>'; }

  // ---------- toast ----------
  var toastT = null;
  function toast(msg, o) {
    o = o || {}; if (!d) return;
    var el = d.getElementById("toast"); if (!el) { el = d.createElement("div"); el.id = "toast"; d.body.appendChild(el); }
    var tipo = o.tipo || (/^Prévia/.test(msg) ? "info" : "ok");
    el.className = "ds-toast ds-toast-" + tipo; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
    el.innerHTML = ic(tipo == "ok" ? "check" : tipo == "erro" ? "alerta" : "info") + "<span>" + esc(msg) + "</span>" + (o.desfazer ? '<button class="ds-bt-texto" type="button" data-ds-desfazer>Desfazer</button>' : "");
    if (o.desfazer) el.querySelector("[data-ds-desfazer]").onclick = function () { el.classList.remove("on"); clearTimeout(toastT); o.desfazer(); };
    void el.offsetWidth; el.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove("on"); }, o.desfazer ? 6000 : (o.ms || 4200));
  }

  // ---------- camada e confirmar ----------
  var pilha = [];
  var FOCAVEL = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  function travar() { var h = d.documentElement; if (h.classList.contains("ds-travado")) return; var y = window.scrollY; h.dataset.dsY = y; h.classList.add("ds-travado"); d.body.style.top = -y + "px"; }
  function destravar() { var h = d.documentElement; if (!h.classList.contains("ds-travado")) return; var y = +h.dataset.dsY || 0; h.classList.remove("ds-travado"); d.body.style.top = ""; window.scrollTo({ top: y, behavior: "instant" }); }
  function veu() { var v = d.getElementById("ds-veu"); if (!v) { v = d.createElement("div"); v.id = "ds-veu"; v.className = "ds-veu"; v.hidden = true; v.addEventListener("click", function () { fechar(); }); d.body.appendChild(v); } return v; }
  function abrir(o) {
    var el = o.el, criado = false;
    if (!el) { el = d.createElement("div"); criado = true; el.id = o.id || uid("cam"); d.body.appendChild(el); }
    var tid = el.id + "-t";
    if (criado || o.titulo) {
      el.className = "ds-camada ds-camada-" + (o.lado || "centro");
      el.innerHTML = '<div class="ds-camada-h"><h2 id="' + tid + '">' + esc(o.titulo || "") + '</h2><button class="ds-camada-x" type="button" data-ds-fechar aria-label="Fechar">' + ic("x") + '</button></div><div class="ds-camada-c">' + (o.corpoHtml || "") + "</div>";
    }
    el.setAttribute("role", o.papel || "dialog"); el.setAttribute("aria-modal", "true");
    if (!el.getAttribute("aria-labelledby")) el.setAttribute("aria-labelledby", tid);
    var item = { el: el, criado: criado, volta: d.activeElement, aoFechar: o.aoFechar };
    pilha.push(item); veu().hidden = false; el.hidden = false; travar();
    var alvo = o.foco ? el.querySelector(o.foco) : null; if (!alvo) alvo = el.querySelector("[autofocus]") || el.querySelector(".ds-camada-c " + FOCAVEL) || el.querySelector(FOCAVEL);
    setTimeout(function () { try { (alvo || el).focus({ preventScroll: true }); } catch (e) { } }, 0);
    return el;
  }
  function fechar(silencio) {
    var item = pilha.pop(); if (!item) return;
    if (item.criado) item.el.remove(); else item.el.hidden = true;
    if (!pilha.length) { veu().hidden = true; destravar(); }
    if (item.aoFechar) try { item.aoFechar(); } catch (e) { }
    if (!silencio && item.volta && d.body.contains(item.volta)) try { item.volta.focus({ preventScroll: true }); } catch (e) { }
  }
  function fecharTudo(silencio) { while (pilha.length) fechar(silencio); }
  function aberta() { return pilha.length ? pilha[pilha.length - 1].el : null; }
  function confirmar(o) {
    var id = uid("cf"), perigo = o.tom != "ok";
    var corpo = (o.texto ? '<p id="' + id + '-x">' + esc(o.texto) + "</p>" : "") + (o.textoHtml || "") +
      '<form class="ds-cf-form" data-ds-confirmar novalidate>' + (o.motivo ? campo({ id: id + "-m", nome: "motivo", rotulo: o.motivo.rotulo || "Motivo", tipo: "area", linhas: 3, ajuda: o.motivo.ajuda }) : "") +
      (o.aoSalvar ? aoSalvar(o.aoSalvar, { verbo: o.verbo }) : "") +
      '<div class="ds-acoes">' + botao({ rotulo: o.confirmar || "Confirmar", tipo: perigo ? "perigoso" : "primario", submit: true }) + botao({ rotulo: o.cancelar || "Cancelar", tipo: "discreto", classe: "ds-cf-nao" }) + "</div></form>";
    var el = abrir({ id: id, titulo: o.titulo, corpoHtml: corpo, lado: "centro", papel: "alertdialog", foco: o.motivo ? "textarea" : perigo ? ".ds-cf-nao" : "[type=submit]" });
    if (o.texto) el.setAttribute("aria-describedby", id + "-x");
    var f = el.querySelector("form");
    el.querySelector(".ds-cf-nao").onclick = function () { fechar(); if (o.aoCancelar) o.aoCancelar(); };
    f.addEventListener("submit", function (e) {
      e.preventDefault(); e.stopPropagation(); limparErros(f);
      var m = o.motivo ? String(f.motivo.value || "").trim() : "";
      if (o.motivo && o.motivo.obrigatorio !== false && m.length < (o.motivo.min || 4)) { erroCampo(f, "motivo", o.motivo.erro || "Escreva o motivo."); return; }
      fechar(true); o.aoConfirmar(m);
    });
    return el;
  }

  // ---------- um clique só e envio honesto ----------
  function liberar(form) { if (!form) return; form.querySelectorAll("[data-um-clique][disabled]").forEach(function (b) { if (!b.classList.contains("is-enviando")) b.disabled = false; delete b.dataset.dsOcupado; }); }
  function umClique(b) { b.dataset.dsOcupado = "1"; setTimeout(function () { if (d.body.contains(b)) { delete b.dataset.dsOcupado; if (b.type == "submit" && !b.classList.contains("is-enviando")) b.disabled = false; } }, 1500); }
  function enviando(b, o) {
    o = o || {}; var ms = Math.min(400, o.ms == null ? 400 : o.ms), orig = b.innerHTML;
    b.disabled = true; b.classList.add("is-enviando"); b.setAttribute("aria-busy", "true"); b.textContent = o.texto || "Enviando";
    return new Promise(function (ok) { setTimeout(function () { if (d.body.contains(b)) { b.classList.remove("is-enviando"); b.removeAttribute("aria-busy"); b.innerHTML = orig; b.disabled = false; } ok(); }, ms); });
  }

  // ---------- ouvintes globais (uma vez) ----------
  if (d) {
    d.addEventListener("input", function (e) {
      var c = e.target; if (!c.dataset || !c.dataset.mascara) return;
      var antes = c.value, novo = mascarar(c.dataset.mascara, antes);
      if (novo !== antes) { var fim = c.selectionStart == antes.length; c.value = novo; if (fim) try { c.setSelectionRange(novo.length, novo.length); } catch (x) { } }
      if (c.getAttribute("aria-invalid") == "true") { c.setAttribute("aria-invalid", "false"); var p = c.closest(".ds-campo"); p = p && p.querySelector(".ds-erro"); if (p) { p.hidden = true; p.textContent = ""; } }
    }, true);
    d.addEventListener("focusout", function (e) {
      var c = e.target; if (!c.dataset || ["cpf", "cpf-ra", "email-cpf"].indexOf(c.dataset.mascara) < 0) return;
      var v = c.value, n = digitos(v); if (!n.length || (c.dataset.mascara != "cpf" && !/^[\d.\-\s]+$/.test(v))) return;
      if (c.dataset.mascara == "cpf-ra" && n.length <= 6) return;
      var f = c.closest("form"); if (!f) return;
      if (n.length < 11) erroCampo(f, c.name, "CPF incompleto: são 11 números.", true);
      else if (!cpfValido(n)) erroCampo(f, c.name, "Confira o CPF: os dígitos não batem.", true);
    });
    d.addEventListener("click", function (e) {
      var o = e.target.closest("[data-ds-olho]");
      if (o) { var i = d.getElementById(o.dataset.dsOlho), ver = i.type == "password"; i.type = ver ? "text" : "password"; o.setAttribute("aria-pressed", ver); o.setAttribute("aria-label", ver ? "Esconder a senha" : "Mostrar a senha"); o.innerHTML = ic(ver ? "olhoFechado" : "olho"); return; }
      var fx = e.target.closest("[data-ds-fechar]"); if (fx) { e.preventDefault(); fechar(); return; }
      var ir = e.target.closest("[data-ds-ir]"); if (ir) { e.preventDefault(); var t = d.getElementById(ir.dataset.dsIr); if (t) t.focus(); return; }
      var b = e.target.closest("[data-um-clique]");
      if (b && b.type != "submit") { if (b.dataset.dsOcupado) { e.preventDefault(); e.stopImmediatePropagation(); return; } umClique(b); }
    }, true);
    d.addEventListener("submit", function (e) {
      var b = e.target.querySelector("[type=submit][data-um-clique]");
      if (!b) return;
      if (b.dataset.dsOcupado) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      umClique(b); b.disabled = true;
    }, true);
    d.addEventListener("keydown", function (e) {
      var el = aberta(); if (!el) return;
      if (e.key == "Escape") { e.preventDefault(); e.stopImmediatePropagation(); fechar(); return; }
      if (e.key == "Tab") {
        var L = Array.prototype.filter.call(el.querySelectorAll(FOCAVEL), function (x) { return x.offsetParent !== null || x === d.activeElement; });
        if (!L.length) { e.preventDefault(); return; }
        var p = L[0], u = L[L.length - 1];
        if (!el.contains(d.activeElement)) { e.preventDefault(); p.focus(); }
        else if (e.shiftKey && d.activeElement === p) { e.preventDefault(); u.focus(); }
        else if (!e.shiftKey && d.activeElement === u) { e.preventDefault(); p.focus(); }
      }
    }, true);
  }

  return {
    esc: esc, ic: ic, IC: IC, iniciais: iniciais,
    cabecalho: cabecalho, trilha: trilha, voltar: voltar,
    botao: botao, status: status, grupo: grupo, nivel: nivel, icTexto: icTexto, vazio: vazio, alerta: alerta,
    campo: campo, erroCampo: erroCampo, limparErros: limparErros, digitos: digitos, cpfValido: cpfValido, mascarar: mascarar,
    opcoes: opcoes, aoSalvar: aoSalvar,
    cartao: cartao, numero: numero, precisa: precisa, lista: lista, itemLista: itemLista, tabela: tabela, abas: abas, passos: passos, conta: conta,
    toast: toast, camada: { abrir: abrir, fechar: fechar, fecharTudo: fecharTudo, aberta: aberta }, confirmar: confirmar,
    umClique: umClique, liberar: liberar, enviando: enviando
  };
})();
if (typeof module != "undefined") module.exports = DS;

// Portal Dom Bosco | Equipe: estado inicial da demonstração (atrasos do dia, leads, ocorrências, pedidos, ausências...).
// Usa a base comum dados-escola.js. O que a pessoa faz na prévia fica guardado no localStorage em cima deste estado.
var DADOS_EQUIPE = (function () {
  "use strict";
  var HOJE = DADOS.HOJE, addDias = DADOS.addDias, addUteis = DADOS.addUteis, subUteis = DADOS.subUteis, agoraHM = DADOS.agoraHM, pad = DADOS.pad, N = DADOS.NOMES;
  var MULHERES = N.MULHERES, HOMENS = N.HOMENS, SOBRE = N.SOBRE, MENINAS = N.MENINAS, MENINOS = N.MENINOS;
  var R, ri, pick, chance, tel, docRG;
  function estadoInicial(B) {
    var g = DADOS.sorteio(DADOS.SEMENTE * 7 + 11); ri = g.ri; pick = g.pick; chance = g.chance; tel = g.tel; docRG = g.docRG; R = g.R;
    var S = { ver: 8, dia: HOJE, atrasos: [], saidas: [], visitantes: [], ocorrencias: [], pedidos: [], leads: [], rematr: {}, comunicados: [], ausencias: [], aulas: [], log: [], autExtra: {}, atrasosMes: {}, seq: 500, lidosCom: {} };
    var A = B.A, T = B.T, F = B.F;
    function turma(a) { return T.filter(function (t) { return t.id == a.turma; })[0]; }
    function alunoDe(f) { var L = A.filter(f); return L[Math.floor(R() * L.length)]; }
    var secret = F.filter(function (f) { return f.setor == "Secretaria"; });
    var coord = F.filter(function (f) { return f.setor == "Coordenação"; });
    var fam = B.familia;

    // atrasos de hoje
    var motivos = ["Trânsito", "Consulta médica", "Perdeu a hora", "Transporte escolar atrasou", "Chuva", "Exame de rotina"];
    var hm = ["07:06", "07:09", "07:12", "07:15", "07:18", "07:24", "07:31", "07:40", "13:06", "13:11", "13:19"];
    hm.forEach(function (h, i) {
      var tarde = h < "12";
      var a = i == 3 ? A.filter(function (x) { return x.id == fam[1]; })[0] : alunoDe(function (x) { var t = turma(x); return (tarde ? t.per == "Manhã" : t.per == "Tarde") && !x.familia; });
      var quem = pick(a.aut.slice(0, 2));
      S.atrasos.push({ id: "at" + i, aluno: a.id, hora: h, motivo: pick(motivos), trouxe: a.sozinho && chance(.5) ? "Chegou sozinho(a)" : quem.nome + " (" + quem.par.toLowerCase() + ")", por: "Portaria", aviso: true });
    });
    A.forEach(function (a) { if (chance(.05)) S.atrasosMes[a.id] = ri(1, 3); });
    S.atrasosMes[fam[1]] = 2;
    S.atrasos.forEach(function (x) { S.atrasosMes[x.aluno] = (S.atrasosMes[x.aluno] || 0) + 1; });

    // saídas antecipadas de hoje
    [["10:15", "Consulta médica"], ["11:20", "Viagem da família"], ["15:40", "Mal-estar, a família foi avisada"]].forEach(function (x, i) {
      var a = alunoDe(function (y) { return !y.familia && (x[0] < "12" ? turma(y).per == "Manhã" : turma(y).per == "Tarde"); });
      var q = a.aut[0];
      S.saidas.push({ id: "sa" + i, aluno: a.id, hora: x[0], motivo: x[1], quem: q.nome, par: q.par, docOk: true, autorizado: true, por: "Portaria" });
    });

    // visitantes
    [["Fornecedor de material de limpeza", "Entrega", "Auxiliar de manutenção", "08:10", "08:35"], ["Mãe de aluno do 4º ano", "Reunião com a coordenação", "Coordenadora do Fundamental I", "09:00", "09:50"], ["Técnico da internet", "Manutenção da rede", "Apoio de tecnologia", "10:30", null], ["Candidata a auxiliar de classe", "Entrevista", "Diretora geral", "14:00", null]].forEach(function (v, i) {
      var fem = /Mãe|Candidata/.test(v[0]);
      S.visitantes.push({ id: "vi" + i, nome: (fem ? pick(MULHERES) : pick(HOMENS)) + " " + pick(SOBRE), doc: docRG(), quem: v[0], motivo: v[1], recebe: v[2], entrada: v[3], saida: v[4] });
    });

    var ag = agoraHM();
    if (ag >= "07:00") {
      S.atrasos = S.atrasos.filter(function (x) { return x.hora <= ag; });
      S.saidas = S.saidas.filter(function (x) { return x.hora <= ag; });
      S.visitantes = S.visitantes.filter(function (x) { return x.entrada <= ag; });
      S.visitantes.forEach(function (x) { if (x.saida && x.saida > ag) x.saida = null; });
    }

    // ocorrências
    var TIPOS = ["Convivência", "Bullying", "Saúde ou acidente", "Pedagógica", "Uniforme ou material", "Uso de celular", "Outros"];
    var RELATO = {
      "Convivência": "Discussão entre colegas no intervalo, com empurrão. Os alunos foram ouvidos separadamente pela coordenação.",
      "Bullying": "Relato de apelidos repetidos e exclusão do grupo nas últimas semanas. Situação ouvida com cuidado e registrada com acesso restrito.",
      "Saúde ou acidente": "Queda na quadra durante a aula de Educação Física, com escoriação no joelho. Primeiros socorros feitos na enfermaria.",
      "Pedagógica": "Tarefas de casa sem entrega há três semanas e queda nas avaliações do bimestre.",
      "Uniforme ou material": "Aluno sem o uniforme completo pela terceira vez no mês.",
      "Uso de celular": "Celular usado durante a aula, fora do combinado da turma. O aparelho ficou guardado na coordenação até o fim do turno.",
      "Outros": "Saiu da sala sem autorização e foi encontrado no corredor do segundo andar.",
      "Violência": "Briga com agressão física na saída da quadra. Os alunos foram separados pelo inspetor e ouvidos pela coordenação."
    };
    var PROV = {
      "Convivência": "Conversa de mediação com os dois alunos e combinado registrado.", "Bullying": "Acompanhamento semanal com a orientadora e reunião com as famílias envolvidas.",
      "Saúde ou acidente": "Família avisada por telefone na hora; aluno seguiu na aula.", "Pedagógica": "Reunião com a família e plano de estudos com a professora.",
      "Uniforme ou material": "Aviso para a família pelo portal.", "Uso de celular": "Celular devolvido ao responsável no fim do turno.", "Outros": "Conversa com o aluno e aviso para a família.", "Violência": "Famílias chamadas para reunião no mesmo dia; medida conforme o regimento."
    };
    var STATUS = ["Aberta", "Em acompanhamento", "Família comunicada", "Encerrada"];
    for (var i = 0; i < 28; i++) {
      var tipo = i < 2 ? "Bullying" : i == 2 ? "Violência" : pick(TIPOS.concat(["Uso de celular", "Convivência", "Pedagógica"]));
      var a = alunoDe(function (x) { return turma(x).idade >= 6 && !x.familia; });
      var dd = subUteis(HOJE, ri(0, 45)), st = dd > subUteis(HOJE, 4) ? pick(["Aberta", "Em acompanhamento", "Família comunicada"]) : pick(["Encerrada", "Encerrada", "Encerrada", "Encerrada", "Família comunicada", "Em acompanhamento"]);
      var al = [a.id]; if (tipo == "Convivência" && chance(.6)) { var b = alunoDe(function (x) { return x.turma == a.turma && x.id != a.id; }); if (b) al.push(b.id); }
      S.ocorrencias.push({ id: "OC-" + pad(312 + i, 4), alunos: al, tipo: tipo, grav: tipo == "Bullying" || tipo == "Violência" ? "Grave" : pick(["Leve", "Leve", "Leve", "Leve", "Média", "Média", "Grave"]), relato: RELATO[tipo], prov: PROV[tipo], status: st, data: dd, hora: pad(ri(7, 16)) + ":" + pad(ri(0, 5) * 10), por: pick(coord).nome, local: pick(["Sala de aula", "Pátio", "Quadra", "Corredor", "Refeitório"]), ciencia: st == "Encerrada" || (st == "Família comunicada" && chance(.5)) ? { em: addDias(dd, 1), por: "Responsável, pelo Portal da Família" } : null, hist: [{ st: "Aberta", em: dd }], ct: null });
    }
    S.ocorrencias.forEach(function (o) { if (o.tipo == "Violência") { o.data = subUteis(HOJE, 2); o.status = "Em acompanhamento"; o.ciencia = null; o.hist = [{ st: "Aberta", em: o.data }, { st: "Em acompanhamento", em: o.data }]; o.medida = "Suspensão"; o.imped = addUteis(HOJE, 1); } });
    S.ocorrencias.sort(function (x, y) { return x.data < y.data ? 1 : -1; });
    S.ocorrencias.unshift({ id: "OC-0341", alunos: [fam[1]], tipo: "Uso de celular", grav: "Leve", relato: RELATO["Uso de celular"], prov: PROV["Uso de celular"], status: "Família comunicada", data: subUteis(HOJE, 1), hora: "10:20", por: coord[2].nome, local: "Sala de aula", ciencia: null, hist: [{ st: "Aberta", em: subUteis(HOJE, 1) }, { st: "Família comunicada", em: subUteis(HOJE, 1) }] });

    // guarda de celular (Lei federal 15.100/2025 e Lei SP 18.058/2024)
    S.celulares = [];
    [["07:35", "Uso fora do combinado, na aula", "Devolvido ao aluno na saída"], ["08:20", "Uso fora do combinado, no corredor", null], ["09:55", "Uso no intervalo", null], ["13:40", "Uso fora do combinado, na aula", null]].forEach(function (x, k) {
      var a = alunoDe(function (y) { return turma(y).idade >= 11 && !y.familia && (x[0] < "12" ? turma(y).per == "Manhã" : turma(y).per == "Tarde"); });
      S.celulares.push({ id: "ce" + k, aluno: a.id, hora: x[0], motivo: x[1], local: "Caixa da coordenação", por: pick(F.filter(function (f) { return /Inspetor|Professor/.test(f.cargo); })).nome, status: x[2] ? "Devolvido" : "Guardado", devolvido: x[2] });
    });
    S.regras = { tolerancia: "10", atrasosAviso: "3", media: "6,0", recuperacao: "Paralela, ao longo de cada bimestre, e final em dezembro", sancoes: "Advertência verbal, advertência escrita e suspensão de até 3 dias, com defesa do aluno e ciência do responsável", compensacao: "Atividades de compensação quando as faltas passarem de 15% no bimestre", celular: "Guardado desligado na caixa da sala no início do turno e devolvido na saída. Recado urgente pelo telefone da secretaria." };

    // pedidos das famílias
    var PT = [["Declaração de matrícula", 2], ["Declaração de frequência", 3], ["Histórico escolar", 15], ["Transferência", 5], ["Segunda via de boleto", 1], ["Reunião com a coordenação", 5], ["Atualização de cadastro", 2]];
    var canais = ["WhatsApp", "Balcão", "Telefone", "Portal da Família"];
    for (i = 0; i < 22; i++) {
      var tp = pick(PT), al2 = alunoDe(function (x) { return !x.familia; }), ab = subUteis(HOJE, ri(0, 12)), prazo = addUteis(ab, tp[1]);
      var stp = prazo < HOJE ? pick(["Entregue", "Entregue", "Entregue", "Pronto para retirar"]) : prazo <= addUteis(HOJE, 1) ? pick(["Pronto para retirar", "Pronto para retirar", "Entregue", "Em andamento"]) : pick(["Novo", "Em andamento", "Em andamento", "Pronto para retirar"]);
      S.pedidos.push({ id: "P-" + pad(4180 + i, 4), tipo: tp[0], aluno: al2.id, solicitante: al2.resp[0].nome, canal: pick(canais), aberto: ab, prazo: prazo, resp: pick(secret).nome, status: stp, obs: "", hist: [{ st: "Novo", em: ab }] });
    }
    // garante exemplos vencendo hoje e vencidos
    S.pedidos[0].prazo = HOJE; S.pedidos[0].status = "Em andamento";
    S.pedidos[1].prazo = addUteis(HOJE, 1); S.pedidos[1].status = "Novo";
    S.pedidos[2].prazo = subUteis(HOJE, 1); S.pedidos[2].status = "Em andamento";
    S.pedidos.push({ id: "P-4202", tipo: "Declaração de matrícula", aluno: fam[0], solicitante: "Camila Ribeiro Santos", canal: "Portal da Família", aberto: subUteis(HOJE, 3), prazo: subUteis(HOJE, 1), resp: secret[1].nome, status: "Entregue", obs: "Enviada em PDF pelo portal.", hist: [{ st: "Novo", em: subUteis(HOJE, 3) }, { st: "Entregue", em: subUteis(HOJE, 1) }] });
    var alr = alunoDe(function (x) { return turma(x).seg == "fund2" && !x.familia; }), abr = subUteis(HOJE, 4);
    S.pedidos.push({ id: "P-4203", tipo: "Recurso contra resultado", aluno: alr.id, solicitante: alr.resp[0].nome, canal: "Balcão", aberto: abr, prazo: addDias(abr, 10), resp: secret[0].nome, status: "Em andamento", obs: "Pedido de reconsideração da nota de Matemática do 3º bimestre.", hist: [{ st: "Novo", em: abr }, { st: "Em andamento", em: abr }] });
    // pedidos que chegaram pelo Portal do Aluno e da Família (outro endereço): aparecem aqui para a secretaria
    S.pedidos.push({ id: "P-4204", tipo: "Inclusão de autorizado", aluno: fam[0], alunos: [fam[0], fam[1]], solicitante: "Camila Ribeiro Santos", canal: "Portal da Família", aberto: HOJE, prazo: addUteis(HOJE, 1), resp: secret[1].nome, status: "Aguardando aprovação", obs: "", dados: { nome: "Regina Ribeiro Alves", par: "Tia", doc: "123", val: "2027-12-31", ret: "Carro", veic: "Onix prata, placa GHT2B47", obs: "Busca às sextas" }, hist: [{ st: "Pedido pelo Portal da Família", em: HOJE, por: "Camila Ribeiro Santos" }] });
    S.pedidos.push({ id: "P-4205", tipo: "Declaração de frequência", aluno: fam[1], solicitante: "Camila Ribeiro Santos", canal: "Portal da Família", aberto: HOJE, prazo: addUteis(HOJE, 3), resp: secret[1].nome, status: "Novo", obs: "Para o passe escolar.", hist: [{ st: "Pedido pelo Portal da Família", em: HOJE, por: "Camila Ribeiro Santos" }] });
    S.pedidos.sort(function (x, y) { return x.aberto < y.aberto ? 1 : -1; });

    // leads de matrícula 2027
    var ETAPAS = ["Interessado", "Visita agendada", "Visitou", "Pré-matrícula", "Documentos", "Contrato assinado", "Matriculado"];
    var DIST = [9, 7, 6, 5, 4, 3, 9];
    var ORIG = ["Site", "WhatsApp", "Instagram", "Indicação", "Google"];
    var series27 = B.SERIES.map(function (s) { return s[0]; });
    var n = 0;
    DIST.forEach(function (q, e) {
      for (var k = 0; k < q; k++) {
        var fem = chance(.8), rnome = (fem ? pick(MULHERES) : pick(HOMENS)) + " " + pick(SOBRE), filhos = [];
        var nf = chance(.18) ? 2 : 1;
        for (var j = 0; j < nf; j++) filhos.push({ nome: (chance(.5) ? pick(MENINAS) : pick(MENINOS)) + " " + rnome.split(" ").pop(), serie: pick(series27.slice(0, 13).concat(["1ª série", "Pré I", "1º ano", "6º ano"])) });
        var criado = subUteis(HOJE, ri(e * 3 + 1, e * 4 + 10)), hist = [{ etapa: "Interessado", em: criado, por: "Secretaria" }];
        for (var z = 1; z <= e; z++) hist.push({ etapa: ETAPAS[z], em: addUteis(criado, z * 2), por: z == 6 ? "Secretaria" : pick(["Secretaria", "Direção"]) });
        var prox = ["Ligar ou chamar no WhatsApp para marcar a visita", "Receber a família na visita", "Enviar a proposta de 2027 por escrito", "Conferir a reserva de vaga", "Receber os documentos que faltam", "Lançar a matrícula no sistema da escola", "Enviar o kit de boas-vindas e a lista de material"][e];
        var dprox = e == 1 ? addUteis(HOJE, ri(0, 6)) : e == 6 ? addUteis(HOJE, ri(3, 15)) : addUteis(HOJE, ri(-1, 4));
        S.leads.push({ id: "L" + pad(++n, 3), resp: rnome, tel: tel(), filhos: filhos, per: pick(["Manhã", "Tarde", "Integral", "Ainda não sei"]), origem: pick(ORIG), etapa: ETAPAS[e], prox: prox, data: dprox, criado: criado, hist: hist, obs: "" });
      }
    });

    // rematrícula 2027 dos alunos atuais (concluintes ficam de fora)
    var MOT = ["Mudança de cidade", "Questão financeira", "Vai para escola pública (ETEC)", "Mudança de bairro", "Escola mais perto do trabalho"];
    A.forEach(function (a) {
      var t = turma(a); if (!B.PROX[t.serie]) return;
      var r = R(); S.rematr[a.id] = r < .62 ? { st: "Confirmada", em: subUteis(HOJE, ri(1, 30)) } : r < .93 ? { st: "Pendente" } : { st: "Não volta", mot: pick(MOT) };
    });
    // família da demonstração, coerente com o Portal do Aluno e da Família
    S.rematr[fam[0]] = { st: "Pendente" };                       // Laura: a família confirma on-line no portal dela
    S.rematr[fam[1]] = { st: "Confirmada", em: "2026-11-18" };   // Pedro
    S.autExtra[fam[0]] = [{ id: "xsandra", nome: "Sandra Moura", par: "Transporte escolar", doc: "562", val: addDias(HOJE, 12), ret: "Van escolar", veic: "Van branca, placa EKT3F19", obs: "Busca na saída da manhã" }];

    // ausências e aulas descobertas
    var profs = F.filter(function (f) { return f.setor == "Pedagógico" && /Professor/.test(f.cargo); });
    var mat = profs.filter(function (f) { return f.disc == "Matemática"; })[0], hist = profs.filter(function (f) { return f.disc == "História"; })[0], inf = profs.filter(function (f) { return f.seg == "infantil" && f.turno == "Tarde"; })[0];
    S.ausencias.push({ id: "au1", func: mat.id, data: HOJE, ate: addDias(HOJE, 1), tipo: "Atestado médico", obs: "Atestado de 2 dias.", entregue: HOJE + " 06:40" });
    S.ausencias.push({ id: "au2", func: hist.id, data: HOJE, ate: HOJE, tipo: "Consulta médica (manhã)", obs: "Avisou ontem. Volta à tarde.", entregue: null });
    S.ausencias.push({ id: "au3", func: inf.id, data: HOJE, ate: HOJE, tipo: "Falta justificada", obs: "Problema familiar.", entregue: null });
    var outros = F.filter(function (f) { return f.setor != "Direção"; });
    for (i = 0; i < 6; i++) { var fx = pick(outros), dx = subUteis(HOJE, ri(2, 25)); S.ausencias.push({ id: "au" + (4 + i), func: fx.id, data: dx, ate: dx, tipo: pick(["Atestado médico", "Falta justificada", "Consulta médica", "Doação de sangue"]), obs: "", entregue: null }); S.ausencias[S.ausencias.length - 1].entregue = chance(.8) ? addDias(dx, ri(0, 1)) + " " + pad(ri(7, 17)) + ":" + pad(ri(0, 5) * 10) : null; }
    var M = ["07:00", "07:50", "08:40", "09:50", "10:40", "11:30"];
    var tm = T.filter(function (t) { return (t.seg == "fund2" || t.seg == "medio") && t.per == "Manhã"; });
    [[mat, 0, 0], [mat, 1, 2], [mat, 4, 3], [mat, 6, 5], [hist, 2, 1], [hist, 5, 4]].forEach(function (x, k) {
      var t = tm[x[1] % tm.length];
      S.aulas.push({ id: "aula" + k, func: x[0].id, turma: t.id, inicio: M[x[2]], ordem: (x[2] + 1) + "ª aula", disc: x[0].disc, cobre: k == 4 ? coord[2].id : null, modo: k == 4 ? "Atividade orientada com a coordenação" : "" });
    });
    var tInf = T.filter(function (t) { return t.seg == "infantil" && t.per == "Tarde" && t.prof == inf.id; })[0] || T.filter(function (t) { return t.seg == "infantil" && t.per == "Tarde"; })[0];
    S.aulas.push({ id: "aula9", func: inf.id, turma: tInf.id, inicio: "13:00", ordem: "Período todo", disc: "Polivalente", cobre: null, modo: "" });

    // avisos da escola (vêm da base comum, iguais nos dois portais)
    S.comunicados = DADOS.avisos(B);
    S.eventos = DADOS.eventos(B);

    // registro de acessos (auditoria simulada)
    var ACOES = [["Secretaria", "Abriu a ficha de um aluno"], ["Portaria", "Registrou um atraso"], ["Coordenação", "Abriu uma ocorrência de acesso restrito"], ["Secretaria", "Exportou a lista de rematrícula"], ["Direção", "Abriu o painel"], ["Portaria", "Consultou os autorizados de busca"], ["Secretaria", "Atualizou o cadastro de um responsável"], ["Coordenação", "Mudou o status de uma ocorrência"], ["Família", "Pediu uma declaração de matrícula"], ["Direção", "Alterou uma permissão de perfil"]];
    var hmA = agoraHM().split(":").map(Number), mm = hmA[0] * 60 + hmA[1], dia = HOJE;
    if (mm < 7 * 60 + 20) { dia = subUteis(HOJE, 1); mm = 17 * 60 + 40; }
    for (i = 0; i < 22; i++) { var ac = pick(ACOES); mm -= ri(4, 26); if (mm < 7 * 60) { dia = subUteis(dia, 1); mm = 17 * 60 + ri(0, 40); } S.log.push({ em: dia + " " + pad(Math.floor(mm / 60)) + ":" + pad(mm % 60), perfil: ac[0], acao: ac[1] }); }
    // ocorrências: quem acompanha (pode ser transferido quando uma conta é encerrada)
    S.ocorrencias.forEach(function (o) { o.resp = o.por; });

    // contas: uma por pessoa; o setor é o papel da conta (duas coordenadoras = duas contas)
    function achar(f) { return F.filter(f)[0]; }
    function login(n) { return n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(" ").filter(function (x, i, l) { return i == 0 || i == l.length - 1; }).join(".") + "@dombosco.exemplo"; }
    var tInf = T.filter(function (t) { return t.seg == "infantil" && t.per == "Tarde" && S.aulas.some(function (a) { return a.turma == t.id; }); })[0] || T.filter(function (t) { return t.seg == "infantil" && t.per == "Tarde"; })[0];
    var C = [
      ["k1", F[0], "direcao", ["Notebook da direção", "Celular (iPhone)"], HOJE + " 07:05"],
      ["k2", achar(function (f) { return /^Secretári/.test(f.cargo); }), "secretaria", ["Computador da secretaria", "Celular (Android)"], HOJE + " 07:41"],
      ["k3", achar(function (f) { return f.cargo == "Auxiliar de secretaria" && f.turno == "Tarde"; }), "secretaria", ["Computador da secretaria 2"], subUteis(HOJE, 1) + " 17:52"],
      ["k4", achar(function (f) { return /Fundamental II e Médio/.test(f.cargo); }), "coordenacao", ["Notebook da coordenação", "Celular (Android)"], HOJE + " 07:12"],
      ["k5", achar(function (f) { return /Coordenador(a)? do Fundamental I$/.test(f.cargo); }), "coordenacao", ["Celular (iPhone)"], HOJE + " 06:58"],
      ["k6", achar(function (f) { return /^Porteir/.test(f.cargo); }), "portaria", ["Celular da portaria (Android)"], HOJE + " 06:45"],
      ["k7", achar(function (f) { return f.disc == "Língua Portuguesa"; }), "professor", ["Celular (Android)"], HOJE + " 06:52"],
      ["k8", achar(function (f) { return f.cargo == "Auxiliar de classe" && f.turno == "Tarde"; }), "professor", ["Celular (Android)"], subUteis(HOJE, 1) + " 12:40"]
    ];
    S.contas = C.map(function (c) { return { id: c[0], func: c[1].id, nome: c[1].nome, papel: c[2], login: login(c[1].nome), status: "Ativa", aparelhos: c[3], ultimo: c[4], sessoes: c[3].length }; });
    var tmp = S.contas[7]; tmp.status = "Temporária"; tmp.ate = addDias(HOJE, 9); tmp.cargo = HOMENS.indexOf(tmp.nome.split(" ")[0]) > -1 ? "Professor substituto" : "Professora substituta"; tmp.motivo = "Cobre a turma " + tInf.serie + " da tarde enquanto a professora está afastada"; tmp.turmas = [tInf.id];
    S.contas[6].turmas = T.filter(function (t) { return t.seg == "fund2" && t.per == "Manhã"; }).map(function (t) { return t.id; });
    // convites de primeiro acesso: quem já criou a senha e uma conta com o convite ainda pendente
    S.contas.forEach(function (c, i) { c.convite = { st: "Aceito", em: c.status == "Temporária" ? subUteis(HOJE, 2) : subUteis(HOJE, 40 + i * 3), env: c.status == "Temporária" ? subUteis(HOJE, 3) : subUteis(HOJE, 42 + i * 3) }; });
    var aux = achar(function (f) { return f.cargo == "Auxiliar de secretaria" && f.turno == "Manhã"; });
    if (aux) S.contas.push({ id: "k9", func: aux.id, nome: aux.nome, papel: "secretaria", login: login(aux.nome), status: "Ativa", aparelhos: [], ultimo: "", sessoes: 0, convite: { st: "Enviado", em: subUteis(HOJE, 1), env: subUteis(HOJE, 1), tok: "7Q4M2K" } });

    // implantação: o que acontece depois do contrato assinado (exemplo fictício, a escola começa a usar)
    S.implantacao = [
      { id: "contrato", nome: "Contrato assinado", resp: "Direção", st: "Feito", em: subUteis(HOJE, 6) },
      { id: "funcionarios", nome: "Importar funcionários", resp: "Secretaria", st: "Feito", em: subUteis(HOJE, 4), imp: "funcionarios.csv" },
      { id: "acessos", nome: "Criar os acessos e enviar os convites", resp: "Direção", st: "Em andamento" },
      { id: "turmas", nome: "Importar turmas", resp: "Secretaria", st: "Feito", em: subUteis(HOJE, 3), imp: "turmas.csv" },
      { id: "alunos", nome: "Importar alunos e responsáveis", resp: "Secretaria", st: "Em andamento", imp: "alunos-responsaveis.csv" },
      { id: "autorizados", nome: "Importar autorizados de busca", resp: "Secretaria", st: "A fazer", imp: "autorizados.csv" },
      { id: "regimento", nome: "Configurar as regras do regimento", resp: "Coordenação", st: "A fazer", link: "#/config/regras" },
      { id: "aparelhos", nome: "Cadastrar os aparelhos da portaria", resp: "Direção", st: "Feito", em: subUteis(HOJE, 2), link: "#/config/regras-acesso" },
      { id: "familias", nome: "Convidar as famílias", resp: "Secretaria", st: "A fazer" },
      { id: "treino", nome: "Treinamento por área (portaria, secretaria, coordenação, professores)", resp: "Implantação", st: "A fazer", data: addUteis(HOJE, 4) },
      { id: "inicio", nome: "Data de início", resp: "Direção", st: "A fazer", data: addUteis(HOJE, 8) }
    ];
    S.importacoes = [];

    // vínculos encerrados e ex-alunos (os mesmos do Portal do Aluno e da Família, dados-familia.js)
    S.vinculosEnc = { a361: [{ resp: "Renata Batista Campos", em: "2026-11-18", motivo: "decisão judicial anexada ao cadastro pela secretaria" }] };
    S.exAlunos = [{ nome: "Rafael Moreira Lopes", mat: "230412", saida: "Concluiu a 3ª série do Ensino Médio em 2025", ate: "2027-01-31" }];

    // poderes da direção: arquivados e lixeira (30 dias)
    S.inativos = {}; S.funcInativos = {}; S.lixeira = [];

    // regras de acesso por perfil, aparelhos cadastrados e avisos de segurança (simulados)
    S.regrasAcesso = { direcao: "qualquer2", secretaria: "qualquer2", coordenacao: "qualquer2", portaria: "aparelho", professor: "qualquer" };
    S.aparelhos = [{ id: "ap1", nome: "Celular da portaria (Android)", local: "Portão principal", desde: subUteis(HOJE, 42) }, { id: "ap2", nome: "Tablet da entrada da Educação Infantil", local: "Portão da Educação Infantil", desde: subUteis(HOJE, 18) }];
    S.avisosSeg = [
      { em: HOJE + " 07:41", tipo: "al", txt: "Novo aparelho entrou na conta de " + S.contas[1].nome + ": celular Android." },
      { em: subUteis(HOJE, 1) + " 22:10", tipo: "pe", txt: "3 tentativas de senha erradas na conta de " + S.contas[5].nome + ", fora do horário. A conta foi protegida e ninguém entrou." },
      { em: subUteis(HOJE, 2) + " 18:30", tipo: "in", txt: "Acesso temporário criado para " + tmp.nome + " (" + tmp.cargo.toLowerCase() + ", até " + tmp.ate.slice(8) + "/" + tmp.ate.slice(5, 7) + ")." }
    ];
    // resultados e metas (fictícios; na versão real vêm do site e da educbank). Sorteados depois de tudo: não mudam o resto.
    var dias = [];
    for (var d = 59; d >= 0; d--) { var dd = addDias(HOJE, -d), w = new Date(dd + "T12:00:00Z").getUTCDay(), base = w == 0 ? 22 : w == 6 ? 31 : 52; dias.push({ d: dd, v: Math.round(base * (1 + (59 - d) / 160) + ri(-8, 9)) }); }
    S.site = { dias: dias, origens: [["Google (busca)", 41], ["Instagram", 27], ["Direto e WhatsApp", 18], ["Google Maps", 9], ["Indicação e outros", 5]], anuncio: { gasto: 1800, canal: "Google e Instagram" } };
    S.valores = { infantil: 1290, fund1: 1390, fund2: 1490, medio: 1590, prevest: 690 };
    S.metas = { visitasDia: 1, matriculasMes: 10, matriculas2027: 30, rematPct: 90, rematAte: addDias(HOJE, 14) };
    return S;
  }

  return { estadoInicial: estadoInicial };
})();

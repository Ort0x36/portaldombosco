// Colégio Dom Bosco Vila Matilde: base de dados FICTÍCIA comum aos portais (Portal da Equipe e, depois, Portal do Aluno e da Família).
// Semente fixa: qualquer aparelho e qualquer portal geram exatamente os mesmos alunos, turmas, responsáveis, autorizados,
// funcionários e avisos. Nomes brasileiros comuns combinados ao acaso; telefones no formato (11) 9XXXX-0000. Nenhum dado real.
// Uso: DADOS.gerarBase() -> { T: turmas, A: alunos, F: funcionários, SEG, SERIES, PROX, familia: [ids da família da demonstração] }
//      DADOS.avisos(base) -> comunicados da escola; DADOS.eventos(base) -> agenda; DADOS.HOJE e as funções de data no fuso de São Paulo.
// Não mude a ordem dos sorteios: mudar a ordem muda todos os nomes nos dois portais.
var DADOS = (function () {
  "use strict";
  var SEMENTE = 2027;
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var R;
  function ri(a, b) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(R() * a.length)]; }
  function chance(p) { return R() < p; }
  function pad(n, k) { n = String(n); while (n.length < (k || 2)) n = "0" + n; return n; }

  // ---------- datas no fuso de São Paulo ----------
  var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  function pt(t) { return +parts.filter(function (p) { return p.type == t; })[0].value; }
  var HOJE = pt("year") + "-" + pad(pt("month")) + "-" + pad(pt("day"));
  function addDias(iso, n) { var d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function diaSemana(iso) { return new Date(iso + "T12:00:00Z").getUTCDay(); }
  function addUteis(iso, n) { var d = iso, k = 0; while (k < n) { d = addDias(d, 1); var w = diaSemana(d); if (w && w < 6) k++; } return d; }
  function subUteis(iso, n) { var d = iso, k = 0; while (k < n) { d = addDias(d, -1); var w = diaSemana(d); if (w && w < 6) k++; } return d; }
  function agoraHM() { var p = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()); return p; }

  // ---------- nomes ----------
  var MENINAS = "Ana,Beatriz,Laura,Júlia,Mariana,Isabela,Sofia,Helena,Alice,Manuela,Valentina,Luiza,Gabriela,Larissa,Camila,Fernanda,Letícia,Yasmin,Lívia,Clara,Cecília,Lorena,Heloísa,Eduarda,Rafaela,Bianca,Vitória,Nicole,Giovanna,Isadora,Melissa,Agatha,Antonella,Maria Clara,Ana Luiza".split(",");
  var MENINOS = "Miguel,Arthur,Gael,Heitor,Theo,Davi,Gabriel,Bernardo,Samuel,Pedro,Lucas,Matheus,Rafael,Gustavo,Felipe,Enzo,Lorenzo,Benjamin,Nicolas,Guilherme,Henrique,Murilo,Vinícius,João Pedro,Leonardo,Daniel,Bruno,Caio,Thiago,Eduardo,Otávio,Bryan,Kauã,Pietro,Joaquim".split(",");
  var SOBRE = "Silva,Santos,Oliveira,Souza,Lima,Pereira,Ferreira,Costa,Rodrigues,Almeida,Nascimento,Carvalho,Araújo,Ribeiro,Gomes,Martins,Rocha,Barbosa,Melo,Cardoso,Teixeira,Moreira,Correia,Mendes,Freitas,Nunes,Moura,Batista,Campos,Pinto,Dias,Castro,Vieira,Andrade,Monteiro,Lopes,Machado,Ramos,Fonseca,Siqueira".split(",");
  var MULHERES = "Adriana,Patrícia,Juliana,Fernanda,Aline,Vanessa,Renata,Priscila,Daniela,Tatiane,Simone,Cristiane,Luciana,Elaine,Kelly,Michele,Sandra,Roberta,Carla,Débora,Viviane,Jéssica,Natália,Paula,Raquel,Sabrina,Bruna,Thaís".split(",");
  var HOMENS = "Rodrigo,Marcelo,Fábio,Anderson,Leandro,Alexandre,Ricardo,Fernando,André,Paulo,Márcio,Diego,Wagner,Rogério,Eduardo,Sérgio,Cláudio,Renato,Thiago,Luciano,Maurício,Robson,Júlio,Gilberto,Edson,Vagner".split(",");
  var AVOS_F = "Maria,Aparecida,Antônia,Benedita,Neusa,Cleide,Terezinha,Sueli,Marlene,Vera".split(",");
  var AVOS_M = "Sebastião,José,Francisco,Luiz,Osvaldo,Antônio,Geraldo,Valdir".split(",");
  function tel() { return "(11) 9" + ri(1000, 9999) + "-0000"; }
  function placa() { var L = "ABCDEFGHJKLMNPRSTUVWXYZ"; return pick(L.split("")) + pick(L.split("")) + pick(L.split("")) + ri(0, 9) + pick(L.split("")) + ri(10, 99); }
  function veiculo() { return pick(["Onix", "HB20", "Gol", "Kwid", "Corolla", "Strada", "Sandero"]) + " " + pick(["prata", "branco", "preto", "cinza", "vermelho"]) + ", placa " + placa(); }
  function docRG() { return pad(ri(0, 999), 3); }

  // ---------- turmas ----------
  var SEG = { infantil: "Educação Infantil", fund1: "Fundamental I", fund2: "Fundamental II", medio: "Ensino Médio", prevest: "Pré-vestibular" };
  var SERIES = [
    ["Turma de 2 anos", "infantil", 2, 16], ["Turma de 3 anos", "infantil", 3, 18], ["Pré I", "infantil", 4, 20], ["Pré II", "infantil", 5, 20],
    ["1º ano", "fund1", 6, 25], ["2º ano", "fund1", 7, 25], ["3º ano", "fund1", 8, 25], ["4º ano", "fund1", 9, 25], ["5º ano", "fund1", 10, 25],
    ["6º ano", "fund2", 11, 30], ["7º ano", "fund2", 12, 30], ["8º ano", "fund2", 13, 30], ["9º ano", "fund2", 14, 30],
    ["1ª série", "medio", 15, 35], ["2ª série", "medio", 16, 35], ["3ª série", "medio", 17, 35], ["Pré-vestibular", "prevest", 18, 35]
  ];
  var PROX = {}; SERIES.forEach(function (s, i) { PROX[s[0]] = (s[0] == "3ª série" || s[0] == "Pré-vestibular") ? null : SERIES[i + 1][0]; });

  function gerarBase() {
    R = rng(SEMENTE);
    var T = [], A = [], F = [], i;
    SERIES.forEach(function (s) {
      var pers = s[1] == "medio" ? ["Manhã"] : s[1] == "prevest" ? ["Tarde"] : ["Manhã", "Tarde"];
      pers.forEach(function (p) {
        var id = "t" + pad(T.length + 1);
        T.push({ id: id, serie: s[0], seg: s[1], per: p, nome: s[0] + " · " + p, cap: s[3], idade: s[2], sala: (s[1] == "infantil" ? "Sala " : "Sala ") + (T.length + 1), prof: null });
      });
    });

    // ----- funcionários (60) -----
    var nf = 0;
    // cargo no feminino ou no masculino conforme o nome sorteado
    var PARES = [["Diretor", "Diretora"], ["Coordenador", "Coordenadora"], ["Professor", "Professora"], ["Porteiro", "Porteira"], ["Inspetor", "Inspetora"], ["Secretário", "Secretária"], ["Cozinheiro", "Cozinheira"], ["Bibliotecário", "Bibliotecária"], ["Orientador", "Orientadora"], ["administrativo", "administrativa"]];
    function generoCargo(c, fem) { PARES.forEach(function (p) { c = c.replace(new RegExp("\\b" + p[1] + "\\b"), p[0]); }); if (fem) PARES.forEach(function (p) { c = c.replace(new RegExp("\\b" + p[0] + "\\b"), p[1]); }); return c; }
    function func(cargo, setor, turno, extra) {
      var fem = chance(.7), nome = (fem ? pick(MULHERES) : pick(HOMENS)) + " " + pick(SOBRE);
      cargo = generoCargo(cargo, fem);  // só texto: não muda nenhum sorteio
      var f = { id: "f" + pad(++nf), nome: nome, cargo: cargo, setor: setor, turno: turno, tel: tel(), desde: ri(2006, 2025), vinculo: "CLT", carga: /Professor/.test(cargo) && !/Educação Infantil|Fundamental I$/.test(cargo) ? ri(12, 32) + " aulas por semana" : turno == "Integral" ? "44 horas por semana" : ri(20, 30) + " horas por semana" };
      for (var k in extra) f[k] = extra[k];
      F.push(f); return f;
    }
    func("Diretora geral", "Direção", "Integral"); func("Diretor administrativo", "Direção", "Integral");
    func("Coordenadora da Educação Infantil", "Coordenação", "Integral", { seg: "infantil" });
    func("Coordenadora do Fundamental I", "Coordenação", "Integral", { seg: "fund1" });
    func("Coordenador do Fundamental II e Médio", "Coordenação", "Integral", { seg: "fund2" });
    func("Orientadora educacional", "Coordenação", "Integral");
    func("Secretária escolar", "Secretaria", "Integral"); func("Auxiliar de secretaria", "Secretaria", "Manhã"); func("Auxiliar de secretaria", "Secretaria", "Tarde");
    var profInf = [], profF1 = [], auxInf = [];
    for (i = 0; i < 6; i++) profInf.push(func("Professora da Educação Infantil", "Pedagógico", i < 3 ? "Manhã" : "Tarde", { disc: "Polivalente", seg: "infantil" }));
    for (i = 0; i < 6; i++) auxInf.push(func("Auxiliar de classe", "Pedagógico", i < 3 ? "Manhã" : "Tarde", { seg: "infantil" }));
    for (i = 0; i < 7; i++) profF1.push(func("Professora do Fundamental I", "Pedagógico", i < 4 ? "Manhã" : "Tarde", { disc: "Polivalente", seg: "fund1" }));
    ["Inglês", "Educação Física", "Arte"].forEach(function (d) { func("Professor de " + d, "Pedagógico", "Manhã e tarde", { disc: d, seg: "fund1" }); });
    var DISC = ["Língua Portuguesa", "Língua Portuguesa", "Matemática", "Matemática", "Ciências e Biologia", "Física", "Química", "História", "Geografia", "Inglês", "Educação Física", "Arte", "Filosofia e Sociologia", "Redação"];
    var profF2 = DISC.map(function (d) { return func("Professor de " + d, "Pedagógico", "Manhã e tarde", { disc: d, seg: "fund2" }); });
    for (i = 0; i < 3; i++) func("Inspetor de alunos", "Apoio", i < 2 ? "Manhã" : "Tarde");
    func("Porteiro", "Portaria", "Manhã"); func("Porteiro", "Portaria", "Tarde");
    for (i = 0; i < 4; i++) func("Auxiliar de limpeza", "Apoio", i < 2 ? "Manhã" : "Tarde");
    func("Cozinheira", "Cozinha", "Integral"); func("Auxiliar de cozinha", "Cozinha", "Integral"); func("Nutricionista", "Cozinha", "Manhã");
    func("Auxiliar de manutenção", "Apoio", "Integral"); func("Apoio de tecnologia", "Apoio", "Tarde"); func("Bibliotecária", "Apoio", "Manhã e tarde");

    // professor responsável por turma
    T.forEach(function (t) {
      if (t.seg == "infantil") { var L = profInf.filter(function (f) { return f.turno == t.per; }); t.prof = L[(t.idade - 2) % L.length].id; }
      else if (t.seg == "fund1") { var M = profF1.filter(function (f) { return f.turno == t.per; }); t.prof = M[(t.idade - 6) % M.length].id; }
      else t.prof = profF2[(t.idade * 3 + (t.per == "Tarde" ? 1 : 0)) % profF2.length].id;
    });

    // pessoas fixas da demonstração (usadas nas contas do Portal da Equipe, no roteiro e na proposta).
    // Só troca o nome e o gênero do cargo: nenhum sorteio, ID ou ordem muda.
    function fixa(f, nome, fem) { f.nome = nome; f.cargo = generoCargo(f.cargo, fem); }
    fixa(F[0], "Helena Duarte", true);                                                                       // diretora geral
    fixa(F.filter(function (f) { return /^Secretári/.test(f.cargo); })[0], "Rosana Lima", true);            // secretária escolar
    fixa(F.filter(function (f) { return /Fundamental II e Médio/.test(f.cargo); })[0], "Patrícia Moura", true); // coordenadora do fund. II e médio
    fixa(F.filter(function (f) { return /^Porteir/.test(f.cargo); })[0], "Antônio Ferreira", false);        // porteiro da manhã

    // documentos com validade: ASO, antecedentes criminais (ECA, art. 59-A) e primeiros socorros (Lei Lucas)
    F.forEach(function (f, k) {
      f.docs = [];
      f.docs.push({ nome: "ASO periódico", val: addDias(HOJE, ri(-40, 330)) });
      f.docs.push({ nome: "Certidão de antecedentes criminais", val: addDias(HOJE, ri(-20, 340)) });
      var lida = /Professor|Auxiliar de classe|Inspetor|Porteir|Coordena|Orientador|Diretor|Secretári/.test(f.cargo);
      if (lida ? chance(.58) : chance(.3)) f.docs.push({ nome: "Primeiros socorros (Lei Lucas)", val: addDias(HOJE, ri(-25, 320)) });
    });

    // ----- alunos -----
    var na = 0;
    T.forEach(function (t) {
      var n = Math.round(t.cap * (.46 + R() * .3));
      if (t.seg == "infantil") n = Math.round(t.cap * (.55 + R() * .3));
      for (var k = 0; k < n; k++) A.push(novoAluno(t, ++na));
    });

    function novoAluno(t, n) {
      var fem = chance(.5), primeiro = fem ? pick(MENINAS) : pick(MENINOS), s1 = pick(SOBRE), s2 = pick(SOBRE);
      if (s2 == s1) s2 = pick(SOBRE);
      var ano = 2026 - t.idade - 1, mes = ri(4, 15), y = mes > 12 ? ano + 1 : ano, m = mes > 12 ? mes - 12 : mes;
      var nasc = y + "-" + pad(m) + "-" + pad(ri(1, 28));
      var mae = pick(MULHERES) + " " + s1 + " " + s2, pai = pick(HOMENS) + " " + s2;
      var resp = [{ nome: mae, par: "Mãe", tel: tel(), fin: true, ped: true }];
      if (chance(.8)) resp.push({ nome: pai, par: "Pai", tel: tel(), fin: false, ped: true });
      if (chance(.3)) { resp[0].fin = false; if (resp[1]) resp[1].fin = true; else resp[0].fin = true; }
      var aut = resp.map(function (r) { var c = chance(.55); return { id: "u" + n + r.par[0], nome: r.nome, par: r.par, doc: docRG(), val: "", ret: c ? "Carro" : "A pé", veic: c ? veiculo() : "" }; });
      if (chance(.55)) { var avf = chance(.6); aut.push({ id: "u" + n + "v", nome: (avf ? pick(AVOS_F) : pick(AVOS_M)) + " " + s1, par: avf ? "Avó" : "Avô", doc: docRG(), val: pick(["2026-12-31", "2027-06-30", "2027-12-31", "2026-11-20"]) }); }
      if (chance(.25)) { var tf = chance(.6); aut.push({ id: "u" + n + "t", nome: (tf ? pick(MULHERES) : pick(HOMENS)) + " " + pick([s1, s2]), par: tf ? "Tia" : "Tio", doc: docRG(), val: pick(["2027-06-30", "2026-12-31"]) }); }
      if (chance(.12) && t.seg != "medio" && t.seg != "prevest") aut.push({ id: "u" + n + "e", nome: pick(HOMENS) + " " + pick(SOBRE), par: "Transporte escolar", doc: docRG(), val: "2026-12-31", ret: "Van escolar", veic: "Van branca, placa " + placa(), obs: "Busca na saída do turno, com a lista da van" });
      var al = [];
      if (chance(.11)) al.push(pick(["Amendoim", "Lactose", "Dipirona", "Camarão", "Picada de inseto", "Glúten (doença celíaca)", "Corante amarelo"]));
      var docsOk = { "Certidão de nascimento": true, "CPF do aluno": true, "RG e CPF dos responsáveis": true, "Comprovante de residência": true, "Carteira de vacinação": t.seg == "infantil" || t.seg == "fund1", "Histórico ou declaração de transferência": t.idade >= 7, "Contrato 2026 assinado": true };
      for (var d in docsOk) if (docsOk[d] && chance(.035)) docsOk[d] = false;
      return {
        id: "a" + pad(n, 3), nome: primeiro + " " + s1 + " " + s2, fem: fem, turma: t.id, nasc: nasc, mat: "24" + pad(n, 4),
        resp: resp, aut: aut,
        saude: { alergias: al, med: chance(.05) ? "Antialérgico em caso de crise, com receita arquivada na secretaria" : "", obs: chance(.04) ? "Usa óculos" : "", emerg: resp[0].nome.split(" ")[0] + " (" + resp[0].par.toLowerCase() + ") " + resp[0].tel },
        img: chance(.86), sozinho: t.idade >= 12 && chance(.45), desde: Math.max(2014, 2026 - ri(0, Math.min(10, t.idade - 2))),
        docs: docsOk, faltasSeg: chance(.018) ? ri(3, 7) : 0, faltas: chance(.04) ? +(8 + R() * 5).toFixed(1) : +(R() * 5.5).toFixed(1)
      };
    }

    // família da demonstração: Laura (3º ano manhã) e Pedro (7º ano manhã)
    function trocar(serie, per, nome, fem, nasc) {
      var t = T.filter(function (x) { return x.serie == serie && x.per == per; })[0];
      var a = A.filter(function (x) { return x.turma == t.id; })[0];
      a.nome = nome; a.fem = fem; a.nasc = nasc; a.familia = true; a.img = true; a.sozinho = false; a.desde = 2021;
      a.resp = [{ nome: "Camila Ribeiro Santos", par: "Mãe", tel: "(11) 94812-0000", fin: true, ped: true }, { nome: "Marcos Santos", par: "Pai", tel: "(11) 95530-0000", fin: false, ped: true }];
      a.aut = [{ id: a.id + "m", nome: "Camila Ribeiro Santos", par: "Mãe", doc: "418", val: "", ret: "Carro", veic: "HB20 prata, placa FRT4C21" }, { id: a.id + "p", nome: "Marcos Santos", par: "Pai", doc: "207", val: "", ret: "A pé", veic: "" }, { id: a.id + "v", nome: "Neusa Ribeiro", par: "Avó", doc: "331", val: "2027-06-30", ret: "A pé", veic: "", obs: "Busca às terças e quintas" }];
      a.faltasSeg = 0;
      a.saude = { alergias: fem ? [] : ["Amendoim"], med: "", obs: "", emerg: "Camila (mãe) (11) 94812-0000" };
      for (var d in a.docs) if (a.docs[d] === false) a.docs[d] = true;
      a.faltas = fem ? 2.1 : 3.4;
      return a;
    }
    var laura = trocar("3º ano", "Manhã", "Laura Ribeiro Santos", true, "2017-08-14");
    var pedro = trocar("7º ano", "Manhã", "Pedro Ribeiro Santos", false, "2013-05-02");

    return { T: T, A: A, F: F, SEG: SEG, SERIES: SERIES, PROX: PROX, familia: [laura.id, pedro.id] };
  }

  // ---------- avisos (comunicados) da escola: os mesmos no Portal da Equipe e no Portal do Aluno e da Família ----------
  function avisos(B) {
    var A = B.A, T = B.T, L = [];
    function turma(a) { return T.filter(function (t) { return t.id == a.turma; })[0]; }
    var total = A.length;
    function nT(f) { return A.filter(function (a) { return f(turma(a)); }).length; }
    [["Reunião de pais do 4º bimestre", "As reuniões com as famílias acontecem no próximo sábado, das 8h às 12h, por turma. Confira o horário da sua turma no portal.", { tipo: "escola" }, 3, total, .78],
     ["Rematrícula 2027: prazo final", "A rematrícula de 2027 segue até o dia 15. Quem ainda não confirmou pode falar com a secretaria pelo WhatsApp ou pelo portal.", { tipo: "escola" }, 6, total, .83],
     ["Feira de Ciências do 6º ao 9º ano", "A Feira de Ciências abre para as famílias na sexta-feira, a partir das 14h, no pátio coberto.", { tipo: "segmento", valor: "fund2" }, 8, nT(function (t) { return t.seg == "fund2"; }), .71],
     ["Passeio do Pré II", "O passeio do Pré II precisa da autorização assinada até quarta-feira. O modelo está no portal.", { tipo: "turma", valor: T.filter(function (t) { return t.serie == "Pré II"; })[0].id }, 10, nT(function (t) { return t.serie == "Pré II" && t.per == "Manhã"; }), .92],
     ["Simulado do 3º ano do médio", "O simulado acontece no sábado, das 8h às 13h. Trazer documento com foto e caneta preta.", { tipo: "segmento", valor: "medio" }, 12, nT(function (t) { return t.seg == "medio"; }), .66],
     ["Horário especial na semana de provas", "Na semana de provas, a saída do Fundamental II e do Médio será às 11h20.", { tipo: "segmento", valor: "fund2" }, 18, nT(function (t) { return t.seg == "fund2"; }), .88]
    ].forEach(function (c, k) { L.push({ id: "c" + k, titulo: c[0], texto: c[1], pub: c[2], em: subUteis(HOJE, c[3]), por: k % 2 ? "Secretaria" : "Direção", total: c[4], lidos: Math.round(c[4] * c[5]) }); });

    return L;
  }

  // ---------- agenda da escola (eventos): a mesma nos dois portais ----------
  function eventos(B) {
    var A = B.A, T = B.T, w = diaSemana(HOJE);
    function nT(f) { return A.filter(function (a) { return f(T.filter(function (t) { return t.id == a.turma; })[0]); }).length; }
    var sab = addDias(HOJE, ((6 - w + 7) % 7) || 7), sex = addDias(HOJE, ((5 - w + 7) % 7) || 7);
    var t3 = T.filter(function (t) { return t.serie == "3ª série"; })[0];
    return [
      { id: "ev1", titulo: "Reunião de pais do 4º bimestre", data: sab, hora: "08:00", local: "Salas de aula, por turma", pub: { tipo: "escola" }, confirma: true, total: A.length, f: .58 },
      { id: "ev2", titulo: "Feira de Ciências do 6º ao 9º ano", data: sex, hora: "14:00", local: "Pátio coberto", pub: { tipo: "segmento", valor: "fund2" }, confirma: true, total: nT(function (t) { return t.seg == "fund2"; }), f: .41 },
      { id: "ev3", titulo: "Conselho de classe: sem aula à tarde", data: addUteis(HOJE, 6), hora: "13:00", local: "Escola", pub: { tipo: "escola" }, confirma: false, total: A.length, f: 0 },
      { id: "ev4", titulo: "Festa de encerramento da Educação Infantil", data: addDias(sab, 7), hora: "09:00", local: "Quadra coberta", pub: { tipo: "segmento", valor: "infantil" }, confirma: true, total: nT(function (t) { return t.seg == "infantil"; }), f: .33 },
      { id: "ev5", titulo: "Formatura do 3º ano do médio", data: addDias(sab, 13), hora: "19:30", local: "Quadra coberta", pub: { tipo: "turma", valor: t3.id }, confirma: true, total: nT(function (t) { return t.id == t3.id; }), f: .27 }
    ].map(function (e) { e.sim = Math.round(e.total * e.f); e.nao = e.confirma ? Math.round(e.total * e.f * .08) : 0; delete e.f; return e; });
  }

  // gerador de sorteio para quem usa esta base (o Portal da Equipe cria o estado da demonstração com outra semente)
  function sorteio(s) { R = rng(s); return { R: function () { return R(); }, ri: ri, pick: pick, chance: chance, tel: tel, docRG: docRG, placa: placa, veiculo: veiculo }; }

  return { SEMENTE: SEMENTE, gerarBase: gerarBase, avisos: avisos, eventos: eventos, sorteio: sorteio, rng: rng, NOMES: { MENINAS: MENINAS, MENINOS: MENINOS, SOBRE: SOBRE, MULHERES: MULHERES, HOMENS: HOMENS, AVOS_F: AVOS_F, AVOS_M: AVOS_M }, HOJE: HOJE, addDias: addDias, addUteis: addUteis, subUteis: subUteis, diaSemana: diaSemana, agoraHM: agoraHM, pad: pad, ETAPAS: ["Interessado", "Visita agendada", "Visitou", "Pré-matrícula", "Documentos", "Contrato assinado", "Matriculado"] };
})();
if (typeof module !== "undefined") module.exports = DADOS;

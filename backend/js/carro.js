(function (global) {
  "use strict";

  // O Simulador do carro: os campos (os do protótipo da aula, nas 2 partes),
  // a tabela de desvalorização e as contas. A tela (carro-view.js) e o que
  // fica guardado (sheet.js) leem daqui, então os textos, os campos e as
  // contas mudam aqui. Não toca no DOM.
  //
  // Parte 1, os gastos de um ano:
  //   IPVA                = valor do carro × alíquota do IPVA
  //   gasto por ano       = IPVA + seguro + manutenção + gasolina (por ano)
  //   média por mês       = gasto por ano ÷ 12
  //
  // Parte 2, o carro com o tempo (1, 2 ou 3 anos):
  //   gastos no período   = gasto por ano × anos
  //   perda na desvalorização = valor do carro × desvalorização acumulada
  //   total               = gastos no período + perda na desvalorização
  //
  // E o resultado: por mês, com a desvalorização = total ÷ (anos × 12), e
  // quanto o carro vale no fim = valor do carro − perda.

  /* ============ o IPVA ============ */
  // A alíquota do IPVA de carro de passeio (4%, a de São Paulo, Minas e
  // Rio). É a única conta que não está escrita no protótipo: confira com a
  // aula antes de trocar.
  var ALIQUOTA_IPVA = 0.04;

  /* ============ a tabela de desvalorização ============ */
  // A "Desvalorização acumulada" do protótipo: quanto o carro perdeu do
  // valor até o fim de cada ano (não é ano a ano: em 2 anos, perde 35% ao
  // todo). Os anos que o aluno pode escolher são os desta tabela.
  var DESVALORIZACAO = [
    { anos: 1, pct: 0.25 },
    { anos: 2, pct: 0.35 },
    { anos: 3, pct: 0.40 }
  ];
  // os 2 anos do protótipo ("valor com o carro em 2 anos")
  var ANOS_PADRAO = "2";

  /* ============ a gasolina por ano ou por mês ============ */
  // fator: quantas vezes cabe num ano
  var PERIODOS = [
    { id: "ano", label: "por ano", fator: 1 },
    { id: "mes", label: "por mês", fator: 12 }
  ];
  var PERIODO_PADRAO = "ano";

  // quantas letras cabem em cada tipo de campo
  var MAX = { money: 16, choice: 4 };

  // Os campos. id: a chave no que fica guardado (não mude depois que os
  // alunos começarem, senão o que eles escreveram se perde); label; hint
  // (a ajuda fixa embaixo do rótulo); zeroOk (zero vale: sem seguro, carro
  // elétrico); type ("money" ou "choice") e padrao (o valor de uma escolha
  // quando o aluno não mexeu: ele não fica guardado).
  var CAMPOS = {
    valor: { id: "valor", label: "Valor do carro", type: "money",
      hint: "Quanto o carro custa hoje, novo ou usado." },
    seguro: { id: "seguro", label: "Seguro por ano", type: "money", zeroOk: true,
      hint: "Sem seguro? Escreva 0." },
    manutencao: { id: "manutencao", label: "Manutenção por ano", type: "money", zeroOk: true,
      hint: "Revisões, pneus, troca de óleo." },
    gasolina: { id: "gasolina", label: "Gasolina", type: "money", zeroOk: true,
      hint: "Escolha se o valor é por ano ou por mês." },
    gasolinaPeriodo: { id: "gasolina_periodo", label: "A gasolina é", type: "choice", padrao: PERIODO_PADRAO },
    anos: { id: "anos", label: "Por quantos anos você fica com o carro?", type: "choice", padrao: ANOS_PADRAO }
  };

  // os 4 que o aluno escreve na Parte 1, na ordem da tela
  var ESCRITOS = [CAMPOS.valor, CAMPOS.seguro, CAMPOS.manutencao, CAMPOS.gasolina];

  var byId = {};
  var STORED = [];
  Object.keys(CAMPOS).forEach(function (k) {
    var f = CAMPOS[k];
    f.key = k;
    f.max = MAX[f.type];
    byId[f.id] = f;
    STORED.push(f.id);
  });

  function periodo(id) {
    return PERIODOS.filter(function (x) { return x.id === id; })[0] || null;
  }

  function desvalorizacao(anos) {
    return DESVALORIZACAO.filter(function (x) { return String(x.anos) === String(anos); })[0] || null;
  }

  // uma escolha que existe (pra o que fica guardado não trazer um período
  // ou um ano que a tela não tem)
  function escolhaValida(f, v) {
    if (f === CAMPOS.gasolinaPeriodo) return !!periodo(v);
    if (f === CAMPOS.anos) return !!desvalorizacao(v);
    return false;
  }

  /* ============ as contas ============ */
  // n(id) é o número de um campo (null enquanto ele está vazio); per, o
  // período da gasolina ("ano" ou "mes"); anos, os anos da Parte 2.
  //
  // Devolve tudo o que a tela mostra. Cada parte tem o seu "pronto":
  // ipva (com o valor do carro), parte1 (o gasto por ano), perda (com o
  // valor do carro) e total (as 2 partes). faltam: os rótulos curtos dos
  // campos vazios da Parte 1; erros: { id do campo: { msg, zero } } (zero:
  // o campo tem 0, que só vira erro quando o aluno sai dele).
  function conta(n, per, anos) {
    var pr = periodo(per) || periodo(PERIODO_PADRAO);
    var dv = desvalorizacao(anos) || desvalorizacao(ANOS_PADRAO);
    var out = {
      valor: n(CAMPOS.valor.id), seguro: n(CAMPOS.seguro.id),
      manutencao: n(CAMPOS.manutencao.id), gasolina: n(CAMPOS.gasolina.id),
      periodo: pr, anos: dv.anos, pct: dv.pct, aliquota: ALIQUOTA_IPVA,
      ipva: null, gasolinaAno: null, porAno: null, mediaMes: null,
      gastosPeriodo: null, perda: null, valorFinal: null, total: null, porMes: null,
      faltam: [], erros: {}
    };

    if (out.valor === null) out.faltam.push("valor do carro");
    else if (out.valor <= 0) out.erros[CAMPOS.valor.id] = { msg: "O valor do carro precisa ser maior que zero.", zero: true };
    if (out.seguro === null) out.faltam.push("seguro");
    if (out.manutencao === null) out.faltam.push("manutenção");
    if (out.gasolina === null) out.faltam.push("gasolina");

    var temValor = out.valor !== null && out.valor > 0;
    if (temValor) {
      out.ipva = out.valor * ALIQUOTA_IPVA;
      out.perda = out.valor * dv.pct;
      out.valorFinal = out.valor - out.perda;
    }
    if (out.gasolina !== null) out.gasolinaAno = out.gasolina * pr.fator;

    if (!temValor || out.faltam.length) return out;
    out.porAno = out.ipva + out.seguro + out.manutencao + out.gasolinaAno;
    out.mediaMes = out.porAno / 12;
    out.gastosPeriodo = out.porAno * dv.anos;
    out.total = out.gastosPeriodo + out.perda;
    out.porMes = out.total / (dv.anos * 12);
    return out;
  }

  global.Carro = {
    campos: CAMPOS,
    escritos: ESCRITOS,
    periodos: PERIODOS,
    desvalorizacoes: DESVALORIZACAO,
    aliquotaIpva: ALIQUOTA_IPVA,
    periodo: periodo,
    desvalorizacao: desvalorizacao,
    escolhaValida: escolhaValida,
    conta: conta,
    field: function (id) { return byId[id] || null; },
    storedIds: function () { return STORED; }
  };
})(window);

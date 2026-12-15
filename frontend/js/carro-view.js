(function (global) {
  "use strict";

  var Carro = global.Carro;
  var Sheet = global.Sheet;
  var Format = global.Format;
  var Parse = global.Parse;
  var Mask = global.Mask;
  var Icons = global.Icons;

  // O simulador na tela: a Parte 1 (o valor do carro e os gastos de um
  // ano), a Parte 2 (por quantos anos, com a tabela de desvalorização) e o
  // resultado (ativo ou passivo?, quanto o carro custa por mês de verdade e
  // de onde saiu o total).
  //
  // Como no protótipo da aula, o que o aluno escreve fica nas caixas
  // brancas, e o que o simulador calcula, nas verdes (o IPVA, os gastos no
  // período, a perda e os totais). Não tem botão de calcular: as contas
  // aparecem enquanto o aluno digita.
  //
  // As partes e o resultado são montados uma vez (e de novo só quando tudo
  // muda: apagar, ou a versão do banco entrando); depois, só os textos e as
  // barras são atualizados, pra não tirar o foco de quem está digitando.

  var C = Carro.campos;
  var root = null;       // as 2 partes
  var resultBox = null;  // o resultado
  var focado = null;     // o id do campo em que o aluno está escrevendo

  function el(id) { return document.getElementById(id); }
  function esc(s) { return Format.esc(s); }
  function nw(s) { return '<span class="nw">' + esc(s) + "</span>"; }
  function $(sel) { return root.querySelector(sel); }
  function $r(sel) { return resultBox.querySelector(sel); }

  // troca o texto (ou o HTML) só quando muda: sem animação repetida a cada
  // tecla e sem o leitor de tela anunciar a mesma coisa de novo
  function setText(node, text) {
    if (node && node.textContent !== text) node.textContent = text;
  }
  function setHTML(node, html) {
    if (!node || node.getAttribute("data-html") === html) return;
    node.setAttribute("data-html", html);
    node.innerHTML = html;
  }

  /* ============ montagem ============ */
  // Um campo que o aluno escreve: o rótulo em cima (com a escolha do lado,
  // na gasolina), a ajuda fixa e a caixa com o "R$" antes e a marca de
  // preenchido no fim. Embaixo, a mensagem do campo: a conta da gasolina
  // por mês ("= R$ 6.000,00 por ano") ou o erro.
  function fieldHTML(f, side, last) {
    var id = "f-" + f.id;
    return '<div class="ffield ffield--money" data-field="' + f.id + '">' +
      '<div class="ffield__top">' +
        '<label class="ffield__label" for="' + id + '">' + esc(f.label) + "</label>" +
        (side || "") +
      "</div>" +
      (f.hint ? '<p class="ffield__desc" id="d-' + f.id + '">' + esc(f.hint) + "</p>" : "") +
      '<div class="fbox">' +
        '<span class="fbox__pre" aria-hidden="true">R$</span>' +
        '<input class="fbox__input" id="' + id + '" data-f="' + f.id + '" type="text" inputmode="decimal" ' +
          'maxlength="' + f.max + '" autocomplete="off" autocorrect="off" spellcheck="false" ' +
          'enterkeyhint="' + (last ? "done" : "next") + '" placeholder="0,00" ' +
          'aria-describedby="' + (f.hint ? "d-" + f.id + " " : "") + "m-" + f.id + '" value="' + esc(Sheet.get(f.id)) + '">' +
        '<span class="fbox__mark" aria-hidden="true"></span>' +
      "</div>" +
      '<p class="ffield__msg" id="m-' + f.id + '" hidden></p>' +
      "</div>";
  }

  // Uma conta que o simulador faz (verde, como no protótipo): o rótulo, a
  // caixa com o valor (sem dar pra escrever) e, embaixo, de onde ele saiu.
  function calcHTML(key, label) {
    return '<div class="ffield ffield--calc" data-calc="' + key + '">' +
      '<div class="ffield__top">' +
        '<p class="ffield__label" id="c-' + key + '-label">' + label + "</p>" +
        '<span class="calc-chip">' + Icons.svg("calculadora") + "calculado</span>" +
      "</div>" +
      '<div class="fbox fbox--calc">' +
        '<span class="fbox__pre" aria-hidden="true">R$</span>' +
        '<output class="fbox__out" aria-labelledby="c-' + key + '-label" data-v></output>' +
      "</div>" +
      '<p class="ffield__msg" data-how></p>' +
      "</div>";
  }

  // a gasolina: por ano (o padrão, como no protótipo) ou por mês (que quase
  // todo mundo sabe de cabeça)
  function periodoHTML() {
    var f = C.gasolinaPeriodo;
    var atual = Sheet.escolha(f);
    return '<fieldset class="seg">' +
      '<legend class="sr-only">A gasolina é por ano ou por mês?</legend>' +
      Carro.periodos.map(function (x) {
        return '<label class="seg__opt"><input type="radio" name="' + f.id + '" value="' + x.id + '" data-choice="' + f.id + '"' +
          (x.id === atual ? " checked" : "") + "><span>" + esc(x.label) + "</span></label>";
      }).join("") +
      "</fieldset>";
  }

  // os anos da Parte 2, cada um com a desvalorização acumulada da tabela da
  // aula (e uma barrinha do quanto o carro perdeu)
  function anosHTML() {
    var f = C.anos;
    var atual = Sheet.escolha(f);
    var maior = Math.max.apply(null, Carro.desvalorizacoes.map(function (d) { return d.pct; }));
    return '<fieldset class="anos">' +
      '<legend class="anos__legend">' + esc(f.label) + "</legend>" +
      '<div class="anos__opts">' +
        Carro.desvalorizacoes.map(function (d) {
          return '<label class="anos__opt">' +
            '<input type="radio" name="' + f.id + '" value="' + d.anos + '" data-choice="' + f.id + '"' +
              (String(d.anos) === atual ? " checked" : "") + ">" +
            '<span class="anos__card">' +
              '<span class="anos__n">' + esc(Format.qtd(d.anos, "ano", "anos")) + "</span>" +
              '<span class="anos__pct">perde ' + esc(Format.pct(d.pct)) + '<span class="sr-only"> do valor</span></span>' +
              '<span class="anos__meter" aria-hidden="true"><span style="width:' + (d.pct / maior * 100).toFixed(1) + '%"></span></span>' +
            "</span>" +
            "</label>";
        }).join("") +
      "</div>" +
      '<p class="anos__note">Desvalorização acumulada: quanto o carro perde do valor até o fim de cada ano.</p>' +
      "</fieldset>";
  }

  // o cabeçalho de cada parte: o desenho, o "PARTE 1", o título e o selo
  // (quantos campos já foram preenchidos, ou "Calculado")
  function headHTML(n, icon, title, lead) {
    var t = "parte-" + n;
    return '<div class="parte__head fx">' +
        '<span class="parte__art" aria-hidden="true">' + Icons.svg(icon) + "</span>" +
        '<p class="parte__kicker" id="' + t + '-kicker">Parte ' + n + "</p>" +
        '<h3 class="parte__title" id="' + t + '-title">' + esc(title) + "</h3>" +
        '<p class="parte__count" data-count></p>' +
      "</div>" +
      '<p class="parte__lead">' + esc(lead) + "</p>";
  }

  function parte1HTML() {
    return '<section class="card parte parte--1" id="parte-1" data-parte="1" aria-labelledby="parte-1-kicker parte-1-title">' +
      headHTML(1, "carro", "Os gastos de um ano", "Quanto o carro custa e quanto ele tira do seu bolso em um ano.") +
      '<div class="parte__fields">' +
        fieldHTML(C.valor) +
        calcHTML("ipva", "IPVA por ano") +
        fieldHTML(C.seguro) +
        fieldHTML(C.manutencao) +
        fieldHTML(C.gasolina, periodoHTML(), true) +
      "</div>" +
      // o resultado da Parte 1: o gasto por ano e a média por mês
      '<div class="presult" data-r="1">' +
        '<p class="presult__label">' + Icons.svg("calculadora") + "<span>Gasto por ano com o carro</span></p>" +
        '<p class="presult__value" data-value aria-live="polite"></p>' +
        '<p class="presult__conta" data-conta hidden>IPVA + seguro + manutenção + gasolina</p>' +
        '<div class="presult__row" data-row hidden>' +
          '<span class="presult__row-label">Média por mês</span>' +
          '<span class="presult__row-value" data-row-value></span>' +
          '<span class="presult__row-how" data-row-how></span>' +
        "</div>" +
      "</div>" +
      "</section>";
  }

  // Quanto o carro vale hoje e no fim de cada ano da tabela: uma barra por
  // ano, do tamanho do valor, com o ano escolhido na cor da Parte 2. Sem o
  // valor do carro, as barras mostram a porcentagem que sobra.
  function valorHTML() {
    return '<figure class="vchart">' +
      '<figcaption class="vchart__title">Quanto o carro vale com o tempo</figcaption>' +
      [{ anos: 0, pct: 0 }].concat(Carro.desvalorizacoes).map(function (d) {
        return '<div class="vrow" data-vrow="' + d.anos + '">' +
          '<span class="vrow__name">' + (d.anos ? esc(Format.qtd(d.anos, "ano", "anos")) : "Hoje") + "</span>" +
          '<span class="vrow__track" aria-hidden="true"><span class="vrow__fill" style="width:' + ((1 - d.pct) * 100).toFixed(1) + '%"></span></span>' +
          '<span class="vrow__val" data-vval></span>' +
          "</div>";
      }).join("") +
      '<p class="vchart__note" data-vnote></p>' +
      "</figure>";
  }

  function parte2HTML() {
    return '<section class="card parte parte--2" id="parte-2" data-parte="2" aria-labelledby="parte-2-kicker parte-2-title">' +
      headHTML(2, "queda", "O carro com o tempo", "Quanto mais tempo com o carro, mais gastos e mais desvalorização.") +
      '<div class="parte__fields">' +
        anosHTML() +
        calcHTML("gastos", 'Gastos em <span data-anos-txt></span>') +
        calcHTML("perda", "Perda na desvalorização") +
        valorHTML() +
      "</div>" +
      // o resultado da Parte 2: o total no período
      '<div class="presult" data-r="2">' +
        '<p class="presult__label">' + Icons.svg("calculadora") + '<span>Total em <span data-anos-txt></span>: gastos + desvalorização</span></p>' +
        '<p class="presult__value" data-value aria-live="polite"></p>' +
        '<p class="presult__conta" data-conta hidden></p>' +
      "</div>" +
      "</section>";
  }

  function resultHTML() {
    return '<div class="result__head head fx">' +
        Icons.tile("balanca", "green", "itile--lg") +
        "<div>" +
          '<h2 class="invcard__title" id="result-title">Ativo ou passivo?</h2>' +
          '<p class="invcard__sub">O que o carro faz com o seu dinheiro.</p>' +
        "</div>" +
      "</div>" +

      // enquanto falta alguma coisa: o que falta em cada parte
      '<div class="cempty" data-empty>' +
        '<p class="cempty__title">O resultado aparece aqui</p>' +
        '<p class="cempty__text">Preencha a Parte 1 e escolha os anos na Parte 2 para ver quanto o carro custa de verdade.</p>' +
        '<ul class="cstatus">' +
          [1, 2].map(function (n) {
            return '<li class="cstatus__item cstatus__item--' + n + '" data-status="' + n + '">' +
              '<span class="cstatus__dot" aria-hidden="true"></span>' +
              '<span class="cstatus__name">Parte ' + n + "</span>" +
              '<span class="cstatus__text" data-status-text></span>' +
              "</li>";
          }).join("") +
        "</ul>" +
      "</div>" +

      // com tudo preenchido: o veredito, os números do mês, de onde saiu o
      // total e a lição
      '<div class="cfull" data-full hidden>' +
        '<div class="verdict" aria-live="polite">' +
          '<p class="verdict__tag">' + Icons.svg("queda") + "Passivo</p>" +
          '<p class="verdict__title" data-v-title></p>' +
          '<p class="verdict__text" data-v-text></p>' +
        "</div>" +
        '<div class="stats">' +
          '<div class="stat stat--main">' +
            '<p class="stat__label">Por mês, com a desvalorização</p>' +
            '<p class="stat__value" data-s="mes"></p>' +
            '<p class="stat__how" data-s-how="mes"></p>' +
          "</div>" +
          '<div class="stat">' +
            '<p class="stat__label">Por mês, só os gastos</p>' +
            '<p class="stat__value" data-s="gastos"></p>' +
            '<p class="stat__how">A média da Parte 1, sem a desvalorização</p>' +
          "</div>" +
          '<div class="stat">' +
            '<p class="stat__label">Quanto o carro vale depois de <span data-anos-txt></span></p>' +
            '<p class="stat__value" data-s="vale"></p>' +
            '<p class="stat__how" data-s-how="vale"></p>' +
          "</div>" +
        "</div>" +
        // o total em 2 pedaços: os gastos (Parte 1) e a desvalorização
        // (Parte 2), com a parte de cada um escrita na barra
        '<figure class="split">' +
          '<figcaption class="split__title" data-split-title></figcaption>' +
          '<div class="split__bar" role="img" data-split-bar>' +
            [1, 2].map(function (n) {
              return '<span class="split__part split__part--' + n + '" data-part="' + n + '"><span class="split__pct" data-pct></span></span>';
            }).join("") +
          "</div>" +
          '<ul class="split__legend">' +
            '<li class="split__item split__item--1">' +
              '<span class="split__sw" aria-hidden="true"></span>' +
              '<span class="split__name">Gastos <span class="split__desc">IPVA, seguro, manutenção e gasolina</span></span>' +
              '<span class="split__val" data-leg="1"></span>' +
            "</li>" +
            '<li class="split__item split__item--2">' +
              '<span class="split__sw" aria-hidden="true"></span>' +
              '<span class="split__name">Desvalorização <span class="split__desc">o valor que o carro perdeu</span></span>' +
              '<span class="split__val" data-leg="2"></span>' +
            "</li>" +
          "</ul>" +
        "</figure>" +
        '<p class="takeaway">' + Icons.svg("lampada") +
          "<span>Sem trabalhar para você, o carro é um <strong>passivo</strong>: tira dinheiro do seu bolso todo mês e ainda perde valor. " +
          "Ele só vira um <strong>ativo</strong> quando traz mais dinheiro do que custa, como o carro de quem trabalha com aplicativo.</span></p>" +
      "</div>";
  }

  /* ============ as contas ============ */
  // o número escrito num campo, ou null quando não tem
  function num(id) {
    var v = Sheet.get(id).trim();
    if (!/\d/.test(v)) return null;
    return Parse.money(v);
  }

  function contaAtual() {
    return Carro.conta(num, Sheet.escolha(C.gasolinaPeriodo), Sheet.escolha(C.anos));
  }

  // Os erros que aparecem. O de zero só aparece quando o aluno sai do
  // campo: enquanto ele escreve "0,5", o "0" ainda não é erro.
  function visiveis(c) {
    var out = {};
    Object.keys(c.erros).forEach(function (id) {
      var e = c.erros[id];
      if (!(e.zero && id === focado)) out[id] = e;
    });
    return out;
  }

  // ["seguro", "gasolina"] vira "seguro e gasolina"
  function lista(xs) {
    if (xs.length <= 1) return xs.join("");
    return xs.slice(0, -1).join(", ") + " e " + xs[xs.length - 1];
  }

  // o que falta pra Parte 1, numa frase curta
  function pendencia(c) {
    if (Object.keys(visiveis(c)).length) return "Confira o valor do carro";
    // um zero que ainda não aparece (o aluno está escrevendo nele) conta
    // como campo que falta
    var faltam = c.faltam.slice();
    if (c.erros[C.valor.id]) faltam.unshift("valor do carro");
    return "Falta preencher " + lista(faltam);
  }

  function anosTxt(c) { return Format.qtd(c.anos, "ano", "anos"); }

  /* ============ a tela acompanha o estado ============ */
  // os campos que o aluno escreve: a marca de preenchido, o erro e a ajuda
  function syncFields(c) {
    var errs = visiveis(c);
    Carro.escritos.forEach(function (f) {
      var box = $('[data-field="' + f.id + '"]');
      var erro = errs[f.id];
      box.classList.toggle("is-filled", Sheet.filled(f.id) && !erro);
      box.classList.toggle("is-error", !!erro);
      var input = box.querySelector(".fbox__input");
      if (erro) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
      var text = erro ? erro.msg : "";
      // a gasolina por mês: quanto dá no ano (é esse que entra na conta)
      if (!erro && f === C.gasolina && c.periodo.fator !== 1 && c.gasolinaAno !== null) {
        text = "= " + Format.money(c.gasolinaAno) + " por ano";
      }
      var msg = box.querySelector(".ffield__msg");
      msg.hidden = !text;
      msg.classList.toggle("is-error", !!erro);
      setText(msg, text);
    });
  }

  // uma conta verde: o valor (ou um traço) e de onde saiu (ou o que falta)
  function setCalc(key, valor, how) {
    var box = $('[data-calc="' + key + '"]');
    box.classList.toggle("is-empty", valor === null);
    setText(box.querySelector("[data-v]"), valor === null ? "—" : Format.plain(valor));
    setHTML(box.querySelector("[data-how]"), how);
  }

  function syncParte1(c) {
    var semValor = c.ipva === null;
    setCalc("ipva", c.ipva, semValor
      ? esc(Format.pct(c.aliquota)) + " do valor do carro. Aparece quando você escrever o valor."
      : nw(Format.pct(c.aliquota)) + " de " + nw(Format.money(c.valor)));

    var pr = Sheet.progress();
    var pronto = c.porAno !== null;
    var card = $('[data-parte="1"]');
    card.classList.toggle("is-done", pronto);
    setHTML(card.querySelector("[data-count]"), pronto
      ? Icons.svg("conferir") + "<span>Calculado</span>"
      : '<span class="nw">' + pr.filled + " de " + pr.total + "</span>");

    var res = $('[data-r="1"]');
    res.classList.toggle("is-empty", !pronto);
    setText(res.querySelector("[data-value]"), pronto ? Format.money(c.porAno) : pendencia(c));
    res.querySelector("[data-conta]").hidden = !pronto;
    res.querySelector("[data-row]").hidden = !pronto;
    if (pronto) {
      setText(res.querySelector("[data-row-value]"), Format.money(c.mediaMes));
      setText(res.querySelector("[data-row-how]"), Format.money(c.porAno) + " ÷ 12 meses");
    }
  }

  function syncParte2(c) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-anos-txt]"), function (n) { setText(n, anosTxt(c)); });

    setCalc("gastos", c.gastosPeriodo, c.gastosPeriodo === null
      ? "Aparece quando a Parte 1 estiver completa."
      : nw(Format.money(c.porAno) + " por ano") + " × " + nw(anosTxt(c)));
    setCalc("perda", c.perda, c.perda === null
      ? esc(Format.pct(c.pct)) + " do valor do carro. Aparece quando você escrever o valor na Parte 1."
      : nw(Format.pct(c.pct)) + " de " + nw(Format.money(c.valor)));

    // o valor do carro com o tempo: em reais (com o valor) ou em % (sem)
    var temValor = c.valorFinal !== null;
    [{ anos: 0, pct: 0 }].concat(Carro.desvalorizacoes).forEach(function (d) {
      var row = $('[data-vrow="' + d.anos + '"]');
      row.classList.toggle("is-sel", d.anos === c.anos);
      setText(row.querySelector("[data-vval]"), temValor ? Format.money(c.valor * (1 - d.pct)) : Format.pct(1 - d.pct));
    });
    setText($("[data-vnote]"), temValor
      ? "O que falta em cada barra, até a de hoje, é o que o carro perdeu de valor."
      : "Escreva o valor do carro na Parte 1 para ver em reais.");

    var pronto = c.total !== null;
    var card = $('[data-parte="2"]');
    card.classList.toggle("is-done", pronto);
    setHTML(card.querySelector("[data-count]"), pronto ? Icons.svg("conferir") + "<span>Calculado</span>" : "");

    var res = $('[data-r="2"]');
    res.classList.toggle("is-empty", !pronto);
    setText(res.querySelector("[data-value]"), pronto ? Format.money(c.total) : "Falta a Parte 1");
    var conta = res.querySelector("[data-conta]");
    conta.hidden = !pronto;
    if (pronto) setHTML(conta, nw(Format.money(c.gastosPeriodo)) + " + " + nw(Format.money(c.perda)));
  }

  // O total em 2 pedaços. A parte de cada um vai escrita na barra quando
  // cabe; quando o pedaço é fino demais, ela vai na legenda.
  var CABE = 0.14;
  function syncSplit(c) {
    var partes = [c.gastosPeriodo, c.perda];
    var shares = partes.map(function (v) { return v / c.total; });
    var pcts = shares.map(function (s) { return Math.round(s * 100) + "%"; });
    setHTML($r("[data-split-title]"), "De onde saiu o total de " + nw(Format.money(c.total)));
    $r("[data-split-bar]").setAttribute("aria-label",
      "Gastos: " + Format.money(c.gastosPeriodo) + ", " + pcts[0] + " do total. " +
      "Desvalorização: " + Format.money(c.perda) + ", " + pcts[1] + " do total.");
    [1, 2].forEach(function (n, i) {
      var part = $r('[data-part="' + n + '"]');
      part.style.flexGrow = String(shares[i]);
      part.hidden = !(partes[i] > 0);
      part.title = (n === 1 ? "Gastos: " : "Desvalorização: ") + Format.money(partes[i]) + " (" + pcts[i] + ")";
      var cabe = shares[i] >= CABE;
      setText(part.querySelector("[data-pct]"), cabe ? pcts[i] : "");
      setHTML($r('[data-leg="' + n + '"]'), nw(Format.money(partes[i])) + (cabe ? "" : ' <span class="split__share">(' + pcts[i] + ")</span>"));
    });
  }

  function syncResult(c) {
    var pronto = c.total !== null;
    $r("[data-empty]").hidden = pronto;
    $r("[data-full]").hidden = !pronto;

    if (!pronto) {
      var s1 = $r('[data-status="1"]');
      s1.classList.toggle("is-done", c.porAno !== null);
      setText(s1.querySelector("[data-status-text]"), pendencia(c));
      var s2 = $r('[data-status="2"]');
      s2.classList.add("is-done");
      setText(s2.querySelector("[data-status-text]"), anosTxt(c) + ": perde " + Format.pct(c.pct));
      return;
    }

    setHTML($r("[data-v-title]"), "Em " + esc(anosTxt(c)) + ", o carro tira " + nw(Format.money(c.total)) + " do seu bolso.");
    setHTML($r("[data-v-text]"),
      "São <strong>" + nw(Format.money(c.gastosPeriodo)) + "</strong> de gastos e <strong>" + nw(Format.money(c.perda)) +
      "</strong> que ele perde de valor. O carro não põe dinheiro no seu bolso, só tira: por isso, ele é um passivo.");

    setText($r('[data-s="mes"]'), Format.money(c.porMes));
    setText($r('[data-s-how="mes"]'), Format.money(c.total) + " ÷ " + (c.anos * 12) + " meses");
    setText($r('[data-s="gastos"]'), Format.money(c.mediaMes));
    setText($r('[data-s="vale"]'), Format.money(c.valorFinal));
    setText($r('[data-s-how="vale"]'), "Custou " + Format.money(c.valor) + " e perdeu " + Format.pct(c.pct));

    syncSplit(c);
  }

  function sync() {
    var c = contaAtual();
    syncFields(c);
    syncParte1(c);
    syncParte2(c);
    syncResult(c);
  }

  /* ============ guardado ============ */
  // O aviso do alto: onde está guardado. reason (só quando está só no
  // navegador) vai no title, pra o professor descobrir o motivo.
  var STATUS = {
    loading: { icon: "relogio", text: "Abrindo…" },
    saving: { icon: "relogio", text: "Salvando…" },
    cloud: { icon: "conferir", text: "Salvo na sua conta" },
    local: { icon: "alerta", text: "Salvo só neste navegador" }
  };

  function setStatus(state, reason) {
    var s = STATUS[state];
    var box = el("c-save");
    if (!s || !box) return;
    box.title = reason || "";
    if (box.getAttribute("data-state") === state) return;
    box.setAttribute("data-state", state);
    box.innerHTML = Icons.svg(s.icon) + "<span>" + s.text + "</span>";
  }

  /* ============ eventos ============ */
  // A máscara dos campos de dinheiro (mask.js): só algarismos, o ponto e a
  // vírgula; os pontos de milhar entram sozinhos e o cursor fica no mesmo
  // lugar dos algarismos.
  function soNumero(s) {
    return s.replace(/[^\d.,]/g, "").replace(/,/g, function (ch, i, all) {
      return all.indexOf(",") === i ? ch : "";
    });
  }

  function mascarar(input, inputType) {
    var raw = input.value;
    var end = input.selectionEnd == null ? raw.length : input.selectionEnd;
    var limpo = soNumero(raw);
    var masked = Mask.live(limpo, /^delete/.test(inputType));
    if (masked === null) masked = limpo;
    if (masked === raw) return;
    var after = Mask.significant(soNumero(raw.slice(end)));
    input.value = masked;
    var p = Mask.caret(masked, after, /Backward$/.test(inputType));
    input.setSelectionRange(p, p);
  }

  function handleInput(e) {
    var t = e.target;
    var id = t.getAttribute && t.getAttribute("data-f");
    if (!id || !Carro.field(id)) return;
    if (!e.isComposing) mascarar(t, e.inputType || "");
    Sheet.set(id, t.value);
    sync();
  }

  // a gasolina por ano / por mês e os anos da Parte 2
  function handleChange(e) {
    var t = e.target;
    var id = t.getAttribute && t.getAttribute("data-choice");
    if (!id || !t.checked) return;
    Sheet.set(id, t.value);
    sync();
  }

  function handleFocus(e) {
    focado = (e.target.getAttribute && e.target.getAttribute("data-f")) || null;
  }

  // Ao sair do campo, o número se completa ("1.200" vira "1.200,00"). E aí
  // o erro do zero pode aparecer.
  function handleBlur(e) {
    var t = e.target;
    var id = t.getAttribute && t.getAttribute("data-f");
    focado = null;
    if (!id || !Carro.field(id)) return;
    var n = Parse.money(t.value);
    if (n !== null) t.value = Format.plain(n);
    Sheet.set(id, t.value);
    sync();
  }

  // No celular, o "Próximo" do teclado leva pro campo seguinte (do valor do
  // carro até a gasolina); no último, fecha o teclado.
  function handleKey(e) {
    if (e.key !== "Enter" || !e.target.getAttribute || !e.target.getAttribute("data-f")) return;
    e.preventDefault();
    var campos = Array.prototype.slice.call(root.querySelectorAll("[data-f]"));
    var next = campos[campos.indexOf(e.target) + 1];
    if (next) next.focus();
    else e.target.blur();
  }

  /* ============ API ============ */
  function render() {
    root.innerHTML = parte1HTML() + parte2HTML();
    resultBox.innerHTML = resultHTML();
    Icons.mount(root);
    Icons.mount(resultBox);
    sync();
  }

  function mount(partes, result) {
    root = partes;
    resultBox = result;
    render();
    root.addEventListener("input", handleInput);
    root.addEventListener("change", handleChange);
    root.addEventListener("focusin", handleFocus);
    root.addEventListener("focusout", handleBlur);
    root.addEventListener("keydown", handleKey);
  }

  global.CarroView = {
    mount: mount,
    render: render,
    setStatus: setStatus
  };
})(window);

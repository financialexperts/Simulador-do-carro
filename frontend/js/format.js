(function (global) {
  "use strict";

  // Formatação dos números do jeito brasileiro (a mesma da Calculadora
  // custo por uso, com o que este simulador usa: o dinheiro, as
  // porcentagens e os anos).

  var fmtCents = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // o número de um campo de dinheiro, sem o "R$" (que já está desenhado do
  // lado dele): "1.200,00"
  function plain(v) {
    return fmtCents.format(v || 0);
  }

  // um valor com o "R$": "R$ 1.200,00"
  function money(v) {
    return "R$ " + plain(v);
  }

  // uma porcentagem, de 0 a 1: 0.35 vira "35%" e 0.045, "4,5%"
  var fmtPct = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
  function pct(v) {
    return fmtPct.format((v || 0) * 100) + "%";
  }

  // um número com a palavra no singular ou no plural: (1, "ano", "anos")
  // vira "1 ano" e (2, ...) "2 anos"
  function qtd(v, um, varios) {
    return v + " " + (v === 1 ? um : varios);
  }

  // quantas vezes um valor é maior que outro: "2 vezes", "1,9 vez"
  var fmtVezes = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
  function vezes(r) {
    var t = fmtVezes.format(r);
    return t + (t === "1" ? " vez" : " vezes");
  }

  // escapa o texto pro HTML e prende o "R$" ao número (espaço inquebrável),
  // pra "R$" nunca ficar no fim de uma linha e o valor na outra
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;").replace(/R\$ /g, "R$ ");
  }

  global.Format = {
    plain: plain,
    money: money,
    pct: pct,
    qtd: qtd,
    vezes: vezes,
    esc: esc
  };
})(window);

// OpenRepo: lista de repositórios grátis (dados em config.js > OPENREPO).
// Busca por texto, filtro por assunto, e o aviso do módulo pago do curso.
(function () {
  "use strict";
  var C = window.CONFIG || {};
  var O = C.OPENREPO || {};
  var MB = window.MB;
  if (!MB) return;

  var $ = function (id) { return document.getElementById(id); };
  var el = MB.el;
  // Mesma regra do check.sh: só licença aberta aparece.
  var LIC_OK = /^(MIT|Apache-2\.0|BSD-[23]-Clause|[AL]?GPL-[23]\.0(-only|-or-later)?|MPL-2\.0|ISC|Unlicense|CC0-1\.0)$/;
  var repos = (O.REPOS || []).filter(function (r) { return r.nome && r.link && LIC_OK.test(r.licenca || ""); });
  var state = { q: "", assunto: "Todos" };

  // Busca sem acento e sem maiúscula ("funcao" acha "função").
  function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function repoPath(link) { return link.replace(/^https:\/\/github\.com\//, "").replace(/\/$/, ""); }

  document.querySelectorAll("[data-or-date]").forEach(function (n) { n.textContent = O.VERIFICADO_EM || ""; });
  $("year").textContent = new Date().getFullYear();

  // ---------- Filtro por assunto ----------
  // Assuntos na ordem em que aparecem no config.js (o Luis decide a ordem).
  var assuntos = ["Todos"].concat(repos.map(function (r) { return r.assunto; })
    .filter(function (a, i, arr) { return arr.indexOf(a) === i; }));
  function renderChips() {
    var w = $("or-chips");
    w.textContent = "";
    assuntos.forEach(function (a) {
      var n = a === "Todos" ? repos.length : repos.filter(function (r) { return r.assunto === a; }).length;
      var b = el("button", "chip");
      b.type = "button";
      b.setAttribute("aria-pressed", String(a === state.assunto));
      b.append(document.createTextNode(a + " "), el("span", "count", String(n)));
      b.addEventListener("click", function () { state.assunto = a; renderChips(); render(); });
      w.append(b);
    });
  }

  // ---------- Tabela (vira cartões no celular) ----------
  function cell(label, cls) { var td = el("td", cls); td.setAttribute("data-label", label); return td; }
  function render() {
    var q = norm(state.q);
    var list = repos.filter(function (r) {
      if (state.assunto !== "Todos" && r.assunto !== state.assunto) return false;
      if (!q) return true;
      return norm(r.nome + " " + r.assunto + " " + r.funcao + " " + repoPath(r.link) + (r.usamos ? " usamos" : " curadoria")).indexOf(q) >= 0;
    });
    var body = $("or-body");
    body.textContent = "";
    list.forEach(function (r) {
      var tr = el("tr");
      var tdN = cell("Nome", "or-name");
      var nm = el("div");
      var seal = el("span", "or-seal" + (r.usamos ? " is-used" : ""), r.usamos ? "Usamos" : "Curadoria");
      seal.title = r.usamos ? "Usado neste site" : "Licença e atividade conferidas; ainda não testado por nós";
      nm.append(el("strong", null, r.nome), el("span", "or-path", repoPath(r.link)), seal);
      tdN.append(nm);
      var tdA = cell("Assunto");
      tdA.append(el("span", "pill", r.assunto));
      var tdF = cell("Função", "or-func");
      tdF.textContent = r.funcao;
      var tdL = cell("Licença");
      tdL.append(el("code", "or-lic", r.licenca));
      var tdK = cell("Link", "or-link");
      // O nome acessível começa com o texto visível (comando de voz "clicar em Abrir no GitHub" funciona).
      var a = el("a", null, "Abrir no GitHub");
      var arrow = el("span", null, " ↗"); arrow.setAttribute("aria-hidden", "true"); a.append(arrow);
      a.href = r.link; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", "Abrir no GitHub: " + r.nome + " (abre em nova aba)");
      tdK.append(a);
      tr.append(tdN, tdA, tdF, tdL, tdK);
      body.append(tr);
    });
    var total = repos.length;
    $("or-count").textContent = list.length === total ? total + " repositórios" : list.length + " de " + total + " repositórios";
    $("or-empty").hidden = list.length > 0;
  }
  $("or-q").addEventListener("input", function () { state.q = this.value; render(); });

  // ---------- Módulo pago do curso ----------
  var P = O.MODULO_PAGO || {};
  var box = $("or-paid");
  if (P.checkoutUrl && P.price) {
    box.append(el("p", "or-paid-t", P.titulo), el("p", "price", P.price));
    var buy = el("a", "btn btn-primary", "Comprar o módulo");
    buy.href = P.checkoutUrl; buy.rel = "noopener";
    box.append(buy);
  } else {
    box.append(el("p", "or-paid-t", (P.titulo || "Módulo pago") + ": em breve."),
      el("p", "or-paid-s", "Deixe o email e saiba primeiro quando abrir."));
    box.append(MB.subscribeForm({
      id: "f-or",
      interest: P.id || "modulo-repos",
      button: "Me avise",
      done: "Pronto. Você vai saber primeiro quando o módulo abrir.",
    }));
  }

  renderChips();
  render();
})();

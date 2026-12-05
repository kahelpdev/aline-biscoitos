// Aba Natal: links de pedido no WhatsApp, fallbacks de movimento e foto ampliada.
(function () {
  "use strict";
  var WHATS = "https://wa.me/5516997989248";
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var temCss = window.CSS && CSS.supports;

  // 1. cada botão Pedir abre o WhatsApp com o nome do produto
  document.querySelectorAll("[data-pedir]").forEach(function (a) {
    a.href = WHATS + "?text=" + encodeURIComponent("Olá, Aline! Quero encomendar: " + a.dataset.pedir);
  });

  // 2. revelação no scroll sem animation-timeline: IntersectionObserver
  var revs = document.querySelectorAll(".nt-rev");
  if (!(temCss && CSS.supports("animation-timeline: view()"))) {
    if (calmo || !("IntersectionObserver" in window)) {
      revs.forEach(function (el) { el.classList.add("nt-vis"); });
    } else {
      var io = new IntersectionObserver(function (itens) {
        itens.forEach(function (it) {
          if (it.isIntersecting) { it.target.classList.add("nt-vis"); io.unobserve(it.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px" });
      revs.forEach(function (el) { io.observe(el); });
    }
  }

  // 3. parallax do herói sem animation-timeline: rAF só enquanto o herói está na tela
  var camadas = document.querySelectorAll("[data-vel]");
  if (!calmo && camadas.length && !(temCss && CSS.supports("animation-timeline: scroll()"))) {
    var pedido = false;
    var mover = function () {
      pedido = false;
      var y = window.scrollY;
      if (y > window.innerHeight * 1.2) return;
      camadas.forEach(function (el) {
        el.style.transform = "translate3d(0," + (y * parseFloat(el.dataset.vel)).toFixed(1) + "px,0)";
      });
    };
    window.addEventListener("scroll", function () {
      if (!pedido) { pedido = true; requestAnimationFrame(mover); }
    }, { passive: true });
    mover();
  }

  // 4. foto ampliada em <dialog>
  var lb = document.querySelector(".nt-lb");
  var botoes = Array.prototype.slice.call(document.querySelectorAll(".nt-mi"));
  if (!lb || !botoes.length || typeof lb.showModal !== "function") return;
  var img = lb.querySelector(".nt-lb-img");
  var leg = lb.querySelector(".nt-lb-leg");
  var atual = 0;
  var mostrar = function (i) {
    atual = (i + botoes.length) % botoes.length;
    var fonte = botoes[atual].querySelector("img");
    img.src = fonte.currentSrc || fonte.src;
    img.alt = fonte.alt;
    leg.textContent = fonte.alt;
  };
  botoes.forEach(function (b, i) {
    b.addEventListener("click", function () { mostrar(i); lb.showModal(); });
  });
  lb.querySelector(".nt-lb-fechar").addEventListener("click", function () { lb.close(); });
  lb.querySelector(".nt-lb-ant").addEventListener("click", function () { mostrar(atual - 1); });
  lb.querySelector(".nt-lb-prox").addEventListener("click", function () { mostrar(atual + 1); });
  lb.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") mostrar(atual - 1);
    if (e.key === "ArrowRight") mostrar(atual + 1);
  });
  // clique no fundo escuro fecha
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
  // devolve o foco à miniatura de onde a foto saiu
  lb.addEventListener("close", function () { botoes[atual].focus(); });
})();

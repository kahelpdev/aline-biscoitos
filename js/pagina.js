// Comportamento da página: menu, galeria, formulário, fade de cor, cardápio fixo e fallback do movimento. Sem dependências.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // menu: abre/fecha no celular
  const botao = $(".nav-b"), lista = $(".nav-l");
  if (botao && lista) {
    const abrir = (v) => {
      lista.classList.toggle("aberto", v);
      botao.setAttribute("aria-expanded", String(v));
      botao.setAttribute("aria-label", v ? "Fechar o menu" : "Abrir o menu");
    };
    botao.addEventListener("click", () => abrir(!lista.classList.contains("aberto")));
    lista.addEventListener("click", (e) => { if (e.target.closest("a")) abrir(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && lista.classList.contains("aberto")) { abrir(false); botao.focus(); } });
    // tocar fora do menu fecha
    document.addEventListener("click", (e) => { if (lista.classList.contains("aberto") && !lista.contains(e.target) && !botao.contains(e.target)) abrir(false); });
  }

  // galeria: clique abre a foto ampliada; setas trocam, Esc e clique fora fecham
  const lb = $(".lb"), fotos = $$(".gl-i img");
  if (lb && fotos.length) {
    const img = $(".lb-img", lb), leg = $(".lb-leg", lb);
    let atual = 0;
    const mostrar = (n) => {
      atual = (n + fotos.length) % fotos.length;
      img.src = fotos[atual].currentSrc || fotos[atual].src;
      img.alt = fotos[atual].alt;
      leg.textContent = `${fotos[atual].alt} (${atual + 1} de ${fotos.length})`;
    };
    fotos.forEach((f, n) => f.closest("button").addEventListener("click", () => { mostrar(n); lb.showModal(); }));
    $(".lb-fechar", lb).addEventListener("click", () => lb.close());
    $(".lb-ant", lb).addEventListener("click", () => mostrar(atual - 1));
    $(".lb-prox", lb).addEventListener("click", () => mostrar(atual + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") mostrar(atual - 1);
      if (e.key === "ArrowRight") mostrar(atual + 1);
    });
  }

  // WhatsApp: todo link wa.me abre com a mensagem pronta (sem JS, abre sem texto)
  $$('a[href^="https://wa.me/"]').forEach((a) => {
    const texto = a.dataset.pedir ? `Olá, Aline! Vi no site e quero encomendar: ${a.dataset.pedir}` : "Olá, Aline! Vi o site e quero fazer um pedido.";
    a.href = `${a.href.split("?")[0]}?text=${encodeURIComponent(texto)}`;
  });

  // data para receber: a partir de hoje, no fuso do navegador ("sv-SE" dá AAAA-MM-DD local; toISOString usaria UTC)
  $$('input[type="date"]').forEach((d) => { d.min = new Date().toLocaleDateString("sv-SE"); });

  // formulário: abre WhatsApp (só dígitos) ou e-mail com a mensagem pronta; nada é guardado aqui
  $$("form[data-destino]").forEach((f) => f.addEventListener("submit", (e) => {
    e.preventDefault();
    const aviso = $("[role=status]", f), campos = $$("input,select", f);
    campos.forEach((c) => c.removeAttribute("aria-invalid"));
    const faltou = campos.find((c) => (c.required && !c.value.trim()) || !c.checkValidity());
    if (faltou) {
      faltou.setAttribute("aria-invalid", "true");
      faltou.focus();
      aviso.textContent = faltou.dataset.erro || `Preencha o campo ${faltou.labels[0].textContent.trim()} para enviar o pedido.`;
      return;
    }
    const linhas = campos.filter((c) => c.value.trim()).map((c) => `${c.labels[0].textContent.trim()}: ${c.value.trim()}`);
    const texto = ["Olá, Aline! Quero fazer um pedido.", ...linhas].join("\n"), d = f.dataset.destino;
    const url = /^\d{10,15}$/.test(d) ? `https://wa.me/${d}?text=${encodeURIComponent(texto)}` : `mailto:${d}?subject=${encodeURIComponent(document.title)}&body=${encodeURIComponent(texto)}`;
    open(url, "_blank", "noopener");
    aviso.textContent = "A conversa abriu no WhatsApp com o seu pedido. Falta só enviar.";
  }));

  // fade de cor: o fundo vira oliva quando a seção escura passa pelo meio da tela
  const escuras = $$("[data-cor=escuro]");
  if (escuras.length && "IntersectionObserver" in window) {
    const dentro = new Set();
    const io = new IntersectionObserver((ents) => {
      ents.forEach((e) => (e.isIntersecting ? dentro.add(e.target) : dentro.delete(e.target)));
      document.body.classList.toggle("escuro", dentro.size > 0);
    }, { rootMargin: "-45% 0px -45% 0px" });
    escuras.forEach((s) => io.observe(s));
  }

  // CTA flutuante some enquanto o herói ou o formulário (que já têm o botão) estão na tela
  const comBotao = $$(".heroi, #contato .ct"); // o form, não a seção: no celular a seção é alta demais para 35% caber na tela
  if (comBotao.length && "IntersectionObserver" in window) {
    const vistos = new Set();
    const io = new IntersectionObserver((ents) => {
      ents.forEach((e) => (e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)));
      document.body.classList.toggle("no-heroi", vistos.size > 0);
    }, { threshold: 0.35 });
    comBotao.forEach((s) => io.observe(s));
  }

  // cardápio: a foto fixa troca conforme o grupo que está no meio da tela
  const cdFotos = $(".cd-fotos");
  if (cdFotos && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) cdFotos.dataset.ativo = e.target.dataset.i; }), { rootMargin: "-45% 0px -45% 0px" });
    $$(".cd-grupo").forEach((g) => io.observe(g));
  }

  // fallback do movimento para navegadores sem scroll-driven animations
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const temTimeline = window.CSS && CSS.supports("animation-timeline: view()");
  if (calmo || temTimeline) return;
  document.documentElement.classList.add("io");

  // revelação: aparece uma vez ao entrar na tela
  const revIO = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("vis"); revIO.unobserve(e.target); }
  }), { rootMargin: "0px 0px -10% 0px" });
  $$(".rev").forEach((r) => revIO.observe(r));

  // parallax do herói e fileira horizontal, num só rAF por quadro
  const camadas = $$("[data-vel]"), folhas = $(".heroi-folhas");
  const hz = $(".hz"), trilho = $(".hz-trilho"), largo = matchMedia("(min-width: 761px)");
  let pedido = false;
  const quadro = () => {
    pedido = false;
    const y = Math.min(scrollY, innerHeight);
    camadas.forEach((c) => { c.style.translate = `0 ${(-y * Number(c.dataset.vel)).toFixed(1)}px`; });
    if (folhas) folhas.style.rotate = `${(-18 * y / innerHeight).toFixed(2)}deg`;
    if (hz && trilho && largo.matches) {
      const r = hz.getBoundingClientRect(), curso = r.height - innerHeight;
      const p = Math.min(Math.max(-r.top / curso, 0), 1);
      trilho.style.translate = `${(-p * (trilho.scrollWidth - innerWidth)).toFixed(1)}px 0`;
    } else if (trilho) trilho.style.translate = "";
  };
  const agendar = () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } };
  addEventListener("scroll", agendar, { passive: true });
  addEventListener("resize", agendar);
  quadro();
})();

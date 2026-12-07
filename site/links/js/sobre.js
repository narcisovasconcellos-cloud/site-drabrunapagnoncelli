/* Animações ligadas ao scroll da página "Sobre" */
(() => {
  const raiz = document.documentElement;
  if (!raiz.classList.contains("motion")) return;
  if (!window.gsap || !window.ScrollTrigger) { raiz.classList.remove("motion"); return; }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => gsap.utils.toArray(s);
  const largo = () => matchMedia("(min-width: 900px)").matches;

  /* rolagem suave */
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: .09, anchors: true });
    window.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  gsap.to(".progresso", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .3 } });

  /* ---------- 1. abertura: entrada ---------- */
  const nome = $(".hero-nome");
  const letras = [...nome.textContent.trim()];
  nome.innerHTML = letras.map((l) => `<span class="letra" aria-hidden="true">${l === " " ? "&nbsp;" : l}</span>`).join("");

  gsap.timeline({ defaults: { ease: "expo.out", duration: 1.6 } })
    .from(".hero-fundo", { yPercent: 24, opacity: 0 }, 0)
    .from(".hero-aneis i", { scale: .55, opacity: 0, stagger: .12, duration: 2 }, .1)
    .from(".hero-nome .letra", { yPercent: 55, opacity: 0, rotate: 7, stagger: .07 }, .2)
    .from(".hero-ola", { y: 20, opacity: 0 }, .35)
    .from(".hero-foto img", { y: 90, scale: 1.07, opacity: 0, duration: 1.9 }, .35)
    .from(".hero .gota", { scale: 0, stagger: .15, ease: "back.out(1.5)", duration: 1.2 }, .9)
    .from(".hero-cartao", { y: 70, opacity: 0, duration: 1.3 }, .8)
    .from(".topo", { yPercent: -160, duration: 1.2 }, .7);

  /* ---------- 1. abertura: o arco se abre ---------- */
  gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".hero", start: "top top", end: "+=110%", pin: true, scrub: .8, invalidateOnRefresh: true }
  })
    .fromTo(".hero-fundo",
      { clipPath: () => largo() ? "inset(16% 28% 0% 28% round 999px 999px 0px 0px)" : "inset(17% 9% 0% 9% round 999px 999px 0px 0px)" },
      { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)", immediateRender: false }, 0)
    .to(".hero-aneis", { scale: 1.55, rotate: 40 }, 0)
    .to(".hero-titulo", { y: () => innerHeight * -.07, scale: 1.12 }, 0)
    .to(".hero-nome .letra", { x: (i) => (i - (letras.length - 1) / 2) * (largo() ? 38 : 9) * Math.min(1, 6 / letras.length) }, 0)
    .to(".hero-foto", { scale: 1.11, y: () => innerHeight * .05, transformOrigin: "50% 100%" }, 0)
    .to(".hero-gota-1", { x: -70, y: -230 }, 0)
    .to(".hero-gota-2", { x: 60, y: -170, scale: 1.7 }, 0)
    .to(".hero-cartao", { y: -34 }, 0)
    .to(".rolar", { opacity: 0, duration: .15 }, 0);

  /* ---------- 2. manifesto: palavra por palavra ---------- */
  const frase = $("[data-palavras]");
  frase.innerHTML = frase.textContent.trim().split(/\s+/).map((p) => `<span class="palavra">${p}</span>`).join(" ");
  gsap.fromTo(".frase .palavra", { opacity: .13, y: 14 }, {
    opacity: 1, y: 0, stagger: .1, ease: "none",
    scrollTrigger: { trigger: ".frase", start: "top 82%", end: "bottom 46%", scrub: .6 }
  });
  $$("[data-parallax]").forEach((el) => gsap.fromTo(el, { y: -Number(el.dataset.parallax) / 2 }, {
    y: Number(el.dataset.parallax) / 2, ease: "none",
    scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 1 }
  }));

  /* ---------- 3. pilares: os cartões se empilham ---------- */
  const cartoes = $$(".pilares-lista li");
  const pilha = gsap.timeline({
    defaults: { ease: "power2.inOut", duration: 1 },
    scrollTrigger: { trigger: ".pilares", start: "top top", end: "+=220%", pin: true, scrub: .8, invalidateOnRefresh: true }
  });
  gsap.set(cartoes.slice(1), { y: () => innerHeight * .75 });
  pilha.fromTo(".pilares-foto img", { scale: 1 }, { scale: 1.09, transformOrigin: "50% 30%", ease: "none", duration: 3 }, 0);
  cartoes.slice(1).forEach((cartao, i) => {
    const quando = .25 + i * 1.25;
    pilha.to(cartao, { y: 0 }, quando);
    cartoes.slice(0, i + 1).forEach((antes, j) => {
      const nivel = i + 1 - j;
      /* os anteriores sobem um pouco, encolhem e apagam o texto, sem criar um vidro opaco */
      pilha.to(antes, { y: () => nivel * (largo() ? -30 : -18), scale: 1 - nivel * .06 }, quando)
           /* o texto só apaga quando o próximo cartão já está chegando: senão fica vidro vazio na tela */
           .to(antes.children, { opacity: 0, duration: .35 }, quando + .55);
    });
  });
  pilha.to({}, { duration: .35 });

  /* chegada da seção */
  gsap.from(".pilares-arco", { scaleY: .45, transformOrigin: "50% 100%", ease: "none", scrollTrigger: { trigger: ".pilares", start: "top 90%", end: "top top", scrub: true } });

  /* ---------- 4. a lente se abre ---------- */
  const rosto = () => {
    const css = getComputedStyle($(".etapa"));
    return `${css.getPropertyValue("--rosto-x").trim()} ${css.getPropertyValue("--rosto-y").trim()}`;
  };
  gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".etapa", start: "top top", end: "+=150%", pin: true, scrub: .8, invalidateOnRefresh: true }
  })
    .fromTo(".etapa-lente", { clipPath: () => `circle(25% at ${rosto()})` }, { clipPath: () => `circle(95% at ${rosto()})`, duration: 1 }, 0)
    .fromTo(".etapa-lente img", { scale: 1.22 }, { scale: 1, duration: 1 }, 0)
    .fromTo(".etapa-aneis i", { scale: .4, rotate: 0 }, { scale: 1.08, rotate: (i) => (i % 2 ? -1 : 1) * (70 + i * 25), duration: 1.5 }, 0)
    .fromTo(".etapa-texto", { y: () => innerHeight * .7 }, { y: 0, duration: .6, ease: "power2.out" }, .75)
    .to({}, { duration: .25 });

  /* ---------- faixa ---------- */
  $$("[data-faixa]").forEach((linha) => {
    const lado = Number(linha.dataset.faixa);
    gsap.fromTo(linha, { xPercent: -14 * lado }, {
      xPercent: 14 * lado, ease: "none",
      scrollTrigger: { trigger: ".faixa", start: "top bottom", end: "bottom top", scrub: 1 }
    });
  });

  /* ---------- 6. objetivo: a placa de vidro desliza ---------- */
  const linhas = $$(".objetivo-lista li");
  const placa = $(".objetivo-placa");
  let ativa = -1;
  const marcar = (i, imediato) => {
    if (i === ativa && !imediato) return;
    ativa = i;
    linhas.forEach((l, j) => l.classList.toggle("ativa", i === j));
    gsap.to(placa, { y: linhas[i].offsetTop, height: linhas[i].offsetHeight, duration: imediato ? 0 : .9, ease: "expo.out", overwrite: true });
  };
  ScrollTrigger.create({
    trigger: ".objetivo", start: "top top", end: "+=160%", pin: true, invalidateOnRefresh: true,
    onUpdate: (s) => marcar(Math.min(linhas.length - 1, Math.floor(s.progress * linhas.length))),
    onRefresh: () => marcar(Math.max(0, ativa), true)
  });
  marcar(0, true);

  /* ---------- 7. boas-vindas ---------- */
  gsap.timeline({ scrollTrigger: { trigger: ".boasvindas", start: "top 80%", end: "bottom bottom", scrub: .8 } })
    .from(".fim-texto h2", { y: 90, scale: .9, ease: "none" }, 0)
    .from(".fim-arco", { clipPath: "inset(62% 22% 0% 22% round 999px 999px 40px 40px)", ease: "none" }, 0)
    .from(".fim-foto img", { y: 120, ease: "none" }, 0);

  /* o botão do topo sai de cena quando os botões finais aparecem */
  ScrollTrigger.create({
    trigger: ".fim-acoes", start: "top 92%", end: "max",
    onToggle: (s) => gsap.to(".topo .btn", { autoAlpha: s.isActive ? 0 : 1, duration: .35 })
  });

  /* recalcula depois que fontes e imagens carregam */
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
})();

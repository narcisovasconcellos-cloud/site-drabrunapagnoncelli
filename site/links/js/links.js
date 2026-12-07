/* Entrada e profundidade da página de links */
(() => {
  if (!window.gsap || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.timeline({ defaults: { ease: "expo.out", duration: 1.5 } })
    .from(".arco", { yPercent: 28, scaleX: .72, opacity: 0, transformOrigin: "50% 100%" }, 0)
    .from(".nome-fundo", { y: 70, opacity: 0, letterSpacing: ".06em", duration: 1.9 }, .15)
    .from(".retrato img", { y: 60, scale: 1.08, opacity: 0, transformOrigin: "50% 100%" }, .25)
    .from(".gota", { scale: 0, opacity: 0, stagger: .15, ease: "back.out(1.6)", duration: 1.1 }, .8)
    .from(".apresentacao", { y: 34, scale: .94, duration: 1.2 }, .55)
    .from(".apresentacao > *", { y: 20, opacity: 0, stagger: .08, duration: 1.1 }, .65)
    .from(".links li", { y: 44, stagger: .09, duration: 1.2 }, .65)
    .from(".link", { opacity: 0, stagger: .09, duration: .8, clearProps: "opacity,transform" }, .65);

  /* profundidade: mouse no computador, inclinação no celular (quando o aparelho libera) */
  const camadas = gsap.utils.toArray("[data-camada]").map((el) => ({
    forca: Number(el.dataset.camada),
    x: gsap.quickTo(el, "x", { duration: 1.1, ease: "power3.out" }),
    y: gsap.quickTo(el, "y", { duration: 1.1, ease: "power3.out" })
  }));
  const mover = (nx, ny) => camadas.forEach((c) => { c.x(nx * c.forca); c.y(ny * c.forca * .6); });

  addEventListener("pointermove", (e) => mover(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5), { passive: true });
  addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    mover(gsap.utils.clamp(-.5, .5, e.gamma / 45), gsap.utils.clamp(-.5, .5, (e.beta - 45) / 60));
  }, { passive: true });
})();
